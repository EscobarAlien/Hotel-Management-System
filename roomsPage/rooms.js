const container = document.getElementById("rooms_container");
const filterBtns = document.querySelectorAll(".filter_btn");
let allRoomsGlobal = [];
let comparisonList = [];
let isLoyaltyMember = false;

// 1. Luxury Pre-loader Logic
window.addEventListener("load", () => {
    const preloader = document.getElementById("preloader");
    setTimeout(() => {
        preloader.style.opacity = "0";
        setTimeout(() => preloader.style.display = "none", 600);
    }, 1200);
});

// 2. Database Connection & Initial Load
const loadRooms = async () => {
    try {
        const response = await fetch("http://localhost:3000/hotelsRooms");
        const data = await response.json();
        // Remove empty or corrupted entries to prevent "undefined"
        allRoomsGlobal = data.filter(r => r && r.roomNo && r.roomImage);
        renderGallery(allRoomsGlobal);
        initFilters();
        initNewsletter();
    } catch (error) {
        console.error("Data Fetch Error:", error);
    }
};

// 3. Task: Newsletter Connection to db.json
const initNewsletter = () => {
    const footer = document.querySelector(".luxury_footer");
    if (!footer) return;

    const emailInput = footer.querySelector("input[type='email']");
    const subBtn = footer.querySelector("button[type='submit']");

    if (subBtn) {
        subBtn.onclick = async (e) => {
            e.preventDefault();
            const email = emailInput.value.trim();
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

            if (!email || !emailRegex.test(email)) {
                return alert("Please enter a valid luxury email address.");
            }

            subBtn.disabled = true;
            subBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';

            try {
                const response = await fetch("http://localhost:3000/subscribers", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ email: email, date: new Date().toISOString() })
                });

                if (response.ok) {
                    alert("Welcome to the Elite Club! Exclusive offers are on your way.");
                    emailInput.value = "";
                }
            } catch (err) {
                alert("Subscription failed. Ensure json-server is running.");
            } finally {
                subBtn.disabled = false;
                subBtn.innerHTML = '<i class="fas fa-arrow-right"></i>';
            }
        };
    }
};

// 4. Main Gallery Rendering
const renderGallery = (rooms) => {
    container.innerHTML = "";
    if(rooms.length === 0) {
        container.innerHTML = `<h2 class="text-center w-100 my-5 opacity-50">Collection Not Found</h2>`;
        return;
    }

    rooms.forEach(room => {
        const isAvailable = room.roomStatus?.toLowerCase() === "available";
        const ribbon = room.roomPrice > 15000 ? `<div class="offer_ribbon">Elite SUite</div>` : "";

        // Show only the first 60 characters of the description on the main card
        const descSnippet = room.description ?
            (room.description.substring(0, 60) + "...") :
            "Experience unparalled luxury at HotelHut.";

        const card = `
        <div class="col-12 col-md-6 col-lg-4 animate_fade">
            <article class="room_gallery_card">
                ${ribbon}
                <div class="share_float" onclick="shareRoom('${room.roomNo}', ${room.roomPrice})">
                    <i class="fas fa-share-alt"></i>
                </div>

                <div class="img_wrapper">
                    <div class="image_slider">
                        <img src="${room.roomImage}" class="slide">
                    </div>
                    <div class="img_overlay">
                        <div class="overlay_btns">
                            <button class="luxury_round_btn" onclick='showLuxuryDetail("${room.id}")' title="View Details">
                                <i class="fas fa-search-plus"></i>
                            </button>
                            <button class="luxury_round_btn compare_trigger" onclick='addToCompare("${room.id}")' title="Compare Suite">
                                <i class="fas fa-exchange-alt"></i>
                            </button>
                        </div>
                    </div>
                </div>

                <div class="room_info_box">
                    <span class="sub_gold">${room.roomType}</span>
                    <h3 class="room_name">${room.roomType} #${room.roomNo}</h3>
                    <p class="small text-muted mb-3">${descSnippet}</p>
                    <div class="price_circle">₹${Number(room.roomPrice).toLocaleString()} <span>/ per night</span></div>
                    
                    <button class="action_btn" ${!isAvailable ? 'disabled' : ''} 
                        onclick="openBookingForm('${room.id}')">
                        ${isAvailable ? 'RESERVE THIS SUITE' : 'FULLY BOOKED'}
                    </button>
                </div>
            </article>
        </div>
        `;
        container.insertAdjacentHTML("beforeend", card);
    });
};

