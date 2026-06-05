document.addEventListener('DOMContentLoaded', async () => {
    Layout.init('profile');
    Layout.renderHeader('My Profile');

    AOS.init({ duration: 600, once: true, mirror: true, easing: 'ease-in-out-sine' });

    await loadProfile();
    setupEventListeners();
});

async function loadProfile() {
    try {
        const profile = await API.getProfile();

        document.getElementById('profile-email').textContent = profile.email || 'Not set';
        document.getElementById('profile-member-since').textContent = profile.created_at
            ? new Date(profile.created_at).toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })
            : 'Not set';

        const planBadge = document.getElementById('profile-plan-badge');
        const planText = profile.plan || 'Free';
        planBadge.textContent = planText;
        planBadge.className = `px-3 py-1.5 rounded-full text-xs font-medium ${
            planText === 'Enterprise' ? 'bg-[var(--color-primary-bg)] text-[var(--color-primary)]' :
            planText === 'Pro' ? 'bg-[var(--color-success-bg)] text-[var(--color-success)]' :
            planText === 'Free' ? 'bg-[var(--color-info-bg)] text-[var(--color-info)]' : ''
        }`;

        // Load stats
        const stats = await API.getStats();
        document.getElementById('profile-messages-sent').textContent = stats.totalMessages?.toLocaleString() || '0';
        document.getElementById('profile-active-chats').textContent = stats.totalActiveWA?.toLocaleString() || '0';
        // Knowledge entries - we can get from knowledge endpoint
        const knowledge = await API.getKnowledge();
        const entries = ((knowledge.company ? 1 : 0) + (knowledge.product ? 1 : 0));
        document.getElementById('profile-knowledge-entries').textContent = entries;
    } catch (error) {
        console.error('Failed to load profile:', error);
        // Keep loading states or show error
    }
}

function setupEventListeners() {
    // Change password
    document.getElementById('btn-change-password')?.addEventListener('click', async () => {
        const current = document.getElementById('current-password').value;
        const newPass = document.getElementById('new-password').value;
        const confirm = document.getElementById('confirm-new-password').value;

        if (!current || !newPass || !confirm) {
            alert('Please fill all password fields');
            return;
        }

        if (newPass !== confirm) {
            alert('New password and confirmation do not match');
            return;
        }

        try {
            await API.changePassword(current, newPass);
            alert('Password changed successfully!');
            // Clear fields
            document.getElementById('current-password').value = '';
            document.getElementById('new-password').value = '';
            document.getElementById('confirm-new-password').value = '';
        } catch (error) {
            console.error('Change password failed:', error);
            alert('Failed to change password: ' + (error.message || 'Unknown error'));
        }
    });

    // Logout button
    document.getElementById('btn-logout')?.addEventListener('click', () => {
        if (confirm('Are you sure you want to logout?')) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/login.html';
        }
    });
}