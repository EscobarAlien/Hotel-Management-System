const loginForm = document.querySelector("#luxuryLoginForm");
const loader = document.getElementById("loginLoader");

// 1. Password Visibility Toggle
function togglePass(id) {
    const input = document.getElementById(id);
    const icon = input.nextElementSibling;
    // Fixed typo from "passsword" to "password"
    input.type = input.type === "password" ? "text" : "password";
    icon.classList.toggle("fa-eye-slash");
}

// 2. Main Login Event Listener
loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = document.getElementById("loginBtn");
    const formData = new FormData(loginForm);
    const email = formData.get("email");
    const password = formData.get("password");
    const adminCodeEntered = formData.get("adminCode");

    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> AUTHENTICATING...';

    const users = await fetchUsers();
    const user = users.find(u => u.email === email && u.password === password);

    if (!user) {
        alert("Access Denied: Invalid Email or Password.");
        resetLoginBtn();
        return;
    }

    // TASK: Admin Role Verification
    if (user.role === "admin") {
        const adminSection = document.getElementById("adminCodeSection");

        if (adminSection.style.display === "none") {
            adminSection.style.display = "block";
            btn.disabled = false;
            btn.innerHTML = '<span>VERIFY ADMIN CODE</span> <i class="fas fa-crown"></i>';
            alert("Administrative role detected. Please enter your Unique Admin Code to proceed.");
            return;
        }

        if (adminCodeEntered !== user.adminCode) {
            alert("Security Alert: Invalid Admin Code. Access Blocked.");
            resetLoginBtn();
            return;
        }
    }

    // On Successful Authentication
    showLoginSuccess(user);
});

// 3. Database Fetch Helper
async function fetchUsers() {
    try {
        const response = await fetch("http://localhost:3000/users");
        return await response.json();
    } catch (err) {
        console.error(err);
        alert("Database Connection Failed.");
    }
}

// 4. NEW: Luxury Welcome Notification Function
function displayWelcomeNotification(user) {
    const greeting = user.welcomeGreeting;
    const notifyOverlay = document.createElement("div");
    notifyOverlay.className = "success_overlay"; 
    notifyOverlay.style.display = "flex";

    notifyOverlay.innerHTML = `
        <div class="success_card animate_fade" style="max-width: 500px; text-align: left; padding: 40px;">
            <span class="sub_gold" style="font-size: 0.7rem; letter-spacing: 2px;">NEW MESSAGE</span>
            <h3 style="font-family: 'Playfair Display', serif; margin: 10px 0;">${greeting.subject}</h3>
            <div style="width: 30px; height: 2px; background: #c5a059; margin-bottom: 20px;"></div>
            <p style="color: #555; line-height: 1.6; font-size: 0.9rem;">${greeting.body}</p>
            <button id="closeGreeting" class="submit_luxury_btn" style="margin-top: 20px; width: auto; padding: 10px 30px;">
                ENTER GALLERY
            </button>
        </div>
    `;

    document.body.appendChild(notifyOverlay);

    document.getElementById("closeGreeting").onclick = async () => {
        // Mark message as read in db.json so it doesn't reappear
        await markMessageAsRead(user.id, greeting);
        notifyOverlay.remove();
        window.location.href = "../homePage/index.html";
    };
}

// 5. Database PATCH Helper (Marks Greeting as Read)
async function markMessageAsRead(userId, greeting) {
    try {
        await fetch(`http://localhost:3000/users/${userId}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                welcomeGreeting: { ...greeting, isRead: true } 
            })
        });
    } catch (err) {
        console.error("Failed to update message status:", err);
    }
}

// 6. Success Logic & Redirection
function showLoginSuccess(user) {
    loader.style.display = "flex";
    document.getElementById("loaderText").innerText = `Verifying Identity`;

    // Store essential session data
    localStorage.setItem("id", user.id);
    localStorage.setItem("role", user.role);
    localStorage.setItem("userName", user.name); // THIS LINE IS MISSING

    setTimeout(() => {
        loader.style.display = "none";
        // Check for unread welcome message
        if (user.welcomeGreeting && user.welcomeGreeting.isRead === false) {
            displayWelcomeNotification(user);
        } else {
            window.location.href = "../homePage/index.html";
        }
    }, 2000);
}

// 7. UI Reset Helper
function resetLoginBtn() {
    const btn = document.getElementById("loginBtn");
    btn.disabled = false;
    btn.innerHTML = '<span>ACCESS DASHBOARD</span> <i class="fas fa-sign-in-alt"></i>';
}