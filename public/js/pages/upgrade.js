document.addEventListener('DOMContentLoaded', () => {
    Layout.init('upgrade');
    initUI();
    loadCurrentPlan();
    setupEventListeners();
});

function initUI() {
    if (typeof lucide !== 'undefined') lucide.createIcons();
}

async function loadCurrentPlan() {
    try {
        const profile = await API.getProfile();
        const plan = profile.plan || 'Free';
        document.getElementById('current-plan-badge').textContent = `Current: ${plan}`;
        document.getElementById('current-plan-badge').className = `px-4 py-2 rounded-full text-sm font-medium ${
            plan === 'Enterprise' ? 'bg-[var(--color-primary-bg)] text-[var(--color-primary)]' :
            plan === 'Pro' ? 'bg-[var(--color-success-bg)] text-[var(--color-success)]' :
            'bg-[var(--color-info-bg)] text-[var(--color-info)]'
        }`;
    } catch (error) {
        console.error('Failed to load profile:', error);
    }
}

function setupEventListeners() {
    document.getElementById('plan-free')?.addEventListener('click', () => selectPlan('free'));
    document.getElementById('plan-pro')?.addEventListener('click', () => selectPlan('pro'));
    document.getElementById('plan-enterprise')?.addEventListener('click', () => selectPlan('enterprise'));
    document.getElementById('btn-subscribe')?.addEventListener('click', handleSubscribe);
}

let selectedPlan = null;

function selectPlan(planId) {
    selectedPlan = planId;

    ['free', 'pro', 'enterprise'].forEach(id => {
        const btn = document.getElementById(`plan-${id}`);
        if (btn) {
            btn.classList.remove('btn-primary');
            btn.classList.add('btn-secondary');
        }
    });

    const btn = document.getElementById(`plan-${planId}`);
    if (btn) {
        btn.classList.remove('btn-secondary');
        btn.classList.add('btn-primary');
    }

    const subscribeBtn = document.getElementById('btn-subscribe');
    if (subscribeBtn) {
        subscribeBtn.disabled = false;
        subscribeBtn.innerHTML = planId === 'free'
            ? 'Confirm Free Plan'
            : 'Subscribe Now';
    }
}

async function handleSubscribe() {
    const subscribeBtn = document.getElementById('btn-subscribe');
    if (!subscribeBtn) return;

    subscribeBtn.disabled = true;
    subscribeBtn.innerHTML = 'Processing...';

    try {
        if (!selectedPlan) {
            alert('Please select a plan first');
            return;
        }

        if (selectedPlan === 'free') {
            await API.createCheckoutSession('free');
            alert('Free plan activated!');
        } else {
            const result = await API.createCheckoutSession(selectedPlan);
            if (result.url) {
                window.location.href = result.url;
            } else if (result.status === 'success') {
                alert('Plan updated successfully!');
            }
        }

        await loadCurrentPlan();
        selectedPlan = null;
        subscribeBtn.disabled = true;
        subscribeBtn.innerHTML = 'Select a Plan';
    } catch (error) {
        console.error('Subscription failed:', error);
        alert('Error: ' + (error.message || 'Please try again'));
        subscribeBtn.disabled = false;
        subscribeBtn.innerHTML = 'Try Again';
    }
}
