const https = require('https');
const http = require('http');

// Test admin login
const testAdminLogin = () => {
  const postData = JSON.stringify({
    email: 'admin',
    password: '123'
  });

  const options = {
    hostname: 'localhost',
    port: 3000,
    path: '/api/auth/login',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(postData)
    }
  };

  const req = http.request(options, (res) => {
    console.log(`Status: ${res.statusCode}`);
    console.log(`Headers: ${JSON.stringify(res.headers)}`);

    res.setEncoding('utf8');
    let data = '';
    res.on('data', (chunk) => {
      data += chunk;
    });

    res.on('end', () => {
      console.log('\nResponse:');
      try {
        const response = JSON.parse(data);
        console.log(JSON.stringify(response, null, 2));

        if (res.statusCode === 200) {
          console.log('\n✅ Admin login successful!');
          console.log('👤 Username: admin');
          console.log('🔑 Password: 123');
          console.log('🎟️ Access Token:', response.tokens?.accessToken ? 'Generated' : 'Missing');
        } else {
          console.log('\n❌ Admin login failed!');
        }
      } catch (error) {
        console.log('Raw response:', data);
      }
    });
  });

  req.on('error', (e) => {
    console.error(`Problem with request: ${e.message}`);
  });

  req.write(postData);
  req.end();
};

// Wait a moment for server to be ready, then test
setTimeout(() => {
  console.log('🧪 Testing admin login...\n');
  testAdminLogin();
}, 2000);