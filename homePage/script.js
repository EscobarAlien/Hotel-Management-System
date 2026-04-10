let roomContainer = document.querySelector(".room_container");
let allRoomsData = []; // Global variable to store fetched rooms for filtering

// --- Success Animation Container (Injected via JS) ---
const animDiv = document.createElement('div');
animDiv.id = 'animation-container';
animDiv.innerHTML = `
    <svg class="checkmark" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 52 52">
        <circle class="checkmark__circle" cx="26" cy="26" r="25" fill="none"/>
        <path class="checkmark__check" fill="none" d="M14.1 27.2l7.1 7.2 16.7-16.8"/>
    </svg>
    <h2 style="margin-top:20px; font-family:'Poppins';">Booking Confirmed!</h2>
`;
document.body.appendChild(animDiv);

// --- Fetch and Initial Render ---
let rooms = async () => {
    try {
        let response = await fetch("http://localhost:3000/hotelsRooms");
        allRoomsData = await response.json(); 
        displayRooms(allRoomsData); 
    } catch (error) {
        console.error("Error fetching rooms:", error);
    }
};

// --- Function to Render Room Cards ---
let displayRooms = (data) => {
    roomContainer.innerHTML = ""; 

    if (data.length === 0) {
        roomContainer.innerHTML = "<h2 class='text-center w-100 mt-5'>No rooms found for this category.</h2>";
        return;
    }

    data.map((room) => {
        let container = document.createElement("article");
        container.className = "col-12 col-sm-6 col-md-4 col-lg-3";

        let roomImage = document.createElement("img");
        roomImage.src = room.roomImage;

        let cardBody = document.createElement("div");
        cardBody.className = "card_body";

        let roomType = document.createElement("p");
        roomType.className = "room_type_badge";
        roomType.innerHTML = room.roomType;

        let roomNo = document.createElement("p");
        roomNo.style.fontWeight = "700";
        roomNo.innerHTML = `Room #${room.roomNo}`;

        let roomPrice = document.createElement("p");
        roomPrice.className = "room_price";
        roomPrice.innerHTML = `₹ ${room.roomPrice} <span style="font-size: 0.8rem; color: #888;">/ night</span>`;

        let status = document.createElement("p");
        status.className = "room_status";
        status.innerHTML = room.roomStatus;

        let bookRoom = document.createElement("button");
        bookRoom.innerHTML = "View Details"; // Updated text for clarity

        if (room.roomStatus === "Available" && localStorage.getItem("id")) {
            status.style.color = "#28a745";
            // TRIGGER DETAIL POPUP FIRST
            bookRoom.addEventListener("click", () => showRoomDetails(room));
        } else {
            status.style.color = "#dc3545";
            bookRoom.setAttribute("disabled", "true");
            if (!localStorage.getItem("id")) bookRoom.innerHTML = "Login To Book";
        }

        cardBody.append(roomType, roomNo, roomPrice, status, bookRoom);
        container.append(roomImage, cardBody);
        roomContainer.append(container);
    });
};

