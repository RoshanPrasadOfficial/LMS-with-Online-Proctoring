const http = require('http');

console.log('Checking backend health...');

const req = http.request({
    host: 'localhost',
    port: 5000,
    path: '/health',
    method: 'GET',
    timeout: 2000
}, (res) => {
    console.log(`STATUS: ${res.statusCode}`);
    res.on('data', d => process.stdout.write(d));
    res.on('end', () => console.log('\nResponse received.'));
});

req.on('error', (e) => {
    console.error(`Problem with request: ${e.message}`);
    process.exit(1);
});

req.on('timeout', () => {
    console.error('Request timed out');
    req.destroy();
    process.exit(1);
});

req.end();
