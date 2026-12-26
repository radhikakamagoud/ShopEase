require('dotenv').config();
const Category = require('./models/Category');
const Product = require('./models/Product');
const User = require('./models/User');
const Order = require('./models/Order');
const sampleCategories = require('./data/sampleCategories');
const sampleProducts = require('./data/sampleProducts');
const { connectDB, disconnectDB } = require('./config/db');

async function seedIfEmpty() {
  // 1. Seed Categories
  const categoryCount = await Category.countDocuments();
  let categoryMap = new Map();
  if (categoryCount === 0) {
    const insertedCats = await Category.insertMany(sampleCategories);
    categoryMap = new Map(insertedCats.map((c) => [c.name, c._id]));
    console.log(`Seeded ${insertedCats.length} categories.`);
  } else {
    const existingCats = await Category.find().lean();
    categoryMap = new Map(existingCats.map((c) => [c.name, c._id]));
  }

  // 2. Seed Products with categoryRef & realistic soldCount for best-sellers
  const productCount = await Product.countDocuments();
  if (productCount === 0) {
    const enrichedProducts = sampleProducts.map((item, idx) => ({
      ...item,
      categoryRef: categoryMap.get(item.category) || null,
      soldCount: item.soldCount ?? Math.max(18, 220 - idx * 9 + ((idx * 17) % 35)),
    }));
    await Product.insertMany(enrichedProducts);
    console.log(`Seeded ${enrichedProducts.length} sample products.`);
  }

  // 3. Seed Demo Users
  let admin = await User.findOne({ email: 'admin@shopease.in' });
  if (!admin) {
    admin = await User.create({
      name: 'ShopEase Admin',
      email: 'admin@shopease.in',
      password: 'Admin@123',
      role: 'admin',
      phone: '9876543210',
      address: {
        street: '100 Feet Road, Indiranagar',
        city: 'Bengaluru',
        state: 'Karnataka',
        pincode: '560038',
      },
    });
    console.log('Seeded demo admin: admin@shopease.in / Admin@123');
  }

  let customer = await User.findOne({ email: 'customer@shopease.in' });
  if (!customer) {
    customer = await User.create({
      name: 'Aarav Sharma',
      email: 'customer@shopease.in',
      password: 'User@123',
      role: 'customer',
      phone: '9811122233',
      address: {
        street: '24 MG Road, Camp',
        city: 'Pune',
        state: 'Maharashtra',
        pincode: '411001',
      },
    });
    console.log('Seeded demo customer: customer@shopease.in / User@123');
  }

  // 4. Seed one sample delivered order so Order History & Admin KPIs feel alive
  const orderCount = await Order.countDocuments();
  if (orderCount === 0 && customer) {
    const firstProducts = await Product.find().limit(2).lean();
    if (firstProducts.length > 0) {
      const items = firstProducts.map((p, i) => ({
        product: p._id,
        name: p.name,
        image: p.images?.[0] || '',
        price: p.price,
        quantity: i === 0 ? 1 : 2,
      }));
      const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
      const shippingPrice = subtotal >= 999 ? 0 : 99;
      const taxPrice = Math.round(subtotal * 0.18);
      const totalPrice = subtotal + shippingPrice + taxPrice;

      await Order.create({
        orderNumber: 'SE-104821',
        user: customer._id,
        items,
        shippingAddress: {
          fullName: customer.name,
          phone: customer.phone || '9811122233',
          street: customer.address?.street || '24 MG Road, Camp',
          city: customer.address?.city || 'Pune',
          state: customer.address?.state || 'Maharashtra',
          pincode: customer.address?.pincode || '411001',
        },
        paymentMethod: 'UPI',
        paymentStatus: 'Paid',
        paymentReference: 'SBX-UPI-DEMO9281',
        paidAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
        subtotal,
        discount: 0,
        shippingPrice,
        taxPrice,
        totalPrice,
        status: 'Delivered',
        statusHistory: [
          {
            status: 'Pending',
            note: 'Order received.',
            updatedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
          },
          {
            status: 'Processing',
            note: 'Sandbox UPI payment verified.',
            updatedAt: new Date(Date.now() - 3.5 * 24 * 60 * 60 * 1000),
          },
          {
            status: 'Shipped',
            note: 'Dispatched via ShopEase Express.',
            updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
          },
          {
            status: 'Delivered',
            note: 'Delivered to customer doorstep.',
            updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
          },
        ],
      });
      console.log('Seeded 1 sample delivered order.');
    }
  }
}

async function runStandaloneSeed() {
  await connectDB();
  await Category.deleteMany({});
  await Product.deleteMany({});
  await Order.deleteMany({});
  await seedIfEmpty();
  await disconnectDB();
}

if (require.main === module) {
  runStandaloneSeed()
    .then(() => {
      console.log('Database seeding finished.');
      process.exit(0);
    })
    .catch((err) => {
      console.error('Seed error:', err);
      process.exit(1);
    });
}

module.exports = { seedIfEmpty };
