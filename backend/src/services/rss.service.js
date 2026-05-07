const RSSParser = require('rss-parser');
const Article = require('../models/Article');
const Source = require('../models/Source');
const { sha256 } = require('../utils/hash');
const logger = require('../config/logger');

const parser = new RSSParser({
  customFields: {
    item: [['media:content', 'mediaContent', { keepArray: false }]],
  },
});

/**
 * Extract image URL from RSS item — checks enclosure, media:content, then falls back to null.
 */
const extractImage = (item) => {
  if (item.enclosure && item.enclosure.url && item.enclosure.type?.startsWith('image')) {
    return item.enclosure.url;
  }
  if (item.mediaContent && item.mediaContent.$?.url) {
    return item.mediaContent.$.url;
  }
  return null;
};

/**
 * Fetch and parse a single RSS source, normalize articles, and bulk upsert with deduplication.
 * Dedup strategy: SHA-256 hash of (normalizedTitle + '|' + canonicalLink).
 * Uses bulkWrite with updateOne+upsert so duplicates are silently ignored.
 */
const fetchFromSource = async (source) => {
  try {
    const feed = await parser.parseURL(source.url);
    if (!feed.items || feed.items.length === 0) return 0;

    const operations = feed.items.map((item) => {
      const title = item.title || 'Untitled';
      const link = item.link || '';
      const normalizedTitle = title.trim().toLowerCase();
      const hash = sha256(`${normalizedTitle}|${link}`);

      return {
        updateOne: {
          filter: { hash },
          update: {
            $setOnInsert: {
              title: title.trim(),
              link,
              description: item.description || item.contentSnippet || '',
              content: item['content:encoded'] || item.content || '',
              imageUrl: extractImage(item),
              author: item.creator || item.author || source.name,
              source: source.name,
              category: source.category,
              publishedAt: item.pubDate ? new Date(item.pubDate) : new Date(),
              hash,
              createdAt: new Date(),
            },
          },
          upsert: true,
        },
      };
    });

    const result = await Article.bulkWrite(operations, { ordered: false });
    // Update source's lastFetchedAt timestamp
    await Source.findByIdAndUpdate(source._id, { lastFetchedAt: new Date() });

    return result.upsertedCount || 0;
  } catch (err) {
    // Handle source down or malformed XML gracefully — log and continue
    logger.error(`RSS fetch failed for ${source.name} (${source.url}): ${err.message}`);
    return 0;
  }
};

module.exports = { fetchFromSource };
