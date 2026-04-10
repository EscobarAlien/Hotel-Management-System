// navbar.js
const navigation_Details = [
    {
        name: "Home",
        path: "../homePage/index.html"
    },
    {
        name: "Rooms",
        path: "../roomsPage/rooms.html"
    },
    {
        name: "About Us",
        path: "../aboutUs/about.html"
    },
    {
        name: "Contact Us",
        path: "../contactUs/contact.html"
    },
    {
        name: "Add Room",
        path: "../addHotelRoom/addingHotelRoom.html",
        adminOnly: true
    },
    {
        name: "Dashboard",
        path: "../adminDashboard/adminDashboard.html",
        adminOnly: true
    }
];

const initNavbar = () => {
    const profileNode = document.getElementById("profileNode");
    const menuBtn = document.getElementById("menuBtn");
    const closeBtn = document.getElementById("closeBtn");
    const fullMenu = document.getElementById("fullMenu");
    const navBlock = document.getElementById("navigation");
    
    const userId = localStorage.getItem("id");
    const userRole = localStorage.getItem("role");
    const userName = localStorage.getItem("userName") || "Guest User";

    // --- 1. DYNAMIC FOLDER DEPTH DETECTION ---
    const path = window.location.pathname;
    const isSubfolder = path.includes("/roomsPage/") || 
                        path.includes("/aboutUs/") || 
                        path.includes("/contactUs/") ||
                        path.includes("/registration/") ||
                        path.includes("/login/") ||
                        path.includes("/profile/") ||
                        path.includes("/membership/") ||
                        path.includes("/settings/") ||
                        path.includes("/addHotelRoom/") ||
                        path.includes("/adminDashboard/") ||
                        path.includes("/myBooking/");
    
    const base = isSubfolder ? "../" : "./";

    // --- 2. BUILD FULLSCREEN NAVIGATION ---
    if (navBlock) {
        navBlock.innerHTML = "";
        navigation_Details.forEach(link => {
            if (link.adminOnly && userRole !== "admin") return;
            const a = document.createElement("a");
            a.href = base + link.path;
            a.innerText = link.name;
            navBlock.append(a);
        });
    }

    // --- 3. RENDER PROFILE DROPDOWN SECTION ---
    if (profileNode) {
        if (userId) {
            // LOGGED IN STATE
            profileNode.innerHTML = `
            <div class="profile_trigger" id="profileTrigger" style="display:flex; align-items:center; cursor:pointer; gap:10px;">
                    <div class="user_avatar" style="background:#c5a059; width:32px; height:32px; border-radius:50%; display:flex; align-items:center; justify-content:center; font-weight:bold; color:#000;">${userName.charAt(0).toUpperCase()}</div>
                    <span class="profile_name" style="color:#111; font-weight:600;">${userName}</span>
                    <i class="fas fa-chevron-down" style="color:#111; font-size:10px;"></i>
                </div>
                <div class="dropdown_menu" id="dropMenu">
                    <div class="dropdown_header">
                        <h6>${userName}</h6>
                        <span>${userRole === 'admin' ? 'Administrator' : 'Elite Member'}</span>
                    </div>
                    <a href="../profile/editProfile.html" class="dropdown_item"><i class="fas fa-user-edit"></i> Edit Profile</a>
                    <a href="../membership/plans.html" class="dropdown_item"><i class="fas fa-gem"></i> Membership Plan</a>
                    <a href="../settings/accountSettings.html" class="dropdown_item"><i class="fas fa-cog"></i> Settings</a>
                    <div class="divider"></div>
                    <a href="#" class="dropdown_item logout_item" id="logoutBtn">
                        <i class="fas fa-sign-out-alt"></i> Log Out
                    </a>
                </div>
            `;
        } else {
            // LOGGED OUT STATE - Correcting login/registration paths
            profileNode.innerHTML = `
                <div class="profile_trigger" id="profileTrigger" style="display:flex; align-items:center; cursor:pointer; gap:10px;">
                    <i class="fas fa-user-circle" style="color:#111; font-size:22px;"></i>
                    <span class="profile_name" style="color:#111; font-weight:600;">Account</span>
                </div>
                <div class="dropdown_menu" id="dropMenu">
                    <a href="../login/login.html" class="dropdown_item"><i class="fas fa-sign-in-alt"></i> Login</a>
                    <a href="../registration/registration.html" class="dropdown_item"><i class="fas fa-user-plus"></i> Sign Up</a>
                    <div class="divider"></div>
                    <a href="../contactUs/contact.html" class="dropdown_item"><i class="fas fa-question-circle"></i> Help Center</a>
                </div>
            `;
        }

        // --- DROPDOWN TOGGLE LOGIC ---
        const trigger = document.getElementById("profileTrigger");
        const menu = document.getElementById("dropMenu");

        if (trigger && menu) {
            trigger.onclick = (e) => {
                e.stopPropagation();
                menu.classList.toggle("show");
            };
        }
    }

    // --- 4. LOGOUT LOGIC (CRITICAL FIX) ---
    const logoutBtn = document.getElementById("logoutBtn");
    if (logoutBtn) {
        logoutBtn.onclick = (e) => {
            e.preventDefault();
            localStorage.clear(); // Clears ID, Role, and Name
            
            const currentPath = window.location.pathname;
            if (currentPath.includes("index.html") || currentPath.endsWith("/")) {
                window.location.reload();
            } else {
                window.location.href = base + "homePage/index.html";
            }
        };
    }

    // --- 5. FULLSCREEN MENU ANIMATIONS ---
    if (menuBtn && closeBtn && fullMenu) {
        menuBtn.onclick = () => {
            fullMenu.classList.add("active");
            document.body.style.overflow = "hidden";
        };
        closeBtn.onclick = () => {
            fullMenu.classList.remove("active");
            document.body.style.overflow = "auto";
        };
    }

    // Global close for dropdown
    window.addEventListener('click', () => {
        const menu = document.getElementById("dropMenu");
        if (menu) menu.classList.remove("show");
    });
};

document.addEventListener("DOMContentLoaded", initNavbar);