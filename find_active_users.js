const BASE_URL = 'http://localhost:8080/api';

async function findUsers() {
    try {
        console.log("Fetching reports from:", `${BASE_URL}/reports`);
        const response = await fetch(`${BASE_URL}/reports`);

        if (!response.ok) {
            console.error("Failed to fetch reports. Status:", response.status);
            return;
        }

        const text = await response.text();
        console.log("\n--- RAW RESPONSE START ---");
        console.log(text);
        console.log("--- RAW RESPONSE END ---\n");

        let reports;
        try {
            reports = JSON.parse(text);
        } catch (e) {
            console.error("Failed to parse JSON:", e.message);
            return;
        }

        if (!Array.isArray(reports)) {
            console.error("Response is not an array. Type:", typeof reports);
            return;
        }

        console.log(`Found ${reports.length} total reports.`);

        const users = new Set();
        reports.forEach(r => {
            if (r.uploadedBy) users.add(r.uploadedBy);
        });

        console.log("\nUsers with complaints (uploadedBy):");
        if (users.size === 0) {
            console.log(" - No users found in reports.");
        } else {
            users.forEach(u => console.log(` - ${u}`));
        }

    } catch (error) {
        console.error("Error:", error.message);
    }
}

findUsers();
