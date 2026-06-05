document.addEventListener('DOMContentLoaded', async () => {
    Layout.init('dashboard');

    // Initialize UI components (AOS, Icons)
    initUIComponents();

    // Load initial data and setup real-time updates
    await initializeDashboard();
});

// UI Component Initialization
function initUIComponents() {
    if (typeof AOS !== 'undefined') {
        AOS.init({ duration: 600, once: true, mirror: true, easing: 'ease-in-out-sine' });
    }
    if (typeof lucide !== 'undefined') lucide.createIcons();
}

// Main Dashboard Initialization
async function initializeDashboard() {
    try {
        await loadDashboardStats();
        await loadCharts();
        await setupWhatsAppConnection();
        setupRealTimeUpdates();
        setupEventListeners();
        console.log('✅ Dashboard initialized');
    } catch (error) {
        console.error('Dashboard initialization error:', error);
    }
}

// Load Dashboard Statistics
async function loadDashboardStats() {
    try {
        const stats = await API.getStats();
        updateStats(stats);
        updateActivity();
    } catch (error) {
        console.error('Failed to load dashboard stats:', error);
        showLoadingState(false);
    }
}

// Update Stats Cards
function updateStats(stats) {
    document.getElementById('stat-users').textContent = stats.totalUsers || 0;
    document.getElementById('stat-messages').textContent = stats.totalMessages || 0;
    document.getElementById('stat-response').textContent = stats.avgResponseTime || '0s';
    document.getElementById('stat-active').textContent = stats.activeChats || 0;

    // Update change indicators (placeholder - would compare with previous values in real implementation)
    updateChangeIndicators(stats);
}

// Update Change Indicators (percentage changes)
function updateChangeIndicators(stats) {
    // These would be calculated based on previous values in a real implementation
    const indicators = [
        { element: 'stat-users-change', value: Math.floor(Math.random() * 15) + 5 }, // Random 5-20%
        { element: 'stat-messages-change', value: Math.floor(Math.random() * 25) + 10 }, // Random 10-35%
        { element: 'stat-response-change', value: Math.floor(Math.random() * 10) - 5 }, // Random -5 to +5%
        { element: 'stat-active-change', value: Math.floor(Math.random() * 20) + 3 } // Random 3-23%
    ];

    indicators.forEach(indicator => {
        const el = document.getElementById(indicator.element);
        if (el) {
            el.textContent = `${indicator.value >= 0 ? '+' : ''}${indicator.value}%`;
            el.className = `text-xs font-semibold px-2 py-0.5 rounded-full ${indicator.value >= 0 ? 'bg-[var(--color-success-bg)] text-[var(--color-success)]' : 'bg-[var(--color-danger-bg)] text-[var(--color-danger)]'}`;
            el.classList.remove('hidden');
        }
    });
}

// Load and Initialize Charts
async function loadCharts() {
    try {
        // Load traffic chart data
        const trafficData = await API.getTrafficData();
        initTrafficChart(trafficData);

        // Load response time chart data
        const responseData = await API.getResponseTimeData();
        initResponseChart(responseData);
    } catch (error) {
        console.error('Failed to load chart data:', error);
        // Show placeholder charts
        initPlaceholderCharts();
    }
}

// Initialize Traffic Chart
function initTrafficChart(data) {
    const options = {
        chart: {
            type: 'area',
            height: 80,
            toolbar: {
                show: false
            },
            sparkline: {
                enabled: true
            }
        },
        stroke: {
            curve: 'smooth',
            width: 2
        },
        fill: {
            type: 'gradient',
            gradient: {
                shadeIntensity: 1,
                opacityFrom: 0.5,
                opacityTo: 0.1,
                stops: [0, 90, 100]
            }
        },
        colors: [getComputedStyle(document.documentElement).getPropertyValue('--color-primary')],
        markers: {
            size: 0
        },
        xaxis: {
            type: 'datetime',
            categories: data.labels,
            axisBorder: {
                show: false
            },
            axisTicks: {
                show: false
            }
        },
        yaxis: {
            show: false
        },
        tooltip: {
            enabled: false
        },
        grid: {
            show: false,
            padding: {
                left: 0,
                right: 0,
                top: -15,
                bottom: -15
            }
        }
    };

    const chart = new ApexCharts(document.getElementById("traffic-chart"), options);
    chart.render();

    // Store chart reference for updates
    window.trafficChart = chart;
}

