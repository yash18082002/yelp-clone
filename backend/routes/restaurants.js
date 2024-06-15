const express = require('express');
const router = express.Router();
const {
  getRestaurants,
  getRestaurant,
  updateRestaurantProfile,
  uploadRestaurantImages,
  searchByDish
} = require('../controllers/restaurantController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/', getRestaurants);
router.get('/search/dishes', searchByDish);
router.get('/:id', getRestaurant);

router.put('/profile', protect, authorize('restaurant'), updateRestaurantProfile);
router.put(
  '/images',
  protect,
  authorize('restaurant'),
  upload.array('images', 10),
  uploadRestaurantImages
);

module.exports = router;
