let activeContainer = document.getElementById("activeBookings");
let pastContainer = document.getElementById("pastBookings");
let allCachedBookings = []; 

/**
 * 1. UI LOADERS
 */
const showLoader = () => {
    if (activeContainer) {
        activeContainer.innerHTML = `
            <div id="loader-container">
                <div class="spinner"></div>
                <p class="loader-text" style="color: var(--gold); letter-spacing: 2px;">SYNCING ELITE RECORDS...</p>
            </div>`;
    }
    if (pastContainer) pastContainer.innerHTML = "";
};

/**
 * 2. MAIN DATA FETCHING
 */
let bookingData = async () => {
    showLoader();
    try {
        let response = await fetch("http://localhost:3000/bookings");
        allCachedBookings = await response.json();
        renderBookings(allCachedBookings);
        checkAdminPrivileges();
    } catch (error) {
        console.error("Data Fetch Error:", error);
        activeContainer.innerHTML = "<h2 class='text-center w-100 text-danger'>Server Offline.</h2>";
    }
};

/**
 * 3. RENDERING ENGINE
 */
const renderBookings = (data) => {
    let currentUserID = localStorage.getItem("id");
    let currentUserRole = localStorage.getItem("role");
    let today = new Date().toISOString().split('T')[0];

    let filtered = data.filter(b => 
        currentUserRole === 'admin' || String(b.userId) === String(currentUserID)
    );

    const countBadge = document.getElementById("resultsCount");
    if(countBadge) countBadge.innerText = `${filtered.length} Records`;

    activeContainer.innerHTML = "";
    pastContainer.innerHTML = "";
    let lifetimeSpend = 0;

    if (filtered.length === 0) {
        activeContainer.innerHTML = `<div class="text-center py-5 w-100"><h2 style="color: #ccc;">No records found.</h2></div>`;
        document.getElementById("totalSpendSummary").style.display = "none";
        return;
    }

    filtered.reverse().forEach((book) => {
        let isPast = book.checkOut < today || book.status === "Checked Out";
        if (isPast) lifetimeSpend += parseInt(book.grandTotal || 0);

        let statusClass = book.status === "Checked In" ? "status_checked_in" : 
                          (book.status === "Checked Out" ? "status_checked_out" : "status_confirmed");

        let ratingHTML = "";
        if (isPast && currentUserRole !== 'admin') {
            ratingHTML = book.userRating ? 
                `<div class="rating_box"><div class="rated_badge">${'<i class="fas fa-star"></i>'.repeat(book.userRating)} <span class="ms-2">EXPERIENCE RATED</span></div></div>` :
                `<div class="rating_box"><p class="rating_text">Rate your stay</p><div class="stars_container">${[1,2,3,4,5].map(n => `<button class="star_btn" onclick="submitRating('${book.id}', ${n})"><i class="fas fa-star"></i></button>`).join('')}</div></div>`;
        }

        let card = document.createElement("article");
        card.className = isPast ? "booking-card past-stay-card animate_fade" : "booking-card animate_fade";
        card.innerHTML = `
            <div class="suite_info">
                <div class="d-flex align-items-center gap-2">
                    <span class="status_badge ${statusClass}">${book.status || 'Confirmed'}</span>
                    ${currentUserRole === "admin" ? '<span class="status_badge" style="background:#eee; color:#666;">Admin View</span>' : ''}
                </div>
                <h3 class="mt-2">${book.roomType.toUpperCase()} Suite - #${book.roomNo}</h3>
                <p class="stay_dates"><i class="far fa-calendar-alt"></i> ${book.checkIn} to ${book.checkOut}</p>
                <p class="mb-0" style="font-weight: 600; color: var(--gold);">Guest: ${book.name || 'Elite Member'}</p>
                ${ratingHTML}
                ${currentUserRole === 'admin' ? `
                    <div class="admin_controls">
                        <button class="status_btn btn_checkin" onclick="updateStatus('${book.id}', 'Checked In')">MARK CHECK-IN</button>
                        <button class="status_btn btn_checkout" onclick="updateStatus('${book.id}', 'Checked Out')">MARK CHECK-OUT</button>
                    </div>` : ''}
            </div>
            <div class="card_actions">
                <button class="btn_luxury_outline" onclick="downloadInvoice('${book.id}')"><i class="fas fa-file-download"></i> INVOICE</button>
                ${!isPast ? `<button class="btn_luxury_outline btn_cancel" onclick="confirmCancellation('${book.id}', '${book.roomNo}')">CANCEL</button>` : ''}
            </div>`;

        isPast ? pastContainer.append(card) : activeContainer.append(card);
    });

    const spendBox = document.getElementById("totalSpendSummary");
    if (lifetimeSpend > 0) {
        spendBox.style.display = "flex";
        document.getElementById("grandTotalAmount").innerText = `₹${lifetimeSpend.toLocaleString()}`;
    } else {
        spendBox.style.display = "none";
    }
};

