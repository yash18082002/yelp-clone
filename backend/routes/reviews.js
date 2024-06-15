const express = require('express');
const router = express.Router();
const {
  getRestaurantReviews,
  getCustomerReviews,
  getMyReviews,
  createReview,
  updateReview,
  deleteReview,
  reactToReview
} = require('../controllers/reviewController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/restaurant/:restaurantId', getRestaurantReviews);
router.get('/customer/:customerId', getCustomerReviews);
router.get('/my-reviews', protect, getMyReviews);

router.post(
  '/',
  protect,
  authorize('customer'),
  upload.array('images', 5),
  createReview
);

router.put(
  '/:id',
  protect,
  authorize('customer'),
  upload.array('images', 5),
  updateReview
);

router.delete('/:id', protect, authorize('customer'), deleteReview);
router.put('/:id/react', protect, reactToReview);

module.exports = router;
