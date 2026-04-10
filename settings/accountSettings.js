const switchTab = (tabName) => {
    // 1. Update UI Selection
    document.querySelectorAll('.nav_item').forEach(item => item.classList.remove('active'));
    event.currentTarget.classList.add('active');

    const content = document.getElementById('settingsContent');
    content.style.opacity = '0';
    content.style.transform = 'translateX(20px)';

    setTimeout(() => {
        if(tabName === 'preferences') content.innerHTML = renderPreferences();
        else if(tabName === 'sessions') content.innerHTML = renderSessions();
        else if(tabName === 'security') location.reload(); // Quick reset
        else content.innerHTML = `<div class="text-center py-5"><h3>Module Locked</h3><p class="text-muted">Available for Diamond Members only.</p></div>`;
        
        content.style.opacity = '1';
        content.style.transform = 'translateX(0)';
    }, 300);
};

const renderPreferences = () => `
    <div class="pane_header">
        <h2>Stay Preferences</h2>
        <p>Customize your global hospitality experience.</p>
    </div>
    <div class="settings_card">
        <label class="luxury_label">Preferred Currency</label>
        <select class="elite_input">
            <option>INR - Indian Rupee</option>
            <option>USD - United States Dollar</option>
            <option>EUR - Euro</option>
        </select>
    </div>
    <div class="settings_card mt-4">
        <div class="card_body d-flex justify-content-between align-items-center">
            <div>
                <h6 class="mb-1">Automated Elite Billing</h6>
                <p class="small text-muted mb-0">Apply member discounts without confirmation.</p>
            </div>
            <label class="elite_switch"><input type="checkbox" checked><span class="slider"></span></label>
        </div>
    </div>
`;

const renderSessions = () => `
    <div class="pane_header">
        <h2>Active Portals</h2>
        <p>Monitor devices currently accessing your Elite credentials.</p>
    </div>
    <div class="settings_card">
        <div class="d-flex justify-content-between align-items-center">
            <div class="d-flex gap-3 align-items-center">
                <i class="fas fa-mobile-alt fs-2 text-gold"></i>
                <div>
                    <h6 class="mb-0">iPhone 15 Pro - Mumbai, IN</h6>
                    <span class="small text-muted">Active 2 mins ago • HotelHut Mobile App</span>
                </div>
            </div>
            <button class="btn btn-outline-danger btn-sm border-0">Terminate</button>
        </div>
    </div>
`;

document.addEventListener('DOMContentLoaded', () => {
    const pane = document.getElementById('settingsContent');
    pane.style.opacity = '1';
});