// --- Function to Show Luxury Room Details Popup ---
let showRoomDetails = (room) => {
    let overlay = document.createElement("div");
    overlay.className = "modal_overlay_blur";
    overlay.style.cssText = "position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.6); backdrop-filter:blur(8px); z-index:10001;";

    let container = document.createElement("div");
    container.className = "detail_modal";
    container.innerHTML = `
        <div class="detail_left">
            <img src="${room.roomImage}" alt="Room Image">
            <span style="position:absolute; top:20px; left:20px; background:rgba(255,255,255,0.9); padding:5px 15px; border-radius:20px; font-size:0.8rem; font-weight:700; color:var(--accent);">
                ⭐ 4.9 (1.2k Reviews)
            </span>
        </div>
        <div class="detail_right">
            <div class="detail_header">
                <div>
                    <p class="room_type_badge">${room.roomType}</p>
                    <h2>Room #${room.roomNo}</h2>
                </div>
                <button id="closeDetail" style="background:none; border:none; font-size:1.5rem; cursor:pointer;">✕</button>
            </div>

            <div class="detail_tabs">
                <span class="tab_link active" data-tab="overview">Overview</span>
                <span class="tab_link" data-tab="amenities">Amenities</span>
                <span class="tab_link" data-tab="policies">Policies</span>
            </div>

            <div id="tabContent"></div>

            <div class="price_breakdown">
                <div class="total_price_row">
                    <span>Rate per night</span>
                    <span>₹ ${room.roomPrice}</span>
                </div>
                <p style="font-size:0.7rem; color:#888; margin:5px 0;">* Taxes and luxury service fees included.</p>
                <button id="proceedToBook" class="search_btn" style="width:100%; margin-top:15px;">Book This Room</button>
            </div>
        </div>
    `;

    // Data for different tabs
    const tabData = {
        overview: `
        <p style="color:var(--text-muted); font-size:0.9rem; line-height:1.6;">
                Experience unparalleled comfort in our ${room.roomType}. This space is meticulously designed with high-end finishes, offering a serene atmosphere for both business and leisure travelers.
            </p>
            <h6 style="margin-top:20px; font-weight:700;">Key Highlights:</h6>
            <ul style="color:var(--text-muted); font-size:0.85rem; padding-left:20px;">
                <li>Spacious king-sized bed with premium linens.</li>
                <li>Panoramic city views from floor-to-ceiling windows.</li>
                <li>Dedicated workspace with ergonomic seating.</li>
            </ul>
        `,
        amenities: `
        <h6 style="font-weight:700;">Faculties Provided:</h6>
            <div class="amenity_grid">
                <div class="amenity_item"><i class="fas fa-wifi"></i> Free High-speed WiFi</div>
                <div class="amenity_item"><i class="fas fa-snowflake"></i> Air Conditioning</div>
                <div class="amenity_item"><i class="fas fa-utensils"></i> Complimentary Breakfast</div>
                <div class="amenity_item"><i class="fas fa-parking"></i> Secure Parking</div>
                <div class="amenity_item"><i class="fas fa-cocktail"></i> Mini Bar & Lounge</div>
                <div class="amenity_item"><i class="fas fa-taxi"></i> Airport Taxi Service</div>
                <div class="amenity_item"><i class="fas fa-tv"></i> Smart TV with Netflix</div>
                <div class="amenity_item"><i class="fas fa-concierge-bell"></i> 24/7 Room Service</div>
            </div>
        `,
        policies: `
        <h6 style="font-weight:700;">Stay Policies:</h6>
            <ul style="color:var(--text-muted); font-size:0.85rem; line-height:1.8; margin-bottom: 20px;">
                <li><strong>Check-in:</strong> 02:00 PM</li>
                <li><strong>Check-out:</strong> 11:00 AM</li>
                <li><strong>Cancellation:</strong> Full refund if cancelled 48hrs prior.</li>
                <li><strong>Pets:</strong> Not allowed in luxury suites.</li>
            </ul>
            <div style="background: #f8f9fa; padding: 15px; border-radius: 12px; border-left: 4px solid var(--accent);">
                <p style="font-size: 0.8rem; margin-bottom: 10px;">Have more questions about our policies?</p>
                <button id="contactSupportBtn" class="search_btn" style="padding: 8px 20px; font-size: 0.8rem;">
                    <i class="fas fa-comments"></i> Contact Support
                </button>
            </div>
        `
    };

    // Function to switch tabs
    const switchTab = (tabName) => {
        // Update Active Class
        container.querySelectorAll(".tab_link").forEach(link => {
            link.classList.remove("active");
            if(link.getAttribute("data-tab") === tabName) link.classList.add("active");
        });
        // Update Content
        container.querySelector("#tabContent").innerHTML = tabData[tabName];

        // Attach listener to the support button if we are in the policies tab
        if (tabName === 'policies') {
            const supportBtn = container.querySelector("#contactSupportBtn");
            supportBtn.onclick = () => {
                closeDetailModal(); // Close the room details
                // Open the Chat Widget
                const supportPopup = document.getElementById("supportPopup");
                if(supportPopup) supportPopup.style.display = "flex";
            };
        }
    };

    // Initialize with Overview
    document.body.append(overlay, container);
    switchTab('overview');

    // Tab Click Listeners
    container.querySelectorAll(".tab_link").forEach(link => {
        link.onclick = () => switchTab(link.getAttribute("data-tab"));
    });

    // Modal Controls
    const closeDetailModal = () => { container.remove(); overlay.remove(); };
    overlay.onclick = closeDetailModal;
    container.querySelector("#closeDetail").onclick = closeDetailModal;
    
    // TRANSITION TO BOOKING FORM
    container.querySelector("#proceedToBook").onclick = () => {
        closeDetailModal();
        popUp("block", room); 
    };
};

// --- Filter Logic ---
let filterBtn = document.querySelector(".search_btn");
let filterSelect = document.getElementById("filterType");

filterBtn.addEventListener("click", () => {
    let selectedType = filterSelect.value;
    if (selectedType === "all") {
        displayRooms(allRoomsData); 
    } else {
        let filtered = allRoomsData.filter(room => 
            room.roomType.toLowerCase() === selectedType.toLowerCase()
        );
        displayRooms(filtered);
    }
    document.querySelector(".container.mt-5").scrollIntoView({ behavior: 'smooth' });
});

