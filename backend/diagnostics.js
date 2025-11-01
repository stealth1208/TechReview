const http = require('http');

// Test if basic auth endpoint works at all
const testBasicHealthCheck = () => {
  return new Promise((resolve, reject) => {
    const req = http.get('http://localhost:3000/api', (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        console.log(`API endpoint status: ${res.statusCode}`);
        console.log('Response:', data);
        resolve(data);
      });
    });

    req.on('error', (error) => {
      reject(error);
    });
  });
};

// Test registration first to check if auth system is working
const testRegistration = () => {
  return new Promise((resolve, reject) => {
    const postData = JSON.stringify({
      email: 'test@test.com',
      password: 'TestPassword123!',
      firstName: 'Test',
      lastName: 'User'
    });

    const options = {
      hostname: 'localhost',
      port: 3000,
      path: '/api/auth/register',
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
        console.log(`\nRegistration status: ${res.statusCode}`);
        try {
          const response = JSON.parse(data);
          console.log('Registration response:', JSON.stringify(response, null, 2));
          resolve(response);
        } catch (error) {
          console.log('Raw registration response:', data);
          reject(error);
        }
      });
    });

    req.on('error', (error) => {
      reject(error);
    });

    req.write(postData);
    req.end();
  });
};

// Test admin login with detailed logging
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
        'Content-Length': Buffer.byteLength(postData),
        'User-Agent': 'AdminTestScript/1.0'
      }
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);

      res.on('end', () => {
        console.log(`\nAdmin login status: ${res.statusCode}`);
        try {
          const response = JSON.parse(data);
          console.log('Admin login response:', JSON.stringify(response, null, 2));
          resolve(response);
        } catch (error) {
          console.log('Raw admin login response:', data);
          reject(error);
        }
      });
    });

    req.on('error', (error) => {
      reject(error);
    });

    req.write(postData);
    req.end();
  });
};

async function runDiagnostics() {
  console.log('🔍 Running authentication diagnostics...\n');

  try {
    console.log('1. Testing API endpoint...');
    await testBasicHealthCheck();

    console.log('\n2. Testing user registration...');
    await testRegistration();

    console.log('\n3. Testing admin login...');
    await testAdminLogin();

  } catch (error) {
    console.log('\n❌ Diagnostic failed:', error.message);
  }
}

runDiagnostics();