const express = require('express');
const router = express.Router();
const {
  getEvents,
  getEvent,
  getEventsByRestaurant,
  getMyEvents,
  createEvent,
  updateEvent,
  deleteEvent,
  registerForEvent,
  unregisterFromEvent,
  getMyRegisteredEvents
} = require('../controllers/eventController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/', getEvents);
router.get('/registered', protect, authorize('customer'), getMyRegisteredEvents);
router.get('/my-events', protect, authorize('restaurant'), getMyEvents);
router.get('/restaurant/:restaurantId', getEventsByRestaurant);
router.get('/:id', getEvent);

router.post(
  '/',
  protect,
  authorize('restaurant'),
  upload.single('image'),
  createEvent
);

router.put(
  '/:id',
  protect,
  authorize('restaurant'),
  upload.single('image'),
  updateEvent
);

router.delete('/:id', protect, authorize('restaurant'), deleteEvent);

router.put('/:id/register', protect, authorize('customer'), registerForEvent);
router.put('/:id/unregister', protect, authorize('customer'), unregisterFromEvent);

module.exports = router;
