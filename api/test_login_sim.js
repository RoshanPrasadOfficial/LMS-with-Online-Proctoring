
const login = async () => {
    try {
        const res = await fetch("http://localhost:5000/api/auth/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email: "admin@test.com", password: "password" }),
        });

        if (res.ok) {
            console.log("Login successful");
            const data = await res.json();
            console.log(data);
        } else {
            console.log("Login failed with status:", res.status);
            const text = await res.text();
            console.log("Response:", text);
        }
    } catch (err) {
        console.error("Connection failed:", err);
    }
};

login();
