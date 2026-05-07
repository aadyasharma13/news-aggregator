const mongoose = require('mongoose');

const articleSchema = new mongoose.Schema({
  title: { type: String, required: true },
  link: { type: String, required: true, unique: true },
  description: String,
  content: String,
  imageUrl: String,
  author: String,
  source: String,
  category: { type: String, default: 'general' },
  publishedAt: { type: Date, default: Date.now },
  // SHA-256 hash of normalized title + link for deduplication
  hash: { type: String, required: true, unique: true },
  createdAt: { type: Date, default: Date.now },
});

// Compound index for category-based feed queries sorted by date
articleSchema.index({ category: 1, publishedAt: -1 });
// Text index for full-text search on title and description
articleSchema.index({ title: 'text', description: 'text' });

module.exports = mongoose.model('Article', articleSchema);
