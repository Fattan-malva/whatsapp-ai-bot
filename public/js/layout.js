const Layout = {
  async init(currentPageId = null) {
    if (!currentPageId) {
      currentPageId = window.location.pathname
        .split("/")
        .pop()
        .replace(".html", "");
    }

    ThemeService.init();
    this.renderSidebar(currentPageId);
    this.renderHeader(currentPageId);

    if (typeof lucide !== "undefined") lucide.createIcons();

    await this.loadUserProfile();

    this.setupGlobalSSE();

    API.getWhatsAppStatus()
      .then((data) => this.updateHeaderStatus(data.status))
      .catch(() => {});
  },
  async loadUserProfile() {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        window.location.href = "/login.html";
        return;
      }
      const res = await fetch("/api/user/me", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        if (res.status === 401) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          window.location.href = "/login.html";
          return;
        }
        throw new Error("Profile fetch failed");
      }
      const user = await res.json();
      const userNameEl = document.getElementById("user-name");
      const userEmailEl = document.getElementById("user-email");
      const userAvatarEl = document.getElementById("user-avatar");
      const planBadgeEl = document.getElementById("user-plan");

      if (userNameEl)
        userNameEl.textContent = user.email?.split("@")[0] || "User";
      if (userEmailEl) userEmailEl.textContent = user.email;
      if (userAvatarEl)
        userAvatarEl.textContent = (user.email?.[0] || "U").toUpperCase();
      if (planBadgeEl) planBadgeEl.textContent = `Plan: ${user.plan || "Free"}`;
    } catch (e) {
      console.error("loadUserProfile error:", e);
    }
  },

  renderSidebar(currentPageId) {
    const sidebarHtml = `
            <aside class="w-64 bg-[var(--color-bg)] border-r border-[var(--color-border)] flex flex-col flex-shrink-0">
                <a href="/pages/dashboard.html" class="p-6 flex items-center gap-3 hover:opacity-80 transition-opacity">
                    <div class="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white">
                        <i data-lucide="bot"></i>
                    </div>
                    <span class="font-bold text-xl tracking-tight text-[var(--color-text)]">WaBot AI</span>
                </a>

                <nav class="flex-1 px-4 space-y-2">
                    ${this.navItem("/pages/dashboard.html", "layout-dashboard", "Dashboard", currentPageId === "dashboard")}
                    ${this.navItem("/pages/knowledge.html", "book-open", "Knowledge Base", currentPageId === "knowledge")}
                    ${this.navItem("/pages/settings.html", "settings", "Bot Settings", currentPageId === "settings")}
                    ${this.navItem("/pages/logs.html", "message-square", "Chat Logs", currentPageId === "logs")}
                    ${this.navItem("/pages/profile.html", "user", "Profile", currentPageId === "profile")}
                    ${this.navItem("/pages/upgrade.html", "trending-up", "Upgrade Plan", currentPageId === "upgrade")}
                </nav>

                <div class="p-4 border-t border-[var(--color-border)]">
                    <div class="rounded-2xl p-4 flex items-center gap-3" style="background:var(--color-bg-alt)">
                        <div id="user-avatar" class="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold">U</div>
                        <div class="overflow-hidden flex-1">
                            <p id="user-name" class="text-sm font-semibold truncate text-[var(--color-text)]">Loading...</p>
                            <p id="user-plan" class="text-xs text-[var(--color-text-muted)] truncate">Plan: Free</p>
                        </div>
                        <button onclick="handleLogout()" class="p-2 text-[var(--color-text-muted)] hover:text-red-500 transition-colors rounded-lg hover:bg-[var(--color-bg)]" title="Logout">
                            <i data-lucide="log-out" class="w-4 h-4"></i>
                        </button>
                    </div>
                </div>
            </aside>
        `;

    const container = document.querySelector("body > .flex");
    if (container) {
      container.insertAdjacentHTML("afterbegin", sidebarHtml);
    }
  },

  navItem(href, icon, label, isActive) {
    return `
            <a href="${href}"
               class="flex items-center gap-3 px-4 py-3 rounded-xl
                      ${
                        isActive
                          ? "bg-[var(--color-primary)] text-white shadow-md"
                          : "text-[var(--color-text-muted)] hover:bg-[var(--color-bg-alt)] hover:text-[var(--color-text)]"
                      }">
                <i data-lucide="${icon}" class="w-5 h-5 flex-shrink-0"></i>
                <span class="font-medium">${label}</span>
            </a>
        `;
  },

  renderHeader(currentPageId) {
    const titles = {
      dashboard: "Dashboard",
      knowledge: "Knowledge Base",
      settings: "Bot Settings",
      logs: "Chat Logs",
      profile: "My Profile",
      upgrade: "Upgrade Plan",
    };
    const title = titles[currentPageId] || "Dashboard";

    const mainElement = document.querySelector("main");
    if (!mainElement) return;

    const existingHeader = mainElement.querySelector("header.app-header");
    if (existingHeader) existingHeader.remove();

    const currentTheme = document.documentElement.getAttribute("data-theme");
    const themeIcon = currentTheme === "dark" ? "moon" : "sun";

    const headerHtml = `
            <header class="app-header glass border-b border-[var(--color-border)] px-4 md:px-8 py-3 flex justify-between items-center gap-4" style="position: sticky; top: 0; z-index: 40;">
                <h2 id="page-title" class="text-lg md:text-2xl font-bold text-[var(--color-text)]">${title}</h2>
                <div class="flex items-center gap-4">
                    <button id="theme-toggle" class="p-2 text-[var(--color-text-muted)] hover:text-[var(--color-text)] transition-colors rounded-lg hover:bg-[var(--color-bg-alt)]" title="Toggle theme">
                        <i data-lucide="${themeIcon}" id="theme-icon" class="w-5 h-5"></i>
                    </button>
                    <div id="bot-status" class="flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--color-bg-subtle)] text-[var(--color-text-muted)] text-xs font-medium">
                        <span id="status-dot" class="w-2 h-2 bg-slate-400 rounded-full"></span>
                        <span id="status-label">Checking...</span>
                    </div>
                </div>
            </header>
        `;

    mainElement.insertAdjacentHTML("afterbegin", headerHtml);

    const themeToggle = document.getElementById("theme-toggle");
    if (themeToggle) {
      themeToggle.addEventListener("click", () => {
        try {
          const newTheme = ThemeService.toggleTheme();
          const icon = document.getElementById("theme-icon");
          if (icon) {
            icon.setAttribute(
              "data-lucide",
              newTheme === "dark" ? "moon" : "sun",
            );
            if (typeof lucide !== "undefined") lucide.createIcons();
          }
        } catch (e) {
          console.error("Theme toggle error:", e);
        }
      });
    }
  },

  updateHeaderStatus(status) {
    const dot = document.getElementById("status-dot");
    const label = document.getElementById("status-label");
    if (!dot || !label) return;

    switch (status) {
      case "connected":
        dot.className = "w-2 h-2 bg-green-500 rounded-full";
        label.textContent = "Connected";
        break;
      case "connecting":
        dot.className = "w-2 h-2 bg-yellow-500 rounded-full animate-pulse";
        label.textContent = "Connecting...";
        break;
      case "qr_ready":
        dot.className = "w-2 h-2 bg-yellow-500 rounded-full";
        label.textContent = "Scan QR";
        break;
      case "disconnected":
        dot.className = "w-2 h-2 bg-red-500 rounded-full";
        label.textContent = "Disconnected";
        break;
      default:
        dot.className = "w-2 h-2 bg-slate-400 rounded-full";
        label.textContent = "Unknown";
    }
  },

  setupGlobalSSE() {
    if (!window.EventSource) return;

    const es = new EventSource("/api/events");

    es.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.event === "statusChange") {
          this.updateHeaderStatus(data.status);
        }
      } catch (e) {
        // ignore parse errors
      }
    };

    es.onerror = () => {
      es.close();
    };
  },
};

function handleLogout() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  window.location.href = "/login.html";
}
