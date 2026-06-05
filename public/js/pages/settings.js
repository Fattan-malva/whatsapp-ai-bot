document.addEventListener('DOMContentLoaded', async () => {
    Layout.init('settings');
    Layout.renderHeader('Bot Settings');

    AOS.init({
        duration: 600,
        once: true,
        mirror: true,
        easing: 'ease-in-out-sine'
    });

    // Initialize creativity slider
    initCreativitySlider();

    // Load existing settings
    await loadSettings();

    // Setup event listeners
    setupEventListeners();

    // Initialize auto-expand textareas
    document.querySelectorAll('[data-auto-expand]').forEach(el => {
        if (typeof AutoExpandTextarea !== 'undefined' && AutoExpandTextarea) {
            AutoExpandTextarea.adjustHeight(el);
        }
    });
});

// Initialize Creativity Slider
function initCreativitySlider() {
    const slider = document.getElementById('set-creativity');
    const valueDisplay = document.getElementById('creativity-value');

    if (slider && valueDisplay) {
        slider.addEventListener('input', () => {
            valueDisplay.textContent = slider.value;
        });
    }
}

// Load Settings from API
async function loadSettings() {
    try {
        const settings = await API.getSettings();
        document.getElementById('set-botName').value = settings.botName || '';
        document.getElementById('set-systemPrompt').value = settings.systemPrompt || '';
        document.getElementById('set-welcomeMessage').value = settings.welcomeMessage || '';
        document.getElementById('set-maxHistory').value = settings.maxHistoryPerUser || 10;
        document.getElementById('set-creativity').value = settings.creativity || 70;
        document.getElementById('creativity-value').textContent = settings.creativity || 70;

        // Checkboxes
        if (settings.autoSave) document.getElementById('set-autoSave').checked = true;
        if (settings.notifications) document.getElementById('set-notifications').checked = true;
        if (settings.soundAlerts) document.getElementById('set-soundAlerts').checked = true;

        // Adjust textarea heights
        if (typeof AutoExpandTextarea !== 'undefined' && AutoExpandTextarea) {
            AutoExpandTextarea.adjustHeight(document.getElementById('set-systemPrompt'));
            AutoExpandTextarea.adjustHeight(document.getElementById('set-welcomeMessage'));
        }

        // Update status indicators
        updateStatusIndicators();

        console.log('✅ Settings loaded');
    } catch (e) {
        console.error('Settings load error:', e);
        showToast('Failed to load settings', 'error');
    }
}

// Setup Event Listeners
function setupEventListeners() {
    // Save button
    document.getElementById('btn-save-settings').addEventListener('click', handleSave);

    // Reset button
    document.getElementById('btn-reset-settings')?.addEventListener('click', handleReset);

    // Input change listeners for real-time status updates
    const inputs = ['set-botName', 'set-systemPrompt', 'set-welcomeMessage', 'set-maxHistory', 'set-creativity'];
    inputs.forEach(id => {
        const el = document.getElementById(id);
        if (el) {
            el.addEventListener('input', () => {
                updateStatusIndicators();
            });
        }
    });

    // Keyboard shortcut: Ctrl + S to save
    document.addEventListener('keydown', (e) => {
        if (e.ctrlKey && e.key === 's') {
            e.preventDefault();
            handleSave();
        }
    });
}

// Handle Save Action
async function handleSave() {
    const saveBtn = document.getElementById('btn-save-settings');
    const saveIndicator = document.getElementById('save-indicator');

    // Show loading state
    saveBtn.disabled = true;
    saveIndicator.classList.remove('hidden');
    saveBtn.innerHTML = '<i data-lucide="loader" class="w-4 h-4"></i> Saving...';
    if (typeof lucide !== 'undefined') lucide.createIcons();

    const settings = {
        botName: document.getElementById('set-botName').value,
        systemPrompt: document.getElementById('set-systemPrompt').value,
        welcomeMessage: document.getElementById('set-welcomeMessage').value,
        maxHistoryPerUser: parseInt(document.getElementById('set-maxHistory').value) || 10,
        creativity: parseInt(document.getElementById('set-creativity').value) || 70,
        autoSave: document.getElementById('set-autoSave')?.checked || false,
        notifications: document.getElementById('set-notifications')?.checked || false,
        soundAlerts: document.getElementById('set-soundAlerts')?.checked || false
    };

    try {
        await API.saveSettings(settings);
        showToast('Settings saved successfully! 🚀', 'success');
        updateStatusIndicators();
    } catch (e) {
        console.error('Save settings error:', e);
        showToast('Error saving settings', 'error');
    } finally {
        saveBtn.disabled = false;
        saveBtn.innerHTML = '<i data-lucide="save" class="w-4 h-4"></i> Save Settings';
        saveIndicator.classList.add('hidden');
        if (typeof lucide !== 'undefined') lucide.createIcons();
    }
}

// Handle Reset to Defaults
function handleReset() {
    if (confirm('Are you sure you want to reset all settings to default values?')) {
        document.getElementById('set-botName').value = '';
        document.getElementById('set-systemPrompt').value = '';
        document.getElementById('set-welcomeMessage').value = '';
        document.getElementById('set-maxHistory').value = '10';
        document.getElementById('set-creativity').value = '50';
        document.getElementById('creativity-value').textContent = '50';
        document.getElementById('set-autoSave').checked = false;
        document.getElementById('set-notifications').checked = true;
        document.getElementById('set-soundAlerts').checked = false;

        updateStatusIndicators();
        showToast('Settings reset to defaults', 'info');

        // Auto-save after reset
        handleSave();
    }
}

// Update Status Indicators
function updateStatusIndicators() {
    const identityStatus = document.getElementById('identity-status');
    const behaviorStatus = document.getElementById('behavior-status');

    const botName = document.getElementById('set-botName').value;
    const systemPrompt = document.getElementById('set-systemPrompt').value;
    const welcomeMessage = document.getElementById('set-welcomeMessage').value;

    if (identityStatus) {
        if (botName && systemPrompt) {
            identityStatus.className = 'badge badge-success';
            identityStatus.textContent = 'Configured';
            identityStatus.classList.remove('hidden');
        } else {
            identityStatus.className = 'badge badge-warning';
            identityStatus.textContent = 'Incomplete';
            identityStatus.classList.remove('hidden');
        }
    }

    if (behaviorStatus) {
        behaviorStatus.className = 'badge badge-success';
        behaviorStatus.textContent = 'Ready';
        behaviorStatus.classList.remove('hidden');
    }
}

// Show Toast Notification
function showToast(message, type = 'info') {
    const existingToast = document.querySelector('.toast');
    if (existingToast) existingToast.remove();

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

    if (typeof lucide !== 'undefined') lucide.createIcons();

    setTimeout(() => {
        toast.classList.add('opacity-0');
        setTimeout(() => toast.remove(), 300);
    }, 5000);
}
