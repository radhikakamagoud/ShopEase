const Order = require('../models/Order');
const Cart = require('../models/Cart');
const User = require('../models/User');
const Product = require('../models/Product');

function generateOrderNumber() {
  const random = Math.floor(100000 + Math.random() * 900000);
  return `SE-${random}`;
}

function generateSandboxRef(method) {
  const prefix = method === 'UPI' ? 'SBX-UPI' : 'SBX-CRD';
  const rand = Math.random().toString(36).slice(2, 10).toUpperCase();
  return `${prefix}-${rand}`;
}

async function createOrder(req, res, next) {
  try {
    const { shippingAddress, paymentMethod = 'COD', couponCode = '', sandboxConfirmed = false } =
      req.body;

    if (
      !shippingAddress ||
      !shippingAddress.fullName ||
      !shippingAddress.phone ||
      !shippingAddress.street ||
      !shippingAddress.city ||
      !shippingAddress.state ||
      !shippingAddress.pincode
    ) {
      res.status(400);
      throw new Error('Complete shipping address is required.');
    }

    if (!['UPI', 'Card', 'COD'].includes(paymentMethod)) {
      res.status(400);
      throw new Error('Invalid payment method selected.');
    }

    const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
    const validCart = cart ? cart.items.filter((item) => item.product !== null) : [];

    if (validCart.length === 0) {
      res.status(400);
      throw new Error('Your cart is empty.');
    }

    // Validate stock and compute authoritative prices from database
    const orderItems = [];
    let subtotal = 0;

    for (const item of validCart) {
      const product = item.product;
      if (product.stock < item.quantity) {
        res.status(400);
        throw new Error(`Insufficient stock for "${product.name}". Available: ${product.stock}.`);
      }
      orderItems.push({
        product: product._id,
        name: product.name,
        image: product.images?.[0] || '',
        price: product.price,
        quantity: item.quantity,
      });
      subtotal += product.price * item.quantity;
    }

    const normalizedCoupon = String(couponCode || '').trim().toUpperCase();
    const discount =
      normalizedCoupon === 'EASE10' && subtotal >= 1500 ? Math.round(subtotal * 0.1) : 0;
    const shippingPrice = subtotal >= 999 ? 0 : 99;
    const taxPrice = Math.round(subtotal * 0.18);
    const totalPrice = Math.max(0, subtotal - discount + shippingPrice + taxPrice);

    const isOnlinePaid = paymentMethod !== 'COD' && Boolean(sandboxConfirmed);
    const paymentStatus = isOnlinePaid ? 'Paid' : 'Pending';
    const paymentReference = isOnlinePaid ? generateSandboxRef(paymentMethod) : '';
    const paidAt = isOnlinePaid ? new Date() : null;

    const initialStatus = isOnlinePaid ? 'Processing' : 'Pending';
    const statusHistory = [
      {
        status: initialStatus,
        note:
          paymentMethod === 'COD'
            ? 'Order placed with Cash on Delivery.'
            : isOnlinePaid
              ? `Sandbox ${paymentMethod} payment confirmed (${paymentReference}).`
              : 'Order placed, awaiting payment confirmation.',
        updatedAt: new Date(),
      },
    ];

    const order = await Order.create({
      orderNumber: generateOrderNumber(),
      user: req.user._id,
      items: orderItems,
      shippingAddress,
      paymentMethod,
      paymentStatus,
      paymentReference,
      paidAt,
      couponCode: discount > 0 ? normalizedCoupon : '',
      subtotal,
      discount,
      shippingPrice,
      taxPrice,
      totalPrice,
      status: initialStatus,
      statusHistory,
    });

    // Decrement stock & increment soldCount
    for (const item of orderItems) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: -item.quantity, soldCount: item.quantity },
      });
    }

    // Clear cart collection & save default address on user profile
    if (cart) {
      cart.items = [];
      await cart.save();
    }

    await User.findByIdAndUpdate(req.user._id, {
      $set: {
        phone: shippingAddress.phone,
        address: {
          street: shippingAddress.street,
          city: shippingAddress.city,
          state: shippingAddress.state,
          pincode: shippingAddress.pincode,
        },
      },
    });

    res.status(201).json({ order });
  } catch (err) {
    next(err);
  }
}

async function getMyOrders(req, res, next) {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ orders });
  } catch (err) {
    next(err);
  }
}

async function getOrderById(req, res, next) {
  try {
    const order = await Order.findById(req.params.id).populate('user', 'name email phone');
    if (!order) {
      res.status(404);
      throw new Error('Order not found.');
    }
    if (String(order.user._id) !== String(req.user._id) && req.user.role !== 'admin') {
      res.status(403);
      throw new Error('Not authorized to view this order.');
    }
    res.json({ order });
  } catch (err) {
    next(err);
  }
}

async function cancelOrder(req, res, next) {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      res.status(404);
      throw new Error('Order not found.');
    }
    if (String(order.user) !== String(req.user._id) && req.user.role !== 'admin') {
      res.status(403);
      throw new Error('Not authorized to cancel this order.');
    }
    if (!['Pending', 'Processing'].includes(order.status)) {
      res.status(400);
      throw new Error(`Orders marked "${order.status}" cannot be cancelled.`);
    }

    order.status = 'Cancelled';
    if (order.paymentStatus === 'Paid') {
      order.paymentStatus = 'Refunded';
    }
    order.statusHistory.push({
      status: 'Cancelled',
      note: req.user.role === 'admin' ? 'Cancelled by administrator.' : 'Cancelled by customer.',
      updatedAt: new Date(),
    });
    await order.save();

    // Restore stock & decrement soldCount
    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: item.quantity, soldCount: -item.quantity },
      });
    }

    res.json({ order });
  } catch (err) {
    next(err);
  }
}

module.exports = { createOrder, getMyOrders, getOrderById, cancelOrder };
