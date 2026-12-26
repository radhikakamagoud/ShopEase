const Wishlist = require('../models/Wishlist');
const Product = require('../models/Product');

async function getOrCreateWishlist(userId) {
  let wishlist = await Wishlist.findOne({ user: userId });
  if (!wishlist) {
    wishlist = await Wishlist.create({ user: userId, products: [] });
  }
  return wishlist;
}

async function getWishlistItems(userId) {
  const wishlist = await Wishlist.findOne({ user: userId }).populate('products');
  if (!wishlist) return [];
  const valid = wishlist.products.filter((p) => p !== null);
  if (valid.length !== wishlist.products.length) {
    wishlist.products = valid.map((p) => p._id);
    await wishlist.save();
  }
  return valid;
}

async function getWishlist(req, res, next) {
  try {
    const items = await getWishlistItems(req.user._id);
    res.json({ items });
  } catch (err) {
    next(err);
  }
}

async function toggleWishlist(req, res, next) {
  try {
    const { productId } = req.params;
    const product = await Product.findById(productId);
    if (!product) {
      res.status(404);
      throw new Error('Product not found.');
    }

    const wishlist = await getOrCreateWishlist(req.user._id);
    const exists = wishlist.products.some((id) => String(id) === String(productId));

    if (exists) {
      wishlist.products = wishlist.products.filter((id) => String(id) !== String(productId));
    } else {
      wishlist.products.push(product._id);
    }

    await wishlist.save();
    const items = await getWishlistItems(req.user._id);
    res.json({ items, added: !exists });
  } catch (err) {
    next(err);
  }
}

async function removeFromWishlist(req, res, next) {
  try {
    const { productId } = req.params;
    const wishlist = await getOrCreateWishlist(req.user._id);
    wishlist.products = wishlist.products.filter((id) => String(id) !== String(productId));
    await wishlist.save();

    const items = await getWishlistItems(req.user._id);
    res.json({ items });
  } catch (err) {
    next(err);
  }
}

module.exports = { getWishlist, toggleWishlist, removeFromWishlist };
