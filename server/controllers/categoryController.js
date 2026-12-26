const Category = require('../models/Category');
const Product = require('../models/Product');

function makeSlug(name) {
  return String(name || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

async function listCategories(req, res, next) {
  try {
    const includeInactive = req.query.all === 'true';
    const query = includeInactive ? {} : { isActive: true };

    const [categories, productCounts] = await Promise.all([
      Category.find(query).sort({ name: 1 }).lean(),
      Product.aggregate([
        { $group: { _id: '$category', count: { $sum: 1 } } },
      ]),
    ]);

    const countMap = new Map(productCounts.map((entry) => [entry._id, entry.count]));
    const enriched = categories.map((cat) => ({
      ...cat,
      productCount: countMap.get(cat.name) || 0,
    }));

    res.json({ categories: enriched });
  } catch (err) {
    next(err);
  }
}

async function getCategoryBySlug(req, res, next) {
  try {
    const category = await Category.findOne({ slug: req.params.slug.toLowerCase() }).lean();
    if (!category) {
      res.status(404);
      throw new Error('Category not found.');
    }
    const productCount = await Product.countDocuments({ category: category.name });
    res.json({ category: { ...category, productCount } });
  } catch (err) {
    next(err);
  }
}

async function createCategory(req, res, next) {
  try {
    const { name, description = '', image = '', icon = 'Tag', accent = '#e85d3f', bg = '#fef1ee', isActive = true } =
      req.body;
    if (!name || !name.trim()) {
      res.status(400);
      throw new Error('Category name is required.');
    }

    const slug = makeSlug(name);
    const existing = await Category.findOne({ $or: [{ name: name.trim() }, { slug }] });
    if (existing) {
      res.status(409);
      throw new Error('A category with this name already exists.');
    }

    const category = await Category.create({
      name: name.trim(),
      slug,
      description: description.trim(),
      image: image.trim(),
      icon: icon.trim() || 'Tag',
      accent,
      bg,
      isActive: Boolean(isActive),
    });

    res.status(201).json({ category });
  } catch (err) {
    next(err);
  }
}

async function updateCategory(req, res, next) {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      res.status(404);
      throw new Error('Category not found.');
    }

    const oldName = category.name;

    if (req.body.name !== undefined && req.body.name.trim()) {
      category.name = req.body.name.trim();
      category.slug = makeSlug(category.name);
    }
    if (req.body.description !== undefined) category.description = String(req.body.description).trim();
    if (req.body.image !== undefined) category.image = String(req.body.image).trim();
    if (req.body.icon !== undefined) category.icon = String(req.body.icon).trim();
    if (req.body.accent !== undefined) category.accent = req.body.accent;
    if (req.body.bg !== undefined) category.bg = req.body.bg;
    if (req.body.isActive !== undefined) category.isActive = Boolean(req.body.isActive);

    await category.save();

    if (oldName !== category.name) {
      await Product.updateMany(
        { category: oldName },
        { $set: { category: category.name, categoryRef: category._id } }
      );
    }

    res.json({ category });
  } catch (err) {
    next(err);
  }
}

async function deleteCategory(req, res, next) {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      res.status(404);
      throw new Error('Category not found.');
    }

    const productCount = await Product.countDocuments({ category: category.name });
    if (productCount > 0) {
      res.status(400);
      throw new Error(
        `Cannot delete "${category.name}" because ${productCount} product(s) belong to it. Reassign or delete them first.`
      );
    }

    await category.deleteOne();
    res.json({ message: 'Category deleted successfully.' });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listCategories,
  getCategoryBySlug,
  createCategory,
  updateCategory,
  deleteCategory,
};
