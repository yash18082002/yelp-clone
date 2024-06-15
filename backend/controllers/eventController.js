const Event = require('../models/Event');

// @desc    Get all upcoming events
// @route   GET /api/events
// @access  Public
exports.getEvents = async (req, res) => {
  try {
    const { search } = req.query;
    let query = { date: { $gte: new Date() } };

    if (search) {
      query.name = new RegExp(search, 'i');
    }

    const events = await Event.find(query)
      .populate('restaurant', 'name restaurantInfo profilePicture')
      .sort({ date: 1 });

    res.status(200).json({
      success: true,
      count: events.length,
      data: events
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get single event
// @route   GET /api/events/:id
// @access  Public
exports.getEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id)
      .populate('restaurant', 'name restaurantInfo profilePicture')
      .populate('registeredUsers', 'name profilePicture city state');

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }

    res.status(200).json({
      success: true,
      data: event
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get events by restaurant
// @route   GET /api/events/restaurant/:restaurantId
// @access  Public
exports.getEventsByRestaurant = async (req, res) => {
  try {
    const events = await Event.find({ restaurant: req.params.restaurantId })
      .populate('registeredUsers', 'name profilePicture')
      .sort({ date: 1 });

    res.status(200).json({
      success: true,
      count: events.length,
      data: events
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get my events (restaurant owner)
// @route   GET /api/events/my-events
// @access  Private (Restaurant only)
exports.getMyEvents = async (req, res) => {
  try {
    const events = await Event.find({ restaurant: req.user.id })
      .populate('registeredUsers', 'name profilePicture email')
      .sort({ date: 1 });

    res.status(200).json({
      success: true,
      count: events.length,
      data: events
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Create event
// @route   POST /api/events
// @access  Private (Restaurant only)
exports.createEvent = async (req, res) => {
  try {
    const { name, description, date, time, location, hashtags, maxCapacity } = req.body;

    const event = await Event.create({
      restaurant: req.user.id,
      name,
      description,
      date,
      time,
      location,
      hashtags: hashtags ? hashtags.split(',').map(tag => tag.trim()) : [],
      maxCapacity,
      image: req.file ? req.file.filename : null
    });

    await event.populate('restaurant', 'name restaurantInfo');

    res.status(201).json({
      success: true,
      data: event
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Update event
// @route   PUT /api/events/:id
// @access  Private (Restaurant only)
exports.updateEvent = async (req, res) => {
  try {
    let event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }

    if (event.restaurant.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this event'
      });
    }

    const { name, description, date, time, location, hashtags, maxCapacity } = req.body;

    const updateData = {};
    if (name) updateData.name = name;
    if (description) updateData.description = description;
    if (date) updateData.date = date;
    if (time) updateData.time = time;
    if (location) updateData.location = location;
    if (hashtags) updateData.hashtags = hashtags.split(',').map(tag => tag.trim());
    if (maxCapacity) updateData.maxCapacity = maxCapacity;
    if (req.file) updateData.image = req.file.filename;

    event = await Event.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true
    }).populate('restaurant', 'name restaurantInfo');

    res.status(200).json({
      success: true,
      data: event
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Delete event
// @route   DELETE /api/events/:id
// @access  Private (Restaurant only)
exports.deleteEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }

    if (event.restaurant.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this event'
      });
    }

    await event.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Event deleted successfully'
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Register for event
// @route   PUT /api/events/:id/register
// @access  Private (Customer only)
exports.registerForEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }

    // Check if event is full
    if (event.maxCapacity && event.registeredUsers.length >= event.maxCapacity) {
      return res.status(400).json({
        success: false,
        message: 'Event is at full capacity'
      });
    }

    // Check if already registered
    if (event.registeredUsers.includes(req.user.id)) {
      return res.status(400).json({
        success: false,
        message: 'Already registered for this event'
      });
    }

    event.registeredUsers.push(req.user.id);
    await event.save();

    await event.populate('registeredUsers', 'name profilePicture');

    res.status(200).json({
      success: true,
      data: event
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Unregister from event
// @route   PUT /api/events/:id/unregister
// @access  Private (Customer only)
exports.unregisterFromEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }

    if (!event.registeredUsers.includes(req.user.id)) {
      return res.status(400).json({
        success: false,
        message: 'Not registered for this event'
      });
    }

    event.registeredUsers = event.registeredUsers.filter(
      userId => userId.toString() !== req.user.id
    );
    await event.save();

    res.status(200).json({
      success: true,
      message: 'Unregistered from event successfully'
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get my registered events
// @route   GET /api/events/registered
// @access  Private (Customer only)
exports.getMyRegisteredEvents = async (req, res) => {
  try {
    const events = await Event.find({
      registeredUsers: req.user.id,
      date: { $gte: new Date() }
    })
      .populate('restaurant', 'name restaurantInfo profilePicture')
      .sort({ date: 1 });

    res.status(200).json({
      success: true,
      count: events.length,
      data: events
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};
