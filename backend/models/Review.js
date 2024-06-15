const mongoose = require('mongoose');

const ReviewSchema = new mongoose.Schema({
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
  rating: {
    type: Number,
    required: [true, 'Please add a rating between 1 and 5'],
    min: 1,
    max: 5
  },
  comment: {
    type: String,
    required: [true, 'Please add a comment'],
    maxlength: [2000, 'Comment cannot be more than 2000 characters']
  },
  images: [String],
  helpful: {
    type: Number,
    default: 0
  },
  funny: {
    type: Number,
    default: 0
  },
  cool: {
    type: Number,
    default: 0
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Prevent user from submitting more than one review per restaurant
ReviewSchema.index({ customer: 1, restaurant: 1 }, { unique: true });

// Static method to get avg rating
ReviewSchema.statics.getAverageRating = async function(restaurantId) {
  const obj = await this.aggregate([
    { $match: { restaurant: restaurantId } },
    {
      $group: {
        _id: '$restaurant',
        averageRating: { $avg: '$rating' },
        totalReviews: { $sum: 1 }
      }
    }
  ]);

  try {
    await this.model('User').findByIdAndUpdate(restaurantId, {
      'restaurantInfo.averageRating': obj[0] ? Math.round(obj[0].averageRating * 10) / 10 : 0,
      'restaurantInfo.totalReviews': obj[0] ? obj[0].totalReviews : 0
    });
  } catch (err) {
    console.error(err);
  }
};

// Call getAverageRating after save
ReviewSchema.post('save', async function() {
  await this.constructor.getAverageRating(this.restaurant);
});

// Call getAverageRating after remove
ReviewSchema.post('remove', async function() {
  await this.constructor.getAverageRating(this.restaurant);
});

module.exports = mongoose.model('Review', ReviewSchema);
