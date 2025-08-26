require('dotenv').config();
const { sendVerificationEmail, sendWelcomeEmail } = require('./services/emailService');

// Test user data
const testUser = {
  firstName: 'Test',
  lastName: 'User',
  email: process.env.EMAIL_USER || 'test@example.com' // Send to yourself for testing
};

const testToken = 'test-verification-token-123';

async function testEmailConfiguration() {
  console.log('🧪 Testing Email Configuration...\n');
  
  try {
    // Test 1: Verification Email
    console.log('📧 Testing Verification Email...');
    const verificationResult = await sendVerificationEmail(testUser, testToken);
    
    if (verificationResult) {
      console.log('✅ Verification email sent successfully!');
    } else {
      console.log('❌ Failed to send verification email');
    }
    
    console.log('\n⏳ Waiting 2 seconds before next test...\n');
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Test 2: Welcome Email
    console.log('📧 Testing Welcome Email...');
    const welcomeResult = await sendWelcomeEmail(testUser);
    
    if (welcomeResult) {
      console.log('✅ Welcome email sent successfully!');
    } else {
      console.log('❌ Failed to send welcome email');
    }
    
    console.log('\n🎉 Email configuration test completed!');
    console.log('📬 Check your email inbox for test messages');
    
  } catch (error) {
    console.error('❌ Email test failed:', error.message);
    console.log('\n🔧 Troubleshooting tips:');
    console.log('1. Check your .env file configuration');
    console.log('2. Verify Gmail app password is correct');
    console.log('3. Ensure 2FA is enabled on your Gmail account');
    console.log('4. Check if your email address is correct');
  }
}

// Run the test
testEmailConfiguration();