// Initialize Response Time Chart
function initResponseChart(data) {
    const options = {
        chart: {
            type: 'line',
            height: 80,
            toolbar: {
                show: false
            },
            sparkline: {
                enabled: true
            }
        },
        stroke: {
            curve: 'smooth',
            width: 2
        },
        fill: {
            type: 'solid',
            opacity: 0.2
        },
        colors: [getComputedStyle(document.documentElement).getPropertyValue('--color-success')],
        markers: {
            size: 0
        },
        xaxis: {
            type: 'datetime',
            categories: data.labels,
            axisBorder: {
                show: false
            },
            axisTicks: {
                show: false
            }
        },
        yaxis: {
            show: false,
            labels: {
                formatter: function(val) {
                    return val + 's';
                }
            }
        },
        tooltip: {
            y: {
                formatter: function(val) {
                    return val + 's';
                }
            }
        },
        grid: {
            show: false,
            padding: {
                left: 0,
                right: 0,
                top: -15,
                bottom: -15
            }
        }
    };

    const chart = new ApexCharts(document.getElementById("response-chart"), options);
    chart.render();

    // Store chart reference for updates
    window.responseChart = chart;
}

// Initialize Placeholder Charts
function initPlaceholderCharts() {
    // Simple placeholder with no data
    const options = {
        chart: {
            type: 'area',
            height: 80,
            toolbar: {
                show: false
            },
            sparkline: {
                enabled: true
            }
        },
        stroke: {
            curve: 'smooth',
            width: 2
        },
        fill: {
            type: 'gradient',
            gradient: {
                shadeIntensity: 1,
                opacityFrom: 0.1,
                opacityTo: 0.05,
                stops: [0, 90, 100]
            }
        },
        colors: [getComputedStyle(document.documentElement).getPropertyValue('--color-primary')],
        markers: {
            size: 0
        },
        xaxis: {
            type: 'datetime',
            axisBorder: {
                show: false
            },
            axisTicks: {
                show: false
            }
        },
        yaxis: {
            show: false
        },
        tooltip: {
            enabled: false
        },
        grid: {
            show: false,
            padding: {
                left: 0,
                right: 0,
                top: -15,
                bottom: -15
            }
        }
    };

    const chart1 = new ApexCharts(document.getElementById("traffic-chart"), options);
    const chart2 = new ApexCharts(document.getElementById("response-chart"), options);
    chart1.render();
    chart2.render();

    window.trafficChart = chart1;
    window.responseChart = chart2;
}

// Update Charts with New Data
async function updateCharts() {
    try {
        const trafficData = await API.getTrafficData();
        const responseData = await API.getResponseTimeData();

        if (window.trafficChart) {
            window.trafficChart.updateSeries([
                {
                    data: trafficData.values
                }
            ]);
            window.trafficChart.updateOptions({
                xaxis: {
                    categories: trafficData.labels
                }
            });
        }

        if (window.responseChart) {
            window.responseChart.updateSeries([
                {
                    data: responseData.values
                }
            ]);
            window.responseChart.updateOptions({
                xaxis: {
                    categories: responseData.labels
                }
            });
        }
    } catch (error) {
        console.error('Failed to update charts:', error);
    }
}

