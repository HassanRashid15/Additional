const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

const testAdminLogin = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/rent-a-car');
    console.log('Connected to MongoDB');

    // Find admin user
    const admin = await User.findOne({ email: 'admin@rentacar.com' }).select('+password');
    
    if (!admin) {
      console.log('❌ Admin user not found');
      console.log('Running seed script...');
      
      // Run seed script
      const { exec } = require('child_process');
      exec('npm run seed:admin', (error, stdout, stderr) => {
        if (error) {
          console.error('Error running seed script:', error);
          return;
        }
        console.log('Seed script output:', stdout);
        if (stderr) console.log('Seed script errors:', stderr);
      });
      return;
    }

    console.log('✅ Admin user found');
    console.log('Email:', admin.email);
    console.log('Role:', admin.role);
    console.log('Is Active:', admin.isActive);
    console.log('Is Verified:', admin.isVerified);

    // Test password
    const isPasswordCorrect = await admin.correctPassword('admin123', admin.password);
    console.log('Password test:', isPasswordCorrect ? '✅ Correct' : '❌ Incorrect');

    // Test driver license validation
    const isLicenseValid = admin.isDriverLicenseValid();
    console.log('License validation:', isLicenseValid ? '✅ Valid' : '❌ Invalid');

  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
};

testAdminLogin();




