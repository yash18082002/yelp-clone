const Order = require('../models/Order');
const Dish = require('../models/Dish');

// @desc    Create new order
// @route   POST /api/orders
// @access  Private (Customer only)
exports.createOrder = async (req, res) => {
  try {
    const { restaurantId, items, deliveryMethod, deliveryAddress, specialInstructions } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please add items to your order'
      });
    }

    // Validate items and calculate total
    let totalAmount = 0;
    const orderItems = [];

    for (const item of items) {
      const dish = await Dish.findById(item.dishId);
      if (!dish) {
        return res.status(404).json({
          success: false,
          message: `Dish not found: ${item.dishId}`
        });
      }

      if (dish.restaurant.toString() !== restaurantId) {
        return res.status(400).json({
          success: false,
          message: 'All items must be from the same restaurant'
        });
      }

      orderItems.push({
        dish: dish._id,
        name: dish.name,
        price: dish.price,
        quantity: item.quantity
      });

      totalAmount += dish.price * item.quantity;
    }

    const order = await Order.create({
      customer: req.user.id,
      restaurant: restaurantId,
      items: orderItems,
      totalAmount,
      deliveryMethod,
      deliveryAddress,
      specialInstructions
    });

    await order.populate([
      { path: 'restaurant', select: 'name restaurantInfo' },
      { path: 'items.dish', select: 'name price images' }
    ]);

    res.status(201).json({
      success: true,
      data: order
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get customer orders
// @route   GET /api/orders/my-orders
// @access  Private (Customer only)
exports.getMyOrders = async (req, res) => {
  try {
    const { status } = req.query;
    let query = { customer: req.user.id };

    if (status) {
      query.status = status;
    }

    const orders = await Order.find(query)
      .populate('restaurant', 'name restaurantInfo profilePicture')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: orders.length,
      data: orders
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get restaurant orders
// @route   GET /api/orders/restaurant-orders
// @access  Private (Restaurant only)
exports.getRestaurantOrders = async (req, res) => {
  try {
    const { status, filter } = req.query;
    let query = { restaurant: req.user.id };

    // Filter by specific status
    if (status) {
      query.status = status;
    }

    // Filter by category (New, Delivered, Cancelled)
    if (filter === 'new') {
      query.status = { $in: ['Order Received', 'Preparing', 'On the way', 'Pick up Ready'] };
    } else if (filter === 'delivered') {
      query.status = { $in: ['Delivered', 'Picked up'] };
    } else if (filter === 'cancelled') {
      query.status = 'Cancelled';
    }

    const orders = await Order.find(query)
      .populate('customer', 'name email phone profilePicture')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: orders.length,
      data: orders
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get single order
// @route   GET /api/orders/:id
// @access  Private
exports.getOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('customer', 'name email phone profilePicture city state')
      .populate('restaurant', 'name restaurantInfo profilePicture')
      .populate('items.dish', 'name price images');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Check authorization
    if (
      order.customer._id.toString() !== req.user.id &&
      order.restaurant._id.toString() !== req.user.id
    ) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this order'
      });
    }

    res.status(200).json({
      success: true,
      data: order
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Update order status
// @route   PUT /api/orders/:id/status
// @access  Private (Restaurant only)
exports.updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const validStatuses = [
      'Order Received',
      'Preparing',
      'On the way',
      'Delivered',
      'Pick up Ready',
      'Picked up',
      'Cancelled'
    ];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status'
      });
    }

    let order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Only restaurant can update order status
    if (order.restaurant.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this order'
      });
    }

    order.status = status;
    order.updatedAt = Date.now();
    await order.save();

    await order.populate([
      { path: 'customer', select: 'name email' },
      { path: 'restaurant', select: 'name' }
    ]);

    res.status(200).json({
      success: true,
      data: order
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Cancel order (Customer)
// @route   PUT /api/orders/:id/cancel
// @access  Private (Customer only)
exports.cancelOrder = async (req, res) => {
  try {
    let order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    if (order.customer.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }

    // Can only cancel if not yet preparing
    if (order.status !== 'Order Received') {
      return res.status(400).json({
        success: false,
        message: 'Cannot cancel order that is already being prepared'
      });
    }

    order.status = 'Cancelled';
    order.updatedAt = Date.now();
    await order.save();

    res.status(200).json({
      success: true,
      data: order
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};
