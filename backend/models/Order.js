const mongoose = require('mongoose');

const OrderItemSchema = new mongoose.Schema({
  dish: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Dish',
    required: true
  },
  name: String,
  price: Number,
  quantity: {
    type: Number,
    required: true,
    min: 1
  }
});

const OrderSchema = new mongoose.Schema({
  customer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  restaurant: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  items: [OrderItemSchema],
  totalAmount: {
    type: Number,
    required: true
  },
  deliveryMethod: {
    type: String,
    enum: ['Pickup', 'Dine In', 'Delivery'],
    required: true
  },
  deliveryAddress: {
    address: String,
    city: String,
    state: String,
    zipCode: String
  },
  status: {
    type: String,
    enum: [
      'Order Received',
      'Preparing',
      'On the way',
      'Delivered',
      'Pick up Ready',
      'Picked up',
      'Cancelled'
    ],
    default: 'Order Received'
  },
  specialInstructions: String,
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

OrderSchema.pre('save', async function() {
  this.updatedAt = Date.now();
});

module.exports = mongoose.model('Order', OrderSchema);
