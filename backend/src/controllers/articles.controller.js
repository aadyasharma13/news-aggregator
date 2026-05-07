const Article = require('../models/Article');

exports.getArticles = async (req, res, next) => {
  try {
    const { category, page = 1, limit = 20, q } = req.query;
    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(100, Math.max(1, parseInt(limit) || 20));
    const skip = (pageNum - 1) * limitNum;

    const filter = {};
    if (category) filter.category = category;
    // Use MongoDB text index for search queries
    if (q) filter.$text = { $search: q };

    const [items, total] = await Promise.all([
      Article.find(filter).sort({ publishedAt: -1 }).skip(skip).limit(limitNum).lean(),
      Article.countDocuments(filter),
    ]);

    res.json({ items, page: pageNum, pages: Math.ceil(total / limitNum), total });
  } catch (err) {
    next(err);
  }
};

exports.getArticleById = async (req, res, next) => {
  try {
    const article = await Article.findById(req.params.id).lean();
    if (!article) return res.status(404).json({ message: 'Article not found' });
    res.json(article);
  } catch (err) {
    next(err);
  }
};

exports.getPersonalizedFeed = async (req, res, next) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(100, Math.max(1, parseInt(limit) || 20));
    const skip = (pageNum - 1) * limitNum;

    // Use user's subscribed categories as OR filter
    const categories = req.user.subscriptions || ['general'];
    const filter = { category: { $in: categories } };

    const [items, total] = await Promise.all([
      Article.find(filter).sort({ publishedAt: -1 }).skip(skip).limit(limitNum).lean(),
      Article.countDocuments(filter),
    ]);

    res.json({ items, page: pageNum, pages: Math.ceil(total / limitNum), total });
  } catch (err) {
    next(err);
  }
};