// 5. Task: Comparison Logic with Amenity Checckmarks & Scroll Fix
document.getElementById("compare_btn").onclick = () => {
    if(comparisonList.length < 2) return alert("Please select two suites to provide a full analysis.");

    //Fix: Block background scroll
    document.body.style.overflow = "hidden";

    const [r1, r2] = comparisonList;
    
    // Claculate Intelligence
    const p1 = Number(r1.roomPrice);
    const p2 = Number(r2.roomPrice);
    const priceDiff = Math.abs(p1-p2);
    const betterValueId = p1 < p2 ? r1.id : r2.id;

    const amenitiesList = [
        { label: "Free Wifi", icon: "fa-wifi" },
        { label: "24/7 Butler", icon: "fa-concierge-bell" },
        { label: "Ocean View", icon: "fa-water" },
        { label: "Mini Bar", icon: "fa-cocktail" },
        { label: "Smart TV", icon: "fa-tv" }
    ];

    const table = document.getElementById("comparison_table");

    // Note: Removed any top-level header divs that could cause the black line
    table.innerHTML = `
        <div class="vs_circle">VS</div>
        
        <div class="col-6 comp_column border-end position-relative">
            ${r1.id === betterValueId && priceDiff > 0 ? 
                `<div class="savings_badge">SAVINGS: ₹${priceDiff.toLocaleString()}</div>` : ''}
            
            <img src="${r1.roomImage}" class="comp_img" style="width:100%; height:250px; object-fit:cover; border-radius:20px;">
            <div class="p-4">
                <span class="sub_gold">${r1.roomType}</span>
                <h3 class="room_name" style="color:#111;">Suite ${r1.roomNo}</h3>
                <div class="comp_detail_row">
                    <span class="comp_label">Nightly Rate</span>
                    <span class="fw-bold" style="color:#111">₹${p1.toLocaleString()}</span>
                </div>
                <div class="amenity_checklist mt-4">
                    ${amenitiesList.map(a => `
                        <div class="comp_detail_row d-flex justify-content-between py-2">
                            <span style="color:#555"><i class="fas ${a.icon} me-2"></i> ${a.label}</span>
                            <i class="fas fa-check-circle text-success"></i>
                        </div>
                    `).join('')}
                </div>
                <button class="action_btn mt-4" onclick="closeComparison(); openBookingForm('${r1.id}')">Reserve Suite ${r1.roomNo}</button>
            </div>
        </div>

        <div class="col-6 comp_column position-relative">
            ${r2.id === betterValueId && priceDiff > 0 ? 
                `<div class="savings_badge">SAVINGS: ₹${priceDiff.toLocaleString()}</div>` : ''}
                
            <img src="${r2.roomImage}" class="comp_img" style="width:100%; height:250px; object-fit:cover; border-radius:20px;">
            <div class="p-4">
                <span class="sub_gold">${r2.roomType}</span>
                <h3 class="room_name" style="color:#111;">Suite ${r2.roomNo}</h3>
                <div class="comp_detail_row">
                    <span class="comp_label">Nightly Rate</span>
                    <span class="fw-bold" style="color:#111">₹${p2.toLocaleString()}</span>
                </div>
                <div class="amenity_checklist mt-4">
                    ${amenitiesList.map((a, index) => `
                        <div class="comp_detail_row d-flex justify-content-between py-2">
                            <span style="color:#555"><i class="fas ${a.icon} me-2"></i> ${a.label}</span>
                            ${index > 2 ? '<i class="fas fa-times-circle text-danger"></i>' : '<i class="fas fa-check-circle text-success"></i>'}
                        </div>
                    `).join('')}
                </div>
                <button class="action_btn mt-4" onclick="closeComparison(); openBookingForm('${r2.id}')">Reserve Suite ${r2.roomNo}</button>
            </div>
        </div>
        `;

    document.getElementById("comp_modal").classList.remove("hidden");
};

