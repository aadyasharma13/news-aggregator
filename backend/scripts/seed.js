require('dotenv').config();
const mongoose = require('mongoose');
const Source = require('../src/models/Source');
const logger = require('../src/config/logger');

const sources = [
  { name: 'BBC News', url: 'http://feeds.bbci.co.uk/news/rss.xml', category: 'general', type: 'rss' },
  { name: 'BBC Technology', url: 'http://feeds.bbci.co.uk/news/technology/rss.xml', category: 'technology', type: 'rss' },
  { name: 'BBC Business', url: 'http://feeds.bbci.co.uk/news/business/rss.xml', category: 'business', type: 'rss' },
  { name: 'Reuters World', url: 'http://feeds.reuters.com/Reuters/worldNews', category: 'general', type: 'rss' },
  { name: 'TechCrunch', url: 'https://techcrunch.com/feed/', category: 'technology', type: 'rss' },
  { name: 'The Verge', url: 'https://www.theverge.com/rss/index.xml', category: 'technology', type: 'rss' },
  { name: 'Hacker News', url: 'https://hnrss.org/frontpage', category: 'technology', type: 'rss' },
  { name: 'ESPN', url: 'https://www.espn.com/espn/rss/news', category: 'sports', type: 'rss' },
];

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/news-aggregator');
    logger.info('Connected to MongoDB for seeding');

    for (const source of sources) {
      await Source.updateOne({ url: source.url }, { $set: source }, { upsert: true });
    }

    logger.info(`Seeded ${sources.length} sources`);
    process.exit(0);
  } catch (err) {
    logger.error(`Seed failed: ${err.message}`);
    process.exit(1);
  }
};

seed();
