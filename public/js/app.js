document.addEventListener('DOMContentLoaded', () => {
    // Initialize Lucide Icons
    lucide.createIcons();

    // Initial Load
    loadDashboard();

    // Setup Event Listeners for Tabs
    document.querySelectorAll('.sidebar-item').forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const tabId = item.id.replace('tab-', '');
            handleTabChange(tabId);
        });
    });

    // Setup Event Listeners for Actions
    document.getElementById('btn-save-knowledge')?.addEventListener('click', saveKnowledge);
    document.getElementById('btn-save-settings')?.addEventListener('click', saveSettings);
});

async function handleTabChange(tabId) {
    UI.showTab(tabId);
    
    switch(tabId) {
        case 'dashboard':
            loadDashboard();
            break;
        case 'knowledge':
            loadKnowledge();
            break;
        case 'settings':
            loadSettings();
            break;
        case 'logs':
            loadLogs();
            break;
    }
}

async function loadDashboard() {
    try {
        const stats = await API.getStats();
        UI.updateStat('stat-users', stats.totalUsers);
    } catch (e) {
        console.error('Dashboard load error:', e);
    }
}

async function loadKnowledge() {
    try {
        const data = await API.getKnowledge();
        UI.setKnowledgeValues(data.company, data.product);
    } catch (e) {
        console.error('Knowledge load error:', e);
    }
}

async function saveKnowledge() {
    const company = document.getElementById('knowledge-company').value;
    const product = document.getElementById('knowledge-product').value;
    
    try {
        await API.saveKnowledge(company, product);
        alert('Knowledge base updated successfully! ✨');
    } catch (e) {
        alert('Error saving knowledge base');
    }
}

async function loadSettings() {
    try {
        const settings = await API.getSettings();
        UI.setSettingsValues(settings);
    } catch (e) {
        console.error('Settings load error:', e);
    }
}

async function saveSettings() {
    const settings = {
        botName: document.getElementById('set-botName').value,
        systemPrompt: document.getElementById('set-systemPrompt').value,
        welcomeMessage: document.getElementById('set-welcomeMessage').value,
        maxHistoryPerUser: parseInt(document.getElementById('set-maxHistory').value)
    };
    
    try {
        await API.saveSettings(settings);
        alert('Settings updated successfully! 🚀');
    } catch (e) {
        alert('Error saving settings');
    }
}

async function loadLogs() {
    const html = `
        <tr>
            <td colspan="4" class="px-6 py-12 text-center text-slate-400">
                <i data-lucide="message-square" class="w-8 h-8 mx-auto mb-2 opacity-20"></i>
                <p>Chat logs are being implemented. Check the /memories folder for raw data.</p>
            </td>
        </tr>
    `;
    UI.updateLogs(html);
}
