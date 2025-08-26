const express = require('express');
const router = express.Router();
const Booking = require('../models/Booking');
const Car = require('../models/Car');
const { body, validationResult } = require('express-validator');

// Create a new booking
router.post('/', [
  body('carId').isMongoId().withMessage('Valid car ID is required'),
  body('pickupDate').isISO8601().withMessage('Valid pickup date is required'),
  body('dropoffDate').isISO8601().withMessage('Valid dropoff date is required'),
  body('pickupTime').matches(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/).withMessage('Valid pickup time is required'),
  body('dropoffTime').matches(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/).withMessage('Valid dropoff time is required'),
  body('pickupLocation.address').notEmpty().withMessage('Pickup address is required'),
  body('pickupLocation.city').notEmpty().withMessage('Pickup city is required'),
  body('pickupLocation.state').notEmpty().withMessage('Pickup state is required'),
  body('pickupLocation.zipCode').notEmpty().withMessage('Pickup zip code is required'),
  body('dropoffLocation.address').notEmpty().withMessage('Dropoff address is required'),
  body('dropoffLocation.city').notEmpty().withMessage('Dropoff city is required'),
  body('dropoffLocation.state').notEmpty().withMessage('Dropoff state is required'),
  body('dropoffLocation.zipCode').notEmpty().withMessage('Dropoff zip code is required'),
  body('paymentMethod.type').isIn(['credit_card', 'debit_card', 'paypal']).withMessage('Valid payment method is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    // Check if car exists and is available
    const car = await Car.findById(req.body.carId);
    if (!car) {
      return res.status(404).json({ message: 'Car not found' });
    }

    if (!car.availability || !car.isActive) {
      return res.status(400).json({ message: 'Car is not available for booking' });
    }

    // Check if car is available for the requested dates
    const pickupDate = new Date(req.body.pickupDate);
    const dropoffDate = new Date(req.body.dropoffDate);

    if (pickupDate >= dropoffDate) {
      return res.status(400).json({ message: 'Dropoff date must be after pickup date' });
    }

    if (pickupDate < new Date()) {
      return res.status(400).json({ message: 'Pickup date cannot be in the past' });
    }

    // Check for conflicting bookings
    const conflictingBooking = await Booking.findOne({
      car: req.body.carId,
      status: { $in: ['pending', 'confirmed', 'active'] },
      $or: [
        {
          pickupDate: { $lte: dropoffDate },
          dropoffDate: { $gte: pickupDate }
        }
      ]
    });

    if (conflictingBooking) {
      return res.status(400).json({ message: 'Car is not available for the selected dates' });
    }

    // Calculate pricing
    const days = Math.ceil((dropoffDate - pickupDate) / (1000 * 60 * 60 * 24));
    const subtotal = car.pricePerDay * days;
    const taxes = subtotal * 0.08; // 8% tax
    const fees = 25; // Service fee
    const insurance = req.body.insurance?.type === 'basic' ? 15 * days : 
                     req.body.insurance?.type === 'premium' ? 25 * days : 0;
    const total = subtotal + taxes + fees + insurance;

    // Create booking
    const booking = new Booking({
      user: req.user.id,
      car: req.body.carId,
      owner: car.owner,
      pickupLocation: req.body.pickupLocation,
      dropoffLocation: req.body.dropoffLocation,
      pickupDate,
      dropoffDate,
      pickupTime: req.body.pickupTime,
      dropoffTime: req.body.dropoffTime,
      duration: { days },
      pricing: {
        pricePerDay: car.pricePerDay,
        subtotal,
        taxes,
        fees,
        insurance,
        total
      },
      paymentMethod: req.body.paymentMethod,
      insurance: req.body.insurance || { type: 'none' },
      additionalServices: req.body.additionalServices || [],
      specialRequests: req.body.specialRequests
    });

    await booking.save();

    // Populate car and owner details for response
    await booking.populate('car', 'name brand model images pricePerDay');
    await booking.populate('owner', 'firstName lastName email phone');

    res.status(201).json(booking);
  } catch (error) {
    res.status(500).json({ message: 'Error creating booking', error: error.message });
  }
});

// Get booking by ID
router.get('/:id', async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('car', 'name brand model images pricePerDay')
      .populate('user', 'firstName lastName email phone')
      .populate('owner', 'firstName lastName email phone');

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Check if user has access to this booking
    if (booking.user.toString() !== req.user.id && 
        booking.owner.toString() !== req.user.id && 
        req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json(booking);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching booking', error: error.message });
  }
});

