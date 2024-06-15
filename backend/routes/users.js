const express = require('express');
const router = express.Router();
const {
  getUserProfile,
  updateProfile,
  uploadProfilePicture,
  addToFavorites,
  removeFromFavorites,
  getFavorites
} = require('../controllers/userController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/favorites', protect, getFavorites);
router.get('/:id', getUserProfile);

router.put('/profile', protect, updateProfile);
router.put('/profile/picture', protect, upload.single('profilePicture'), uploadProfilePicture);

router.put('/favorites/:restaurantId', protect, authorize('customer'), addToFavorites);
router.delete('/favorites/:restaurantId', protect, authorize('customer'), removeFromFavorites);

module.exports = router;
