const axios = require('axios');
const Article = require('../models/Article');
const { sha256 } = require('../utils/hash');
const logger = require('../config/logger');

const CATEGORIES = ['general', 'technology', 'business', 'sports', 'science', 'health'];

/**
 * Fetch from NewsAPI if API key is configured. Skips silently if not set.
 */
const fetchFromNewsAPI = async () => {
  const apiKey = process.env.NEWS_API_KEY;
  if (!apiKey || apiKey === 'optional') return 0;

  let totalInserted = 0;

  for (const category of CATEGORIES) {
    try {
      const { data } = await axios.get('https://newsapi.org/v2/top-headlines', {
        params: { category, country: 'us', pageSize: 20, apiKey },
      });

      if (!data.articles || data.articles.length === 0) continue;

      const operations = data.articles
        .filter((a) => a.title && a.url)
        .map((a) => {
          const normalizedTitle = a.title.trim().toLowerCase();
          const hash = sha256(`${normalizedTitle}|${a.url}`);
          return {
            updateOne: {
              filter: { hash },
              update: {
                $setOnInsert: {
                  title: a.title.trim(),
                  link: a.url,
                  description: a.description || '',
                  content: a.content || '',
                  imageUrl: a.urlToImage || null,
                  author: a.author || a.source?.name || 'Unknown',
                  source: a.source?.name || 'NewsAPI',
                  category,
                  publishedAt: a.publishedAt ? new Date(a.publishedAt) : new Date(),
                  hash,
                  createdAt: new Date(),
                },
              },
              upsert: true,
            },
          };
        });

      if (operations.length > 0) {
        const result = await Article.bulkWrite(operations, { ordered: false });
        totalInserted += result.upsertedCount || 0;
      }
    } catch (err) {
      logger.error(`NewsAPI fetch failed for category ${category}: ${err.message}`);
    }
  }

  return totalInserted;
};

module.exports = { fetchFromNewsAPI };
