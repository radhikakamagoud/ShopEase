const Cart = require('../models/Cart');
const Product = require('../models/Product');

async function getOrCreateCart(userId) {
  let cart = await Cart.findOne({ user: userId });
  if (!cart) {
    cart = await Cart.create({ user: userId, items: [] });
  }
  return cart;
}

async function getPopulatedCart(userId) {
  const cart = await Cart.findOne({ user: userId }).populate('items.product');
  if (!cart) return [];
  const validItems = cart.items.filter((item) => item.product !== null);
  if (validItems.length !== cart.items.length) {
    cart.items = validItems.map((i) => ({ product: i.product._id, quantity: i.quantity }));
    await cart.save();
  }
  return validItems.map((item) => ({
    product: item.product,
    quantity: item.quantity,
  }));
}

async function getCart(req, res, next) {
  try {
    const items = await getPopulatedCart(req.user._id);
    res.json({ items });
  } catch (err) {
    next(err);
  }
}

async function addToCart(req, res, next) {
  try {
    const { productId, quantity = 1 } = req.body;
    const qty = Math.max(1, Number(quantity) || 1);

    const product = await Product.findById(productId);
    if (!product) {
      res.status(404);
      throw new Error('Product not found.');
    }
    if (product.stock < 1) {
      res.status(400);
      throw new Error('This product is currently out of stock.');
    }

    const cart = await getOrCreateCart(req.user._id);
    const existing = cart.items.find((item) => String(item.product) === String(productId));

    if (existing) {
      existing.quantity = Math.min(product.stock, existing.quantity + qty);
    } else {
      cart.items.push({
        product: product._id,
        quantity: Math.min(product.stock, qty),
      });
    }

    await cart.save();
    const items = await getPopulatedCart(req.user._id);
    res.status(200).json({ items });
  } catch (err) {
    next(err);
  }
}

async function updateCartItem(req, res, next) {
  try {
    const { productId } = req.params;
    const qty = Number(req.body.quantity);

    const cart = await getOrCreateCart(req.user._id);
    const idx = cart.items.findIndex((item) => String(item.product) === String(productId));
    if (idx === -1) {
      res.status(404);
      throw new Error('Item not found in cart.');
    }

    if (!qty || qty <= 0) {
      cart.items.splice(idx, 1);
    } else {
      const product = await Product.findById(productId);
      if (!product) {
        cart.items.splice(idx, 1);
      } else {
        cart.items[idx].quantity = Math.min(product.stock, qty);
      }
    }

    await cart.save();
    const items = await getPopulatedCart(req.user._id);
    res.json({ items });
  } catch (err) {
    next(err);
  }
}

async function removeFromCart(req, res, next) {
  try {
    const { productId } = req.params;
    const cart = await getOrCreateCart(req.user._id);
    cart.items = cart.items.filter((item) => String(item.product) !== String(productId));
    await cart.save();

    const items = await getPopulatedCart(req.user._id);
    res.json({ items });
  } catch (err) {
    next(err);
  }
}

async function clearCart(req, res, next) {
  try {
    await Cart.findOneAndUpdate(
      { user: req.user._id },
      { $set: { items: [] } },
      { upsert: true }
    );
    res.json({ items: [] });
  } catch (err) {
    next(err);
  }
}

module.exports = { getCart, addToCart, updateCartItem, removeFromCart, clearCart };