// 6. Task: Live Total Price & Estimated Nights Logic
const updateLivePrice = (pricePerNight) => {
    const checkIn = document.getElementById("checkIn").value;
    const checkOut = document.getElementById("checkOut").value;
    const addOnSelect = document.getElementById("addOns");
    const nightsDisplay = document.getElementById("est_nights");
    const totalDisplay = document.getElementById("live_total");

    if (checkIn && checkOut) {
        const d1 = new Date(checkIn);
        const d2 = new Date(checkOut);
        const diff = Math.ceil((d2 - d1) / (1000 * 60 * 60 * 24));

        if (diff > 0) {
            // Get Add-on price from the 'value' attribute of the select option
            const addOnPrice = parseInt(addOnSelect.value) || 0;
            const roomSubtotal = diff * pricePerNight;
            const grandTotal = roomSubtotal + addOnPrice;
            nightsDisplay.innerText = `${diff} Night${diff > 1 ? 's' : ''}`;
            totalDisplay.innerText = `₹${grandTotal}`;

            // Sync internal datasets for the submit handler
            totalDisplay.dataset.roomTotal = roomSubtotal;
            totalDisplay.dataset.addOnPrice = addOnPrice;
            totalDisplay.dataset.nights = diff;
        } else {
            nightsDisplay.innerText = "0 Nights";
            totalDisplay.innerText = `₹0`;
        }
    }
};

// 8. Task: Similar Rooms section inside Details Popup
const showLuxuryDetail = (id) => {
    const room = allRoomsGlobal.find(r => r.id == id);
    if (!room) return;

    // Calculate discounted price
    const loyaltyPrice = Math.floor(room.roomPrice * 0.85); // 15% Discount
    const displayPrice = isLoyaltyMember ? loyaltyPrice : room.roomPrice;

    const getAmenityIcon = (name) => {
        const lower = name.toLowerCase();
        if (lower.includes("wifi")) return "fa-wifi";
        if (lower.includes("ac")) return "fa-wind";
        if (lower.includes("view")) return "fa-mountain";
        if (lower.includes("bar")) return "fa-glass-martini-alt";
        if (lower.includes("pool")) return "fa-swimming-pool";
        if (lower.includes("dinner") || lower.includes("breakfast")) return "fa-utensils";
        return "fa-check-circle";
    };

    const overlay = document.createElement("div");
    overlay.className = "luxury_detail_overlay";

    overlay.innerHTML = `
    <div class="detail_modal_card animate_fade">
            <button class="close_detail" onclick="this.parentElement.parentElement.remove()">✕</button>
            <div class="detail_flex">
                <div class="detail_img_side">
                    <img src="${room.roomImage}" class="img_fade_in" alt="Grand Suite">
                    <div class="status_badge available" style="top: 30px; left: 30px; right: auto;">
                        <i class="fas fa-certificate me-1"></i> Verified Elite Suite
                    </div>
                </div>

                <div class="detail_info_side">
                    <span class="sub_gold">${room.roomType} Collection</span>
                    <h2 class="room_name" style="font-size: 2.8rem;">Suite #${room.roomNo}</h2>
                    
                    <div class="loyalty_wrapper mb-4">
                        <label class="switch">
                            <input type="checkbox" id="loyaltyToggle" ${isLoyaltyMember ? 'checked' : ''}>
                            <span class="slider"></span>
                        </label>
                        <span style="font-size: 0.8rem; font-weight: 600;">Unlock Member Price (15% OFF)</span>
                    </div>

                    <p class="description" style="font-size: 1rem;">${room.description || "Indulge in a sanctuary where architecture meets ultimate comfort."}</p>
                    
                    <div class="mb-4">
                        <h5 class="sub_gold" style="font-size: 0.65rem;">Elite Advantages</h5>
                        <div class="d-flex flex-wrap" style="margin-left: -5px;">
                            <span class="advantage_pill"><i class="fas fa-shield-alt"></i> Privacy Guaranteed</span>
                            <span class="advantage_pill"><i class="fas fa-clock"></i> 24/7 Priority Support</span>
                            <span class="advantage_pill"><i class="fas fa-gem"></i> Premium Finishings</span>
                        </div>
                    </div>

                    <div class="mb-4">
                        <h5 class="sub_gold" style="font-size: 0.65rem;">Bespoke Services</h5>
                        <div class="service_card">
                            <p class="small m-0"><strong>Concierge Signature:</strong> Access to private city tours and exclusive restaurant reservations included with this suite.</p>
                        </div>
                    </div>

                    <h5 class="sub_gold" style="font-size: 0.65rem;">Included Amenities</h5>
                    <ul class="luxury_features_list" style="grid-template-columns: 1fr 1fr;">
                        ${room.amenities && room.amenities.length > 0 ? 
                            room.amenities.map(a => `<li><i class="fas ${getAmenityIcon(a)}"></i> ${a}</li>`).join('') : 
                            '<li><i class="fas fa-concierge-bell"></i> Standard Elite Service</li>'}
                        <li><i class="fas fa-users"></i> Max Capacity: ${room.capacity || 4} Guests</li>
                    </ul>

                    <div style="margin-top: auto; padding-top: 30px; border-top: 1px solid #eee;">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
                            <div class="detail_price" id="modal_price_display">
                                ₹${Number(displayPrice).toLocaleString()} <span style="display:block; font-size: 0.7rem; color: #888;">PER NIGHT</span>
                            </div>
                            <button class="action_btn" style="width: auto; padding: 18px 50px;" 
                                    onclick="openBookingForm('${room.id}', ${displayPrice})">
                                RESERVE NOW
                            </button>
                        </div>
                        <a href="tel:+911234567890" class="call_concierge_btn" style="width: 100%; justify-content: center;">
                            <i class="fas fa-phone-alt"></i> CONNECT WITH CONCIERGE
                        </a>
                    </div>
                </div>
            </div>
        </div>
    </div>
        `;
    document.body.appendChild(overlay);

    // Toggle Price Logic
    const toggle = document.getElementById("loyaltyToggle");
    toggle.addEventListener("change", (e) => {
        isLoyaltyMember = e.target.checked;
        const newPrice = isLoyaltyMember ? loyaltyPrice : room.roomPrice;
        document.getElementById("modal_price_display").innerHTML = `₹${Number(newPrice).toLocaleString()} <span style="display: block; font-size: 0.7rem;">PER NIGHT</span>`;
        
        // Update the Reserve button to pass the new price
        const reserveBtn = document.querySelector(".detail_info_side .action_btn");
        reserveBtn.onclick = () => openBookingForm(room.id, newPrice);
    });
};