/**
 * 4. SEARCH & EXPORT
 */
const filterReservations = () => {
    let query = document.getElementById("bookingSearch").value.toLowerCase();
    let filteredData = allCachedBookings.filter(b => 
        (b.name && b.name.toLowerCase().includes(query)) || (b.roomNo && String(b.roomNo).includes(query))
    );
    renderBookings(filteredData);
};

const checkAdminPrivileges = () => {
    const exportBtn = document.getElementById("adminExportBtn");
    if (localStorage.getItem("role") === "admin" && exportBtn) exportBtn.style.display = "flex";
};

const exportToExcel = () => {
    const excelData = allCachedBookings.map(book => ({
        "Booking ID": book.id,
        "Guest Name": book.name,
        "Room No": book.roomNo,
        "Room Type": book.roomType.toUpperCase(),
        "Check-In": book.checkIn,
        "Check-Out": book.checkOut,
        "Nights": book.nights,
        "Base Rate": `₹${book.roomRate}`,
        "Add-On": book.addOnName || "None",
        "Grand Total": `₹${book.grandTotal}`,
        "Status": book.status,
        "User ID": book.userId,
        "Booking Date": book.date ? new Date(book.date).toLocaleDateString() : 'N/A'
    }));
    const worksheet = XLSX.utils.json_to_sheet(excelData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Bookings");
    XLSX.writeFile(workbook, `HotelHut_Report_${new Date().toISOString().split('T')[0]}.xlsx`);
};

/**
 * 5. TASK: LUXURY INVOICE DESIGN (FIXED EMPTY PDF)
 */
const downloadInvoice = async (bookingId) => {
    try {
        const resp = await fetch(`http://localhost:3000/bookings/${bookingId}`);
        const book = await resp.json();
        
        // --- NAME RECOVERY LOGIC ---
        // If name is missing or undefined in the booking, fetch it from the users collection
        let guestName = book.name;
        
        if (!guestName || guestName === "undefined") {
            try {
                const userResp = await fetch(`http://localhost:3000/users/${book.userId}`);
                const userData = await userResp.json();
                guestName = userData.name || "Valued Elite Member";
            } catch (userErr) {
                guestName = "Valued Elite Member";
            }
        }
        // ---------------------------

        const target = document.getElementById("hidden_pdf_target");
        target.style.display = "block";

        target.innerHTML = `
            <div style="padding: 60px; background: #fff; font-family: 'Helvetica Neue', Arial, sans-serif; color: #111; width: 800px; margin: auto;">
                <table style="width: 100%; border-bottom: 3px solid #c5a059; padding-bottom: 30px; margin-bottom: 40px;">
                    <tr>
                        <td>
                            <h1 style="margin:0; letter-spacing:8px; font-size:35px;">HOTEL<span style="color:#c5a059;">HUT</span></h1>
                            <p style="margin:5px 0; color:#888; text-transform:uppercase; font-size:10px; letter-spacing:3px;">Elite Residency & Resorts</p>
                        </td>
                        <td style="text-align:right; vertical-align:bottom;">
                            <h2 style="margin:0; color:#c5a059; text-transform:uppercase; font-weight:300;">Invoice</h2>
                            <p style="margin:0; font-size:12px; color:#555;">#INV-${book.id.toUpperCase()}</p>
                        </td>
                    </tr>
                </table>

                <table style="width: 100%; margin-bottom: 50px; font-size: 14px;">
                    <tr>
                        <td style="width:50%;">
                            <h4 style="color:#c5a059; font-size:11px; text-transform:uppercase; margin-bottom:10px;">Billed To:</h4>
                            <p style="margin:0; font-size:18px;"><strong>${guestName}</strong></p>
                            <p style="margin:0; color:#666;">Guest ID: ${book.userId}</p>
                        </td>
                        <td style="width:50%; text-align:right;">
                            <h4 style="color:#c5a059; font-size:11px; text-transform:uppercase; margin-bottom:10px;">Stay Info:</h4>
                            <p style="margin:0;"><strong>Check-in:</strong> ${book.checkIn}</p>
                            <p style="margin:0;"><strong>Check-out:</strong> ${book.checkOut}</p>
                        </td>
                    </tr>
                </table>

                <table style="width: 100%; border-collapse: collapse; margin-bottom: 60px;">
                    <thead>
                        <tr style="background:#111; color:#fff;">
                            <th style="padding:15px; text-align:left; font-size:12px; text-transform:uppercase;">Description</th>
                            <th style="padding:15px; text-align:center; font-size:12px; text-transform:uppercase;">Rate</th>
                            <th style="padding:15px; text-align:right; font-size:12px; text-transform:uppercase;">Amount</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr style="border-bottom:1px solid #eee;">
                            <td style="padding:25px 15px;">
                                <strong style="font-size:16px;">${book.roomType ? book.roomType.toUpperCase() : 'SUITE'}</strong><br>
                                <span style="color:#888; font-size:12px;">Room No: ${book.roomNo} | ${book.nights} Nights</span>
                            </td>
                            <td style="text-align:center;">₹${book.roomRate}</td>
                            <td style="text-align:right; font-weight:bold;">₹${book.roomSubtotal}</td>
                        </tr>
                        ${book.addOnPrice > 0 ? `
                        <tr style="border-bottom:1px solid #eee;">
                            <td style="padding:20px 15px;">
                                <strong>${book.addOnName}</strong><br>
                                <span style="color:#888; font-size:12px;">Elite Add-on Service</span>
                            </td>
                            <td style="text-align:center;">-</td>
                            <td style="text-align:right; font-weight:bold;">₹${book.addOnPrice}</td>
                        </tr>` : ''}
                    </tbody>
                </table>

                <table style="width: 100%;">
                    <tr>
                        <td style="width:60%; font-size:12px; color:#999; vertical-align:top;">
                            Verified Elite Transaction. No signature required.
                        </td>
                        <td style="width:40%; text-align:right;">
                            <div style="border-top:2px solid #111; padding-top:15px;">
                                <span style="font-size:16px; font-weight:bold;">Total Paid:</span>
                                <span style="font-size:28px; font-weight:bold; color:#c5a059; margin-left:10px;">₹${book.grandTotal}</span>
                            </div>
                            <p style="color:#27ae60; font-size:11px; font-weight:bold; margin-top:10px;">✔ VERIFIED SECURE</p>
                        </td>
                    </tr>
                </table>

                <div style="margin-top: 100px; border-top:1px solid #eee; padding-top: 20px; text-align:center; color:#bbb; font-size:10px;">
                    HOTELHUT RESORTS • LUXURY AVENUE 700 • MALDIVES ELITE WING
                </div>
            </div>`;

        const opt = {
            margin: 0,
            filename: `HotelHut_Invoice_Room${book.roomNo}.pdf`,
            image: { type: 'jpeg', quality: 1 },
            html2canvas: { scale: 3, useCORS: true, letterRendering: true },
            jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' }
        };

        setTimeout(() => {
            html2pdf().set(opt).from(target).save().then(() => {
                target.style.display = "none";
            });
        }, 800);

    } catch (err) {
        alert("Failed to generate elite invoice.");
        console.error(err);
    }
};

/**
 * 6. HELPERS
 */
const updateStatus = async (id, newStatus) => {
    await fetch(`http://localhost:3000/bookings/${id}`, {
        method: "PATCH", headers: {"Content-Type": "application/json"},
        body: JSON.stringify({ status: newStatus })
    });
    if (newStatus === "Checked Out") {
        const b = await (await fetch(`http://localhost:3000/bookings/${id}`)).json();
        const rooms = await (await fetch("http://localhost:3000/hotelsRooms")).json();
        const target = rooms.find(r => String(r.roomNo) === String(b.roomNo));
        if (target) await fetch(`http://localhost:3000/hotelsRooms/${target.id}`, {
            method: "PATCH", headers: {"Content-Type": "application/json"},
            body: JSON.stringify({ roomStatus: "Available" })
        });
    }
    bookingData(); 
};

const submitRating = async (id, stars) => {
    await fetch(`http://localhost:3000/bookings/${id}`, {
        method: "PATCH", headers: {"Content-Type": "application/json"},
        body: JSON.stringify({ userRating: stars })
    });
    bookingData();
};

const confirmCancellation = (id, roomNo) => {
    if (confirm("Elite Policy: Cancellation is permanent. Proceed?")) handleCancellation(id, roomNo);
};

let handleCancellation = async (bookingId, roomNo) => {
    showLoader();
    await fetch(`http://localhost:3000/bookings/${bookingId}`, { method: "DELETE" });
    bookingData();
};

bookingData();