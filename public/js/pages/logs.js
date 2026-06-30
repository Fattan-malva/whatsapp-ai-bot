document.addEventListener('DOMContentLoaded', async () => {
    Layout.init('logs');
    AOS.init({ duration: 600, once: true, mirror: true, easing: 'ease-in-out-sine' });
    initUI();
    await loadLogs();
    setupEventListeners();
});

function initUI() {
    if (typeof lucide !== 'undefined') lucide.createIcons();
}

async function loadLogs() {
    try {
        const search = document.getElementById('log-search')?.value || '';
        const params = new URLSearchParams({ search, page: 1, limit: 50 }).toString();

        const response = await API.getLogs(params);
        const logs = Array.isArray(response) ? response : (response.logs || []);
        const total = response.total ?? logs.length;

        renderLogs(logs);
        const countEl = document.getElementById('log-count');
        if (countEl) countEl.textContent = logs.length;
    } catch (error) {
        console.error('Failed to load logs:', error);
        renderEmptyState();
    }
}

function renderLogs(logs) {
    const tbody = document.getElementById('logs-body');
    if (!tbody) return;
    if (logs.length === 0) { renderEmptyState(); return; }

    tbody.innerHTML = logs.map(log => {
        const date = log.timestamp ? new Date(log.timestamp) : new Date();
        const timeString = date.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
        const dateString = date.toLocaleDateString();

        return `
            <tr class="hover:bg-[var(--color-bg-alt)] transition-colors">
                <td class="px-4 md:px-6 py-3">
                    <div class="flex items-center gap-3">
                        <div class="w-8 h-8 flex items-center justify-center rounded-full bg-[var(--color-primary-light)] text-[var(--color-primary)]">
                            <i data-lucide="user" class="w-4 h-4"></i>
                        </div>
                        <div>
                            <p class="text-sm font-medium text-[var(--color-text)]">${log.userName || 'Unknown'}</p>
                            <p class="text-xs text-[var(--color-text-muted)]">${log.phoneNumber || ''}</p>
                        </div>
                    </div>
                </td>
                <td class="px-4 md:px-6 py-3 max-w-[300px] truncate">
                    <div class="flex items-center gap-2">
                        ${log.direction === 'outgoing'
                            ? '<i data-lucide="arrow-up-right" class="w-4 h-4 text-[var(--color-success)]"></i>'
                            : '<i data-lucide="arrow-down-left" class="w-4 h-4 text-[var(--color-primary)]"></i>'}
                        <p class="text-sm text-[var(--color-text)] truncate">${log.message || ''}</p>
                    </div>
                </td>
                <td class="px-4 md:px-6 py-3 text-xs text-[var(--color-text-muted)]">${timeString}<br>${dateString}</td>
            </tr>
        `;
    }).join('');

    if (typeof lucide !== 'undefined') lucide.createIcons();
}

function renderEmptyState() {
    const tbody = document.getElementById('logs-body');
    if (!tbody) return;
    tbody.innerHTML = `
        <tr>
            <td colspan="3" class="px-4 md:px-6 py-16 text-center text-[var(--color-text-muted)]">
                <div class="flex flex-col items-center justify-center">
                    <div class="w-16 h-16 bg-[var(--color-bg-alt)] rounded-2xl flex items-center justify-center mb-4">
                        <i data-lucide="message-square" class="w-8 h-8 text-[var(--color-text-muted)] opacity-30"></i>
                    </div>
                    <p class="text-base font-medium">No chat logs available</p>
                    <p class="text-sm mt-1">Conversations appear here when users interact with your bot</p>
                </div>
            </td>
        </tr>
    `;
}

function setupEventListeners() {
    const searchInput = document.getElementById('log-search');
    if (searchInput) {
        let searchTimeout;
        searchInput.addEventListener('input', () => {
            clearTimeout(searchTimeout);
            searchTimeout = setTimeout(loadLogs, 300);
        });
    }

    document.getElementById('btn-refresh')?.addEventListener('click', async () => {
        document.getElementById('btn-refresh').disabled = true;
        try { await loadLogs(); } catch(e) {}
        document.getElementById('btn-refresh').disabled = false;
    });

    document.getElementById('btn-clear-logs')?.addEventListener('click', async () => {
        if (confirm('Are you sure you want to clear all chat logs? This action cannot be undone.')) {
            try {
                await API.clearLogs();
                await loadLogs();
            } catch (e) { console.error(e); }
        }
    });
}