// 7. Core Comparison Helper Functions
const closeComparison = () => {
    document.getElementById("comp_modal").classList.add("hidden");
    // UNLOCK the background
    document.body.style.overflow = "auto"; // Unlock scroll
};

const addToCompare = (id) => {
    const room = allRoomsGlobal.find(r => r.id == id);
    if (comparisonList.find(item => item.id === id)) return alert("Suite already selected.");
    if (comparisonList.length < 2) {
        comparisonList.push(room);
        updateComparisonUI();
    } else {
        alert("Maximum 2 suites for comparison. Remove one to add another.");
    }
};

const removeFromCompare = (id) => {
    comparisonList = comparisonList.filter(r => r.id !== id);
    updateComparisonUI();
};

const updateComparisonUI = () => {
    const bar = document.getElementById("comparison_bar");
    const list = document.getElementById("comp_list");
    if(comparisonList.length === 0) {
        bar.classList.remove("active");
        setTimeout(() => bar.classList.add("hidden"), 600);
        return;
    }
   
    bar.classList.remove("hidden");
    bar.classList.add("active");
    list.innerHTML = comparisonList.map(r => `
        <div class="comp_tag">Suite ${r.roomNo} <span onclick="removeFromCompare('${r.id}')" style="cursor:pointer; margin-left:10px; color: #d90429;">✕</span></div>
    `).join('');
   
    const btn = document.getElementById("compare_btn");
    btn.innerHTML = comparisonList.length === 2 ? "Compare Now" : "Select One More";
    btn.style.opacity = comparisonList.length === 2 ? "1" : "0.6";
};

const clearComparison = () => {
    comparisonList = [];
    updateComparisonUI();
};

// 8. Task: Sorting & Filtering Logic
const initFilters = () => {
    filterBtns.forEach(btn => {
        btn.onclick = () => {
            filterBtns.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            const filter = btn.getAttribute("data-filter");
            const filtered = filter === "all" ? allRoomsGlobal : allRoomsGlobal.filter(r => r.roomType?.toLowerCase() === filter);
            renderGallery(filtered);
        };
    });

    document.getElementById("priceSort").onchange = (e) => {
        let sorted = [...allRoomsGlobal];
        if (e.target.value === "low") sorted.sort((a, b) => a.roomPrice - b.roomPrice);
        if (e.target.value === "high") sorted.sort((a, b) => b.roomPrice - a.roomPrice);
        renderGallery(sorted);
    };
};

