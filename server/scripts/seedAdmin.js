const mongoose = require('mongoose');
const User = require('../models/User');
require('dotenv').config();

const seedAdmin = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/rent-a-car', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('Connected to MongoDB');

    // Check if admin already exists
    const existingAdmin = await User.findOne({ email: 'admin@rentacar.com' });
    
    if (existingAdmin) {
      console.log('Admin user already exists, updating password...');
      // Update the password to ensure it's properly hashed
      existingAdmin.password = 'admin123';
      await existingAdmin.save();
      console.log('Admin password updated successfully');
      process.exit(0);
    }

    // Create admin user
    const adminUser = new User({
      firstName: 'Admin',
      lastName: 'User',
      email: 'admin@rentacar.com',
      password: 'admin123',
      phone: '+1234567890',
      dateOfBirth: new Date('1990-01-01'),
      address: {
        street: '123 Admin Street',
        city: 'Admin City',
        state: 'Admin State',
        zipCode: '12345',
        country: 'United States'
      },
      driverLicense: {
        number: 'ADMIN123456',
        expiryDate: new Date('2030-12-31'),
        issuingState: 'Admin State'
      },
      role: 'admin',
      isVerified: true,
      isActive: true
    });

    await adminUser.save();
    console.log('Admin user created successfully');
    console.log('Email: admin@rentacar.com');
    console.log('Password: admin123');

  } catch (error) {
    console.error('Error seeding admin user:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
    process.exit(0);
  }
};

seedAdmin();




