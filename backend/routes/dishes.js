const express = require('express');
const router = express.Router();
const {
  getDishesByRestaurant,
  getMyDishes,
  getDish,
  createDish,
  updateDish,
  deleteDish,
  deleteDishImage
} = require('../controllers/dishController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/restaurant/:restaurantId', getDishesByRestaurant);
router.get('/my-dishes', protect, authorize('restaurant'), getMyDishes);
router.get('/:id', getDish);

router.post(
  '/',
  protect,
  authorize('restaurant'),
  upload.array('images', 5),
  createDish
);

router.put(
  '/:id',
  protect,
  authorize('restaurant'),
  upload.array('images', 5),
  updateDish
);

router.delete('/:id', protect, authorize('restaurant'), deleteDish);
router.delete('/:id/images/:imageIndex', protect, authorize('restaurant'), deleteDishImage);

module.exports = router;
