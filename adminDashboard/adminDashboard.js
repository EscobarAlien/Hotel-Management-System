// Global variable to hold data for real-time alerts and charts
let globalBookings = [];

document.addEventListener("DOMContentLoaded", async () => {
    try {

        // 1. Concurrent Data Fetching (Including new Supplies endpoint)
        const [bookingsResp, roomsResp, ticketResp, supplyResp, noteResp] = await Promise.all([
            fetch("http://localhost:3000/bookings"),
            fetch("http://localhost:3000/hotelsRooms"),
            fetch("http://localhost:3000/tickets"),
            fetch("http://localhost:3000/supplies"),
            fetch("http://localhost:3000/handoverNote") // Fetches the array
        ]);

        globalBookings = await bookingsResp.json();
        const rooms = await roomsResp.json();
        const tickets = await ticketResp.json();
        const supplies = await supplyResp.json();
        const noteDataArray = await noteResp.json(); // This is an array

        // 2. Initialize Dashboard Components
        renderDashboard(globalBookings, rooms);
        checkEliteAlerts(globalBookings); 
        renderOccupancyTable(rooms);
        renderTicketTable(tickets);
        renderHeatmap(rooms);
        checkInventoryLevels(supplies);

        // 3. FIX: Load the FIRST note from the array into the UI
        if (noteDataArray && noteDataArray.length > 0) {
            const latestNote = noteDataArray[0]; // Get the object from the array
            document.getElementById("handoverNoteArea").value = latestNote.content;
            document.getElementById("noteTimestamp").innerText = `Last updated: ${latestNote.updatedAt}`;
        }

    } catch (e) {
        console.error("Admin Command Center Load Error", e);
    }
});

/**
 * TASK: SAVE HANDOVER NOTE (FIXED)
 * Targets the specific ID inside the array
 */
const saveHandoverNote = async () => {
    const noteArea = document.getElementById("handoverNoteArea");
    const noteText = noteArea ? noteArea.value : "";
    const timestamp = new Date().toLocaleString();

    const updatedNote = {
        id: "current-note", // Must match the ID in your db.json
        content: noteText,
        updatedAt: timestamp
    };

    try {
        // FIX: We must target /handoverNote/current-note to update the specific item in the array
        await fetch("http://localhost:3000/handoverNote/current-note", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(updatedNote)
        });

        const stampEl = document.getElementById("noteTimestamp");
        if (stampEl) stampEl.innerText = `Last updated: ${timestamp}`;
        
        // Luxury button feedback
        const saveBtn = document.querySelector(".handover_header .btn_table_action");
        if (saveBtn) {
            const originalContent = saveBtn.innerHTML;
            saveBtn.innerHTML = '<i class="fas fa-check"></i> SAVED TO DB';
            saveBtn.style.color = "#2ecc71";
            saveBtn.style.borderColor = "#2ecc71";
            
            setTimeout(() => {
                saveBtn.innerHTML = originalContent;
                saveBtn.style.color = "";
                saveBtn.style.borderColor = "";
            }, 2000);
        }
    } catch (e) {
        alert("Elite Server Error: Note could not be saved to db.json. Ensure json-server is running.");
        console.error(e);
    }
};

/**
 * UTILITY: Rolling Number Animation
 */
const animateValue = (id, start, end, duration, isCurrency = false) => {
    const obj = document.getElementById(id);
    if (!obj) return;

    let startTimestamp = null;
    const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        const currentVal = Math.floor(progress * (end - start) + start);

        obj.innerText = isCurrency
            ? `₹${currentVal.toLocaleString()}`
            : `${currentVal}%`;

        if (progress < 1) {
            window.requestAnimationFrame(step);
        }
    };
    window.requestAnimationFrame(step);
};

/**
 * MAIN DASHBOARD RENDERER
 */
const renderDashboard = (bookings, rooms) => {
    const totalRevenue = bookings.reduce((sum, b) => sum + parseInt(b.grandTotal || 0), 0);
    const projection = Math.round(totalRevenue * 1.15);
    const occupied = rooms.filter(r => r.roomStatus !== "Available").length;
    const occupancyRate = rooms.length > 0 ? ((occupied / rooms.length) * 100) : 0;

    animateValue("totalRevenue", 0, totalRevenue, 2000, true);
    animateValue("projectedRevenue", 0, projection, 2000, true);
    animateValue("occupancyRate", 0, Math.round(occupancyRate), 2000, false);

    renderRevenueChart(bookings);
    renderPopularityChart(bookings);
    updateRevenueTarget(bookings);
};

/**
 * TASK: OCCUPANCY HEATMAP
 */
