const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User is required']
  },
  car: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Car',
    required: [true, 'Car is required']
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Car owner is required']
  },
  pickupLocation: {
    address: {
      type: String,
      required: [true, 'Pickup address is required']
    },
    city: {
      type: String,
      required: [true, 'Pickup city is required']
    },
    state: {
      type: String,
      required: [true, 'Pickup state is required']
    },
    zipCode: {
      type: String,
      required: [true, 'Pickup zip code is required']
    },
    coordinates: {
      lat: Number,
      lng: Number
    }
  },
  dropoffLocation: {
    address: {
      type: String,
      required: [true, 'Dropoff address is required']
    },
    city: {
      type: String,
      required: [true, 'Dropoff city is required']
    },
    state: {
      type: String,
      required: [true, 'Dropoff state is required']
    },
    zipCode: {
      type: String,
      required: [true, 'Dropoff zip code is required']
    },
    coordinates: {
      lat: Number,
      lng: Number
    }
  },
  pickupDate: {
    type: Date,
    required: [true, 'Pickup date is required']
  },
  dropoffDate: {
    type: Date,
    required: [true, 'Dropoff date is required']
  },
  pickupTime: {
    type: String,
    required: [true, 'Pickup time is required'],
    match: [/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Please enter a valid time in HH:MM format']
  },
  dropoffTime: {
    type: String,
    required: [true, 'Dropoff time is required'],
    match: [/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Please enter a valid time in HH:MM format']
  },
  duration: {
    days: {
      type: Number,
      required: true,
      min: [1, 'Booking must be at least 1 day']
    },
    hours: {
      type: Number,
      default: 0
    }
  },
  pricing: {
    pricePerDay: {
      type: Number,
      required: [true, 'Price per day is required'],
      min: [0, 'Price cannot be negative']
    },
    subtotal: {
      type: Number,
      required: [true, 'Subtotal is required'],
      min: [0, 'Subtotal cannot be negative']
    },
    taxes: {
      type: Number,
      default: 0,
      min: [0, 'Taxes cannot be negative']
    },
    fees: {
      type: Number,
      default: 0,
      min: [0, 'Fees cannot be negative']
    },
    insurance: {
      type: Number,
      default: 0,
      min: [0, 'Insurance cost cannot be negative']
    },
    total: {
      type: Number,
      required: [true, 'Total amount is required'],
      min: [0, 'Total cannot be negative']
    }
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'active', 'completed', 'cancelled', 'rejected'],
    default: 'pending'
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'failed', 'refunded'],
    default: 'pending'
  },
  paymentMethod: {
    type: {
      type: String,
      enum: ['credit_card', 'debit_card', 'paypal'],
      required: true
    },
    cardNumber: {
      type: String,
      required: function() { return this.type !== 'paypal'; }
    },
    cardHolderName: {
      type: String,
      required: function() { return this.type !== 'paypal'; }
    }
  },
  insurance: {
    type: {
      type: String,
      enum: ['basic', 'premium', 'none'],
      default: 'none'
    },
    provider: String,
    policyNumber: String,
    coverage: {
      type: Number,
      min: [0, 'Coverage cannot be negative']
    }
  },
  additionalServices: [{
    name: {
      type: String,
      required: true
    },
    description: String,
    price: {
      type: Number,
      required: true,
      min: [0, 'Price cannot be negative']
    }
  }],
  specialRequests: {
    type: String,
    trim: true,
    maxlength: [500, 'Special requests cannot exceed 500 characters']
  },
  cancellationReason: {
    type: String,
    trim: true,
    maxlength: [200, 'Cancellation reason cannot exceed 200 characters']
  },
  cancellationPolicy: {
    type: String,
    enum: ['flexible', 'moderate', 'strict'],
    default: 'moderate'
  },
  refundAmount: {
    type: Number,
    default: 0,
    min: [0, 'Refund amount cannot be negative']
  },
  actualPickupDate: {
    type: Date
  },
  actualDropoffDate: {
    type: Date
  },
  mileageAtPickup: {
    type: Number,
    min: [0, 'Mileage cannot be negative']
  },
  mileageAtDropoff: {
    type: Number,
    min: [0, 'Mileage cannot be negative']
  },
  fuelLevelAtPickup: {
    type: String,
    enum: ['empty', 'quarter', 'half', 'three-quarter', 'full'],
    default: 'full'
  },
  fuelLevelAtDropoff: {
    type: String,
    enum: ['empty', 'quarter', 'half', 'three-quarter', 'full']
  },
  damageReport: {
    hasDamage: {
      type: Boolean,
      default: false
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Damage description cannot exceed 500 characters']
    },
    images: [String],
    estimatedCost: {
      type: Number,
      min: [0, 'Estimated cost cannot be negative']
    }
  },
  review: {
    rating: {
      type: Number,
      min: [1, 'Rating must be at least 1'],
      max: [5, 'Rating cannot exceed 5']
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
  },
  communication: [{
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: [1000, 'Message cannot exceed 1000 characters']
    },
    timestamp: {
      type: Date,
      default: Date.now
    },
    isRead: {
      type: Boolean,
      default: false
    }
  }]
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for booking duration in hours
bookingSchema.virtual('durationInHours').get(function() {
  if (!this.pickupDate || !this.dropoffDate) return 0;
  const diffTime = Math.abs(this.dropoffDate - this.pickupDate);
  const diffHours = Math.ceil(diffTime / (1000 * 60 * 60));
  return diffHours;
});

