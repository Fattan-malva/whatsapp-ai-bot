document.addEventListener('DOMContentLoaded', async () => {
    Layout.init('dashboard');
    initUIComponents();
    await initializeDashboard();
});

function initUIComponents() {
    if (typeof AOS !== 'undefined') AOS.init({ duration: 600, once: true, mirror: true, easing: 'ease-in-out-sine' });
    if (typeof lucide !== 'undefined') lucide.createIcons();
}

async function initializeDashboard() {
    try {
        await loadDashboardStats();
        await setupWhatsAppConnection();
        setupEventListeners();
        console.log('✅ Dashboard initialized');
    } catch (error) {
        console.error('Dashboard initialization error:', error);
    }
}

async function loadDashboardStats() {
    try {
        const stats = await API.getStats();
        document.getElementById('stat-users').textContent = stats.totalUsers || 0;
        document.getElementById('stat-messages').textContent = stats.totalMessages || 0;
        document.getElementById('stat-active').textContent = stats.totalActiveWA || 0;
    } catch (error) {
        console.error('Failed to load dashboard stats:', error);
    }
}

// Setup WhatsApp Connection Logic
async function setupWhatsAppConnection() {
    const connectBtn = document.getElementById('btn-wa-connect');
    const disconnectBtn = document.getElementById('btn-wa-disconnect');
    const statusIcon = document.getElementById('wa-status-icon');
    const statusDot = document.getElementById('wa-status-dot');
    const statusText = document.getElementById('wa-status-text');
    const qrModal = document.getElementById('qr-modal');
    const qrContainer = document.getElementById('qr-container');
    const closeQr = document.getElementById('close-qr');

    const updateStatus = async (status, qr = null) => {
        switch(status) {
            case 'connected':
                statusIcon.className = 'w-12 h-12 bg-[var(--color-success-bg)] rounded-2xl flex items-center justify-center text-[var(--color-success)] transition-all';
                statusIcon.innerHTML = '<i data-lucide="phone-call" class="w-5 h-5"></i>';
                statusDot.className = 'w-2 h-2 rounded-full bg-[var(--color-success)]';
                statusText.innerText = 'Bot is connected and active';
                statusText.className = 'text-sm text-[var(--color-success)] font-medium';
                connectBtn.classList.add('hidden');
                disconnectBtn.classList.remove('hidden');
                qrModal.classList.add('hidden');
                qrModal.classList.remove('flex');
                break;
            case 'qr_ready':
                statusIcon.className = 'w-12 h-12 bg-[var(--color-warning-bg)] rounded-2xl flex items-center justify-center text-[var(--color-warning)] transition-all';
                statusIcon.innerHTML = '<i data-lucide="qrcode" class="w-5 h-5"></i>';
                statusDot.className = 'w-2 h-2 rounded-full bg-[var(--color-warning)]';
                statusText.innerText = 'Scan QR Code to connect';
                statusText.className = 'text-sm text-[var(--color-warning)] font-medium';
                connectBtn.classList.add('hidden');
                disconnectBtn.classList.remove('hidden');
                qrModal.classList.remove('hidden');
                qrModal.classList.add('flex');

                try {
                    const qrData = qr || (await API.getWhatsAppStatus()).qr;
                    if (qrData) {
                        qrContainer.innerHTML = `<img src="https://api.qrserver.com/v1/create-qr-code/?size=256x256&data=${encodeURIComponent(qrData)}" alt="WhatsApp QR Code" class="w-64 h-64 rounded-xl border border-[var(--color-border)]">`;
                    } else {
                        qrContainer.innerHTML = `<div class="flex flex-col items-center justify-center space-y-3">
                            <div class="w-10 h-10"><div class="spinner w-8 h-8 mx-auto"></div></div>
                            <p class="text-sm text-[var(--color-text-muted)]">Generating QR Code...</p>
                        </div>`;
                    }
                } catch (error) {
                    console.error('QR display error:', error);
                    qrContainer.innerHTML = `<div class="flex flex-col items-center justify-center space-y-3">
                        <i data-lucide="alert-triangle" class="w-8 h-8 text-[var(--color-danger)]"></i>
                        <p class="text-sm text-[var(--color-text-muted)]">Failed to load QR</p>
                    </div>`;
                }
                break;
            case 'connecting':
                statusIcon.className = 'w-12 h-12 bg-[var(--color-info-bg)] rounded-2xl flex items-center justify-center text-[var(--color-info)] transition-all';
                statusIcon.innerHTML = '<i data-lucide="loader" class="w-5 h-5"></i>';
                statusDot.className = 'w-2 h-2 rounded-full bg-[var(--color-info)] animate-pulse';
                statusText.innerText = 'Connecting to WhatsApp...';
                statusText.className = 'text-sm text-[var(--color-info)] font-medium';
                connectBtn.classList.add('hidden');
                disconnectBtn.classList.add('hidden');
                break;
            default:
                statusIcon.className = 'w-12 h-12 bg-[var(--color-danger-bg)] rounded-2xl flex items-center justify-center text-[var(--color-danger)] transition-all';
                statusIcon.innerHTML = '<i data-lucide="message-circle-off" class="w-5 h-5"></i>';
                statusDot.className = 'w-2 h-2 rounded-full bg-[var(--color-danger)]';
                statusText.innerText = 'Bot is currently disconnected';
                statusText.className = 'text-sm text-[var(--color-text-muted)]';
                connectBtn.classList.remove('hidden');
                disconnectBtn.classList.add('hidden');
        }
    };

    let isConnecting = false;
    let originalConnectBtnHTML = connectBtn.innerHTML;

    connectBtn.addEventListener('click', async () => {
        if (isConnecting) return;
        isConnecting = true;

        connectBtn.disabled = true;
        connectBtn.innerHTML = '<i data-lucide="loader" class="w-4 h-4 animate-spin"></i> Connecting...';
        if (typeof lucide !== 'undefined') lucide.createIcons();

        qrModal.classList.remove('hidden');
        qrModal.classList.add('flex');
        qrContainer.innerHTML = `<div class="flex flex-col items-center justify-center space-y-4 p-8">
            <div class="spinner w-12 h-12 mx-auto" style="border-width:3px"></div>
            <p class="text-sm font-medium text-[var(--color-text-muted)] animate-pulse">Generating QR Code...</p>
        </div>`;

        try {
            await API.connectWhatsApp();
            const maxAttempts = 30;
            let attempts = 0;

            const pollQr = setInterval(async () => {
                attempts++;
                try {
                    const statusData = await API.getWhatsAppStatus();
                    if (statusData.status === 'qr_ready' && statusData.qr) {
                        clearInterval(pollQr);
                        isConnecting = false;
                        await updateStatus('qr_ready', statusData.qr);
                        connectBtn.disabled = false;
                        connectBtn.innerHTML = originalConnectBtnHTML;
                        if (typeof lucide !== 'undefined') lucide.createIcons();
                    } else if (statusData.status === 'connected') {
                        clearInterval(pollQr);
                        isConnecting = false;
                        await updateStatus('connected');
                        connectBtn.disabled = false;
                        connectBtn.innerHTML = originalConnectBtnHTML;
                        if (typeof lucide !== 'undefined') lucide.createIcons();
                    } else if (attempts >= maxAttempts) {
                        clearInterval(pollQr);
                        isConnecting = false;
                        showToast('QR timeout. Try again.', 'error');
                        qrModal.classList.add('hidden');
                        qrModal.classList.remove('flex');
                        connectBtn.disabled = false;
                        connectBtn.innerHTML = originalConnectBtnHTML;
                        if (typeof lucide !== 'undefined') lucide.createIcons();
                    }
                } catch (e) {
                    if (attempts >= maxAttempts) {
                        clearInterval(pollQr);
                        isConnecting = false;
                        connectBtn.disabled = false;
                        connectBtn.innerHTML = originalConnectBtnHTML;
                        if (typeof lucide !== 'undefined') lucide.createIcons();
                    }
                }
            }, 2000);
        } catch (e) {
            isConnecting = false;
            showToast('Failed to connect', 'error');
            qrModal.classList.add('hidden');
            qrModal.classList.remove('flex');
            connectBtn.disabled = false;
            connectBtn.innerHTML = originalConnectBtnHTML;
            if (typeof lucide !== 'undefined') lucide.createIcons();
        }
    });

    window.__closeQrModal = function() {
        if (isConnecting) return;
        qrModal.classList.add('hidden');
        qrModal.classList.remove('flex');
        if (connectBtn.disabled) {
            connectBtn.disabled = false;
            connectBtn.innerHTML = originalConnectBtnHTML;
            if (typeof lucide !== 'undefined') lucide.createIcons();
        }
    };

    closeQr.addEventListener('click', (e) => {
        e.stopPropagation();
        window.__closeQrModal();
    });

    disconnectBtn.addEventListener('click', async () => {
        if (confirm('Are you sure you want to disconnect and delete the session?')) {
            try {
                await API.disconnectWhatsApp();
                showToast('WhatsApp disconnected', 'success');
                qrModal.classList.add('hidden');
                qrModal.classList.remove('flex');
            } catch (e) {
                showToast('Failed to disconnect', 'error');
            }
        }
    });

    // Init status
    try {
        const data = await API.getWhatsAppStatus();
        updateStatus(data.status, data.qr);
    } catch (error) {
        updateStatus('disconnected');
    }
}

function setupEventListeners() {
    const refreshBtn = document.getElementById('btn-refresh');
    if (refreshBtn) {
        refreshBtn.addEventListener('click', async () => {
            refreshBtn.disabled = true;
            try { await loadDashboardStats(); showToast('Dashboard refreshed', 'success'); }
            catch (e) { showToast('Refresh failed', 'error'); }
            finally { refreshBtn.disabled = false; }
        });
    }
}

function showToast(message, type = 'info') {
    const existingToast = document.querySelector('.toast');
    if (existingToast) existingToast.remove();

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `<div class="flex items-start gap-3">
        <i data-lucide="${type === 'success' ? 'check-circle' : 'alert-triangle'}" class="w-4 h-4 mt-0.5"></i>
        <p class="text-sm font-medium">${message}</p>
    </div>`;
    document.body.appendChild(toast);
    if (typeof lucide !== 'undefined') lucide.createIcons();
    setTimeout(() => { toast.classList.add('opacity-0'); setTimeout(() => toast.remove(), 300); }, 5000);
}