// --- Form Pop-up Logic ---
let formDisplayDetails = [
    { name: "name", type: "text" },
    { name: "check in", type: "date" },
    { name: "check out", type: "date" },
];

let popUp = (value, data) => {
    let overlay = document.createElement("div");
    overlay.id = "modal-overlay";
    overlay.style.cssText = `position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); z-index: 9999;`;

    let container = document.createElement("div");
    container.className = "booking_form";

    let crossSymbol = document.createElement("p");
    crossSymbol.className = "crossSymbol";
    crossSymbol.innerHTML = "✕";

    let heading = document.createElement("h1");
    heading.innerHTML = "Confirm Booking";

    let bookingRoomDetails = document.createElement("div");
    bookingRoomDetails.id = "bookingRoomDetails";
    bookingRoomDetails.innerHTML = `
        <p><strong>Room:</strong> <span>${data.roomNo}</span></p>
        <p><strong>Type:</strong> <span>${data.roomType}</span></p>
        <p><strong>Price:</strong> <span>${data.roomPrice} / night</span></p>
        <hr style="border:0; border-top:1px solid #eee; margin:15px 0;">
        <p style="color: #c5a059; font-weight: 700;"><strong>Total Amount:</strong> <span id="totalDisplay">Rs. 0</span></p>
    `;

    let form = document.createElement("form");
    let today = new Date().toISOString().split('T')[0];

    formDisplayDetails.map((val) => {
        let label = document.createElement("label");
        let input = document.createElement("input");
        let dataContainer = document.createElement("aside");
        label.innerHTML = val.name;
        input.type = val.type;
        input.name = val.name === "check in" ? "checkIn" : (val.name === "check out" ? "checkOut" : "name");
        input.required = true;
        if (val.type === "date") input.min = today;
        dataContainer.append(label, input);
        form.append(dataContainer);
    });

    let submit_buttonBook = document.createElement("button");
    submit_buttonBook.type = "submit";
    submit_buttonBook.innerHTML = "Confirm & Pay";

    form.addEventListener("input", () => {
        let checkInInput = form.querySelector('input[name="checkIn"]');
        let checkOutInput = form.querySelector('input[name="checkOut"]');
        let totalDisplay = document.getElementById("totalDisplay");

        if (checkInInput.value && checkOutInput.value) {
            let d1 = new Date(checkInInput.value);
            let d2 = new Date(checkOutInput.value);
            let diffDays = Math.ceil((d2 - d1) / (1000 * 60 * 60 * 24));
            if (diffDays > 0) {
                let total = diffDays * data.roomPrice;
                totalDisplay.innerHTML = `Rs. ${total} (${diffDays} nights)`;
            } else {
                totalDisplay.innerHTML = "Rs. 0 (Invalid Dates)";
            }
        }
    });

    const closeModal = () => { container.remove(); overlay.remove(); };
    crossSymbol.addEventListener("click", closeModal);
    overlay.addEventListener("click", closeModal);

    form.addEventListener("submit", async (e) => {
        e.preventDefault();
        submit_buttonBook.innerHTML = 'Processing...';
        submit_buttonBook.setAttribute('disabled', 'true');

        let formData = new FormData(form);
        let cIn = formData.get("checkIn");
        let cOut = formData.get("checkOut");
        let userName = formData.get("name");

        if (new Date(cOut) <= new Date(cIn)) {
            alert("Check-out must be after Check-in");
            submit_buttonBook.innerHTML = 'Confirm & Pay';
            submit_buttonBook.removeAttribute('disabled');
            return;
        }

        let diffDays = Math.ceil((new Date(cOut) - new Date(cIn)) / (1000 * 60 * 60 * 24));
        let totalVal = diffDays * data.roomPrice;

        let detailsForm = {
            userId: localStorage.getItem("id"),
            roomNo: data.roomNo,
            roomType: data.roomType,
            roomPrice: data.roomPrice,
            name: userName,
            checkIn: cIn,
            checkOut: cOut,
            totalDays: diffDays,
            totalAmount: totalVal
        };

        await addBooking(detailsForm);
        await updateRoomData(data.id);
        closeModal();

        const animationContainer = document.getElementById('animation-container');
        animationContainer.classList.add('active');

        setTimeout(() => {
            animationContainer.classList.remove('active');
            generatePrintableReceipt(detailsForm);
            setTimeout(()=> location.reload(), 1000);
        }, 1800);
    });

    form.append(submit_buttonBook);
    container.append(crossSymbol, heading, bookingRoomDetails, form);
    document.body.append(overlay, container);
};

// --- Fetch Functions ---
let addBooking = async (value) => {
    await fetch("http://localhost:3000/bookings", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(value),
    });
};

