const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');
const Category = require('../models/Category');
const ContactMessage = require('../models/ContactMessage');

async function getStats(req, res, next) {
  try {
    const [
      totalProducts,
      totalUsers,
      totalCustomers,
      totalCategories,
      totalOrders,
      openMessages,
      revenueAgg,
    ] = await Promise.all([
      Product.countDocuments(),
      User.countDocuments(),
      User.countDocuments({ role: 'customer' }),
      Category.countDocuments(),
      Order.countDocuments(),
      ContactMessage.countDocuments({ status: { $ne: 'Resolved' } }),
      Order.aggregate([
        { $match: { status: { $ne: 'Cancelled' } } },
        { $group: { _id: null, total: { $sum: '$totalPrice' } } },
      ]),
    ]);

    const totalRevenue = revenueAgg[0]?.total || 0;

    res.json({
      totalProducts,
      totalUsers,
      totalCustomers,
      totalCategories,
      totalOrders,
      openMessages,
      totalRevenue,
      totalSales: totalRevenue,
    });
  } catch (err) {
    next(err);
  }
}

async function getAllOrders(req, res, next) {
  try {
    const orders = await Order.find()
      .populate('user', 'name email phone')
      .sort({ createdAt: -1 });
    res.json({ orders });
  } catch (err) {
    next(err);
  }
}

async function updateOrderStatus(req, res, next) {
  try {
    const { status, note = '' } = req.body;
    const allowed = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
    if (!allowed.includes(status)) {
      res.status(400);
      throw new Error('Invalid order status.');
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      res.status(404);
      throw new Error('Order not found.');
    }

    order.status = status;
    if (status === 'Delivered' && order.paymentMethod === 'COD' && order.paymentStatus === 'Pending') {
      order.paymentStatus = 'Paid';
      order.paidAt = new Date();
    }
    if (status === 'Cancelled' && order.paymentStatus === 'Paid') {
      order.paymentStatus = 'Refunded';
    }
    order.statusHistory.push({
      status,
      note: note.trim() || `Status updated to ${status} by admin.`,
      updatedAt: new Date(),
    });
    await order.save();
    res.json({ order });
  } catch (err) {
    next(err);
  }
}

async function getAllUsers(req, res, next) {
  try {
    const [users, orderStats] = await Promise.all([
      User.find().select('-password').sort({ createdAt: -1 }).lean(),
      Order.aggregate([
        {
          $group: {
            _id: '$user',
            orderCount: { $sum: 1 },
            totalSpent: {
              $sum: { $cond: [{ $ne: ['$status', 'Cancelled'] }, '$totalPrice', 0] },
            },
          },
        },
      ]),
    ]);

    const statsMap = new Map(orderStats.map((s) => [String(s._id), s]));
    const enriched = users.map((user) => ({
      ...user,
      orderCount: statsMap.get(String(user._id))?.orderCount || 0,
      totalSpent: statsMap.get(String(user._id))?.totalSpent || 0,
    }));

    res.json({ users: enriched });
  } catch (err) {
    next(err);
  }
}

async function updateUserRole(req, res, next) {
  try {
    const { role } = req.body;
    if (!['customer', 'admin'].includes(role)) {
      res.status(400);
      throw new Error('Invalid role specified.');
    }

    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      res.status(404);
      throw new Error('User not found.');
    }

    user.role = role;
    await user.save();
    res.json({ user });
  } catch (err) {
    next(err);
  }
}

async function getContactMessages(req, res, next) {
  try {
    const messages = await ContactMessage.find().sort({ createdAt: -1 });
    res.json({ messages });
  } catch (err) {
    next(err);
  }
}

async function updateContactMessageStatus(req, res, next) {
  try {
    const { status } = req.body;
    if (!['New', 'In Review', 'Resolved'].includes(status)) {
      res.status(400);
      throw new Error('Invalid status.');
    }
    const msg = await ContactMessage.findByIdAndUpdate(
      req.params.id,
      { $set: { status } },
      { new: true }
    );
    if (!msg) {
      res.status(404);
      throw new Error('Message not found.');
    }
    res.json({ message: msg });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getStats,
  getAllOrders,
  updateOrderStatus,
  getAllUsers,
  updateUserRole,
  getContactMessages,
  updateContactMessageStatus,
};
