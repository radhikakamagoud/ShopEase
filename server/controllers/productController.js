const Product = require('../models/Product');
const Category = require('../models/Category');

async function getProducts(req, res, next) {
  try {
    const {
      search = '',
      category = '',
      featured = '',
      bestsellers = '',
      minPrice,
      maxPrice,
      sort = 'newest',
      page = 1,
      limit = 20,
    } = req.query;

    const filter = {};

    if (search.trim()) {
      const safeRegex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [
        { name: safeRegex },
        { description: safeRegex },
        { brand: safeRegex },
        { category: safeRegex },
      ];
    }

    if (category.trim()) {
      filter.category = category.trim();
    }

    if (featured === 'true') {
      filter.isFeatured = true;
    }

    if (bestsellers === 'true') {
      filter.soldCount = { $gt: 0 };
    }

    if (minPrice !== undefined && minPrice !== '') {
      filter.price = { ...filter.price, $gte: Number(minPrice) };
    }
    if (maxPrice !== undefined && maxPrice !== '') {
      filter.price = { ...filter.price, $lte: Number(maxPrice) };
    }

    const sortMap = {
      newest: { createdAt: -1 },
      popular: { rating: -1, numReviews: -1 },
      bestsellers: { soldCount: -1, rating: -1 },
      'price-asc': { price: 1 },
      'price-desc': { price: -1 },
    };

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(100, Math.max(1, Number(limit) || 20));

    let products;
    let total;

    if (sort === 'discount') {
      const allMatching = await Product.find(filter).lean();
      allMatching.sort((a, b) => {
        const discA = a.originalPrice > a.price ? (a.originalPrice - a.price) / a.originalPrice : 0;
        const discB = b.originalPrice > b.price ? (b.originalPrice - b.price) / b.originalPrice : 0;
        return discB - discA;
      });
      total = allMatching.length;
      products = allMatching.slice((pageNum - 1) * limitNum, pageNum * limitNum);
    } else {
      total = await Product.countDocuments(filter);
      products = await Product.find(filter)
        .sort(sortMap[sort] || sortMap.newest)
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum)
        .lean();
    }

    res.json({
      products,
      total,
      page: pageNum,
      pages: Math.ceil(total / limitNum),
    });
  } catch (err) {
    next(err);
  }
}

async function getCategories(req, res, next) {
  try {
    const [catDocs, counts] = await Promise.all([
      Category.find({ isActive: true }).sort({ name: 1 }).lean(),
      Product.aggregate([
        { $group: { _id: '$category', count: { $sum: 1 } } },
      ]),
    ]);

    const countMap = new Map(counts.map((c) => [c._id, c.count]));
    if (catDocs.length > 0) {
      const categories = catDocs.map((c) => ({
        ...c,
        count: countMap.get(c.name) || 0,
      }));
      return res.json({ categories });
    }

    const categories = counts
      .map((c) => ({ name: c._id, count: c.count }))
      .sort((a, b) => a.name.localeCompare(b.name));
    res.json({ categories });
  } catch (err) {
    next(err);
  }
}

async function getProductById(req, res, next) {
  try {
    const product = await Product.findById(req.params.id).populate('categoryRef', 'name slug');
    if (!product) {
      res.status(404);
      throw new Error('Product not found.');
    }
    res.json({ product });
  } catch (err) {
    next(err);
  }
}

async function createProduct(req, res, next) {
  try {
    const {
      name,
      description,
      brand,
      category,
      price,
      originalPrice,
      stock,
      images,
      isFeatured,
      soldCount,
    } = req.body;

    if (!name || !description || !category || price === undefined) {
      res.status(400);
      throw new Error('Name, description, category, and price are required.');
    }

    const catDoc = await Category.findOne({ name: category.trim() });

    const product = await Product.create({
      name: name.trim(),
      description: description.trim(),
      brand: brand?.trim() || 'ShopEase',
      category: category.trim(),
      categoryRef: catDoc?._id || null,
      price: Number(price),
      originalPrice: originalPrice ? Number(originalPrice) : Number(price),
      stock: Number(stock ?? 0),
      soldCount: Number(soldCount ?? 0),
      images: Array.isArray(images) ? images.filter(Boolean) : images ? [images] : [],
      isFeatured: Boolean(isFeatured),
      rating: 4.5,
      numReviews: 0,
    });

    res.status(201).json({ product });
  } catch (err) {
    next(err);
  }
}

async function updateProduct(req, res, next) {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      res.status(404);
      throw new Error('Product not found.');
    }

    const fields = ['name', 'description', 'brand', 'isFeatured'];
    fields.forEach((field) => {
      if (req.body[field] !== undefined) {
        product[field] = req.body[field];
      }
    });

    if (req.body.category !== undefined) {
      const catName = String(req.body.category).trim();
      const catDoc = await Category.findOne({ name: catName });
      product.category = catName;
      product.categoryRef = catDoc?._id || null;
    }

    if (req.body.price !== undefined) product.price = Number(req.body.price);
    if (req.body.originalPrice !== undefined) product.originalPrice = Number(req.body.originalPrice);
    if (req.body.stock !== undefined) product.stock = Math.max(0, Number(req.body.stock));
    if (req.body.soldCount !== undefined) product.soldCount = Math.max(0, Number(req.body.soldCount));
    if (req.body.images !== undefined) {
      product.images = Array.isArray(req.body.images)
        ? req.body.images.filter(Boolean)
        : req.body.images
          ? [req.body.images]
          : [];
    }

    const updated = await product.save();
    res.json({ product: updated });
  } catch (err) {
    next(err);
  }
}

async function deleteProduct(req, res, next) {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      res.status(404);
      throw new Error('Product not found.');
    }
    res.json({ message: 'Product deleted successfully.' });
  } catch (err) {
    next(err);
  }
}

async function addReview(req, res, next) {
  try {
    const { rating, comment } = req.body;
    const product = await Product.findById(req.params.id);
    if (!product) {
      res.status(404);
      throw new Error('Product not found.');
    }

    const numericRating = Number(rating);
    if (!numericRating || numericRating < 1 || numericRating > 5) {
      res.status(400);
      throw new Error('Rating must be between 1 and 5.');
    }

    const existing = product.reviews.find((r) => String(r.user) === String(req.user._id));
    if (existing) {
      existing.rating = numericRating;
      existing.comment = comment?.trim() || existing.comment;
      existing.createdAt = new Date();
    } else {
      product.reviews.push({
        user: req.user._id,
        name: req.user.name,
        rating: numericRating,
        comment: comment?.trim() || 'Great product!',
      });
    }

    product.numReviews = product.reviews.length;
    const sum = product.reviews.reduce((acc, rev) => acc + rev.rating, 0);
    product.rating = Number((sum / product.reviews.length).toFixed(1));

    await product.save();
    res.status(201).json({ product });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getProducts,
  getCategories,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  addReview,
};