// Update Recent Activity
async function updateActivity() {
    try {
        const activity = await API.getRecentActivity();
        const activityList = document.getElementById('activity-list');
        const activityBadge = document.getElementById('activity-badge');

        if (!activityList || !activityBadge) return;

        if (activity.length === 0) {
            activityList.innerHTML = `
                <div class="flex flex-col items-center justify-center py-12 text-[var(--color-text-muted)]">
                    <i data-lucide="inbox" class="w-10 h-10 mb-3 opacity-30"></i>
                    <p class="text-sm font-medium">No recent activity</p>
                    <p class="text-xs mt-1">Activity will appear here when users start chatting</p>
                </div>
            `;
            activityBadge.classList.add('hidden');
            return;
        }

        activityBadge.textContent = `${activity.length} new`;
        activityBadge.classList.remove('hidden');

        activityList.innerHTML = activity.slice(0, 5).map(item => `
            <div class="flex items-center gap-3 p-3 rounded-lg bg-[var(--color-bg-alt)] hover:bg-[var(--color-primary-light)] transition-colors">
                <div class="w-10 h-10 flex items-center justify-center rounded-full bg-[var(--color-primary-light)] text-[var(--color-primary)]">
                    <i data-lucide="${item.type === 'message' ? 'message-circle' : 'user-plus'}"></i>
                </div>
                <div class="flex-1">
                    <p class="text-sm font-medium text-[var(--color-text)]">${item.preview}</p>
                    <p class="text-xs text-[var(--color-text-muted)]">${item.time}</p>
                </div>
                <div class="text-xs text-[var(--color-text-muted)]">
                    ${item.status === 'success' ? '<i data-lucide="check-circle" class="w-3 h-3"></i>' : '<i data-lucide="alert-triangle" class="w-3 h-3"></i>'}
                </div>
            </div>
        `).join('');

        // Refresh Lucide icons
        if (typeof lucide !== 'undefined') {
            lucide.createIcons();
        }
    } catch (error) {
        console.error('Failed to update activity:', error);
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
    const refreshBtn = document.getElementById('btn-refresh');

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

                // Show QR code with fallback and error handling
                try {
                    const qrData = qr || (await (await fetch('/api/whatsapp/status')).json()).qr;
                    if (qrData) {
                        qrContainer.innerHTML = `<img src="https://api.qrserver.com/v1/create-qr-code/?size=256x256&data=${encodeURIComponent(qrData)}" alt="WhatsApp QR Code" class="w-64 h-64 rounded-xl border border-[var(--color-border)]">`;
                    } else {
                        qrContainer.innerHTML = `
                            <div class="flex flex-col items-center justify-center space-y-3">
                                <div class="w-10 h-10">
                                    <div class="spinner w-8 h-8 mx-auto"></div>
                                </div>
                                <p class="text-sm text-[var(--color-text-muted)]">Generating QR Code...</p>
                            </div>
                        `;
                        // Try again in 2 seconds if still no QR
                        setTimeout(async () => {
                            if (status === 'qr_ready') { // Only retry if still in qr_ready state
                                const retryData = (await (await fetch('/api/whatsapp/status')).json()).qr;
                                if (retryData) {
                                    qrContainer.innerHTML = `<img src="https://api.qrserver.com/v1/create-qr-code/?size=256x256&data=${encodeURIComponent(retryData)}" alt="WhatsApp QR Code" class="w-64 h-64 rounded-xl border border-[var(--color-border)]">`;
                                }
                            }
                        }, 2000);
                    }
                } catch (error) {
                    console.error('Error displaying QR code:', error);
                    qrContainer.innerHTML = `
                        <div class="flex flex-col items-center justify-center space-y-3">
                            <div class="w-10 h-10">
                                <i data-lucide="alert-triangle" class="w-8 h-8 text-[var(--color-danger)]"></i>
                            </div>
                            <p class="text-sm text-[var(--color-text-muted)]">Failed to load QR code. Please try reconnecting.</p>
                        </div>
                    `;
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
            default: // disconnected
                statusIcon.className = 'w-12 h-12 bg-[var(--color-danger-bg)] rounded-2xl flex items-center justify-center text-[var(--color-danger)] transition-all';
                statusIcon.innerHTML = '<i data-lucide="message-circle-off" class="w-5 h-5"></i>';
                statusDot.className = 'w-2 h-2 rounded-full bg-[var(--color-danger)]';
                statusText.innerText = 'Bot is currently disconnected';
                statusText.className = 'text-sm text-[var(--color-text-muted)]';
                connectBtn.classList.remove('hidden');
                disconnectBtn.classList.add('hidden');
        }
    };

    // Store original button HTML for restoring after async operations
    let originalConnectBtnHTML = connectBtn.innerHTML;

    connectBtn.addEventListener('click', async () => {
        // Show loading state on button
        connectBtn.disabled = true;
        connectBtn.innerHTML = '<i data-lucide="loader" class="w-4 h-4 animate-spin"></i> Connecting...';
        if (typeof lucide !== 'undefined') lucide.createIcons();

        qrModal.classList.remove('hidden');
        qrModal.classList.add('flex');
        qrContainer.innerHTML = `
            <div class="flex flex-col items-center justify-center space-y-3">
                <div class="w-10 h-10">
                    <div class="spinner w-8 h-8 mx-auto"></div>
                </div>
                <p class="text-sm text-[var(--color-text-muted)]">Generating QR Code...</p>
            </div>
        `;

        try {
            const res = await fetch('/api/whatsapp/connect', { method: 'POST' });
            const data = await res.json();

            // Start polling status until QR is ready
            const maxAttempts = 30; // 30 attempts × 2s = 60s max wait
            let attempts = 0;

            const pollQr = setInterval(async () => {
                attempts++;
                try {
                    const statusRes = await fetch('/api/whatsapp/status');
                    const statusData = await statusRes.json();

                    if (statusData.status === 'qr_ready' && statusData.qr) {
                        clearInterval(pollQr);
                        await updateStatus('qr_ready', statusData.qr);
                        connectBtn.disabled = false;
                        connectBtn.innerHTML = originalConnectBtnHTML;
                        if (typeof lucide !== 'undefined') lucide.createIcons();
                    } else if (statusData.status === 'connected') {
                        clearInterval(pollQr);
                        await updateStatus('connected');
                        connectBtn.disabled = false;
                        connectBtn.innerHTML = originalConnectBtnHTML;
                        if (typeof lucide !== 'undefined') lucide.createIcons();
                    } else if (attempts >= maxAttempts) {
                        clearInterval(pollQr);
                        showToast('QR code generation timed out. Please try again.', 'error');
                        qrModal.classList.add('hidden');
                        qrModal.classList.remove('flex');
                        connectBtn.disabled = false;
                        connectBtn.innerHTML = originalConnectBtnHTML;
                        if (typeof lucide !== 'undefined') lucide.createIcons();
                    }
                } catch (e) {
                    if (attempts >= maxAttempts) {
                        clearInterval(pollQr);
                        connectBtn.disabled = false;
                        connectBtn.innerHTML = originalConnectBtnHTML;
                        if (typeof lucide !== 'undefined') lucide.createIcons();
                    }
                }
            }, 2000);
        } catch (e) {
            showToast('Failed to connect to WhatsApp. Make sure the server is running and try again.', 'error');
            qrModal.classList.add('hidden');
            qrModal.classList.remove('flex');
            connectBtn.disabled = false;
            connectBtn.innerHTML = originalConnectBtnHTML;
            if (typeof lucide !== 'undefined') lucide.createIcons();
        }
    });

    // Also reset button state when QR modal is closed manually
    closeQr.addEventListener('click', (e) => {
        e.stopPropagation();
        qrModal.classList.add('hidden');
        qrModal.classList.remove('flex');
        // Re-enable connect button if it was disabled during QR process
        if (connectBtn.disabled) {
            connectBtn.disabled = false;
            connectBtn.innerHTML = originalConnectBtnHTML;
            if (typeof lucide !== 'undefined') lucide.createIcons();
        }
    });

    // Handle outside click to close QR modal also resets button
    document.addEventListener('click', (e) => {
        const qrModal = document.getElementById('qr-modal');
        if (qrModal && !qrModal.classList.contains('hidden') && !qrModal.contains(e.target)) {
            qrModal.classList.add('hidden');
            qrModal.classList.remove('flex');
            // Re-enable connect button if it was disabled during QR process
            if (connectBtn.disabled) {
                connectBtn.disabled = false;
                connectBtn.innerHTML = originalConnectBtnHTML;
                if (typeof lucide !== 'undefined') lucide.createIcons();
            }
        }
    });

    disconnectBtn.addEventListener('click', async () => {
        if (confirm('Are you sure you want to disconnect and delete the session?')) {
            try {
                await fetch('/api/whatsapp/disconnect', { method: 'POST' });
                showToast('WhatsApp disconnected successfully', 'success');
                qrModal.classList.add('hidden');
                qrModal.classList.remove('flex');
            } catch (e) {
                showToast('Failed to disconnect WhatsApp', 'error');
            }
        }
    });

    closeQr.addEventListener('click', (e) => {
        e.stopPropagation();
        qrModal.classList.add('hidden');
        qrModal.classList.remove('flex');
    });

    refreshBtn.addEventListener('click', async () => {
        refreshBtn.disabled = true;
        refreshBtn.innerHTML = '<i data-lucide="loader" class="w-4 h-4 mr-1"></i> Refreshing...';

        try {
            await loadDashboardStats();
            await updateCharts();
            await updateActivity();
            showToast('Dashboard refreshed successfully', 'success');
        } catch (error) {
            showToast('Failed to refresh dashboard', 'error');
        } finally {
            refreshBtn.disabled = false;
            refreshBtn.innerHTML = '<i data-lucide="refresh-cw" class="w-4 h-4"></i> Refresh';
        }
    });

    // Initialize status
    (async () => {
        try {
            const res = await fetch('/api/whatsapp/status');
            const data = await res.json();
            updateStatus(data.status, data.qr);
        } catch (error) {
            console.error('Failed to get initial WhatsApp status:', error);
            updateStatus('disconnected');
        }
    })();
}

