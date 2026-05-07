const Bookmark = require('../models/Bookmark');

exports.getBookmarks = async (req, res, next) => {
  try {
    const bookmarks = await Bookmark.find({ user: req.user._id })
      .populate('article')
      .sort({ createdAt: -1 })
      .lean();
    res.json(bookmarks.map((b) => b.article).filter(Boolean));
  } catch (err) {
    next(err);
  }
};

// Toggle bookmark: create if absent, delete if exists
exports.toggleBookmark = async (req, res, next) => {
  try {
    const { articleId } = req.params;
    const existing = await Bookmark.findOne({ user: req.user._id, article: articleId });

    if (existing) {
      await existing.deleteOne();
      return res.json({ bookmarked: false });
    }

    await Bookmark.create({ user: req.user._id, article: articleId });
    res.json({ bookmarked: true });
  } catch (err) {
    next(err);
  }
};

exports.removeBookmark = async (req, res, next) => {
  try {
    const { articleId } = req.params;
    await Bookmark.findOneAndDelete({ user: req.user._id, article: articleId });
    res.json({ bookmarked: false });
  } catch (err) {
    next(err);
  }
};
