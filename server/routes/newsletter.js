const express = require('express');
const router = express.Router();
const Newsletter = require('../models/Newsletter');
const { body, validationResult } = require('express-validator');

// Subscribe to newsletter
router.post('/subscribe', [
  body('email').isEmail().withMessage('Please enter a valid email address'),
  body('firstName').optional().isLength({ min: 2, max: 50 }).withMessage('First name must be between 2 and 50 characters'),
  body('lastName').optional().isLength({ min: 2, max: 50 }).withMessage('Last name must be between 2 and 50 characters'),
  body('preferences.promotions').optional().isBoolean().withMessage('Promotions preference must be a boolean'),
  body('preferences.updates').optional().isBoolean().withMessage('Updates preference must be a boolean'),
  body('preferences.newsletter').optional().isBoolean().withMessage('Newsletter preference must be a boolean'),
  body('source').optional().isIn(['homepage', 'contact', 'footer', 'popup', 'other']).withMessage('Invalid source')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, firstName, lastName, preferences, source } = req.body;

    // Check if already subscribed
    const existingSubscription = await Newsletter.findOne({ email: email.toLowerCase() });
    
    if (existingSubscription) {
      if (existingSubscription.isSubscribed) {
        return res.status(400).json({ message: 'You are already subscribed to our newsletter' });
      } else {
        // Resubscribe
        existingSubscription.isSubscribed = true;
        existingSubscription.unsubscribedAt = undefined;
        if (firstName) existingSubscription.firstName = firstName;
        if (lastName) existingSubscription.lastName = lastName;
        if (preferences) existingSubscription.preferences = { ...existingSubscription.preferences, ...preferences };
        if (source) existingSubscription.source = source;
        
        await existingSubscription.save();
        
        return res.json({
          success: true,
          message: 'Successfully resubscribed to newsletter',
          subscription: existingSubscription
        });
      }
    }

    // Create new subscription
    const subscription = new Newsletter({
      email,
      firstName,
      lastName,
      preferences: preferences || {
        promotions: true,
        updates: true,
        newsletter: true
      },
      source: source || 'homepage',
      ipAddress: req.ip,
      userAgent: req.get('User-Agent')
    });

    await subscription.save();

    res.status(201).json({
      success: true,
      message: 'Successfully subscribed to newsletter',
      subscription
    });
  } catch (error) {
    res.status(500).json({ message: 'Error subscribing to newsletter', error: error.message });
  }
});

// Unsubscribe from newsletter
router.post('/unsubscribe', [
  body('email').isEmail().withMessage('Please enter a valid email address')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email } = req.body;

    const subscription = await Newsletter.findOne({ email: email.toLowerCase() });
    
    if (!subscription) {
      return res.status(404).json({ message: 'Subscription not found' });
    }

    if (!subscription.isSubscribed) {
      return res.status(400).json({ message: 'You are already unsubscribed' });
    }

    await subscription.unsubscribe();

    res.json({
      success: true,
      message: 'Successfully unsubscribed from newsletter'
    });
  } catch (error) {
    res.status(500).json({ message: 'Error unsubscribing from newsletter', error: error.message });
  }
});

// Update subscription preferences
router.put('/preferences', [
  body('email').isEmail().withMessage('Please enter a valid email address'),
  body('preferences.promotions').optional().isBoolean().withMessage('Promotions preference must be a boolean'),
  body('preferences.updates').optional().isBoolean().withMessage('Updates preference must be a boolean'),
  body('preferences.newsletter').optional().isBoolean().withMessage('Newsletter preference must be a boolean')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, preferences } = req.body;

    const subscription = await Newsletter.findOne({ email: email.toLowerCase() });
    
    if (!subscription) {
      return res.status(404).json({ message: 'Subscription not found' });
    }

    if (preferences) {
      subscription.preferences = { ...subscription.preferences, ...preferences };
    }

    await subscription.save();

    res.json({
      success: true,
      message: 'Preferences updated successfully',
      subscription
    });
  } catch (error) {
    res.status(500).json({ message: 'Error updating preferences', error: error.message });
  }
});

// Get subscription status
router.get('/status/:email', async (req, res) => {
  try {
    const subscription = await Newsletter.findOne({ email: req.params.email.toLowerCase() });
    
    if (!subscription) {
      return res.status(404).json({ message: 'Subscription not found' });
    }

    res.json({
      success: true,
      isSubscribed: subscription.isSubscribed,
      preferences: subscription.preferences,
      subscribedAt: subscription.subscribedAt
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching subscription status', error: error.message });
  }
});

// Admin: Get all subscriptions
router.get('/', async (req, res) => {
  try {
    // Check if user is admin
    if (req.user?.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied. Admin only.' });
    }

    const { page = 1, limit = 20, status, source } = req.query;

    const filter = {};
    if (status === 'subscribed') filter.isSubscribed = true;
    if (status === 'unsubscribed') filter.isSubscribed = false;
    if (source) filter.source = source;

    const subscriptions = await Newsletter.find(filter)
      .sort({ subscribedAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Newsletter.countDocuments(filter);

    res.json({
      subscriptions,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      totalSubscriptions: total
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching subscriptions', error: error.message });
  }
});

// Admin: Get subscription statistics
router.get('/stats', async (req, res) => {
  try {
    // Check if user is admin
    if (req.user?.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied. Admin only.' });
    }

    const totalSubscriptions = await Newsletter.countDocuments();
    const activeSubscriptions = await Newsletter.countDocuments({ isSubscribed: true });
    const unsubscribed = await Newsletter.countDocuments({ isSubscribed: false });

    // Get subscriptions by source
    const sourceStats = await Newsletter.aggregate([
      {
        $group: {
          _id: '$source',
          count: { $sum: 1 }
        }
      }
    ]);

    // Get recent subscriptions (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const recentSubscriptions = await Newsletter.countDocuments({
      subscribedAt: { $gte: thirtyDaysAgo }
    });

    res.json({
      totalSubscriptions,
      activeSubscriptions,
      unsubscribed,
      recentSubscriptions,
      sourceStats
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching statistics', error: error.message });
  }
});

module.exports = router;