// Setup Real-time Updates via SSE
function setupRealTimeUpdates() {
    if (!window.EventSource) {
        console.warn('EventSource not supported, falling back to polling');
        setupPollingFallback();
        return;
    }

    const eventSource = new EventSource('/api/events');

    eventSource.onopen = () => {
        console.log('✅ SSE Connection established');
    };

    eventSource.onmessage = (event) => {
        try {
            const data = JSON.parse(event.data);
            handleRealTimeEvent(data);
        } catch (error) {
            console.error('Failed to parse SSE event:', error);
        }
    };

    eventSource.onerror = (error) => {
        console.error('SSE Connection error:', error);
        eventSource.close();
        // Fallback to polling if SSE fails
        setupPollingFallback();
    };
}

// Handle Real-time Events from SSE
function handleRealTimeEvent(data) {
    switch(data.event) {
        case 'statsUpdate':
            loadDashboardStats();
            break;
        case 'trafficUpdate':
            updateCharts();
            break;
        case 'activityUpdate':
            updateActivity();
            break;
        case 'statusChange':
            // Update WhatsApp status
            const statusIcon = document.getElementById('wa-status-icon');
            const statusDot = document.getElementById('wa-status-dot');
            const statusText = document.getElementById('wa-status-text');
            const connectBtn = document.getElementById('btn-wa-connect');
            const disconnectBtn = document.getElementById('btn-wa-disconnect');
            const qrModal = document.getElementById('qr-modal');
            const qrContainer = document.getElementById('qr-container');

            updateStatus(data.status, data.qr);
            break;
        case 'newMessage':
            // Add new message to activity feed
            updateActivity();
            break;
    }
}

