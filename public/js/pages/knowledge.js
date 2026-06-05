document.addEventListener('DOMContentLoaded', async () => {
    Layout.init('knowledge');
    Layout.renderHeader('Knowledge Base');

    AOS.init({
        duration: 600,
        once: true,
        mirror: true,
        easing: 'ease-in-out-sine'
    });

    // Initialize autosave
    initAutoSave();

    // Load existing knowledge base data
    await loadKnowledgeData();

    // Setup event listeners
    setupEventListeners();

    // Initialize auto-expand textareas
    document.querySelectorAll('[data-auto-expand]').forEach(el => {
        if (typeof AutoExpandTextarea !== 'undefined' && AutoExpandTextarea) {
            AutoExpandTextarea.adjustHeight(el);
        }
    });
});

// Load Knowledge Base Data
async function loadKnowledgeData() {
    try {
        const data = await API.getKnowledge();
        document.getElementById('knowledge-company').value = data.company || '';
        document.getElementById('knowledge-product').value = data.product || '';

        // Show ready status
        const companyStatus = document.getElementById('company-status');
        const productStatus = document.getElementById('product-status');
        if (companyStatus && data.company) companyStatus.classList.remove('hidden');
        if (productStatus && data.product) productStatus.classList.remove('hidden');

        // Adjust textarea heights
        if (typeof AutoExpandTextarea !== 'undefined' && AutoExpandTextarea) {
            AutoExpandTextarea.adjustHeight(document.getElementById('knowledge-company'));
            AutoExpandTextarea.adjustHeight(document.getElementById('knowledge-product'));
        }

        console.log('✅ Knowledge base loaded');
    } catch (e) {
        console.error('Knowledge load error:', e);
        showToast('Failed to load knowledge base data', 'error');
    }
}

// Setup Event Listeners
function setupEventListeners() {
    // Save button
    document.getElementById('btn-save-knowledge').addEventListener('click', handleSave);

    // Reset button
    document.getElementById('btn-reset-knowledge')?.addEventListener('click', handleReset);

    // Generate suggestions button
    document.getElementById('btn-generate-suggestions')?.addEventListener('click', handleGenerateSuggestions);

    // Auto-save on blur (when leaving textarea)
    document.querySelectorAll('[data-auto-expand]').forEach(el => {
        el.addEventListener('input', () => {
            if (typeof AutoExpandTextarea !== 'undefined' && AutoExpandTextarea) {
                AutoExpandTextarea.adjustHeight(el);
            }
            updateStatusIndicators();
        });
        el.addEventListener('blur', () => {
            if (el.value.length > 50) {
                handleAutoSave(el);
            }
        });
    });
}

// Handle Save Action
async function handleSave() {
    const saveBtn = document.getElementById('btn-save-knowledge');
    const saveIndicator = document.getElementById('save-indicator');

    // Show loading state
    saveBtn.disabled = true;
    saveIndicator.classList.remove('hidden');
    saveBtn.innerHTML = '<i data-lucide="loader" class="w-4 h-4 mr-1"></i> Saving...';
    if (typeof lucide !== 'undefined') lucide.createIcons();

    const company = document.getElementById('knowledge-company').value;
    const product = document.getElementById('knowledge-product').value;

    try {
        await API.saveKnowledge(company, product);
        showToast('Knowledge base updated successfully! ✨', 'success');
        updateStatusIndicators();
    } catch (e) {
        console.error('Save error:', e);
        showToast('Error saving knowledge base', 'error');
    } finally {
        saveBtn.disabled = false;
        saveBtn.innerHTML = '<i data-lucide="save" class="w-4 h-4"></i> Save Knowledge Base';
        saveIndicator.classList.add('hidden');
        if (typeof lucide !== 'undefined') lucide.createIcons();
    }
}

// Handle Reset
function handleReset() {
    if (confirm('Are you sure you want to reset the knowledge base? All content will be cleared.')) {
        document.getElementById('knowledge-company').value = '';
        document.getElementById('knowledge-product').value = '';
        updateStatusIndicators();
        showToast('Knowledge base has been cleared', 'warning');

        // Auto-save empty
        handleSave();
    }
}

// Handle Generate Suggestions
async function handleGenerateSuggestions() {
    const btn = document.getElementById('btn-generate-suggestions');
    btn.disabled = true;
    btn.innerHTML = '<i data-lucide="loader" class="w-4 h-4"></i> Generating...';
    if (typeof lucide !== 'undefined') lucide.createIcons();

    try {
        const suggestions = await API.getKnowledgeSuggestions();
        document.getElementById('suggestion-company').textContent = suggestions.company;
        document.getElementById('suggestion-product').textContent = suggestions.product;
        showToast('Suggestions generated! Click Save to apply them', 'info');
    } catch (e) {
        console.error('Generate suggestions error:', e);
        showToast('Failed to generate suggestions', 'error');
    } finally {
        btn.disabled = false;
        btn.innerHTML = '<i data-lucide="sparkles" class="w-4 h-4"></i> Get Suggestions';
        if (typeof lucide !== 'undefined') lucide.createIcons();
    }
}

// Auto Save
let autoSaveTimer = null;
function initAutoSave() {
    // Auto-save timer runs every 30 seconds if changes detected
    setInterval(async () => {
        const company = document.getElementById('knowledge-company').value;
        const product = document.getElementById('knowledge-product').value;
        if (company.length > 0 || product.length > 0) {
            // Silent auto-save - no toast
            try {
                await API.saveKnowledge(company, product);
            } catch (e) {
                console.warn('Auto-save failed:', e);
            }
        }
    }, 30000);
}

function handleAutoSave() {
    // Debounced auto-save on blur
    if (autoSaveTimer) clearTimeout(autoSaveTimer);
    autoSaveTimer = setTimeout(async () => {
        // Just update status indicators, don't trigger full save
        updateStatusIndicators();
    }, 1000);
}

// Update Status Indicators
function updateStatusIndicators() {
    const companyStatus = document.getElementById('company-status');
    const productStatus = document.getElementById('product-status');
    const company = document.getElementById('knowledge-company').value;
    const product = document.getElementById('knowledge-product').value;

    if (companyStatus) {
        if (company.length > 0) {
            companyStatus.className = 'badge badge-success';
            companyStatus.textContent = 'Filled';
            companyStatus.classList.remove('hidden');
        } else {
            companyStatus.classList.add('hidden');
        }
    }

    if (productStatus) {
        if (product.length > 0) {
            productStatus.className = 'badge badge-success';
            productStatus.textContent = 'Filled';
            productStatus.classList.remove('hidden');
        } else {
            productStatus.classList.add('hidden');
        }
    }
}

// Show Toast Notification
function showToast(message, type = 'info') {
    // Remove any existing toasts
    const existingToast = document.querySelector('.toast');
    if (existingToast) existingToast.remove();

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
        <div class="flex items-start gap-3">
            <i data-lucide="${type === 'success' ? 'check-circle' : type === 'error' ? 'alert-triangle' : 'info'}" class="w-4 h-4 mt-0.5"></i>
            <div>
                <p class="text-sm font-medium">${message}</p>
            </div>
        </div>
    `;
    document.body.appendChild(toast);

    if (typeof lucide !== 'undefined') lucide.createIcons();

    setTimeout(() => {
        toast.classList.add('opacity-0');
        setTimeout(() => toast.remove(), 300);
    }, 5000);
}
