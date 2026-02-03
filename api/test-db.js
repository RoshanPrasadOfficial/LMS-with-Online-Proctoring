const mysql = require('mysql2/promise');

async function testConnection() {
  const config = {
    host: 'localhost', // Your IP address (NOT the phpMyAdmin URL)
    user: 'root',          // Your DB username
    password: '@Codevocado#remote%1',
    database: 'codevocado',      // Your DB name
    port: 3306,           // Default MySQL port
    connectTimeout: 10000 // 10 seconds timeout
  };

  console.log('--- Database Connection Test ---');
  console.log(`Connecting to: ${config.host}...`);

  try {
    const connection = await mysql.createConnection(config);

    console.log('✅ SUCCESS: Connected to the centralized database!');

    // Test 1: Check the version
    const [version] = await connection.query('SELECT VERSION() as ver');
    console.log(`📡 Server Version: ${version[0].ver}`);

    // Test 2: List tables to ensure permissions are correct
    const [tables] = await connection.query('SHOW TABLES');
    console.log(`Table Count: ${tables.length}`);
    console.log(
      'Tables found:',
      tables.map(t => Object.values(t)[0]).join(', ')
    );

    await connection.end();
    console.log('--- Test Finished Successfully ---');

  } catch (error) {
    console.error('❌ CONNECTION FAILED!');

    if (error.code === 'ETIMEDOUT') {
      console.error('Error: Connection Timed Out. (Likely a Firewall/IP Whitelist issue)');
    } else if (error.code === 'ER_ACCESS_DENIED_ERROR') {
      console.error('Error: Access Denied. (Check your Username or Password)');
    } else if (error.code === 'ENOTFOUND') {
      console.error('Error: Host not found. (Check your IP address)');
    } else {
      console.error('Error Details:', error.message);
    }
  }
}

testConnection();
