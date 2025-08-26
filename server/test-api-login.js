const http = require('http');

const testAPILogin = async () => {
  try {
    console.log('Testing API login endpoint...');
    
    const postData = JSON.stringify({
      email: 'admin@rentacar.com',
      password: 'admin123'
    });

    const options = {
      hostname: 'localhost',
      port: 5000,
      path: '/api/auth/login',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
      }
    };

    const req = http.request(options, (res) => {
      console.log('Response status:', res.statusCode);
      console.log('Response headers:', res.headers);

      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });

      res.on('end', () => {
        try {
          const responseData = JSON.parse(data);
          console.log('Response data:', JSON.stringify(responseData, null, 2));

          if (res.statusCode === 200) {
            console.log('✅ Login successful!');
            console.log('Token:', responseData.token ? 'Present' : 'Missing');
            console.log('User role:', responseData.user?.role);
          } else {
            console.log('❌ Login failed');
          }
        } catch (error) {
          console.log('Raw response:', data);
        }
      });
    });

    req.on('error', (error) => {
      console.error('Request error:', error.message);
    });

    req.write(postData);
    req.end();

  } catch (error) {
    console.error('Error testing API:', error.message);
  }
};

testAPILogin();
