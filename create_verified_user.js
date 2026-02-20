const BASE_URL = 'http://localhost:8080/api';

async function createVerifiedUser() {
    const user = {
        name: "Verified Tester",
        email: "verified_user@cirt.com",
        password: "password123"
    };

    console.log("Creating user:", user.email);

    try {
        const response = await fetch(`${BASE_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(user)
        });

        const text = await response.text();
        console.log("Status:", response.status);
        console.log("Response:", text);

        if (response.ok) {
            console.log("\nSUCCESS! User created.");
            console.log("------------------------------------------------");
            console.log("Email:    " + user.email);
            console.log("Password: " + user.password);
            console.log("------------------------------------------------");
        } else {
            console.log("Failed. User might already exist.");
        }

    } catch (error) {
        console.error("Error:", error.message);
    }
}

createVerifiedUser();
