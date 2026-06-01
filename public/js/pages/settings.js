document.addEventListener('DOMContentLoaded', async () => {
    Layout.init('settings');
    Layout.renderHeader('Bot Settings');
    
    AOS.init({
        duration: 800,
        once: true
    });

    try {
        const settings = await API.getSettings();
        UI.setSettingsValues(settings);
        // Adjust height after content is set
        AutoExpandTextarea.adjustHeight(document.getElementById('set-systemPrompt'));
        AutoExpandTextarea.adjustHeight(document.getElementById('set-welcomeMessage'));
    } catch (e) {
        console.error('Settings load error:', e);
    }

    document.getElementById('btn-save-settings').addEventListener('click', async () => {
        const settings = {
            botName: document.getElementById('set-botName').value,
            systemPrompt: document.getElementById('set-systemPrompt').value,
            welcomeMessage: document.getElementById('set-welcomeMessage').value,
            maxHistoryPerUser: parseInt(document.getElementById('set-maxHistory').value)
        };
        
        try {
            await API.saveSettings(settings);
            alert('Settings updated successfully! 🚀');
        } catch (e) {
            alert('Error saving settings');
        }
    });
});
