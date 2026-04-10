// Authorized check to reveal content
if (localStorage.getItem("role") === "admin") {
    document.body.classList.add("authorized");
}

const form = document.querySelector("#hotelRoomForm");
const imgInput = document.querySelector("#roomImgInput");
const previewBox = document.getElementById("imagePreview");
const dropZone = document.getElementById("dropZone");
const liveStatus = document.getElementById("live_status_text");

// Interaction: Trigger file picker
dropZone.addEventListener("click", () => imgInput.click());

// Real-time text feedback as you type
form.addEventListener('input', () => {
    const roomNo = document.getElementById('input_roomNo').value || "...";
    const price = document.getElementById('input_price').value || "0";
    liveStatus.innerHTML = `Preparing Suite <strong>#${roomNo}</strong> at <strong>₹${Number(price).toLocaleString()}</strong>/night.`;
});

/**
 * HIGH-QUALITY COMPRESSION UTILITY
 * Prevents "Payload Too Large" errors
 */
const compressImage = (file) => {
    return new Promise((resolve) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = (event) => {
            const img = new Image();
            img.src = event.target.result;
            img.onload = () => {
                const canvas = document.createElement("canvas");
                const MAX_WIDTH = 1280; // Optimized HD Width
                let width = img.width;
                let height = img.height;

                if (width > MAX_WIDTH) {
                    height *= MAX_WIDTH / width;
                    width = MAX_WIDTH;
                }
                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext("2d");
                ctx.drawImage(img, 0, 0, width, height);
                // Convert to JPEG at 0.7 quality (Best balance of size/looks)
                resolve(canvas.toDataURL("image/jpeg", 0.6));
            };
        };
    });
};

// Image Preview Logic
imgInput.addEventListener("change", async function() {
    const file = this.files[0];
    if (file) {
        liveStatus.innerText = "Optimizing photography...";
        const compressedData = await compressImage(file);
        previewBox.innerHTML = `<img src="${compressedData}" style="width:100%; height:100%; object-fit:cover;" alt="Preview">`;
        liveStatus.innerText = "Photography optimized. Ready.";
    }
});

form.addEventListener("submit", async (e) => {
    e.preventDefault();
    
    const formData = new FormData(form);
    const imageFile = imgInput.files[0];

    if (!imageFile) {
        alert("Elite Protocol: Please select a suite image.");
        return;
    }

    const submitBtn = document.getElementById("submitBtn");
    submitBtn.innerHTML = `<i class="fas fa-spinner fa-spin"></i> SYNCING RECORDS...`;
    submitBtn.disabled = true;

    // Compress the image before sending
    const finalImageUrl = await compressImage(imageFile);
    
    // Collect amenities
    const selectedAmenities = [];
    document.querySelectorAll('input[name="amenities"]:checked').forEach(cb => {
        selectedAmenities.push(cb.value);
    });

    const hotelRoomDetails = {
        id: String(Date.now()), // Proper unique ID
        roomNo: formData.get("roomNo"),
        roomPrice: formData.get("price"),
        roomType: formData.get("roomType"),
        capacity: formData.get("capacity"),
        amenities: selectedAmenities,
        description: formData.get("description") || "Experience ultimate luxury.",
        roomImage: finalImageUrl,
        roomStatus: "Available"
    };

    const success = await syncWithDatabase(hotelRoomDetails);
    
    if (success) {
        submitBtn.innerHTML = `<i class="fas fa-check"></i> DEPLOYED SUCCESSFULLY`;
        submitBtn.style.background = "#2ecc71";
        setTimeout(() => {
            window.location.href = "../adminDashboard/adminDashboard.html";
        }, 1500);
    } else {
        submitBtn.innerHTML = `<i class="fas fa-exclamation-triangle"></i> RETRY DEPLOYMENT`;
        submitBtn.disabled = false;
        submitBtn.style.background = "#e74c3c";
        alert("Upload Failed. Make sure you are running 'node server.js'!");
    }
});

const syncWithDatabase = async (data) => {
    try {
        const response = await fetch("http://192.168.1.27:3000/hotelsRooms", {
            method: "POST",
            headers: { 
                "Content-Type": "application/json"
            },
            body: JSON.stringify(data),
        });

        if (response.ok) {
            console.log("Elite Success: Suite deployed.");
            return true;
        } else {
            const errorText = await response.text();
            console.error("Server Error Code:", response.status);
            console.error("Server Detail:", errorText);
            return false;
        }
    } catch (error) {
        console.error("Network Error: Check if server.js is running in the terminal.", error);
        return false;
    }
};

/**
 * SECURITY PROTOCOL: AUTO-LOGOUT
 * Kicks user to login if inactive for 30 minutes
 */
const INACTIVITY_LIMIT = 30 * 60 * 1000; // 30 minutes in milliseconds
let idleTimer;

const performLogout = () => {
    console.warn("Session expired due to inactivity.");
    
    // Clear all security credentials
    localStorage.removeItem("role");
    localStorage.removeItem("id");
    localStorage.removeItem("userName");
    
    // Redirect with a security notice
    alert("Security Alert: Your session has expired due to 30 minutes of inactivity. Please login again.");
    window.location.href = "../login/login.html";
};

const resetIdleTimer = () => {
    // Clear the existing timer
    clearTimeout(idleTimer);
    
    // Restart the 30-minute countdown
    idleTimer = setTimeout(performLogout, INACTIVITY_LIMIT);
};

// Listen for any "Elite Activity" to reset the timer
const setupInactivityListeners = () => {
    // Activities that prove the Admin is still present
    const activityEvents = [
        'mousedown', 'mousemove', 'keypress', 
        'scroll', 'touchstart', 'click'
    ];

    activityEvents.forEach(eventName => {
        document.addEventListener(eventName, resetIdleTimer, true);
    });

    // Initialize the first timer on page load
    resetIdleTimer();
};

// Start the security guard
setupInactivityListeners();