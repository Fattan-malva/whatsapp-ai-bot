document.addEventListener('DOMContentLoaded', async () => {
    Layout.init('dashboard');
    Layout.renderHeader('Dashboard');
    
    // WhatsApp Connection Logic
    setupWhatsAppConnection();

    AOS.init({
        duration: 800,
        once: true,
        easing: 'ease-out-cubic'
    });

    // Initial load
    await loadDashboard();
});

async function loadDashboard() {
    try {
        const stats = await API.getStats();
        UI.updateStat('stat-users', stats.totalUsers);
        UI.updateStat('stat-messages', stats.totalMessages);
        UI.updateStat('stat-response', stats.avgResponseTime);
        console.log('✅ Dashboard stats updated');
    } catch (e) {
        console.error('Dashboard load error:', e);
    }
}

async function setupWhatsAppConnection() {
    const connectBtn = document.getElementById('btn-wa-connect');
    const disconnectBtn = document.getElementById('btn-wa-disconnect');
    const statusText = document.getElementById('wa-status-text');
    const qrModal = document.getElementById('qr-modal');
    const qrContainer = document.getElementById('qr-container');
    const closeQr = document.getElementById('close-qr');

    const updateStatus = async (status, qr = null) => {
        switch(status) {
            case 'connected':
                statusText.innerText = 'Bot is connected and active ✅';
                statusText.className = 'text-sm text-green-600 font-medium';
                connectBtn.classList.add('hidden');
                qrModal.classList.add('hidden');
                qrModal.classList.remove('flex');
                break;
            case 'qr_ready':
                statusText.innerText = 'QR Code ready for scan 📱';
                statusText.className = 'text-sm text-amber-600 font-medium';
                qrModal.classList.remove('hidden');
                qrModal.classList.add('flex');
                const qrData = qr || (await (await fetch('/api/whatsapp/status')).json()).qr;
                qrContainer.innerHTML = `<img src="https://api.qrserver.com/v1/create-qr-code/?size=256x256&data=${encodeURIComponent(qrData)}" class="w-64 h-64" alt="WhatsApp QR Code">`;
                break;
            case 'connecting':
                statusText.innerText = 'Connecting to WhatsApp...';
                statusText.className = 'text-sm text-indigo-600 font-medium';
                connectBtn.classList.add('hidden');
                break;
            default:
                statusText.innerText = 'Bot is currently disconnected';
                statusText.className = 'text-sm text-slate-500';
                connectBtn.classList.remove('hidden');
        }
    };

    connectBtn.addEventListener('click', async () => {
        qrModal.classList.remove('hidden');
        qrModal.classList.add('flex');
        qrContainer.innerHTML = `
            <div class="flex flex-col items-center justify-center space-y-4">
                <div class="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                <p class="text-slate-500 font-medium">Generating QR Code...</p>
            </div>
        `;
        
        try {
            await fetch('/api/whatsapp/connect', { method: 'POST' });
        } catch (e) {
            alert('Failed to connect');
            qrModal.classList.add('hidden');
            qrModal.classList.remove('flex');
        }
    });

    disconnectBtn.addEventListener('click', async () => {
        if (confirm('Are you sure you want to disconnect and delete the session?')) {
            try {
                await fetch('/api/whatsapp/disconnect', { method: 'POST' });
                qrModal.classList.add('hidden');
                qrModal.classList.remove('flex');
            } catch (e) {
                alert('Failed to disconnect');
            }
        }
    });

    closeQr.addEventListener('click', (e) => {
        e.stopPropagation();
        qrModal.classList.add('hidden');
        qrModal.classList.remove('flex');
    });

    // SSE Real-time Updates
    const eventSource = new EventSource('/api/events');
    eventSource.onmessage = (event) => {
        const data = JSON.parse(event.data);
        if (data.event === 'statusChange') {
            updateStatus(data.status, data.qr);
        } else if (data.event === 'statsUpdate') {
            // Trigger stats reload
            loadDashboard();
        }
    };

    // Initial status load
    (async () => {
        const res = await fetch('/api/whatsapp/status');
        const data = await res.json();
        updateStatus(data.status, data.qr);
    })();
}
