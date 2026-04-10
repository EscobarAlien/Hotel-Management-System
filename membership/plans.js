const API_URL = "http://localhost:3000/users";
let selectedPlan = { name: "", price: 0 };

const initElitePlans = async () => {
    const id = localStorage.getItem("id");
    if (!id) return;

    try {
        const res = await fetch(`${API_URL}/${id}`);
        const user = await res.json();

        // UI Header Sync
        document.getElementById("userPill").innerText = user.name[0].toUpperCase();
        document.getElementById("welcomeName").innerText = `Welcome, ${user.name}`;
        
        // Data Sync
        const tier = user.membershipTier || "Silver";
        const points = user.elitePoints || 12;
        document.getElementById("currentLevelText").innerText = tier;
        document.getElementById("currentLevelBadge").innerText = `${tier} Member`;
        document.getElementById("userPoints").innerText = points;

        // Progress Calculation (Assuming 50 is the goal for next jump)
        const progress = (points / 50) * 100;
        document.getElementById("progressFill").style.width = `${progress}%`;

        highlightCurrentTier(tier);
    } catch (err) { console.error("Elite System Sync Failure"); }
};

const highlightCurrentTier = (tier) => {
    document.querySelectorAll(".upgrade_btn").forEach(b => {
        b.innerText = "Upgrade";
        b.disabled = false;
    });
    const active = document.getElementById(`btn-${tier}`);
    if (active) {
        active.innerText = "Current Tier";
        active.disabled = true;
    }
};

// Payment Terminal Controls
const modal = document.getElementById("paymentModal");

document.querySelectorAll(".upgrade_btn").forEach(btn => {
    btn.onclick = () => {
        selectedPlan.name = btn.getAttribute("data-name");
        selectedPlan.price = btn.getAttribute("data-price");
        
        document.getElementById("targetPlanName").innerText = selectedPlan.name;
        document.getElementById("targetPlanPrice").innerText = `₹${selectedPlan.price}`;
        modal.style.display = "flex";
    };
});

const switchPay = (method) => {
    document.querySelectorAll(".pay_content").forEach(c => c.style.display = "none");
    document.querySelectorAll(".p_tab").forEach(t => t.classList.remove("active"));
    document.getElementById(`pay-${method}`).style.display = "block";
    event.currentTarget.classList.add("active");
};

const closePayment = () => modal.style.display = "none";

document.getElementById("processPayment").onclick = async () => {
    const payBtn = document.getElementById("processPayment");
    payBtn.disabled = true;
    payBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Verifying Transaction...';

    // Simulate Payment Gateway Handshake
    setTimeout(async () => {
        try {
            await fetch(`${API_URL}/${localStorage.getItem("id")}`, {
                method: "PATCH",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify({ 
                    membershipTier: selectedPlan.name,
                    elitePoints: 50 // Bump points on purchase
                })
            });
            alert("Payment Verified! Your Elite Status has been updated.");
            location.reload();
        } catch (e) { alert("Server Error"); payBtn.disabled = false; }
    }, 3000);
};

document.addEventListener("DOMContentLoaded", initElitePlans);