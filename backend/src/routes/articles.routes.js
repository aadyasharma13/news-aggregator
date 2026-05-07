const router = require('express').Router();
const articlesController = require('../controllers/articles.controller');
const auth = require('../middleware/auth');

// Personalized feed must come before /:id to avoid route conflict
router.get('/feed/personalized', auth, articlesController.getPersonalizedFeed);
router.get('/', articlesController.getArticles);
router.get('/:id', articlesController.getArticleById);

module.exports = router;
