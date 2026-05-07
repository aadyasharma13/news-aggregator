const Article = require('../models/Article');

const MAX_PER_SOURCE = 2;

const diversifyBySource = (docs, maxPerSource = MAX_PER_SOURCE) => {
  const counts = {};
  const out = [];
  for (const a of docs) {
    const k = a.source || 'Unknown';
    if ((counts[k] || 0) < maxPerSource) {
      out.push(a);
      counts[k] = (counts[k] || 0) + 1;
    }
  }
  return out;
};

exports.getArticles = async (req, res, next) => {
  try {
    const { category, page = 1, limit = 20, q } = req.query;
    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(100, Math.max(1, parseInt(limit) || 20));

    const filter = {};
    if (category) filter.category = category;
    if (q) filter.$text = { $search: q };

    let items;
    let total;
    if (!category && !q) {
      const poolSize = Math.min(500, limitNum * pageNum * 4);
      const pool = await Article.find(filter).sort({ publishedAt: -1 }).limit(poolSize).lean();
      const diversified = diversifyBySource(pool);
      const skip = (pageNum - 1) * limitNum;
      items = diversified.slice(skip, skip + limitNum);
      total = await Article.countDocuments(filter);
    } else {
      const skip = (pageNum - 1) * limitNum;
      [items, total] = await Promise.all([
        Article.find(filter).sort({ publishedAt: -1 }).skip(skip).limit(limitNum).lean(),
        Article.countDocuments(filter),
      ]);
    }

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

    const categories = req.user.subscriptions || ['general'];
    const filter = { category: { $in: categories } };

    const poolSize = Math.min(500, limitNum * pageNum * 4);
    const pool = await Article.find(filter).sort({ publishedAt: -1 }).limit(poolSize).lean();
    const diversified = diversifyBySource(pool);
    const skip = (pageNum - 1) * limitNum;
    const items = diversified.slice(skip, skip + limitNum);
    const total = await Article.countDocuments(filter);

    res.json({ items, page: pageNum, pages: Math.ceil(total / limitNum), total });
  } catch (err) {
    next(err);
  }
};