// Polling Fallback for Real-time Updates
function setupPollingFallback() {
    console.log('Setting up polling fallback for real-time updates');

    // Poll stats every 10 seconds
    setInterval(() => {
        loadDashboardStats().catch(console.error);
    }, 10000);

    // Poll charts every 30 seconds
    setInterval(() => {
        updateCharts().catch(console.error);
    }, 30000);

    // Poll activity every 5 seconds
    setInterval(() => {
        updateActivity().catch(console.error);
    }, 5000);

    // Poll WhatsApp status every 15 seconds
    setInterval(() => {
        fetch('/api/whatsapp/status')
            .then(res => res.json())
            .then(data => {
                // Update status if changed (simplified check)
                const currentStatus = document.getElementById('wa-status-text')?.textContent || '';
                if ((data.status === 'connected' && !currentStatus.includes('connected')) ||
                    (data.status === 'disconnected' && currentStatus.includes('connected'))) {
                    // Status changed, update UI
                    const statusIcon = document.getElementById('wa-status-icon');
                    const statusDot = document.getElementById('wa-status-dot');
                    const statusText = document.getElementById('wa-status-text');
                    const connectBtn = document.getElementById('btn-wa-connect');
                    const disconnectBtn = document.getElementById('btn-wa-disconnect');
                    const qrModal = document.getElementById('qr-modal');
                    const qrContainer = document.getElementById('qr-container');

                    updateStatus(data.status, data.qr);
                }
            })
            .catch(console.error);
    }, 15000);
}

