document.addEventListener('DOMContentLoaded', async () => {
    Layout.init('logs');
    Layout.renderHeader('Chat Logs');
    
    AOS.init({
        duration: 800,
        once: true
    });

    const html = `
        <tr>
            <td colspan="4" class="px-6 py-12 text-center text-[var(--color-text-muted)]">
                <i data-lucide="message-square" class="w-8 h-8 mx-auto mb-2 opacity-20"></i>
                <p>Chat logs are being implemented. Check the /memories folder for raw data.</p>
            </td>
        </tr>
    `;
    UI.updateLogs(html);
});
