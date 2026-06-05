document.addEventListener('DOMContentLoaded', () => {
    Layout.init('upgrade');

    // Initialize UI
    initUI();

    // Load current user profile to show current plan
    loadCurrentPlan();

    // Setup event listeners
    setupEventListeners();
});

function initUI() {
    // Initialize Lucide icons
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
}

async function loadCurrentPlan() {
    try {
        const profile = await API.getProfile();
        const plan = profile.plan || 'Free';
        document.getElementById('current-plan-badge').textContent = `Current: ${plan}`;
        document.getElementById('current-plan-badge').className = `px-4 py-2 rounded-full text-sm font-medium ${
            plan === 'Enterprise' ? 'bg-[var(--color-primary-bg)] text-[var(--color-primary)] border-[var(--color-primary-border)]' :
            plan === 'Pro' ? 'bg-[var(--color-success-bg)] text-[var(--color-success)] border-[var(--color-success-border)]' :
            plan === 'Free' ? 'bg-[var(--color-info-bg)] text-[var(--color-info)] border-[var(--color-info-border)]' : ''
        }`;
    } catch (error) {
        console.error('Failed to load profile:', error);
    }
}

function setupEventListeners() {
    // Plan selection buttons
    document.getElementById('plan-free')?.addEventListener('click', () => selectPlan('free', 0));
    document.getElementById('plan-pro')?.addEventListener('click', () => selectPlan('pro', 19));
    document.getElementById('plan-enterprise')?.addEventListener('click', () => selectPlan('enterprise', 49));

    // Payment method toggle
    document.querySelectorAll('input[name="payment-method"]').forEach(radio => {
        radio.addEventListener('change', togglePaymentMethod);
    });

    // Subscribe button
    document.getElementById('btn-subscribe')?.addEventListener('click', handleSubscribe);

    // Prevent form submission on enter
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
        }
    });
}

let selectedPlan = null;
let selectedPlanPrice = 0;

function selectPlan(planId, price) {
    selectedPlan = planId;
    selectedPlanPrice = price;

    // Update UI for selected plan
    document.getElementById('plan-free').classList.remove('btn-primary');
    document.getElementById('plan-free').classList.add('btn-secondary');
    document.getElementById('plan-pro').classList.remove('btn-primary');
    document.getElementById('plan-pro').classList.add('btn-secondary');
    document.getElementById('plan-enterprise').classList.remove('btn-primary');
    document.getElementById('plan-enterprise').classList.add('btn-secondary');

    switch(planId) {
        case 'free':
            document.getElementById('plan-free').classList.remove('btn-secondary');
            document.getElementById('plan-free').classList.add('btn-primary');
            break;
        case 'pro':
            document.getElementById('plan-pro').classList.remove('btn-secondary');
            document.getElementById('plan-pro').classList.add('btn-primary');
            break;
        case 'enterprise':
            document.getElementById('plan-enterprise').classList.remove('btn-secondary');
            document.getElementById('plan-enterprise').classList.add('btn-primary');
            break;
    }

    // Update summary
    updateSummary();

    // Enable subscribe button if not free plan (or if upgrading from free to paid)
    const subscribeBtn = document.getElementById('btn-subscribe');
    if (subscribeBtn) {
        // Always enable for paid plans, for free plan we might want to show a message
        subscribeBtn.disabled = false;
        if (planId === 'free') {
            subscribeBtn.innerHTML = '<i data-lucide="lock" class="w-4 h-4"></i> Confirm Free Plan';
        } else {
            subscribeBtn.innerHTML = '<i data-lucide="lock" class="w-4 h-4"></i> Subscribe Now';
        }
        if (typeof lucide !== 'undefined') {
            lucide.createIcons();
        }
    }
}

function togglePaymentMethod() {
    const cardDetails = document.getElementById('card-details');
    const bankDetails = document.getElementById('bank-details');
    const selected = document.querySelector('input[name="payment-method"]:checked');

    if (!selected) return;
    if (selected.value === 'stripe') {
        cardDetails.classList.remove('hidden');
        bankDetails.classList.add('hidden');
    } else {
        cardDetails.classList.add('hidden');
        bankDetails.classList.remove('hidden');
    }
}

function updateSummary() {
    if (!selectedPlan) return;

    const planNameMap = {
        free: 'Free',
        pro: 'Pro',
        enterprise: 'Enterprise'
    };

    const planName = planNameMap[selectedPlan] || selectedPlan;
    const price = selectedPlanPrice;
    const tax = price * 0.1; // 10% tax
    const total = price + tax;

    document.getElementById('summary-plan-name').textContent = planName;
    document.getElementById('summary-plan-price').textContent = `$${price.toFixed(2)}`;
    document.getElementById('summary-tax').textContent = `$${tax.toFixed(2)}`;
    document.getElementById('summary-total').textContent = `$${total.toFixed(2)}`;
}

async function handleSubscribe() {
    const subscribeBtn = document.getElementById('btn-subscribe');
    if (!subscribeBtn) return;

    // Prevent double click
    subscribeBtn.disabled = true;
    const originalHtml = subscribeBtn.innerHTML;
    subscribeBtn.innerHTML = '<i data-lucide="loader" class="w-4 h-4"></i> Processing...';
    if (typeof lucide !== 'undefined') lucide.createIcons();

    try {
        if (!selectedPlan) {
            alert('Please select a plan first');
            return;
        }

        // For free plan, just show success message
        if (selectedPlan === 'free') {
            alert('You are already on the Free plan. No changes needed.');
            subscribeBtn.disabled = false;
            subscribeBtn.innerHTML = originalHtml;
            if (typeof lucide !== 'undefined') lucide.createIcons();
            return;
        }

        // Get payment method
        const paymentMethodEl = document.querySelector('input[name="payment-method"]:checked');
        if (!paymentMethodEl) {
            alert('Please select a payment method');
            return;
        }
        const paymentMethod = paymentMethodEl.value;

        // Prepare subscription data
        const subscriptionData = {
            planId: selectedPlan,
            paymentMethod: paymentMethod
        };

        // TODO: Integrate with actual payment service
        // For now, we'll simulate a successful subscription
        // In a real app, you would call your backend API here

        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1500));

        // For demo purposes, we'll just show success
        alert(`Successfully subscribed to ${selectedPlan.charAt(0).toUpperCase() + selectedPlan.slice(1)} plan!`);

        // Update current plan badge
        await loadCurrentPlan();

        // Reset form
        selectedPlan = null;
        selectedPlanPrice = 0;
        document.getElementById('plan-free').classList.remove('btn-primary');
        document.getElementById('plan-free').classList.add('btn-secondary');
        document.getElementById('plan-pro').classList.remove('btn-primary');
        document.getElementById('plan-pro').classList.add('btn-secondary');
        document.getElementById('plan-enterprise').classList.remove('btn-primary');
        document.getElementById('plan-enterprise').classList.add('btn-secondary');
        document.getElementById('summary-plan-name').textContent = 'Select a plan above';
        document.getElementById('summary-plan-price').textContent = '$0';
        document.getElementById('summary-tax').textContent = '$0';
        document.getElementById('summary-total').textContent = '$0';
        subscribeBtn.disabled = true;

    } catch (error) {
        console.error('Subscription failed:', error);
        alert('Subscription failed: ' + (error.message || 'Please try again'));
    } finally {
        subscribeBtn.disabled = false;
        subscribeBtn.innerHTML = originalHtml;
        if (typeof lucide !== 'undefined') {
            lucide.createIcons();
        }
    }
}