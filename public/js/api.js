const API = {
    async getStats() {
        const res = await fetch('/api/stats');
        if (!res.ok) throw new Error('Failed to fetch stats');
        return res.json();
    },

    async getKnowledge() {
        const res = await fetch('/api/knowledge');
        if (!res.ok) throw new Error('Failed to fetch knowledge');
        return res.json();
    },

    async saveKnowledge(company, product) {
        const res = await fetch('/api/knowledge', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ company, product })
        });
        if (!res.ok) throw new Error('Failed to save knowledge');
        return res.json();
    },

    async getSettings() {
        const res = await fetch('/api/settings');
        if (!res.ok) throw new Error('Failed to fetch settings');
        return res.json();
    },

    async saveSettings(settings) {
        const res = await fetch('/api/settings', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(settings)
        });
        if (!res.ok) throw new Error('Failed to save settings');
        return res.json();
    }
};
