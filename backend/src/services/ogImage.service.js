const axios = require('axios');
const Article = require('../models/Article');
const logger = require('../config/logger');

const OG_PATTERNS = [
  /<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i,
  /<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i,
  /<meta[^>]+name=["']twitter:image["'][^>]+content=["']([^"']+)["']/i,
];

const getOgImage = async (url) => {
  try {
    const { data } = await axios.get(url, {
      timeout: 6000,
      maxContentLength: 1_500_000,
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; NewsAggregator/1.0; +https://localhost)' },
    });
    const head = typeof data === 'string' ? data.slice(0, 200_000) : '';
    for (const re of OG_PATTERNS) {
      const m = head.match(re);
      if (m && m[1]) return m[1];
    }
    return null;
  } catch (err) {
    return null;
  }
};

const enrichArticles = async (articleIds, concurrency = 5) => {
  if (!articleIds || articleIds.length === 0) return 0;
  const docs = await Article.find({ _id: { $in: articleIds }, $or: [{ imageUrl: null }, { imageUrl: { $exists: false } }] })
    .select('_id link')
    .lean();
  if (docs.length === 0) return 0;

  const queue = [...docs];
  let updated = 0;
  const workers = Array.from({ length: Math.min(concurrency, queue.length) }, async () => {
    while (queue.length) {
      const a = queue.shift();
      const img = await getOgImage(a.link);
      if (img) {
        await Article.updateOne({ _id: a._id }, { $set: { imageUrl: img } });
        updated += 1;
      }
    }
  });
  await Promise.all(workers);
  return updated;
};

module.exports = { getOgImage, enrichArticles };
