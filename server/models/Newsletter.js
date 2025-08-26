const mongoose = require('mongoose');

const newsletterSchema = new mongoose.Schema({
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [
      /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
      'Please enter a valid email address'
    ]
  },
  firstName: {
    type: String,
    trim: true,
    maxlength: [50, 'First name cannot exceed 50 characters']
  },
  lastName: {
    type: String,
    trim: true,
    maxlength: [50, 'Last name cannot exceed 50 characters']
  },
  isSubscribed: {
    type: Boolean,
    default: true
  },
  preferences: {
    promotions: {
      type: Boolean,
      default: true
    },
    updates: {
      type: Boolean,
      default: true
    },
    newsletter: {
      type: Boolean,
      default: true
    }
  },
  source: {
    type: String,
    enum: ['homepage', 'contact', 'footer', 'popup', 'other'],
    default: 'homepage'
  },
  ipAddress: String,
  userAgent: String,
  subscribedAt: {
    type: Date,
    default: Date.now
  },
  unsubscribedAt: Date,
  lastEmailSent: Date,
  emailCount: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Index for better query performance
newsletterSchema.index({ email: 1 });
newsletterSchema.index({ isSubscribed: 1 });
newsletterSchema.index({ subscribedAt: -1 });

// Virtual for full name
newsletterSchema.virtual('fullName').get(function() {
  if (this.firstName && this.lastName) {
    return `${this.firstName} ${this.lastName}`;
  }
  return this.firstName || this.lastName || '';
});

// Pre-save middleware to ensure email is lowercase
newsletterSchema.pre('save', function(next) {
  if (this.email) {
    this.email = this.email.toLowerCase();
  }
  next();
});

// Instance method to unsubscribe
newsletterSchema.methods.unsubscribe = function() {
  this.isSubscribed = false;
  this.unsubscribedAt = new Date();
  return this.save();
};

// Instance method to resubscribe
newsletterSchema.methods.resubscribe = function() {
  this.isSubscribed = true;
  this.unsubscribedAt = undefined;
  return this.save();
};

module.exports = mongoose.model('Newsletter', newsletterSchema);
