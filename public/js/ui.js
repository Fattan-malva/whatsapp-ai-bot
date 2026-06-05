const UI = {
    showTab(tabId) {
        document.querySelectorAll('.tab-content').forEach(el => el.classList.add('hidden'));
        const activeContent = document.getElementById('content-' + tabId);
        if (activeContent) activeContent.classList.remove('hidden');

        document.querySelectorAll('.sidebar-item').forEach(el => el.classList.remove('active'));
        const activeTab = document.getElementById('tab-' + tabId);
        if (activeTab) activeTab.classList.add('active');

        const titles = { 'dashboard': 'Dashboard', 'knowledge': 'Knowledge Base', 'settings': 'Bot Settings', 'logs': 'Chat Logs', 'profile': 'My Profile', 'upgrade': 'Upgrade Plan' };
        document.getElementById('page-title').innerText = titles[tabId] || 'Dashboard';
    },

    updateStat(id, value) {
        const el = document.getElementById(id);
        if (el) el.textContent = value;
    },

    setKnowledgeValues(company, product) {
        document.getElementById('knowledge-company').value = company || '';
        document.getElementById('knowledge-product').value = product || '';
    },

    setSettingsValues(settings) {
        document.getElementById('set-botName').value = settings.botName || '';
        document.getElementById('set-systemPrompt').value = settings.systemPrompt || '';
        document.getElementById('set-welcomeMessage').value = settings.welcomeMessage || '';
        document.getElementById('set-maxHistory').value = settings.maxHistoryPerUser || 10;
        document.getElementById('set-creativity').value = settings.creativity || 70;
        document.getElementById('creativity-value').textContent = settings.creativity || 70;
        document.getElementById('set-autoSave').checked = settings.autoSave || false;
        document.getElementById('set-notifications').checked = settings.notifications || true;
        document.getElementById('set-soundAlerts').checked = settings.soundAlerts || false;
    },

    updateLogs(html) {
        document.getElementById('logs-body').innerHTML = html;
        if (typeof lucide !== 'undefined') {
            lucide.createIcons();
        }
    }
};
