const http = require('http');

// Function to test if server is running
const checkServerHealth = () => {
  return new Promise((resolve, reject) => {
    const req = http.get('http://localhost:3000/health', (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        if (res.statusCode === 200) {
          console.log('✅ Backend server is running');
          resolve(true);
        } else {
          reject(new Error(`Health check failed: ${res.statusCode}`));
        }
      });
    });

    req.on('error', (error) => {
      reject(error);
    });

    req.setTimeout(5000, () => {
      req.destroy();
      reject(new Error('Request timeout'));
    });
  });
};

// Function to test admin login
const testAdminLogin = () => {
  return new Promise((resolve, reject) => {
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
      let data = '';
      res.on('data', chunk => data += chunk);

      res.on('end', () => {
        console.log(`\n📡 Login Response Status: ${res.statusCode}`);

        try {
          const response = JSON.parse(data);
          console.log('📄 Response Body:');
          console.log(JSON.stringify(response, null, 2));

          if (res.statusCode === 200 && response.tokens) {
            console.log('\n🎉 SUCCESS: Admin login working!');
            console.log('👤 Username: admin');
            console.log('🔑 Password: 123');
            console.log('🎟️ Access Token: ✅ Generated');
            console.log('🔄 Refresh Token: ✅ Generated');
            resolve(response);
          } else {
            console.log('\n❌ FAILED: Admin login not working');
            if (response.message) {
              console.log('💬 Error:', response.message);
            }
            reject(new Error('Login failed'));
          }
        } catch (error) {
          console.log('🔍 Raw response:', data);
          reject(error);
        }
      });
    });

    req.on('error', (error) => {
      reject(error);
    });

    req.setTimeout(10000, () => {
      req.destroy();
      reject(new Error('Login request timeout'));
    });

    req.write(postData);
    req.end();
  });
};

// Main test function
async function runTest() {
  console.log('🧪 Testing Admin Login Functionality...\n');

  try {
    // First, check if server is running
    await checkServerHealth();

    // Wait a moment for full initialization
    console.log('⏳ Waiting for server initialization...');
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Test admin login
    console.log('🔐 Testing admin login...');
    await testAdminLogin();

  } catch (error) {
    console.log('\n❌ Test failed:', error.message);
    console.log('\n🔧 Troubleshooting:');
    console.log('1. Make sure backend server is running: cd backend && npm run dev');
    console.log('2. Check that admin user was created: node src/seedAdmin.js');
    console.log('3. Verify server is accessible at http://localhost:3000');
  }
}

runTest();