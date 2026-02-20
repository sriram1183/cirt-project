const BASE_URL = 'http://localhost:8080/api';

async function createEmployee() {
    const user = {
        name: "Road Worker",
        email: "road_worker@cirt.com",
        password: "password123"
    };

    console.log("Creating user:", user.email);

    try {
        const response = await fetch(`${BASE_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(user)
        });

        if (response.ok) {
            console.log("User created via API. Now needs DB update for Role/Department.");
        } else {
            console.log("User might already exist. Proceeding to DB update.");
        }

    } catch (error) {
        console.error("Error:", error.message);
    }
}

createEmployee();
