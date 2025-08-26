// Simple test script to verify API endpoints
const testNewsletterAPI = async () => {
  try {
    console.log('Testing Newsletter API...');
    
    const response = await fetch('http://localhost:5000/api/newsletter/subscribe', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: 'test@example.com',
        firstName: 'Test',
        lastName: 'User',
        source: 'test'
      }),
    });

    const data = await response.json();
    console.log('Newsletter API Response:', data);
  } catch (error) {
    console.error('Newsletter API Error:', error);
  }
};

const testContactAPI = async () => {
  try {
    console.log('Testing Contact API...');
    
    const response = await fetch('http://localhost:5000/api/contact/submit', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        firstName: 'Test',
        lastName: 'User',
        email: 'test@example.com',
        phone: '+1234567890',
        subject: 'Test Contact Form',
        message: 'This is a test message from the contact form.',
        category: 'general',
        source: 'test'
      }),
    });

    const data = await response.json();
    console.log('Contact API Response:', data);
  } catch (error) {
    console.error('Contact API Error:', error);
  }
};

// Run tests
testNewsletterAPI();
testContactAPI();
