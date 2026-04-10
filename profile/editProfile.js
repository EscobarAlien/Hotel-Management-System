const API_URL = "http://localhost:3000/users";

// --- HELPER: Set Avatar Visuals ---
const updateAvatarUI = (name, photoBase64) => {
    const container = document.getElementById("userAvatarContainer");
    const removeBtn = document.getElementById("removePhotoBtn");

    if (photoBase64) {
        // Show the uploaded image
        container.innerHTML = `<img src="${photoBase64}" alt="Profile" style="width: 100%; height:100%; object-fit: cover;">`;
        if (removeBtn) removeBtn.style.display = "flex";
    } else {
        // Show the Initials Avatar
        const initial = name ? name[0].toUpperCase() : "G";
        container.innerHTML = `<span id="userInitials">${initial}</span>`;
        if (removeBtn) removeBtn.style.display = "none";
    }
};

const loadUserProfile = async () => {
    const userId = localStorage.getItem("id");
    if (!userId) return window.location.href = "../login/login.html";

    try {
        const response = await fetch(`${API_URL}/${userId}`);
        const user = await response.json();

        // 1. Populate UI Identifiers & Avatar
        updateAvatarUI(user.name, user.profilePic);
        
        document.getElementById("displayFullName").innerText = user.name;
        document.getElementById("displayRole").innerText = user.role === 'admin' ? 'Administrator' : 'Elite Member';
        document.getElementById("displayJoinedDate").innerText = user.joinedDate;
        document.getElementById("displayId").innerText = `#${user.id}`;

        // 2. Populate Form Inputs
        document.getElementById("userName").value = user.name;
        document.getElementById("userEmail").value = user.email;
        document.getElementById("userMobile").value = user.mobileNo || "";
        document.getElementById("userGender").value = user.gender || "male";

        // 3. Sync Preference Switches
        document.getElementById("notifToggle").checked = user.preferences?.notifications ?? true;
        document.getElementById("twoStepToggle").checked = user.preferences?.twoStep ?? false;

        calculateProfileStrength(user);
    } catch (error) { console.error("Elite System Error:", error); }
};

// --- FEATURE: Handle Image Upload ---
document.getElementById("avatarUpload").addEventListener("change", function(e) {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = async () => {
        const base64String = reader.result;
        const userId = localStorage.getItem("id");

        try {
            // Immediately update the database with the new picture
            await fetch(`${API_URL}/${userId}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ profilePic: base64String })
            });
            // Update UI
            updateAvatarUI(document.getElementById("userName").value, base64String);
            alert("Elite Portrait Updated.");
        } catch (err) {
            alert("Upload failed. Image might be too large.");
        }
    };
    reader.readAsDataURL(file); // Converts image to a string
});

// --- FEATURE: Remove Photo ---
document.getElementById("removePhotoBtn").onclick = async () => {
    if (confirm("Reset to default avatar?")) {
        const userId = localStorage.getItem("id");
        try {
            await fetch(`${API_URL}/${userId}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ profilePic: null })
            });
            updateAvatarUI(document.getElementById("userName").value, null);
        } catch (err) { alert("Action failed."); }
    }
};

// --- Update Profile Strength Calculation (Including Photo) ---
const calculateProfileStrength = (user) => {
    let score = 0;
    if (user.name) score += 20;
    if (user.mobileNo) score += 20;
    if (user.gender) score += 20;
    if (user.profilePic) score += 20; // 20% bonus for having a photo
    if (user.id) score += 20;

    const bar = document.getElementById("strengthBar");
    const text = document.getElementById("strengthText");
    bar.style.width = score + "%";
    text.innerText = score + "%";
};

// Form submit logic remains the same...
document.getElementById("editProfileForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const userId = localStorage.getItem("id");
    const btn = e.target.querySelector("button");
    
    const updatedData = {
        name: document.getElementById("userName").value,
        mobileNo: document.getElementById("userMobile").value,
        gender: document.getElementById("userGender").value,
        preferences: {
            notifications: document.getElementById("notifToggle").checked,
            twoStep: document.getElementById("twoStepToggle").checked
        }
    };

    btn.disabled = true;
    btn.innerText = "Synchronizing...";

    try {
        const res = await fetch(`${API_URL}/${userId}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(updatedData)
        });

        if (res.ok) {
            localStorage.setItem("userName", updatedData.name);
            alert("Elite Profile Synchronized.");
            location.reload();
        }
    } catch (err) { alert("Sync Failed."); }
});

// Delete Logic
document.getElementById("deleteBtn").onclick = async () => {
    if(confirm("DANGER: Permanently purge all HotelHut data?")) {
        await fetch(`${API_URL}/${localStorage.getItem("id")}`, { method: "DELETE" });
        localStorage.clear();
        window.location.href = "../homePage/index.html";
    }
};

// Initial Load
document.addEventListener("DOMContentLoaded", loadUserProfile);