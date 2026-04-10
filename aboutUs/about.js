// --- 1. Global Job Database ---
const jobsData = [
    { title: "Front Office Executive", dept: "Front Office", loc: "Lucknow, India", type: "Full-Time", desc: "Redefine guest hospitality. You will be the first point of contact for our luxury guests, managing check-ins and concierge-level assistance." },
    { title: "Luxury Concierge", dept: "Front Office", loc: "Mumbai, India", type: "Full-Time", desc: "Curate exclusive experiences. Responsible for managing VIP guest requests and providing personalized city tour recommendations." },
    { title: "Executive Sous Chef", dept: "Kitchen", loc: "Mumbai, India", type: "Full-Time", desc: "Craft world-class menus. Oversee the culinary operations in our premium restaurants and ensure 5-star dining standards." },
    { title: "Guest Relations Manager", dept: "Management", loc: "Remote", type: "Contract", desc: "Lead global operations. Oversee our collection of villas and manors to ensure brand consistency and high guest satisfaction." }
];

// --- 2. Dynamic Rendering Logic ---
const renderJobs = (filterValue = "all") => {
    const container = document.getElementById("dynamicJobList");
    if (!container) return;

    container.innerHTML = "";

    // FIXED: Strict string matching for filtering
    const filtered = filterValue === "all" 
        ? jobsData 
        : jobsData.filter(j => j.dept.toLowerCase() === filterValue.toLowerCase());

    filtered.forEach(job => {
        const card = document.createElement("div");
        card.className = "job_card";
        card.innerHTML = `
            <div class="job_main_info">
                <div class="job_info">
                    <span class="dept_badge">${job.dept}</span>
                    <h4>${job.title}</h4>
                    <p><i class="fas fa-map-marker-alt"></i> ${job.loc} | ${job.type}</p>
                    <button class="view_more_btn">View Details <i class="fas fa-chevron-down"></i></button>
                </div>
                <button class="apply_trigger" data-job="${job.title}">Apply Now</button>
            </div>
            <div class="job_details_toggle">
                <p class="job_desc_title">Role Description:</p>
                <p class="job_desc_text">${job.desc}</p>
            </div>
        `;

        // Toggle Detail Drawer
        card.querySelector(".view_more_btn").onclick = () => card.classList.toggle("expanded");
        container.appendChild(card);
    });

    // Re-bind modal triggers for the new buttons just created
    attachApplyListeners();
};

// --- 3. Animation on Scroll for Team Cards ---
const observerOptions = { threshold: 0.2 };
const teamObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = "1";
            entry.target.style.transform = "translateY(0)";
        }
    });
}, observerOptions);

document.querySelectorAll('.team_card').forEach(card => {
    card.style.opacity = "0";
    card.style.transform = "translateY(30px)";
    card.style.transition = "all 0.6s ease-out";
    teamObserver.observe(card);
});

// --- 4. Careers & Application Logic ---
const careerModal = document.getElementById("careerModal");
const careerForm = document.getElementById("careerForm");
const successOverlay = document.getElementById("applicationSuccessOverlay");
const closeSuccessOverlay = document.getElementById("closeSuccessOverlay");

// Helper to attach modal triggers to Apply Now buttons
function attachApplyListeners() {
    const jobTitleDisplay = document.getElementById("jobTitleDisplay");
    const hiddenJobInput = document.getElementById("hiddenJobInput");

    document.querySelectorAll(".apply_trigger").forEach(btn => {
        // FIXED: Exclude the 'Return' button from opening the modal again
        if (btn.id !== "closeSuccessOverlay") {
            btn.onclick = () => {
                const jobName = btn.getAttribute("data-job");
                if (jobTitleDisplay) jobTitleDisplay.innerText = jobName;
                if (hiddenJobInput) hiddenJobInput.value = jobName;
                if (careerModal) careerModal.style.display = "flex";
            };
        }
    });
}

// Close Modal logic (X button)
if (document.querySelector(".close_modal")) {
    document.querySelector(".close_modal").onclick = () => {
        careerModal.style.display = "none";
    };
}

// Close Success Overlay logic - FIXED
if (closeSuccessOverlay && successOverlay) {
    closeSuccessOverlay.addEventListener("click", (e) => {
        e.preventDefault(); 
        successOverlay.style.display = "none"; // Hide the overlay
        // Scroll back to careers section for smooth transition
        const careersSection = document.getElementById('careers');
        if(careersSection) careersSection.scrollIntoView({ behavior: 'smooth' });
    });
}

// Department Filter Logic
document.querySelectorAll(".filter_btn").forEach(btn => {
    btn.addEventListener("click", () => {
        document.querySelectorAll(".filter_btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        renderJobs(btn.getAttribute("data-filter"));
    });
});

// --- 5. CV Submission to db.json ---
if (careerForm) {
    careerForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const submitBtn = document.getElementById("careerSubmitBtn");
        const previewBox = document.getElementById("filePreview");

        submitBtn.disabled = true;
        submitBtn.innerHTML = `Submitting... <i class="fas fa-spinner fa-spin"></i>`;

        const formData = new FormData(careerForm);
        const applicationData = {
            position: formData.get("applied_position"),
            name: formData.get("application_name"),
            email: formData.get("applicant_email"),
            portfolio: formData.get("portfolio_url"),
            cvLink: formData.get("cv_link"),
            appliedDate: new Date().toLocaleString()
        };

        try {
            const response = await fetch("http://localhost:3000/applications", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(applicationData)
            });

            if (response.ok) {
                if (careerModal) careerModal.style.display = "none";
                if (successOverlay) successOverlay.style.display = "flex"; // Show success overlay
                careerForm.reset();
                if (previewBox) previewBox.className = "file_preview_box"; // Reset preview icon
            } else {
                throw new Error("Submission failed!");
            }
        } catch (error) {
            console.error("Error:", error);
            alert("Submission failed. Ensure json-server is running on port 3000.");
        } finally {
            submitBtn.disabled = false;
            submitBtn.innerHTML = `Submit Application <i class="fas fa-paper-plane"></i>`;
        }
    });
}

// --- 6. Resume Preview Logic ---
const cvInput = document.getElementById("cvLinkInput");
const previewBox = document.getElementById("filePreview");

if (cvInput && previewBox) {
    cvInput.addEventListener("input", (e) => {
        const url = e.target.value.toLowerCase();
        const icon = previewBox.querySelector("i");
        
        previewBox.className = "file_preview_box";
        
        if (!url) {
            icon.className = "fas fa-link default_link_icon";
            return;
        }

        if (url.includes(".pdf")) {
            previewBox.classList.add("pdf_active");
            icon.className = "fas fa-file-pdf";
        } 
        else if (url.includes(".doc") || url.includes("word")) {
            previewBox.classList.add("word_active");
            icon.className = "fas fa-file-word";
        } 
        else if (url.includes("drive.google") || url.includes("dropbox")) {
            previewBox.classList.add("drive_active");
            icon.className = "fas fa-cloud-upload-alt";
        } 
        else {
            icon.className = "fas fa-globe";
        }
    });
}

// Initial Load
renderJobs();