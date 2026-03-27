import https from 'https';

const postData = JSON.stringify({
    email: 'test@example.com',
    password: 'wrongpassword123',
    returnSecureToken: true
});

const options = {
    hostname: 'identitytoolkit.googleapis.com',
    port: 443,
    path: '/v1/accounts:signInWithPassword?key=AIzaSyCxIArsupwvTVLnbmeFOLaAMlyhx2qzp_4',
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
        'Content-Length': postData.length
    }
};

const req = https.request(options, (res) => {
    let body = '';
    console.log(`STATUS: ${res.statusCode}`);
    res.on('data', (chunk) => {
        body += chunk;
    });
    res.on('end', () => {
        console.log(`BODY: ${body}`);
        const data = JSON.parse(body);
        // Since Firebase doesn't always have "INVALID_LOGIN_CREDENTIALS" depending on version, generic checked.
        if (data.error && (data.error.message === 'EMAIL_NOT_FOUND' || data.error.message === 'INVALID_LOGIN_CREDENTIALS')) {
            console.log('\n✅ Firebase API Key and Project Configuration VALID. Connection established successfully.');
        } else if (data.error) {
            console.log(`\n❌ Firebase Connection Error: ${data.error.message}`);
        } else {
            console.log('\n❓ Unexpected response. Check Firebase setup.');
        }
    });
});

req.on('error', (e) => {
    console.error(`Problem with request: ${e.message}`);
});

req.write(postData);
req.end();
