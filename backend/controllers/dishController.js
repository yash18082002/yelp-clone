const Dish = require('../models/Dish');

// @desc    Get all dishes for a restaurant
// @route   GET /api/dishes/restaurant/:restaurantId
// @access  Public
exports.getDishesByRestaurant = async (req, res) => {
  try {
    const dishes = await Dish.find({ restaurant: req.params.restaurantId })
      .sort({ category: 1, name: 1 });

    res.status(200).json({
      success: true,
      count: dishes.length,
      data: dishes
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get my dishes (restaurant owner)
// @route   GET /api/dishes/my-dishes
// @access  Private (Restaurant only)
exports.getMyDishes = async (req, res) => {
  try {
    const dishes = await Dish.find({ restaurant: req.user.id })
      .sort({ category: 1, name: 1 });

    res.status(200).json({
      success: true,
      count: dishes.length,
      data: dishes
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get single dish
// @route   GET /api/dishes/:id
// @access  Public
exports.getDish = async (req, res) => {
  try {
    const dish = await Dish.findById(req.params.id)
      .populate('restaurant', 'name restaurantInfo');

    if (!dish) {
      return res.status(404).json({
        success: false,
        message: 'Dish not found'
      });
    }

    res.status(200).json({
      success: true,
      data: dish
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Create new dish
// @route   POST /api/dishes
// @access  Private (Restaurant only)
exports.createDish = async (req, res) => {
  try {
    const { name, description, price, category, mainIngredients } = req.body;

    const dish = await Dish.create({
      restaurant: req.user.id,
      name,
      description,
      price,
      category,
      mainIngredients,
      images: req.files ? req.files.map(file => file.filename) : []
    });

    res.status(201).json({
      success: true,
      data: dish
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Update dish
// @route   PUT /api/dishes/:id
// @access  Private (Restaurant only)
exports.updateDish = async (req, res) => {
  try {
    let dish = await Dish.findById(req.params.id);

    if (!dish) {
      return res.status(404).json({
        success: false,
        message: 'Dish not found'
      });
    }

    // Make sure user owns the dish
    if (dish.restaurant.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this dish'
      });
    }

    const { name, description, price, category, mainIngredients, isAvailable } = req.body;

    const updateData = {};
    if (name) updateData.name = name;
    if (description !== undefined) updateData.description = description;
    if (price) updateData.price = price;
    if (category) updateData.category = category;
    if (mainIngredients !== undefined) updateData.mainIngredients = mainIngredients;
    if (isAvailable !== undefined) updateData.isAvailable = isAvailable;

    // Add new images if uploaded
    if (req.files && req.files.length > 0) {
      updateData.images = [...dish.images, ...req.files.map(file => file.filename)];
    }

    dish = await Dish.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true
    });

    res.status(200).json({
      success: true,
      data: dish
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Delete dish
// @route   DELETE /api/dishes/:id
// @access  Private (Restaurant only)
exports.deleteDish = async (req, res) => {
  try {
    const dish = await Dish.findById(req.params.id);

    if (!dish) {
      return res.status(404).json({
        success: false,
        message: 'Dish not found'
      });
    }

    // Make sure user owns the dish
    if (dish.restaurant.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this dish'
      });
    }

    await dish.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Dish deleted successfully'
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Delete dish image
// @route   DELETE /api/dishes/:id/images/:imageIndex
// @access  Private (Restaurant only)
exports.deleteDishImage = async (req, res) => {
  try {
    const dish = await Dish.findById(req.params.id);

    if (!dish) {
      return res.status(404).json({
        success: false,
        message: 'Dish not found'
      });
    }

    if (dish.restaurant.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }

    const imageIndex = parseInt(req.params.imageIndex);
    if (imageIndex < 0 || imageIndex >= dish.images.length) {
      return res.status(400).json({
        success: false,
        message: 'Invalid image index'
      });
    }

    dish.images.splice(imageIndex, 1);
    await dish.save();

    res.status(200).json({
      success: true,
      data: dish
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};
