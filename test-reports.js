// using native fetch

const BASE_URL = 'http://localhost:8080/api';

async function testFlow() {
    const rand = Math.floor(Math.random() * 10000);
    const email = `testuser${rand}@cirt.com`;
    const password = 'password123';
    const name = `Test User ${rand}`;

    console.log(`--- STARTING FLOW FOR ${email} ---`);

    // 1. REGISTER
    console.log('\n1. Registering...');
    const regRes = await fetch(`${BASE_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password })
    });
    console.log('   Register Status:', regRes.status);
    if (!regRes.ok) {
        console.error('   Register Failed:', await regRes.text());
        return;
    }

    // 2. LOGIN
    console.log('\n2. Logging in...');
    const credentials = Buffer.from(`${email}:${password}`).toString('base64');
    const authHeader = `Basic ${credentials}`;

    const loginRes = await fetch(`${BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Authorization': authHeader }
    });
    console.log('   Login Status:', loginRes.status);
    if (!loginRes.ok) {
        console.error('   Login Failed');
        return;
    }
    const role = await loginRes.text();
    console.log('   Login Role:', role);

    // 3. CREATE REPORT
    console.log('\n3. Creating Report...');
    const reportData = {
        title: `Report ${rand}`,
        description: "Testing visibility",
        category: "ROAD",
        latitude: 12.34,
        longitude: 56.78,
        address: "123 Test St",
        area: "Test Area"
    };

    const formData = new FormData();
    formData.append('report', JSON.stringify(reportData));

    // Note: node-fetch might struggle with FormData if not installed, 
    // but if running in environment where FormData is global (Node 18+) it works.
    // If not, we might need a library. Let's try raw fetch first, or fall back to simulated multipart.
    // Actually, let's just use the known-working boundary method if standard FormData fails.

    // Trying standard fetch with manual body construction for simplicity without deps if need be
    // But let's assume we can use standard fetch features or just JSON if the backend supports it.
    // Wait, backend explicitly demands @RequestPart. We MUST send multipart.
    // We will try to construct a simple multipart body manually to avoid dependency hell in this script context.

    const boundary = '----WebKitFormBoundary7MA4YWxkTrZu0gW';
    const body =
        `--${boundary}\r\n` +
        `Content-Disposition: form-data; name="report"\r\n\r\n` +
        JSON.stringify(reportData) + `\r\n` +
        `--${boundary}--\r\n`;

    const createRes = await fetch(`${BASE_URL}/reports`, {
        method: 'POST',
        headers: {
            'Authorization': authHeader,
            'Content-Type': `multipart/form-data; boundary=${boundary}`
        },
        body: body
    });

    console.log('   Create Status:', createRes.status);
    if (!createRes.ok) {
        console.error('   Create Failed:', await createRes.text());
    } else {
        console.log('   Create Success:', await createRes.json());
    }

    // 4. FETCH MY REPORTS
    console.log('\n4. Fetching My Reports...');
    const myRes = await fetch(`${BASE_URL}/reports/my`, {
        headers: { 'Authorization': authHeader }
    });
    console.log('   Fetch Status:', myRes.status);

    if (myRes.ok) {
        const reports = await myRes.json();
        console.log(`   Found ${reports.length} reports.`);
        if (reports.length > 0) {
            console.log('   First Report Title:', reports[0].title);
            console.log('   First Report User:', reports[0].uploadedBy);
        } else {
            console.warn('   WARNING: No reports found!');
        }
    } else {
        console.error('   Fetch Failed:', await myRes.text());
    }
}

testFlow();
