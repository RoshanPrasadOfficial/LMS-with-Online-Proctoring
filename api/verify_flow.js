const http = require('http');

function request(options, data) {
    return new Promise((resolve, reject) => {
        const req = http.request(options, (res) => {
            let body = '';
            res.on('data', (chunk) => body += chunk);
            res.on('end', () => {
                try {
                    const parsed = JSON.parse(body);
                    resolve({ statusCode: res.statusCode, body: parsed });
                } catch (e) {
                    resolve({ statusCode: res.statusCode, body });
                }
            });
        });
        req.on('error', reject);
        if (data) req.write(data);
        req.end();
    });
}

async function verify() {
    console.log('--- Verifying Full Flow ---');

    // 1. Login
    console.log('1. Logging in...');
    const loginData = JSON.stringify({ email: 'student@codevocado.com', password: 'student123' });
    const loginRes = await request({
        hostname: 'localhost', port: 5000, path: '/api/auth/login', method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Content-Length': loginData.length }
    }, loginData);

    if (loginRes.statusCode !== 200) {
        console.error('Login failed:', loginRes.body);
        return;
    }
    const token = loginRes.body.accessToken;
    console.log('Login successful. Token:', token.substring(0, 20) + '...');

    // 2. Get Exam
    console.log('2. Fetching Exam 1...');
    const examRes = await request({
        hostname: 'localhost', port: 5000, path: '/api/exams/1', method: 'GET',
        headers: { 'Authorization': `Bearer ${token}` }
    });
    if (examRes.statusCode !== 200) {
        console.error('Fetch exam failed:', examRes.body);
    } else {
        console.log('Exam fetched:', examRes.body.exam_name);
    }

    // 3. Get Questions
    console.log('3. Fetching Questions for Exam 1...');
    const qRes = await request({
        hostname: 'localhost', port: 5000, path: '/api/questions?exam_id=1', method: 'GET',
        headers: { 'Authorization': `Bearer ${token}` }
    });
    if (qRes.statusCode !== 200) {
        console.error('Fetch questions failed:', qRes.body);
    } else {
        console.log('Questions fetched:', Array.isArray(qRes.body) ? qRes.body.length : qRes.body);
    }

    // 4. Start Exam
    console.log('4. Starting Exam 1...');
    const startData = JSON.stringify({ exam_id: 1 });
    const startRes = await request({
        hostname: 'localhost', port: 5000, path: '/api/exam/start', method: 'POST',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json', 'Content-Length': startData.length }
    }, startData);

    if (startRes.statusCode !== 200) {
        console.error('Start exam failed:', startRes.body);
    } else {
        console.log('Exam started/resumed. Attempt ID:', startRes.body.attempt_id);
    }

    console.log('--- Verification Complete ---');
}

verify().catch(console.error);
