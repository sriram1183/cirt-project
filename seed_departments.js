const BASE_URL = 'http://localhost:8080/api/departments';

async function seedDepartments() {
    const depts = ["Roads", "Sanitation", "Power Supply", "Water Works"];
    const auth = "Basic " + Buffer.from("admin:admin123").toString('base64');

    for (const name of depts) {
        try {
            console.log(`Creating ${name}...`);
            const res = await fetch(BASE_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': auth
                },
                body: JSON.stringify({ name })
            });
            console.log(`${name}: ${res.status}`);
        } catch (e) {
            console.error(e.message);
        }
    }
}

seedDepartments();