const renderHeatmap = (rooms) => {
    const container = document.getElementById("occupancyHeatmap");
    if (!container) return;

    container.innerHTML = rooms.map(room => {
        const isOccupied = room.roomStatus !== "Available";
        return `
            <div class="room_square ${isOccupied ? 'room_occupied' : 'room_avail'}" title="Room ${room.roomNo} - ${room.roomStatus}">
                ${room.roomNo}
            </div>`;
    }).join('');
};

/**
 * TASK: INVENTORY MONITORING
 */
const checkInventoryLevels = (supplies) => {
    const container = document.getElementById("inventoryAlerts");
    if (!container) return;

    container.innerHTML = supplies.map(item => {
        const isLow = item.quantity < item.minRequired;
        return `
            <div class="inventory_item ${isLow ? 'item_low' : ''}">
                <div>
                    <strong style="display:block; color: white;">${item.name}</strong>
                    <small class="text-muted">Category: ${item.category}</small>
                </div>
                <div class="text-end d-flex align-items-center gap-3">
                    <div class="text-end">
                        <span class="stock_badge ${isLow ? 'bg_danger_glass' : ''}">${item.quantity} units</span>
                        ${isLow ? '<p style="color: #e74c3c; font-size: 9px; margin:0; font-weight:700;">LOW STOCK</p>' : ''}
                    </div>
                    <button class="btn_table_action" style="padding: 5px 10px;" 
                        onclick="openInventoryModal('${item.id}', '${item.name}', ${item.quantity}, ${item.minRequired})">
                        <i class="fas fa-pen"></i>
                    </button>
                </div>
            </div>`;
    }).join('');
};

/**
 * Modal Logic Functions
 */
let activeItemId = null;

const openInventoryModal = (id, name, qty, min) => {
    activeItemId = id;
    document.getElementById("modalItemName").innerText = name;
    document.getElementById("modalQuantityInput").value = qty;
    document.getElementById("modalMinReq").innerText = min;
    document.getElementById("inventoryModal").style.display = "block";
    document.getElementById("saveInventoryBtn").onclick = () => saveStockUpdate();
};

const closeModal = () => {
    document.getElementById("inventoryModal").style.display = "none";
};

const adjustLocalCount = (val) => {
    const input = document.getElementById("modalQuantityInput");
    let current = parseInt(input.value);
    if(current + val >= 0) input.value = current + val;
};

const saveStockUpdate = async () => {
    const newQty = parseInt(document.getElementById("modalQuantityInput").value);
    try {
        await fetch(`http://localhost:3000/supplies/${activeItemId}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ quantity: newQty })
        });
        closeModal();
        location.reload();
    } catch (e) {
        alert("Elite Database Connection Error");
    }
};

window.onclick = function(event) {
    const modal = document.getElementById("inventoryModal");
    if (event.target == modal) closeModal();
}

/**
 * TABLE RENDERERS
 */
const renderOccupancyTable = (rooms) => {
    const tbody = document.getElementById("occupancyTableBody");
    if (!tbody) return;

    tbody.innerHTML = rooms.map(room => {
        const isAvailable = room.roomStatus === "Available";
        return `
            <tr>
                <td><strong style="color: var(--gold)">#${room.roomNo || 'N/A'}</strong></td>
                <td>${(room.roomType || 'Suite').toUpperCase()}</td>
                <td>
                    <div class="status_container">
                        <span class="dot ${isAvailable ? 'dot_available' : 'dot_occupied'}"></span>
                        <span class="status_text" style="color: ${isAvailable ? '#2ecc71' : 'var(--gold)'}">${room.roomStatus}</span>
                    </div>
                </td>
                <td>
                    <div class="d-flex gap-2">
                        <button class="btn_table_action" onclick="window.location.href='../roomsPage/rooms.html'">VIEW</button>
                        <button class="btn_table_action" style="color: #ff4d4d;" onclick="deleteRoom('${room.id}')">DELETE</button>
                    </div>
                </td>
            </tr>`;
    }).join('');
};

const renderTicketTable = (tickets) => {
    const tbody = document.getElementById("ticketTableBody");
    if (!tbody) return;

    tbody.innerHTML = tickets.map(t => {
        const isResolved = t.status === "Resolved";
        return `
            <tr>
                <td><strong style="color: var(--gold)">#${t.id.toUpperCase()}</strong></td>
                <td>${t.guestName || 'Guest'}</td>
                <td><small>${t.subject || t.message || 'No info'}</small></td>
                <td><span class="status_pill ${isResolved ? 'pill_available' : 'pill_occupied'}">${t.status}</span></td>
                <td>
                    ${!isResolved ? `<button class="btn_table_action" style="color: #2ecc71; border-color: #2ecc71;" onclick="resolveTicket('${t.id}')">RESOLVE</button>` : `<span class="text-muted small">Fixed</span>`}
                </td>
            </tr>`;
    }).join('');
};

/**
 * DATA UPDATES & ALERTS
 */
const resolveTicket = async (id) => {
    if (!confirm("Confirm resolution?")) return;
    await fetch(`http://localhost:3000/tickets/${id}`, {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "Resolved" })
    });
    location.reload();
};

