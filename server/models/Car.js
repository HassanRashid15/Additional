const mongoose = require('mongoose');

const carSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Car name is required'],
    trim: true,
    maxlength: [100, 'Car name cannot exceed 100 characters']
  },
  brand: {
    type: String,
    required: [true, 'Car brand is required'],
    trim: true
  },
  model: {
    type: String,
    required: [true, 'Car model is required'],
    trim: true
  },
  year: {
    type: Number,
    required: [true, 'Car year is required'],
    min: [1900, 'Year must be after 1900'],
    max: [new Date().getFullYear() + 1, 'Year cannot be in the future']
  },
  category: {
    type: String,
    required: [true, 'Car category is required'],
    enum: ['Economy', 'Compact', 'Mid-size', 'Full-size', 'Luxury', 'SUV', 'Sports', 'Van'],
    default: 'Economy'
  },
  transmission: {
    type: String,
    required: [true, 'Transmission type is required'],
    enum: ['Manual', 'Automatic'],
    default: 'Automatic'
  },
  fuelType: {
    type: String,
    required: [true, 'Fuel type is required'],
    enum: ['Petrol', 'Diesel', 'Electric', 'Hybrid', 'Plug-in Hybrid'],
    default: 'Petrol'
  },
  seats: {
    type: Number,
    required: [true, 'Number of seats is required'],
    min: [1, 'Car must have at least 1 seat'],
    max: [15, 'Car cannot have more than 15 seats']
  },
  doors: {
    type: Number,
    required: [true, 'Number of doors is required'],
    min: [2, 'Car must have at least 2 doors'],
    max: [5, 'Car cannot have more than 5 doors']
  },
  pricePerDay: {
    type: Number,
    required: [true, 'Price per day is required'],
    min: [0, 'Price cannot be negative']
  },
  pricePerWeek: {
    type: Number,
    min: [0, 'Price cannot be negative']
  },
  pricePerMonth: {
    type: Number,
    min: [0, 'Price cannot be negative']
  },
  images: [{
    type: String,
    required: [true, 'At least one image is required']
  }],
  features: [{
    type: String,
    enum: [
      'Air Conditioning',
      'Bluetooth',
      'GPS Navigation',
      'Backup Camera',
      'Cruise Control',
      'USB Charging',
      'Heated Seats',
      'Leather Seats',
      'Sunroof',
      'All-Wheel Drive',
      'Apple CarPlay',
      'Android Auto',
      'WiFi Hotspot',
      'Child Seat',
      'Roof Rack'
    ]
  }],
  specifications: {
    engine: {
      type: String,
      trim: true
    },
    power: {
      type: String,
      trim: true
    },
    mileage: {
      type: Number,
      min: [0, 'Mileage cannot be negative']
    },
    color: {
      type: String,
      required: [true, 'Car color is required'],
      trim: true
    }
  },
  location: {
    address: {
      type: String,
      required: [true, 'Car location address is required']
    },
    city: {
      type: String,
      required: [true, 'City is required']
    },
    state: {
      type: String,
      required: [true, 'State is required']
    },
    zipCode: {
      type: String,
      required: [true, 'Zip code is required']
    },
    coordinates: {
      lat: Number,
      lng: Number
    }
  },
  availability: {
    type: Boolean,
    default: true
  },
  rating: {
    type: Number,
    default: 0,
    min: [0, 'Rating cannot be negative'],
    max: [5, 'Rating cannot exceed 5']
  },
  reviews: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5
    },
    comment: {
      type: String,
      trim: true,
      maxlength: [500, 'Review comment cannot exceed 500 characters']
    },
    date: {
      type: Date,
      default: Date.now
    }
  }],
  totalReviews: {
    type: Number,
    default: 0
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Car owner is required']
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for average rating
carSchema.virtual('averageRating').get(function() {
  if (this.reviews.length === 0) return 0;
  const sum = this.reviews.reduce((acc, review) => acc + review.rating, 0);
  return (sum / this.reviews.length).toFixed(1);
});

// Index for better query performance
carSchema.index({ category: 1, availability: 1 });
carSchema.index({ location: '2dsphere' });
carSchema.index({ pricePerDay: 1 });
carSchema.index({ rating: -1 });

// Pre-save middleware to update total reviews
carSchema.pre('save', function(next) {
  this.totalReviews = this.reviews.length;
  next();
});

module.exports = mongoose.model('Car', carSchema);
