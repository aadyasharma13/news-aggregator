const RSSParser = require('rss-parser');
const Article = require('../models/Article');
const Source = require('../models/Source');
const { sha256 } = require('../utils/hash');
const { enrichArticles } = require('./ogImage.service');
const logger = require('../config/logger');

const parser = new RSSParser({
  customFields: {
    item: [
      ['media:content', 'mediaContent', { keepArray: true }],
      ['media:thumbnail', 'mediaThumbnail', { keepArray: true }],
    ],
  },
});

const pickUrl = (node) => node?.$?.url || node?.url || null;

const extractImage = (item) => {
  if (item.enclosure?.url && (!item.enclosure.type || item.enclosure.type.startsWith('image'))) {
    return item.enclosure.url;
  }
  if (Array.isArray(item.mediaThumbnail)) {
    for (const t of item.mediaThumbnail) {
      const u = pickUrl(t);
      if (u) return u;
    }
  }
  if (Array.isArray(item.mediaContent)) {
    for (const m of item.mediaContent) {
      const u = pickUrl(m);
      const medium = m?.$?.medium;
      const type = m?.$?.type;
      if (u && (!medium || medium === 'image') && (!type || type.startsWith('image'))) return u;
    }
  }
  const html = item['content:encoded'] || item.content || item.description || '';
  const match = html.match(/<img[^>]+src=["']([^"']+)["']/i);
  if (match) return match[1];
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
    await Source.findByIdAndUpdate(source._id, { lastFetchedAt: new Date() });

    const upsertedIds = Object.values(result.upsertedIds || {});
    if (upsertedIds.length > 0) {
      enrichArticles(upsertedIds).catch((e) => logger.error(`enrichArticles error: ${e.message}`));
    }

    return result.upsertedCount || 0;
  } catch (err) {
    // Handle source down or malformed XML gracefully — log and continue
    logger.error(`RSS fetch failed for ${source.name} (${source.url}): ${err.message}`);
    return 0;
  }
};

module.exports = { fetchFromSource };
