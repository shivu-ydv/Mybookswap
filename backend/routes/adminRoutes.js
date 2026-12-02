const router = require('express').Router();
const controller = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');
router.use(protect, authorize('admin'));
router.get('/stats', controller.stats);
router.get('/users', controller.users);
router.patch('/users/:id/block', controller.setBlocked);
module.exports = router;
