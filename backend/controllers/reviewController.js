const Review = require('../models/Review');
const User = require('../models/User');

// @desc    Get reviews for a restaurant
// @route   GET /api/reviews/restaurant/:restaurantId
// @access  Public
exports.getRestaurantReviews = async (req, res) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const startIndex = (page - 1) * limit;

    const total = await Review.countDocuments({ restaurant: req.params.restaurantId });
    
    const reviews = await Review.find({ restaurant: req.params.restaurantId })
      .populate('customer', 'name profilePicture city state yelpingSince')
      .sort({ createdAt: -1 })
      .skip(startIndex)
      .limit(limit);

    res.status(200).json({
      success: true,
      count: reviews.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      data: reviews
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get reviews by a customer
// @route   GET /api/reviews/customer/:customerId
// @access  Public
exports.getCustomerReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ customer: req.params.customerId })
      .populate('restaurant', 'name restaurantInfo profilePicture')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: reviews.length,
      data: reviews
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get my reviews
// @route   GET /api/reviews/my-reviews
// @access  Private
exports.getMyReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ customer: req.user.id })
      .populate('restaurant', 'name restaurantInfo profilePicture')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: reviews.length,
      data: reviews
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Create review
// @route   POST /api/reviews
// @access  Private (Customer only)
exports.createReview = async (req, res) => {
  try {
    const { restaurantId, rating, comment } = req.body;

    // Check if restaurant exists
    const restaurant = await User.findOne({
      _id: restaurantId,
      role: 'restaurant'
    });

    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message: 'Restaurant not found'
      });
    }

    // Check if user already reviewed this restaurant
    const existingReview = await Review.findOne({
      customer: req.user.id,
      restaurant: restaurantId
    });

    if (existingReview) {
      return res.status(400).json({
        success: false,
        message: 'You have already reviewed this restaurant'
      });
    }

    const review = await Review.create({
      customer: req.user.id,
      restaurant: restaurantId,
      rating,
      comment,
      images: req.files ? req.files.map(file => file.filename) : []
    });

    await review.populate('customer', 'name profilePicture city state');

    res.status(201).json({
      success: true,
      data: review
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Update review
// @route   PUT /api/reviews/:id
// @access  Private (Customer only)
exports.updateReview = async (req, res) => {
  try {
    let review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Review not found'
      });
    }

    if (review.customer.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this review'
      });
    }

    const { rating, comment } = req.body;

    if (rating) review.rating = rating;
    if (comment) review.comment = comment;

    if (req.files && req.files.length > 0) {
      review.images = [...review.images, ...req.files.map(file => file.filename)];
    }

    await review.save();
    await review.populate('customer', 'name profilePicture city state');

    res.status(200).json({
      success: true,
      data: review
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Delete review
// @route   DELETE /api/reviews/:id
// @access  Private (Customer only)
exports.deleteReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Review not found'
      });
    }

    if (review.customer.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this review'
      });
    }

    await review.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Review deleted successfully'
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    React to review (helpful, funny, cool)
// @route   PUT /api/reviews/:id/react
// @access  Private
exports.reactToReview = async (req, res) => {
  try {
    const { reaction } = req.body;

    if (!['helpful', 'funny', 'cool'].includes(reaction)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid reaction type'
      });
    }

    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Review not found'
      });
    }

    review[reaction] += 1;
    await review.save();

    res.status(200).json({
      success: true,
      data: review
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};