// Virtual for is active booking
bookingSchema.virtual('isActive').get(function() {
  if (this.status !== 'confirmed') return false;
  const now = new Date();
  const pickupDateTime = new Date(this.pickupDate);
  const dropoffDateTime = new Date(this.dropoffDate);
  return now >= pickupDateTime && now <= dropoffDateTime;
});

// Virtual for is upcoming booking
bookingSchema.virtual('isUpcoming').get(function() {
  if (this.status !== 'confirmed') return false;
  const now = new Date();
  const pickupDateTime = new Date(this.pickupDate);
  return now < pickupDateTime;
});

// Index for better query performance
bookingSchema.index({ user: 1, status: 1 });
bookingSchema.index({ car: 1, status: 1 });
bookingSchema.index({ owner: 1, status: 1 });
bookingSchema.index({ pickupDate: 1, dropoffDate: 1 });
bookingSchema.index({ status: 1, paymentStatus: 1 });

// Pre-save middleware to calculate duration
bookingSchema.pre('save', function(next) {
  if (this.pickupDate && this.dropoffDate) {
    const diffTime = Math.abs(this.dropoffDate - this.pickupDate);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    this.duration.days = diffDays;
  }
  next();
});

// Instance method to check if booking can be cancelled
bookingSchema.methods.canBeCancelled = function() {
  if (this.status === 'cancelled' || this.status === 'completed') return false;
  
  const now = new Date();
  const pickupDateTime = new Date(this.pickupDate);
  const hoursUntilPickup = (pickupDateTime - now) / (1000 * 60 * 60);
  
  // Can cancel up to 24 hours before pickup
  return hoursUntilPickup > 24;
};

// Instance method to calculate refund amount
bookingSchema.methods.calculateRefund = function() {
  if (this.status !== 'cancelled') return 0;
  
  const now = new Date();
  const pickupDateTime = new Date(this.pickupDate);
  const hoursUntilPickup = (pickupDateTime - now) / (1000 * 60 * 60);
  
  let refundPercentage = 0;
  
  if (hoursUntilPickup > 48) {
    refundPercentage = 0.9; // 90% refund if cancelled more than 48 hours before
  } else if (hoursUntilPickup > 24) {
    refundPercentage = 0.5; // 50% refund if cancelled 24-48 hours before
  } else {
    refundPercentage = 0; // No refund if cancelled less than 24 hours before
  }
  
  return this.pricing.total * refundPercentage;
};

module.exports = mongoose.model('Booking', bookingSchema);
