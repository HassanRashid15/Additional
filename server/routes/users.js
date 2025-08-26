const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { sendVerificationEmail, sendWelcomeEmail } = require('../services/emailService');

// Admin: Create new user
router.post('/', async (req, res) => {
  try {
    const { firstName, lastName, email, phone, licenseNumber, cnicNumber, yearsOfExperience, role, password, address, driverLicense } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ 
      $or: [
        { email: email.toLowerCase() },
        { 'driverLicense.number': licenseNumber }
      ]
    });

    if (existingUser) {
      if (existingUser.email === email.toLowerCase()) {
        return res.status(400).json({ message: 'Email is already registered' });
      } else {
        return res.status(400).json({ message: 'Driver license number is already registered' });
      }
    }

    // Create user
    const user = new User({
      firstName,
      lastName,
      email: email.toLowerCase(),
      phone,
      role,
      password,
      cnicNumber,
      yearsOfExperience,
      address: address || {
        street: "Default Street",
        city: "Default City",
        state: "Default State",
        zipCode: "12345",
        country: "United States"
      },
      driverLicense: {
        number: licenseNumber,
        expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year from now
        issuingState: driverLicense?.issuingState || "Default State"
      },
      dateOfBirth: new Date('1990-01-01'), // Default date
      isVerified: role === 'admin', // Only admins are auto-verified
      isActive: true
    });

    await user.save();

    // Send email verification for customers and drivers (not admins)
    if (role !== 'admin') {
      try {
        const verificationToken = user.generateEmailVerificationToken();
        await user.save(); // Save the token to the database
        
        const emailSent = await sendVerificationEmail(user, verificationToken);
        
        if (emailSent) {
          console.log(`Verification email sent to ${user.email}`);
        } else {
          console.error(`Failed to send verification email to ${user.email}`);
        }
      } catch (emailError) {
        console.error('Error sending verification email:', emailError);
        // Don't fail the user creation if email fails
      }
    } else {
      // For admins, send welcome email directly
      try {
        await sendWelcomeEmail(user);
        console.log(`Welcome email sent to admin ${user.email}`);
      } catch (emailError) {
        console.error('Error sending welcome email to admin:', emailError);
      }
    }

    // Remove password from response
    const userResponse = user.toObject();
    delete userResponse.password;
    delete userResponse.emailVerificationToken;
    delete userResponse.emailVerificationExpires;

    res.status(201).json({
      ...userResponse,
      message: role === 'admin' 
        ? 'Admin user created successfully' 
        : 'User created successfully. Verification email has been sent.'
    });
  } catch (error) {
    console.error('Error creating user:', error);
    res.status(500).json({ message: 'Error creating user', error: error.message });
  }
});

// Admin: Get all users
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 10, role, isActive } = req.query;

    const filter = {};
    if (role) filter.role = role;
    if (isActive !== undefined) filter.isActive = isActive === 'true';

    const users = await User.find(filter)
      .select('-password')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await User.countDocuments(filter);

    res.json({
      users,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      totalUsers: total
    });
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ message: 'Error fetching users', error: error.message });
  }
});

// Admin: Get user by ID
router.get('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(user);
  } catch (error) {
    console.error('Error fetching user:', error);
    res.status(500).json({ message: 'Error fetching user', error: error.message });
  }
});

// Admin: Update user
router.put('/:id', async (req, res) => {
  try {
    const updatedUser = await User.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).select('-password');

    if (!updatedUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(updatedUser);
  } catch (error) {
    console.error('Error updating user:', error);
    res.status(500).json({ message: 'Error updating user', error: error.message });
  }
});

// Admin: Delete user
router.delete('/:id', async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({ message: 'Error deleting user', error: error.message });
  }
});

module.exports = router;
