const mongoose = require('mongoose');

const sourceSchema = new mongoose.Schema({
  name: { type: String, required: true },
  url: { type: String, required: true, unique: true },
  category: { type: String, default: 'general' },
  type: { type: String, enum: ['rss', 'newsapi'], default: 'rss' },
  isActive: { type: Boolean, default: true },
  lastFetchedAt: Date,
});

module.exports = mongoose.model('Source', sourceSchema);
