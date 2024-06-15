const express = require('express');
const router = express.Router();
const {
  createOrder,
  getMyOrders,
  getRestaurantOrders,
  getOrder,
  updateOrderStatus,
  cancelOrder
} = require('../controllers/orderController');
const { protect, authorize } = require('../middleware/auth');

router.post('/', protect, authorize('customer'), createOrder);
router.get('/my-orders', protect, authorize('customer'), getMyOrders);
router.get('/restaurant-orders', protect, authorize('restaurant'), getRestaurantOrders);
router.get('/:id', protect, getOrder);
router.put('/:id/status', protect, authorize('restaurant'), updateOrderStatus);
router.put('/:id/cancel', protect, authorize('customer'), cancelOrder);

module.exports = router;
