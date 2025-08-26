const express = require('express');
const router = express.Router();
const Car = require('../models/Car');
const { body, validationResult } = require('express-validator');

// Get all cars with filtering and pagination
router.get('/', async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      category,
      brand,
      minPrice,
      maxPrice,
      transmission,
      fuelType,
      seats,
      availability,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    // Build filter object
    const filter = { isActive: true };
    
    if (category) filter.category = category;
    if (brand) filter.brand = { $regex: brand, $options: 'i' };
    if (transmission) filter.transmission = transmission;
    if (fuelType) filter.fuelType = fuelType;
    if (seats) filter.seats = { $gte: parseInt(seats) };
    if (availability !== undefined) filter.availability = availability === 'true';
    if (minPrice || maxPrice) {
      filter.pricePerDay = {};
      if (minPrice) filter.pricePerDay.$gte = parseFloat(minPrice);
      if (maxPrice) filter.pricePerDay.$lte = parseFloat(maxPrice);
    }

    // Build sort object
    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    // Execute query with pagination
    const cars = await Car.find(filter)
      .populate('owner', 'firstName lastName email')
      .sort(sort)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    // Get total count for pagination
    const total = await Car.countDocuments(filter);

    res.json({
      cars,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      totalCars: total
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching cars', error: error.message });
  }
});

// Get car by ID
router.get('/:id', async (req, res) => {
  try {
    const car = await Car.findById(req.params.id)
      .populate('owner', 'firstName lastName email phone')
      .populate('reviews.user', 'firstName lastName profileImage');

    if (!car) {
      return res.status(404).json({ message: 'Car not found' });
    }

    res.json(car);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching car', error: error.message });
  }
});

// Create new car
router.post('/', [
  body('name').notEmpty().withMessage('Car name is required'),
  body('brand').notEmpty().withMessage('Brand is required'),
  body('model').notEmpty().withMessage('Model is required'),
  body('year').isInt({ min: 1900 }).withMessage('Valid year is required'),
  body('pricePerDay').isFloat({ min: 0 }).withMessage('Valid price is required'),
  body('images').isArray({ min: 1 }).withMessage('At least one image is required'),
  body('location.address').notEmpty().withMessage('Address is required'),
  body('location.city').notEmpty().withMessage('City is required'),
  body('location.state').notEmpty().withMessage('State is required'),
  body('location.zipCode').notEmpty().withMessage('Zip code is required')
], async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const car = new Car({
      ...req.body,
      owner: req.user.id // Assuming authentication middleware sets req.user
    });

    await car.save();
    res.status(201).json(car);
  } catch (error) {
    res.status(500).json({ message: 'Error creating car', error: error.message });
  }
});

// Update car
router.put('/:id', async (req, res) => {
  try {
    const car = await Car.findById(req.params.id);
    
    if (!car) {
      return res.status(404).json({ message: 'Car not found' });
    }

    // Check if user owns the car or is admin
    if (car.owner.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to update this car' });
    }

    const updatedCar = await Car.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.json(updatedCar);
  } catch (error) {
    res.status(500).json({ message: 'Error updating car', error: error.message });
  }
});

// Delete car
router.delete('/:id', async (req, res) => {
  try {
    const car = await Car.findById(req.params.id);
    
    if (!car) {
      return res.status(404).json({ message: 'Car not found' });
    }

    // Check if user owns the car or is admin
    if (car.owner.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to delete this car' });
    }

    await Car.findByIdAndDelete(req.params.id);
    res.json({ message: 'Car deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting car', error: error.message });
  }
});

// Add review to car
router.post('/:id/reviews', [
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  body('comment').optional().isLength({ max: 500 }).withMessage('Comment too long')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const car = await Car.findById(req.params.id);
    if (!car) {
      return res.status(404).json({ message: 'Car not found' });
    }

    // Check if user has already reviewed this car
    const existingReview = car.reviews.find(
      review => review.user.toString() === req.user.id
    );

    if (existingReview) {
      return res.status(400).json({ message: 'You have already reviewed this car' });
    }

    car.reviews.push({
      user: req.user.id,
      rating: req.body.rating,
      comment: req.body.comment
    });

    // Update average rating
    const totalRating = car.reviews.reduce((sum, review) => sum + review.rating, 0);
    car.rating = totalRating / car.reviews.length;

    await car.save();
    res.json(car);
  } catch (error) {
    res.status(500).json({ message: 'Error adding review', error: error.message });
  }
});

// Get popular cars
router.get('/popular/featured', async (req, res) => {
  try {
    const popularCars = await Car.find({ isActive: true, availability: true })
      .sort({ rating: -1, totalReviews: -1 })
      .limit(8)
      .populate('owner', 'firstName lastName');

    res.json(popularCars);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching popular cars', error: error.message });
  }
});

// Search cars
router.get('/search/query', async (req, res) => {
  try {
    const { q, location } = req.query;
    
    const searchFilter = { isActive: true, availability: true };
    
    if (q) {
      searchFilter.$or = [
        { name: { $regex: q, $options: 'i' } },
        { brand: { $regex: q, $options: 'i' } },
        { model: { $regex: q, $options: 'i' } }
      ];
    }
    
    if (location) {
      searchFilter['location.city'] = { $regex: location, $options: 'i' };
    }

    const cars = await Car.find(searchFilter)
      .populate('owner', 'firstName lastName')
      .limit(20);

    res.json(cars);
  } catch (error) {
    res.status(500).json({ message: 'Error searching cars', error: error.message });
  }
});

module.exports = router;
