const Layout = {
    async init(currentPageId) {
        ThemeService.init();
        this.renderSidebar(currentPageId);
        this.renderHeader();
        lucide.createIcons();
    },

    renderSidebar(currentPageId) {
        const sidebarHtml = `
            <aside class="w-64 bg-[var(--color-bg)] border-r border-[var(--color-border)] flex flex-col">
                <div class="p-6 flex items-center gap-3">
                    <div class="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white">
                        <i data-lucide="bot"></i>
                    </div>
                    <span class="font-bold text-xl tracking-tight text-[var(--color-text)]">GoHome Malva</span>
                </div>

                <nav class="flex-1 px-4 space-y-2 mt-4">
                    <a href="/pages/dashboard.html" id="tab-dashboard" class="sidebar-item flex items-center gap-3 px-4 py-3 rounded-xl text-[var(--color-text-muted)] hover:bg-[var(--color-bg-alt)] ${currentPageId === 'dashboard' ? 'active' : ''}">
                        <i data-lucide="layout-dashboard" class="w-5 h-5"></i>
                        <span class="font-medium">Dashboard</span>
                    </a>
                    <a href="/pages/knowledge.html" id="tab-knowledge" class="sidebar-item flex items-center gap-3 px-4 py-3 rounded-xl text-[var(--color-text-muted)] hover:bg-[var(--color-bg-alt)] ${currentPageId === 'knowledge' ? 'active' : ''}">
                        <i data-lucide="book-open" class="w-5 h-5"></i>
                        <span class="font-medium">Knowledge Base</span>
                    </a>
                    <a href="/pages/settings.html" id="tab-settings" class="sidebar-item flex items-center gap-3 px-4 py-3 rounded-xl text-[var(--color-text-muted)] hover:bg-[var(--color-bg-alt)] ${currentPageId === 'settings' ? 'active' : ''}">
                        <i data-lucide="settings" class="w-5 h-5"></i>
                        <span class="font-medium">Bot Settings</span>
                    </a>
                    <a href="/pages/logs.html" id="tab-logs" class="sidebar-item flex items-center gap-3 px-4 py-3 rounded-xl text-[var(--color-text-muted)] hover:bg-[var(--color-bg-alt)] ${currentPageId === 'logs' ? 'active' : ''}">
                        <i data-lucide="message-square" class="w-5 h-5"></i>
                        <span class="font-medium">Chat Logs</span>
                    </a>
                </nav>

                <div class="p-4 border-t border-[var(--color-border)]">
                    <div class="bg-[var(--color-bg-alt)] rounded-2xl p-4 flex items-center gap-3">
                        <div class="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold">
                            A
                        </div>
                        <div class="overflow-hidden">
                            <p class="text-sm font-semibold truncate text-[var(--color-text)]">Admin User</p>
                            <p class="text-xs text-[var(--color-text-muted)] truncate">Plan: Pro</p>
                        </div>
                    </div>
                </div>
            </aside>
        `;
        
        const mainContainer = document.querySelector('body > div');
        if (mainContainer) {
            mainContainer.insertAdjacentHTML('afterbegin', sidebarHtml);
        }
    },

    renderHeader(title = 'Dashboard') {
        const mainElement = document.querySelector('main');
        if (!mainElement) return;
        
        // Check if header already exists to prevent double rendering
        const existingHeader = mainElement.querySelector('header');
        if (existingHeader) {
            existingHeader.remove();
        }
        
        const headerHtml = `
            <header class="sticky top-0 z-10 glass border-b border-[var(--color-border)] px-8 py-4 flex justify-between items-center">
                <h2 id="page-title" class="text-2xl font-bold text-[var(--color-text)]">${title}</h2>
                <div class="flex items-center gap-4">
                    <button id="theme-toggle" class="p-2 text-[var(--color-text-muted)] hover:text-[var(--color-text)] transition-colors rounded-lg hover:bg-[var(--color-bg-alt)]">
                        <i data-lucide="sun" id="theme-icon" class="w-5 h-5"></i>
                    </button>
                    <div id="bot-status" class="flex items-center gap-2 px-3 py-1 rounded-full bg-green-100 text-green-700 text-xs font-medium">
                        <span class="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                        Bot Online
                    </div>
                    <button class="p-2 text-[var(--color-text-muted)] hover:text-[var(--color-text)] transition-colors">
                        <i data-lucide="bell" class="w-5 h-5"></i>
                    </button>
                </div>
            </header>
        `;
        
        mainElement.insertAdjacentHTML('afterbegin', headerHtml);
        
        // Attach theme toggle event
        const themeToggle = document.getElementById('theme-toggle');
        if (themeToggle) {
            themeToggle.addEventListener('click', () => {
                const newTheme = ThemeService.toggleTheme();
                const icon = document.getElementById('theme-icon');
                if (icon) {
                    icon.setAttribute('data-lucide', newTheme === 'dark' ? 'moon' : 'sun');
                    lucide.createIcons();
                }
            });
        }
    }
};
