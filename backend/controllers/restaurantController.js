const User = require('../models/User');
const Dish = require('../models/Dish');

// @desc    Get all restaurants
// @route   GET /api/restaurants
// @access  Public
exports.getRestaurants = async (req, res) => {
  try {
    let query = { role: 'restaurant' };

    // Search by name or cuisine
    if (req.query.search) {
      const searchRegex = new RegExp(req.query.search, 'i');
      query.$or = [
        { name: searchRegex },
        { 'restaurantInfo.cuisine': searchRegex }
      ];
    }

    // Filter by location/city
    if (req.query.city) {
      query['restaurantInfo.location.city'] = new RegExp(req.query.city, 'i');
    }

    // Filter by delivery method
    if (req.query.curbsidePickup === 'true') {
      query['restaurantInfo.deliveryMethods.curbsidePickup'] = true;
    }
    if (req.query.dineIn === 'true') {
      query['restaurantInfo.deliveryMethods.dineIn'] = true;
    }
    if (req.query.yelpDelivery === 'true') {
      query['restaurantInfo.deliveryMethods.yelpDelivery'] = true;
    }

    // Filter by price range
    if (req.query.priceRange) {
      query['restaurantInfo.priceRange'] = req.query.priceRange;
    }

    // Pagination
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const startIndex = (page - 1) * limit;

    const total = await User.countDocuments(query);
    const restaurants = await User.find(query)
      .select('-password')
      .skip(startIndex)
      .limit(limit)
      .sort({ 'restaurantInfo.averageRating': -1 });

    res.status(200).json({
      success: true,
      count: restaurants.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      data: restaurants
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get single restaurant
// @route   GET /api/restaurants/:id
// @access  Public
exports.getRestaurant = async (req, res) => {
  try {
    const restaurant = await User.findOne({
      _id: req.params.id,
      role: 'restaurant'
    }).select('-password');

    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message: 'Restaurant not found'
      });
    }

    // Get restaurant dishes
    const dishes = await Dish.find({ restaurant: req.params.id });

    res.status(200).json({
      success: true,
      data: {
        ...restaurant.toObject(),
        dishes
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Update restaurant profile
// @route   PUT /api/restaurants/profile
// @access  Private (Restaurant only)
exports.updateRestaurantProfile = async (req, res) => {
  try {
    const {
      name,
      description,
      location,
      phone,
      website,
      cuisine,
      priceRange,
      hours,
      deliveryMethods
    } = req.body;

    const updateData = {};
    
    if (name) updateData.name = name;
    if (description) updateData['restaurantInfo.description'] = description;
    if (location) {
      if (location.address) updateData['restaurantInfo.location.address'] = location.address;
      if (location.city) updateData['restaurantInfo.location.city'] = location.city;
      if (location.state) updateData['restaurantInfo.location.state'] = location.state;
      if (location.zipCode) updateData['restaurantInfo.location.zipCode'] = location.zipCode;
      if (location.country) updateData['restaurantInfo.location.country'] = location.country;
      if (location.coordinates) updateData['restaurantInfo.location.coordinates'] = location.coordinates;
    }
    if (phone) updateData['restaurantInfo.phone'] = phone;
    if (website) updateData['restaurantInfo.website'] = website;
    if (cuisine) updateData['restaurantInfo.cuisine'] = cuisine;
    if (priceRange) updateData['restaurantInfo.priceRange'] = priceRange;
    if (hours) updateData['restaurantInfo.hours'] = hours;
    if (deliveryMethods) updateData['restaurantInfo.deliveryMethods'] = deliveryMethods;

    const restaurant = await User.findByIdAndUpdate(
      req.user.id,
      updateData,
      { new: true, runValidators: true }
    ).select('-password');

    res.status(200).json({
      success: true,
      data: restaurant
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Upload restaurant images
// @route   PUT /api/restaurants/images
// @access  Private (Restaurant only)
exports.uploadRestaurantImages = async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please upload files'
      });
    }

    const imageFilenames = req.files.map(file => file.filename);

    const restaurant = await User.findById(req.user.id);
    restaurant.restaurantInfo.images = [
      ...restaurant.restaurantInfo.images,
      ...imageFilenames
    ];
    await restaurant.save();

    res.status(200).json({
      success: true,
      data: restaurant.restaurantInfo.images
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Search restaurants by dish name
// @route   GET /api/restaurants/search/dishes
// @access  Public
exports.searchByDish = async (req, res) => {
  try {
    const { dishName } = req.query;

    if (!dishName) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a dish name to search'
      });
    }

    const dishes = await Dish.find({
      name: new RegExp(dishName, 'i')
    }).populate('restaurant', 'name restaurantInfo profilePicture');

    // Get unique restaurants
    const restaurantMap = new Map();
    dishes.forEach(dish => {
      if (dish.restaurant && !restaurantMap.has(dish.restaurant._id.toString())) {
        restaurantMap.set(dish.restaurant._id.toString(), dish.restaurant);
      }
    });

    const restaurants = Array.from(restaurantMap.values());

    res.status(200).json({
      success: true,
      count: restaurants.length,
      data: restaurants
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};