// Setup Event Listeners for Interactive Elements
function setupEventListeners() {
    // Traffic range selector
    const trafficRange = document.getElementById('traffic-range');
    if (trafficRange) {
        trafficRange.addEventListener('change', async () => {
            try {
                const range = trafficRange.value;
                const data = await API.getTrafficData(range);
                if (window.trafficChart) {
                    window.trafficChart.updateSeries([{ data: data.values }]);
                    window.trafficChart.updateOptions({ xaxis: { categories: data.labels } });
                }
            } catch (error) {
                console.error('Failed to update traffic chart range:', error);
            }
        });
    }

    // Response range selector
    const responseRange = document.getElementById('response-range');
    if (responseRange) {
        responseRange.addEventListener('change', async () => {
            try {
                const range = responseRange.value;
                const data = await API.getResponseTimeData(range);
                if (window.responseChart) {
                    window.responseChart.updateSeries([{ data: data.values }]);
                    window.responseChart.updateOptions({ xaxis: { categories: data.labels } });
                }
            } catch (error) {
                console.error('Failed to update response chart range:', error);
            }
        });
    }

    // Handle outside click to close QR modal
    document.addEventListener('click', (e) => {
        const qrModal = document.getElementById('qr-modal');
        if (qrModal && !qrModal.classList.contains('hidden') && !qrModal.contains(e.target)) {
            qrModal.classList.add('hidden');
            qrModal.classList.remove('flex');
        }
    });

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            const qrModal = document.getElementById('qr-modal');
            if (qrModal && !qrModal.classList.contains('hidden')) {
                qrModal.classList.add('hidden');
                qrModal.classList.remove('flex');
            }
        }

        // Refresh with Ctrl + R
        if (e.ctrlKey && e.key === 'r') {
            e.preventDefault();
            document.getElementById('btn-refresh')?.click();
        }
    });
}

// Show Toast Notification
function showToast(message, type = 'info') {
    // Remove any existing toasts
    const existingToast = document.querySelector('.toast');
    if (existingToast) {
        existingToast.remove();
    }

    // Create toast element
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
        <div class="flex items-start gap-3">
            <i data-lucide="${type === 'success' ? 'check-circle' : type === 'error' ? 'alert-triangle' : 'info'}" class="w-4 h-4 mt-0.5"></i>
            <div>
                <p class="text-sm font-medium">${message}</p>
            </div>
        </div>
    `;

    document.body.appendChild(toast);

    // Initialize Lucide icon in toast
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }

    // Remove toast after delay
    setTimeout(() => {
        toast.classList.add('opacity-0');
        setTimeout(() => {
            toast.remove();
        }, 300);
    }, 5000);
}

// Show Loading State
function showLoadingState(isLoading) {
    const elements = [
        'stat-users',
        'stat-messages',
        'stat-response',
        'stat-active'
    ];

    elements.forEach(id => {
        const el = document.getElementById(id);
        if (el) {
            if (isLoading) {
                el.innerHTML = '<div class="w-8 h-8 mx-auto spinner"></div>';
                el.className = 'text-[var(--color-text-muted)]';
            } else {
                el.className = 'text-2xl md:text-3xl font-bold text-[var(--color-text)]';
            }
        }
    });
}
