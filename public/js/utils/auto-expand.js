// Auto-expand textarea based on content (no scrolling)
const AutoExpandTextarea = {
    init() {
        const textareas = document.querySelectorAll('textarea[data-auto-expand]');
        textareas.forEach(textarea => {
            this.setupTextarea(textarea);
        });
    },

    setupTextarea(textarea) {
        // Set overflow hidden to prevent scrolling
        textarea.style.overflow = 'hidden';
        textarea.style.minHeight = '100px';
        
        // Set initial height
        this.adjustHeight(textarea);
        
        // Adjust on input
        textarea.addEventListener('input', () => {
            this.adjustHeight(textarea);
        });
        
        // Adjust on focus (in case content was loaded)
        textarea.addEventListener('focus', () => {
            this.adjustHeight(textarea);
        });
    },

    adjustHeight(textarea) {
        // Reset height to get accurate scrollHeight
        textarea.style.height = 'auto';
        
        // Set height to scrollHeight (content height)
        const newHeight = Math.max(textarea.scrollHeight, 100);
        textarea.style.height = newHeight + 'px';
    }
};

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    AutoExpandTextarea.init();
});
