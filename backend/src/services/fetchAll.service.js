const Source = require('../models/Source');
const { fetchFromSource } = require('./rss.service');
const { fetchFromNewsAPI } = require('./newsapi.service');
const logger = require('../config/logger');

/**
 * Iterate all active sources and fetch articles.
 * RSS sources are fetched individually; NewsAPI is fetched once for all categories.
 */
const fetchAll = async () => {
  logger.info('Starting article fetch job...');
  const sources = await Source.find({ isActive: true });
  let totalNew = 0;

  for (const source of sources) {
    if (source.type === 'rss') {
      const count = await fetchFromSource(source);
      if (count > 0) logger.info(`  ${source.name}: ${count} new articles`);
      totalNew += count;
    }
  }

  // NewsAPI fetch (skips if no key configured)
  const newsApiCount = await fetchFromNewsAPI();
  if (newsApiCount > 0) logger.info(`  NewsAPI: ${newsApiCount} new articles`);
  totalNew += newsApiCount;

  logger.info(`Fetch job complete. ${totalNew} new articles total.`);
  return totalNew;
};

module.exports = { fetchAll };