let updateRoomData = async (id) => {
    await fetch(`http://localhost:3000/hotelsRooms/${id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ roomStatus: "Unavailable" }),
    });
};

// --- Receipt Generation ---
function generatePrintableReceipt(details) {
    const receiptWindow = window.open('', '_blank');
    fetch('receipt_template.html')
        .then(response => response.text())
        .then(templateHtml => {
            let finalHtml = templateHtml
                .replace(/\[USER_NAME]/g, details.name)
                .replace(/\[CHECK_IN]/g, details.checkIn)
                .replace(/\[CHECK_OUT]/g, details.checkOut)
                .replace(/\[ROOM_NO]/g, details.roomNo)
                .replace(/\[ROOM_TYPE]/g, details.roomType)
                .replace(/\[NIGHTS]/g, details.totalDays)
                .replace(/\[PRICE_PER_NIGHT]/g, details.roomPrice)
                .replace(/\[TOTAL_AMOUNT]/g, details.totalAmount)
                .replace(/\[INVOICE_DATE]/g, new Date().toLocaleDateString('en-GB'));

            receiptWindow.document.write(finalHtml);
            receiptWindow.document.close();
            receiptWindow.focus();
            setTimeout(() => receiptWindow.print(), 700);
        });
}

rooms(); // Initialize Application

// --- Back to Top functionality ---
let mybutton = document.getElementById("backToTop");
window.onscroll = function() { scrollFunction() };
function scrollFunction() {
    if (document.body.scrollTop > 300 || document.documentElement.scrollTop > 300) {
        mybutton.style.display = "block";
    } else {
        mybutton.style.display = "none";
    }
}
mybutton.onclick = function() { window.scrollTo({ top: 0, behavior: 'smooth' }); }

// --- Newsletter Logic ---
const subscribeNewsletter = async () => {
    const emailInput = document.getElementById("newsEmail");
    const newsBtn = document.getElementById("newsBtn");
    const email = emailInput.value.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email)) {
        alert("Please enter a valid email address.");
        return;
    }
    newsBtn.disabled = true;
    newsBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';
    try {
        const response = await fetch("http://localhost:3000/subscribers", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email: email, date: new Date().toISOString() }),
        });
        if (response.ok) {
            alert("Thank you for subscribing! Luxury offers are coming your way.");
            emailInput.value = "";
        } else { throw new Error("Subscription failed"); }
    } catch (error) {
        console.error("Newsletter Error:", error);
        alert("Subscription failed. Ensure your json-server is runnig on port 3000.");
    } finally {
        newsBtn.disabled = false;
        newsBtn.innerHTML = '<i class="fas fa-paper-plane"></i>';
    }
};

const newsButton = document.getElementById("newsBtn");
if (newsButton) {
    newsButton.addEventListener("click", (e) => {
        e.preventDefault();
        subscribeNewsletter();
    });
}

// --- Customer Support Chat Logic ---
const chatTrigger = document.getElementById("chatTrigger");
const supportPopup = document.getElementById("supportPopup");
const closeChat = document.getElementById("closeChat");
const sendMsg = document.getElementById("sendMsg");
const userInput = document.getElementById("userInput");
const chatBody = document.getElementById("chatBody");

if(chatTrigger){
    chatTrigger.addEventListener("click", () => {
        supportPopup.style.display = supportPopup.style.display === "flex" ? "none" : "flex";
    });
}
if(closeChat){
    closeChat.addEventListener("click", () => { supportPopup.style.display = "none"; });
}

const getBotResponse = (msg) => {
    msg = msg.toLowerCase();
    if (msg.includes("price") || msg.includes("cost")) return "Room prices start from Rs. 5000 and go up to Rs. 12000 for luxury suites.";
    if (msg.includes("check in")) return "Standard Check-in is 2:00 PM and Check-out is 11:00 AM.";
    if (msg.includes("receipt") || msg.includes("invoice")) return "You can download your receipt immediately after booking confirmation.";
    return "Thank you for reaching out! A support executive will be with you shortly.";
};

const appendMessage = (text, type) => {
    const msgDiv = document.createElement("div");
    msgDiv.className = `message ${type}`;
    msgDiv.innerText = text;
    chatBody.appendChild(msgDiv);
    chatBody.scrollTop = chatBody.scrollHeight;
};

const handleChat = () => {
    const text = userInput.value.trim();
    if (!text) return;
    appendMessage(text, "user_msg");
    userInput.value = "";
    setTimeout(() => {
        const response = getBotResponse(text);
        appendMessage(response, "bot_msg");
    }, 800);
};

if(sendMsg){ sendMsg.addEventListener("click", handleChat); }
if(userInput){ userInput.addEventListener("keypress", (e) => { if (e.key === "Enter") handleChat(); }); }