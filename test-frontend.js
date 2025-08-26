// Test if frontend server is running
const testFrontend = async () => {
  try {
    console.log('Testing frontend server...');
    
    // Test if the frontend is running
    const response = await fetch('http://localhost:3000');
    console.log('Frontend server is running! ✅');
    
    // Test the contact API route
    console.log('\nTesting contact API route...');
    const apiResponse = await fetch('http://localhost:3000/api/contact/submit', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        firstName: "Test",
        lastName: "User",
        email: "test@example.com",
        phone: "+1 (678) 458-8329",
        subject: "Test Subject",
        message: "This is a test message",
        category: "general",
        source: "homepage"
      }),
    });
    
    const data = await apiResponse.json();
    console.log('API route response:', data);
    
  } catch (error) {
    console.error('Frontend server is not running:', error.message);
    console.log('Please start the frontend with: cd client && npm run dev');
  }
};

testFrontend();