const deleteRoom = async (id) => {
    if (confirm("Delete this suite permanently?")) {
        await fetch(`http://localhost:3000/hotelsRooms/${id}`, { method: "DELETE" });
        location.reload();
    }
};

const checkEliteAlerts = (bookings) => {
    const eliteBookings = bookings.filter(b => parseInt(b.grandTotal) > 50000).reverse();
    const list = document.getElementById("alertList");
    const count = document.getElementById("notifyCount");
    if (eliteBookings.length > 0) {
        count.innerText = eliteBookings.length;
        list.innerHTML = eliteBookings.slice(0, 5).map(b => `
            <div class="p-3 border-bottom border-secondary">
                <strong style="color: var(--gold)">₹${parseInt(b.grandTotal).toLocaleString()}</strong>
                <p class="m-0 small" style="color: white;">Guest: ${b.name || 'Elite Member'}</p>
                <small class="text-muted">Room ${b.roomNo}</small>
            </div>`).join('');
    }
};

/**
 * CHARTS & REPORTS
 */
const updateRevenueTarget = (bookings) => {
    const MONTHLY_TARGET = 500000;
    const currentRevenue = bookings.reduce((sum, b) => sum + parseInt(b.grandTotal || 0), 0);
    let percentage = (currentRevenue / MONTHLY_TARGET) * 100;
    document.getElementById("progressFill").style.width = `${Math.min(percentage, 100)}%`;
    document.getElementById("targetPercentage").innerText = `${Math.round(percentage)}%`;
    document.getElementById("currentRevenueText").innerText = `₹${currentRevenue.toLocaleString()}`;
};

const renderRevenueChart = (bookings) => {
    const ctx = document.getElementById('revenueChart').getContext('2d');
    const recent = bookings.slice(-7);
    new Chart(ctx, {
        type: 'line',
        data: {
            labels: recent.map(b => b.checkIn),
            datasets: [{
                label: 'Revenue (₹)', data: recent.map(b => b.grandTotal),
                borderColor: '#c5a059', backgroundColor: 'rgba(197, 160, 89, 0.1)',
                fill: true, tension: 0.4, pointRadius: 6, pointBackgroundColor: '#fff'
            }]
        },
        options: { responsive: true, plugins: { legend: { display: false } }, scales: { y: { grid: { color: '#333' }, ticks: { color: '#888' } }, x: { grid: { display: false }, ticks: { color: '#888' } } } }
    });
};

const renderPopularityChart = (bookings) => {
    const ctx = document.getElementById('roomPopChart').getContext('2d');
    const counts = {};
    bookings.forEach(b => { counts[b.roomType] = (counts[b.roomType] || 0) + 1; });
    new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: Object.keys(counts),
            datasets: [{ data: Object.values(counts), backgroundColor: ['#c5a059', '#1a1a1a', '#444', '#888'], borderWidth: 0 }]
        },
        options: { cutout: '80%', plugins: { legend: { position: 'bottom', labels: { color: '#888', padding: 20 } } } }
    });
};

const downloadExecutiveReport = () => {
    const element = document.getElementById('reportArea');
    const reportHeader = `<div style="text-align: center; margin-bottom: 40px; border-bottom: 2px solid #c5a059; padding-bottom: 20px;"><h1 style="color: #111; letter-spacing: 5px; margin: 0;">HOTELHUT</h1><p style="color: #c5a059; text-transform: uppercase; font-size: 12px; letter-spacing: 2px;">Executive Intelligence Summary</p><p style="color: #888; font-size: 10px;">Generated on: ${new Date().toLocaleString()}</p></div>`;
    const originalHTML = element.innerHTML;
    element.innerHTML = reportHeader + originalHTML;
    html2pdf().set({ margin: [0.5, 0.5], filename: `HotelHut_Report_${new Date().toISOString().split('T')[0]}.pdf`, image: { type: 'jpeg', quality: 1.0 }, html2canvas: { scale: 2, useCORS: true, backgroundColor: "#ffffff" }, jsPDF: { unit: 'in', format: 'a4', orientation: 'portrait' } }).from(element).save().then(() => { element.innerHTML = originalHTML; location.reload(); });
};

function toggleNotifications() {
    const panel = document.getElementById("notifyPanel");
    panel.style.display = panel.style.display === "block" ? "none" : "block";
}