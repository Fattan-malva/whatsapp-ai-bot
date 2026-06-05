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

        // Handle HTTP errors
        if (!res.ok) {
            if (res.status === 401) {
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                window.location.href = '/login.html';
                throw new Error('Sesi berakhir, silakan login ulang');
            }
            // Try to get error message from response
            let errorMessage = `HTTP ${res.status}`;
            try {
                const errorData = await res.json();
                errorMessage = errorData.error || errorMessage;
            } catch (e) {
                // If not JSON, use text or status text
                errorMessage = await res.text() || res.statusText || errorMessage;
            }
            throw new Error(errorMessage);
        }

        // Parse JSON response
        try {
            return await res.json();
        } catch (e) {
            // This shouldn't happen for successful responses from our API,
            // but if it does, return text
            return await res.text();
        }
    },

    // Auth
    async getProfile() {
        try {
            const res = await fetch('/api/user/me', {
                headers: this.getAuthHeaders()
            });
            if (!res.ok) throw new Error('Not authenticated');
            return res.json();
        } catch {
            return null;
        }
    },

    // Stats
    async getStats() {
        return this.request('/api/stats');
    },

    // Knowledge Base (user-scoped)
    async getKnowledge() {
        return this.request('/api/knowledge');
    },

    async saveKnowledge(company, product) {
        return this.request('/api/knowledge', {
            method: 'POST',
            body: JSON.stringify({ company, product })
        });
    },

    // Settings (user-scoped)
    async getSettings() {
        return this.request('/api/settings');
    },

    async saveSettings(settings) {
        return this.request('/api/settings', {
            method: 'POST',
            body: JSON.stringify(settings)
        });
    },

    // WhatsApp (user-scoped)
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

    async getPortalSession() {
        return this.request('/api/payment/portal');
    },

    // 📊 Dashboard
    async getTrafficData(range = '30d') {
        return this.request(`/api/stats/traffic?range=${range}`);
    },

    async getResponseTimeData(range = '30d') {
        return this.request(`/api/stats/response-time?range=${range}`);
    },

    async getRecentActivity() {
        return this.request('/api/stats/recent-activity');
    },

    // 👤 User Profile
    async getProfile() {
        return this.request('/api/user/me');
    },

    async updateProfile(profileData) {
        return this.request('/api/user/me', {
            method: 'PUT',
            body: JSON.stringify(profileData)
        });
    },

    async changePassword(currentPassword, newPassword) {
        return this.request('/api/user/change-password', {
            method: 'POST',
            body: JSON.stringify({ currentPassword, newPassword })
        });
    },

    // 📋 Logs
    async getLogs(params = '') {
        return this.request(`/api/logs?${params}`);
    },

    async clearLogs() {
        return this.request('/api/logs/clear', { method: 'POST' });
    },

    async exportLogs() {
        return this.request('/api/logs/export');
    },

    // 💡 Knowledge Base Suggestions
    async getKnowledgeSuggestions() {
        return this.request('/api/knowledge/suggestions');
    }
};