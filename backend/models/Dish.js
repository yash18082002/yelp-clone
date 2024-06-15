const mongoose = require('mongoose');

const DishSchema = new mongoose.Schema({
  restaurant: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  name: {
    type: String,
    required: [true, 'Please add a dish name'],
    trim: true,
    maxlength: [100, 'Dish name cannot be more than 100 characters']
  },
  description: {
    type: String,
    maxlength: [500, 'Description cannot be more than 500 characters']
  },
  price: {
    type: Number,
    required: [true, 'Please add a price']
  },
  category: {
    type: String,
    enum: ['Appetizer', 'Salads', 'Main Course', 'Desserts', 'Beverages'],
    required: [true, 'Please select a category']
  },
  mainIngredients: {
    type: String
  },
  images: [String],
  isAvailable: {
    type: Boolean,
    default: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Dish', DishSchema);