// 9. Task: Detailed Booking Form with Past Date Blocker
const openBookingForm = (id, overridePrice = null) => {
    const room = allRoomsGlobal.find(r => r.id == id);
    const today = new Date().toISOString().split('T')[0]; // Current date
    const finalPrice = overridePrice || room.roomPrice;
   
    const overlay = document.createElement("div");
    overlay.className = "luxury_detail_overlay";
    overlay.innerHTML = `
        <div class="detail_modal_card p-0" style="max-width:900px;">
            <button class="close_detail" onclick="this.parentElement.parentElement.remove()">✕</button>
            <div class="detail_flex">
                <div class="booking_summary_side p-5 d-none d-md-block" style="flex: 0.8; background: #fafafa; border-right: 1px solid #eee;">
                    <img src="${room.roomImage}" class="rounded-4 mb-4 w-100 shadow-lg">
                    <span class="sub_gold">${room.roomType} Suite</span>
                    <h3>Suite #${room.roomNo}</h3>
                    <div class="price_summary shadow-sm">
                        <div class="d-flex justify-content-between mb-2"><span class="text-muted">Stay Duration</span> <span id="est_nights">0 Nights</span></div>
                        <div class="d-flex justify-content-between mb-2"><span class="text-muted">Base Rate</span> <span>₹${finalPrice}</span></div>
                        <hr>
                        <div class="d-flex justify-content-between"><span class="fw-bold">Grand Total</span> <span id="live_total" class="gold_text fs-4" data-room-total="0" data-add-on-price="0" data-nights="0">₹0</span></div>
                    </div>
                </div>
                <div class="booking_form_side p-5" style="flex: 1.2;">
                    <h2 class="display_title mb-4" style="font-size: 2.2rem">Elite <span>Reservation</span></h2>
                    <form id="bookForm">
                        <div class="row g-4">
                            <div class="col-md-6"><label class="luxury_label">Full Name</label><input type="text" id="guestName" class="luxury_input" required></div>
                            <div class="col-md-6"><label class="luxury_label">Email</label><input type="email" id="guestEmail" class="luxury_input" required></div>
                            <div class="col-md-6"><label class="luxury_label">Check-In</label><input type="date" id="checkIn" min="${today}" class="luxury_input" required onchange="updateLivePrice(${finalPrice})"></div>
                            <div class="col-md-6"><label class="luxury_label">Check-Out</label><input type="date" id="checkOut" min="${today}" class="luxury_input" required onchange="updateLivePrice(${finalPrice})"></div>
                            <div class="col-12">
                                <label class="luxury_label">Luxury Add-ons</label>
                                <select class="luxury_input" id="addOns" onchange="updateLivePrice(${finalPrice})">
                                    <option value="0">None (Standard Stay)</option>
                                    <option value="1500">Airport Pickup (₹1,500)</option>
                                    <option value="2500">Aniversary Decoration (₹ 2,500)</option>
                                    <option value="5000">Private Butler (₹5,000)</option>
                                </select>
                            </div>
                            <div class="col-12 mt-4"><button type="submit" class="action_btn w-100 py-3 shadow-lg">Confirm Secure Booking</button></div>
                        </div>
                    </form>
                </div>
            </div>
        </div>
        `;
    document.body.appendChild(overlay);

    document.getElementById("bookForm").onsubmit = (e) => {
        e.preventDefault();
        const totalElem = document.getElementById("live_total");
        const nights = parseInt(totalElem.dataset.nights);
        const addOnValue = parseInt(document.getElementById("addOns").value);
        const addOnText = document.getElementById("addOns").options[document.getElementById("addOns").selectedIndex].text;

        if(nights <= 0 || isNaN(nights)) return alert("Please select a valid check-out date.");

        // IMPORTANT: Get the Logged in User ID
        const userId = localStorage.getItem("id");
        if(!userId) {
            alert("Please Login First.");
            window.location.href = "../login/login.html";
            return;
        }

        // Itemized breakdown for the professional checkout
        const bookingData = {
            roomNo: room.roomNo,
            roomType: room.roomType,
            nights: nights,
            roomRate: finalPrice,
            roomSubtotal: parseInt(totalElem.dataset.roomTotal),
            addOnName: addOnText.split('(')[0], // Extract only name
            addOnPrice: addOnValue,
            grandTotal: parseInt(totalElem.dataset.roomTotal) + addOnValue,
            checkIn: document.getElementById("checkIn").value,
            checkOut: document.getElementById("checkOut").value,
            status: "Confirmed"
        };
       
        localStorage.setItem("pendingBooking", JSON.stringify(bookingData));
        window.location.href = "./checkout.html";
    };
};

// 10. Task: Social Share Logic (WhatsApp)
const shareRoom = (no, price) => {
    const text = `Take a look at this stunning Grand Suite #${no} at HotelHut! Available for only ₹${price}/night. Reserve your luxury stay today!`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
};

loadRooms();