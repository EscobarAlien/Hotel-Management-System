/**
 * HOTELHUT ELITE REGISTRATION LOGIC
 * Includes: Role Switching, Secret Key Verification, 
 * Unique Code Generation, and Welcome Message Generator
 */

// 1. Password Visibility Toggle
function togglePass(id) {
    const input = document.getElementById(id);
    const icon = input.nextElementSibling;
    if (input.type === "password") {
        input.type = "text";
        icon.classList.replace("fa-eye", "fa-eye-slash");
    } else {
        input.type = "password";
        icon.classList.replace("fa-eye-slash", "fa-eye");
    }
}

// 2. Role Switching Logic (User vs Admin UI)
function switchRole(role) {
    const userBtn = document.getElementById("userRoleBtn");
    const adminBtn = document.getElementById("adminRoleBtn");
    const secretSection = document.getElementById("adminSecretSection");
    const roleInput = document.getElementById("userRole");
    const submitText = document.getElementById("submitText");
    const adminIcon = document.getElementById("adminIcon");
    const userIcon = document.getElementById("userIcon");

    roleInput.value = role;

    if (role === 'admin') {
        userBtn.classList.remove("active");
        adminBtn.classList.add("active");
        secretSection.style.display = "block";
        if (submitText) submitText.innerText = "CREATE ADMIN ACCOUNT";
        if (adminIcon) adminIcon.style.display = "inline-block";
        if (userIcon) userIcon.style.display = "none";
    } else {
        adminBtn.classList.remove("active");
        userBtn.classList.add("active");
        secretSection.style.display = "none";
        if (submitText) submitText.innerText = "CREATE USER ACCOUNT";
        if (adminIcon) adminIcon.style.display = "none";
        if (userIcon) userIcon.style.display = "inline-block";
    }
}

// 3. Welcome Message Generator Function
const generateWelcomeMessage = (name, role) => {
    const date = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
    
    if (role === 'admin') {
        return {
            subject: "Elite Administrative Access Granted",
            body: `Greetings, ${name}. Your administrative credentials for HotelHut have been verified on ${date}. You now have full oversight of the Living Gallery and reservation systems. Lead with excellence.`,
            isRead: false
        };
    } else {
        return {
            subject: "Welcome to the HotelHut Elite Club",
            body: `Dear ${name}, welcome to a world of refined luxury. Your membership was activated on ${date}. As an Elite member, you now have access to curated suites and personalized concierge services. We look forward to hosting your next masterpiece stay.`,
            isRead: false
        };
    }
};

// 4. Form Submission & Validation Logic
const form = document.querySelector('#luxuryForm');

form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = e.target.querySelector('button[type="submit"]');
    let formData = new FormData(form);
    
    const role = formData.get("role");
    const pass = formData.get("password");
    const cPass = formData.get("confirmPassword");
    const email = formData.get("email");
    const name = formData.get("name");

    // VALIDATION: Passwords Match
    if (pass !== cPass) {
        return alert("Luxury Tip: Passwords must match exactly.");
    }

    // TASK: ADMIN SECRET KEY VERIFICATION
    let generatedAdminCode = null;
    if (role === 'admin') {
        const secretInput = document.getElementById("adminSecret").value;
        const MASTER_KEY = "HH_MASTER_2026"; // Your private master key

        if (secretInput !== MASTER_KEY) {
            alert("⚠️ ACCESS DENIED: The Admin Secret Key is incorrect.");
            return;
        }
        generatedAdminCode = `HH-ADM-${Math.floor(1000 + Math.random() * 9000)}`;
    }

    // TASK: GENERATE WELCOME MESSAGE
    const welcomeMsg = generateWelcomeMessage(name, role);

    // UI Loading State
    btn.innerHTML = '<span>AUTHORIZING...</span> <i class="fas fa-spinner fa-spin"></i>';
    btn.disabled = true;

    // Check if email already exists
    const emailExists = await checkExistingEmail(email);
    if (emailExists) {
        alert("This email is already part of the Elite Club.");
        resetSubmitButton();
        return;
    }

    // Prepare Final Object with Welcome Greeting
    let userDetails = {
        name: name,
        email: email,
        password: pass,
        mobileNo: formData.get("mobileNo"),
        gender: formData.get("gender"),
        role: role,
        adminCode: generatedAdminCode,
        welcomeGreeting: welcomeMsg, // Stored for first login
        joinedDate: new Date().toLocaleDateString('en-GB'),
    };

    await saveUserToDatabase(userDetails);
});

// 5. Database Helper Functions
const checkExistingEmail = async (email) => {
    try {
        const resp = await fetch(`http://localhost:3000/users?email=${email}`);
        const data = await resp.json();
        return data.length > 0;
    } catch (err) { return false; }
};

const saveUserToDatabase = async (data) => {
    try {
        const response = await fetch("http://localhost:3000/users", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data),
        });

        if (response.ok) {
            showSuccessPopup(data.adminCode);
        } else {
            throw new Error("Registration failed");
        }
    } catch (error) {
        console.error(error);
        alert("Server error. Please ensure json-server is running.");
        resetSubmitButton();
    }
};

// 6. Success Popup Logic
function showSuccessPopup(adminCode) {
    const role = document.getElementById("userRole").value;
    const overlay = document.getElementById("successOverlay");
    const timerDisplay = document.getElementById("timer");
    const successDesc = document.querySelector(".success_card p");
    
    if (role === 'admin' && adminCode) {
        successDesc.innerHTML = `Admin verified! Your <strong>Unique Access Code</strong> is:<br>
        <span style="font-size:1.8rem; color:#c5a059; letter-spacing:2px; font-weight:700;">${adminCode}</span><br>
        <small style="color:red;">Save this code for your secure login.</small>`;
    }

    overlay.style.display = "flex";
    let timeLeft = role === 'admin' ? 7 : 3; 
    timerDisplay.innerText = timeLeft;

    const countdown = setInterval(() => {
        timeLeft--;
        timerDisplay.innerText = timeLeft;
        if (timeLeft <= 0) {
            clearInterval(countdown);
            window.location.href = "../login/login.html";
        }
    }, 1000);
}

// 7. UI Reset Helper
function resetSubmitButton() {
    const btn = document.querySelector(".submit_luxury_btn");
    const role = document.getElementById("userRole").value;
    btn.disabled = false;
    btn.innerHTML = role === 'admin' ? 
        '<span>CREATE ADMIN ACCOUNT</span> <i class="fas fa-crown"></i>' : 
        '<span>CREATE USER ACCOUNT</span> <i class="fas fa-arrow-right"></i>';
}