const UI = {
    showTab(tabId) {
        // Update content visibility
        document.querySelectorAll('.tab-content').forEach(el => el.classList.add('hidden'));
        const activeContent = document.getElementById('content-' + tabId);
        if (activeContent) activeContent.classList.remove('hidden');
        
        // Update sidebar active state
        document.querySelectorAll('.sidebar-item').forEach(el => el.classList.remove('active'));
        const activeTab = document.getElementById('tab-' + tabId);
        if (activeTab) activeTab.classList.add('active');
        
        // Update page title
        const titles = {
            'dashboard': 'Dashboard',
            'knowledge': 'Knowledge Base',
            'settings': 'Bot Settings',
            'logs': 'Chat Logs'
        };
        document.getElementById('page-title').innerText = titles[tabId] || 'Dashboard';
    },

    updateStat(id, value) {
        const el = document.getElementById(id);
        if (el) el.innerText = value;
    },

    setKnowledgeValues(company, product) {
        document.getElementById('knowledge-company').value = company;
        document.getElementById('knowledge-product').value = product;
    },

    setSettingsValues(settings) {
        document.getElementById('set-botName').value = settings.botName;
        document.getElementById('set-systemPrompt').value = settings.systemPrompt;
        document.getElementById('set-welcomeMessage').value = settings.welcomeMessage;
        document.getElementById('set-maxHistory').value = settings.maxHistoryPerUser;
    },

    updateLogs(html) {
        document.getElementById('logs-body').innerHTML = html;
        lucide.createIcons();
    }
};
