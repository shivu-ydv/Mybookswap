const router = require('express').Router();
const controller = require('../controllers/wishlistController');
const { protect } = require('../middleware/auth');
router.use(protect);
router.get('/', controller.list);
router.post('/', controller.create);
router.delete('/:id', controller.remove);
module.exports = router;