// Update booking status (for car owners and admins)
router.patch('/:id/status', [
  body('status').isIn(['pending', 'confirmed', 'active', 'completed', 'cancelled', 'rejected']).withMessage('Valid status is required'),
  body('reason').optional().isLength({ max: 200 }).withMessage('Reason too long')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Check if user can update this booking
    if (booking.owner.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to update this booking' });
    }

    const oldStatus = booking.status;
    booking.status = req.body.status;

    // Handle status-specific logic
    if (req.body.status === 'cancelled' && req.body.reason) {
      booking.cancellationReason = req.body.reason;
      booking.refundAmount = booking.calculateRefund();
    }

    if (req.body.status === 'active') {
      booking.actualPickupDate = new Date();
    }

    if (req.body.status === 'completed') {
      booking.actualDropoffDate = new Date();
    }

    await booking.save();

    // Update car availability if booking is cancelled or rejected
    if (req.body.status === 'cancelled' || req.body.status === 'rejected') {
      await Car.findByIdAndUpdate(booking.car, { availability: true });
    }

    res.json(booking);
  } catch (error) {
    res.status(500).json({ message: 'Error updating booking status', error: error.message });
  }
});

// Cancel booking (for users)
router.patch('/:id/cancel', [
  body('reason').optional().isLength({ max: 200 }).withMessage('Reason too long')
], async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Check if user owns this booking
    if (booking.user.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to cancel this booking' });
    }

    // Check if booking can be cancelled
    if (!booking.canBeCancelled()) {
      return res.status(400).json({ message: 'Booking cannot be cancelled at this time' });
    }

    booking.status = 'cancelled';
    booking.cancellationReason = req.body.reason;
    booking.refundAmount = booking.calculateRefund();

    await booking.save();

    // Update car availability
    await Car.findByIdAndUpdate(booking.car, { availability: true });

    res.json(booking);
  } catch (error) {
    res.status(500).json({ message: 'Error cancelling booking', error: error.message });
  }
});

// Add review to booking
router.post('/:id/review', [
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  body('comment').optional().isLength({ max: 500 }).withMessage('Comment too long')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Check if user owns this booking
    if (booking.user.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to review this booking' });
    }

    // Check if booking is completed
    if (booking.status !== 'completed') {
      return res.status(400).json({ message: 'Can only review completed bookings' });
    }

    // Check if already reviewed
    if (booking.review) {
      return res.status(400).json({ message: 'Booking has already been reviewed' });
    }

    booking.review = {
      rating: req.body.rating,
      comment: req.body.comment
    };

    await booking.save();

    // Update car rating
    const car = await Car.findById(booking.car);
    if (car) {
      car.reviews.push({
        user: req.user.id,
        rating: req.body.rating,
        comment: req.body.comment
      });

      const totalRating = car.reviews.reduce((sum, review) => sum + review.rating, 0);
      car.rating = totalRating / car.reviews.length;
      car.totalReviews = car.reviews.length;

      await car.save();
    }

    res.json(booking);
  } catch (error) {
    res.status(500).json({ message: 'Error adding review', error: error.message });
  }
});

// Add message to booking communication
router.post('/:id/messages', [
  body('message').notEmpty().isLength({ max: 1000 }).withMessage('Message is required and cannot exceed 1000 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Check if user is involved in this booking
    if (booking.user.toString() !== req.user.id && 
        booking.owner.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to send messages for this booking' });
    }

    booking.communication.push({
      sender: req.user.id,
      message: req.body.message
    });

    await booking.save();

    res.json(booking.communication);
  } catch (error) {
    res.status(500).json({ message: 'Error sending message', error: error.message });
  }
});

// Mark messages as read
router.patch('/:id/messages/read', async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Check if user is involved in this booking
    if (booking.user.toString() !== req.user.id && 
        booking.owner.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to access this booking' });
    }

    // Mark unread messages as read
    booking.communication.forEach(message => {
      if (message.sender.toString() !== req.user.id && !message.isRead) {
        message.isRead = true;
      }
    });

    await booking.save();
    res.json({ message: 'Messages marked as read' });
  } catch (error) {
    res.status(500).json({ message: 'Error marking messages as read', error: error.message });
  }
});

// Get all bookings (for admins)
router.get('/', async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied. Admin only.' });
    }

    const { page = 1, limit = 10, status, paymentStatus } = req.query;

    const filter = {};
    if (status) filter.status = status;
    if (paymentStatus) filter.paymentStatus = paymentStatus;

    const bookings = await Booking.find(filter)
      .populate('car', 'name brand model')
      .populate('user', 'firstName lastName email')
      .populate('owner', 'firstName lastName email')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Booking.countDocuments(filter);

    res.json({
      bookings,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      totalBookings: total
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching bookings', error: error.message });
  }
});

module.exports = router;
