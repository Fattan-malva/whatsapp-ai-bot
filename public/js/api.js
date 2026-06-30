const API = {
    getAuthHeaders() {
        const token = localStorage.getItem('token');
        return token ? { 'Authorization': `Bearer ${token}` } : {};
    },

    async request(url, options = {}) {
        const res = await fetch(url, {
            ...options,
            headers: {
                'Content-Type': 'application/json',
                ...this.getAuthHeaders(),
                ...options.headers
            }
        });

        if (!res.ok) {
            if (res.status === 401) {
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                window.location.href = '/login.html';
                throw new Error('Sesi berakhir, silakan login ulang');
            }
            let errorMessage = `HTTP ${res.status}`;
            try {
                const errorData = await res.json();
                errorMessage = errorData.error || errorMessage;
            } catch (e) {
                errorMessage = await res.text() || res.statusText || errorMessage;
            }
            throw new Error(errorMessage);
        }

        try {
            return await res.json();
        } catch (e) {
            return await res.text();
        }
    },

    // Auth
    async getProfile() {
        return this.request('/api/user/me');
    },

    // Stats
    async getStats() {
        return this.request('/api/stats');
    },

    // Knowledge Base
    async getKnowledge() {
        return this.request('/api/knowledge');
    },

    async saveKnowledge(company, product) {
        return this.request('/api/knowledge', {
            method: 'POST',
            body: JSON.stringify({ company, product })
        });
    },

    // Settings
    async getSettings() {
        return this.request('/api/settings');
    },

    async saveSettings(settings) {
        return this.request('/api/settings', {
            method: 'POST',
            body: JSON.stringify(settings)
        });
    },

    // WhatsApp
    async connectWhatsApp() {
        return this.request('/api/whatsapp/connect', { method: 'POST' });
    },

    async disconnectWhatsApp() {
        return this.request('/api/whatsapp/disconnect', { method: 'POST' });
    },

    async getWhatsAppStatus() {
        return this.request('/api/whatsapp/status');
    },

    // Payment
    async createCheckoutSession(planId) {
        return this.request('/api/payment/checkout', {
            method: 'POST',
            body: JSON.stringify({ planId })
        });
    },

    // Logs
    async getLogs(params = '') {
        return this.request(`/api/logs?${params}`);
    },

    async clearLogs() {
        return this.request('/api/logs/clear', { method: 'POST' });
    }
};
