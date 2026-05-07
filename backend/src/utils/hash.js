const crypto = require('crypto');

/**
 * Compute SHA-256 hash for article deduplication.
 * Input: normalizedTitle (trimmed+lowercased) + '|' + canonicalLink
 */
const sha256 = (str) => crypto.createHash('sha256').update(str).digest('hex');

module.exports = { sha256 };
