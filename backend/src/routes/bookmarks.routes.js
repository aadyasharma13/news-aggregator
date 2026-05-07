const router = require('express').Router();
const bookmarksController = require('../controllers/bookmarks.controller');
const auth = require('../middleware/auth');

router.get('/', auth, bookmarksController.getBookmarks);
router.post('/:articleId', auth, bookmarksController.toggleBookmark);
router.delete('/:articleId', auth, bookmarksController.removeBookmark);

module.exports = router;
