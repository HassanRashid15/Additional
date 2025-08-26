// Test the contact form submission
const testContactForm = async () => {
  const testData = {
    firstName: "Rhonda",
    lastName: "Noel", 
    email: "mefozocy@mailinator.com",
    phone: "+1 (678) 458-8329",
    subject: "Non repellendus Rep",
    message: "Ullam provident ver",
    category: "general",
    source: "homepage"
  };

  console.log('=== Testing Contact Form Submission ===');
  console.log('Form data:', JSON.stringify(testData, null, 2));

  try {
    const response = await fetch('http://localhost:3000/api/contact/submit', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(testData),
    });

    const data = await response.json();
    
    console.log('\n=== Response Details ===');
    console.log('Status:', response.status);
    console.log('Response data:', JSON.stringify(data, null, 2));
    
    if (response.ok) {
      console.log('✅ Contact form submission successful!');
    } else {
      console.log('❌ Contact form submission failed');
      console.log('Error message:', data.message);
    }
  } catch (error) {
    console.error('❌ Network error:', error.message);
  }
};

testContactForm();
