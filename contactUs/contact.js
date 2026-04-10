// --- History Button Toggle ---
const historyBtn = document.getElementById("historyBtn");
const historyContent = document.getElementById("historyContent");

historyBtn.addEventListener("click", () => {
    historyContent.classList.toggle("active");
    historyBtn.innerHTML = historyContent.classList.contains("active")
        ? "Hide History"
        : "Discovery Full History";
});

// --- Database Integration (POST to db.json) ---
const complaintForm = document.getElementById("hotelComplaintForm");
const successOverlay = document.getElementById("feedback-success-overlay");
const closeSuccessBtn = document.getElementById("closeSuccessBtn");

complaintForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const submitBtn = document.getElementById("submitBtn");

    // Disable button to prevent double clicks
    submitBtn.disabled = true;
    submitBtn.innerHTML = `<span>SUBMITTING...</span> <i class="fas fa-spinner fa-spin"></i>`;

    const formData = new FormData(complaintForm);
    const feedbackData = {
        name: formData.get("name"),
        email: formData.get("email"),
        roomNo: formData.get("room_no"),
        phone: formData.get("mobileNo"),
        type: formData.get("type"),
        subject: formData.get("subject"),
        message: formData.get("message"),
        timestamp: new Date().toLocaleString()
    };

    try {
        const response = await fetch("http://localhost:3000/complaints", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(feedbackData)
        });

        if (response.ok) {
            successOverlay.style.display = "flex";
            complaintForm.reset();
        } else {
            throw new Error("Failed to save data");
        }
    } catch (error) {
        console.error("Error saving complaint : ", error);
        alert("Server Error : Please ensure your json-server is running on port 3000.");
    } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = `<span>SUBMIT FEEDBACK</span> <i class="fas fa-paper-plane"></i>`;
    }
});

// Close overlay logic
closeSuccessBtn.addEventListener("click", () => {
    successOverlay.style.display = "none";
});

// --- Live Ticket Tracker Logic ---
const trackBtn = document.getElementById("trackBtn");
const trackInput = document.getElementById("trackInput");
const statusResult = document.getElementById("statusResult");

trackBtn.addEventListener("click", async () => {
    const val = trackInput.value.trim();
    if (!val) {
        alert("Please enter your registered Email r Mobile Number.");
        return;
    }

    trackBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Checking...';

    try {
        const response = await fetch("http://localhost:3000/complaints");
        const complaints = await response.json();

        // Find the most recent complaint matching the input
        const userTicket = complaints.reverse().find(c => c.email === val || c.phone === val);

        if (userTicket) {
            displayTicketStatus(userTicket);
        } else {
            alert("No ticket found with those details. Please check and try again.");
            statusResult.style.display = "none";
        }
    } catch (error) {
        console.error("Tracker Error : ", error);
        alert("Failed to connect to server.");
    } finally {
        trackBtn.innerText = "Check Status";
    }
});

function displayTicketStatus(ticket) {
    statusResult.style.display = "block";
    document.getElementById("resId").innerText = `#HH-0${ticket.id || '77'}`;
    document.getElementById("resType").innerText = ticket.type;

    // Reset Steps
    const steps = [document.getElementById("step1"), document.getElementById("step2"), document.getElementById("step3")];
    const lines = [document.getElementById("line1"), document.getElementById("line2")];

    steps.forEach(s => s.classList.remove("active"));
    lines.forEach(l => l.classList.remove("active"));

    // Set Status Logic (Defaulting to 'Reviewing' for demo)
    // In a real app, you would have a 'status' field in your db.json
    steps[0].classList.add("active");

    if(ticket.status === "Resolved") {
        steps[1].classList.add("active");
        steps[2].classList.add("active");
        lines[0].classList.add("active");
        lines[1].classList.add("active");
    } else {
        // Default "Under Review" state
        steps[1].classList.add("active");
        lines[0].classList.add("active");
    }

    statusResult.scrollIntoView({ behavior: 'smooth' });
}