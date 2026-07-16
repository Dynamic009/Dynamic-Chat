const loginForm = document.getElementById("loginForm");

loginForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value.trim();

    if (username === "" || password === "") {

        alert("Please fill all fields.");
        return;

    }

    try {

        const response = await fetch("/login", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                username,
                password
            })

        });

        const result = await response.json();

        if (result.success) {

            localStorage.setItem("username", username);

            window.location.href = "chat.html";

        } else {

            alert(result.message);

        }

    } catch (err) {

        alert("Server Error");

    }

});