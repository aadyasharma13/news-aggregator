const router = require('express').Router();
const sourcesController = require('../controllers/sources.controller');
const auth = require('../middleware/auth');

router.get('/', sourcesController.getSources);
router.get('/categories', sourcesController.getCategories);
router.post('/subscribe', auth, sourcesController.subscribe);
router.post('/unsubscribe', auth, sourcesController.unsubscribe);

module.exports = router;
