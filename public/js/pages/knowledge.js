document.addEventListener('DOMContentLoaded', async () => {
    Layout.init('knowledge');
    Layout.renderHeader('Knowledge Base');
    
    AOS.init({
        duration: 800,
        once: true
    });

    try {
        const data = await API.getKnowledge();
        UI.setKnowledgeValues(data.company, data.product);
        // Adjust height after content is set
        AutoExpandTextarea.adjustHeight(document.getElementById('knowledge-company'));
        AutoExpandTextarea.adjustHeight(document.getElementById('knowledge-product'));
    } catch (e) {
        console.error('Knowledge load error:', e);
    }

    document.getElementById('btn-save-knowledge').addEventListener('click', async () => {
        const company = document.getElementById('knowledge-company').value;
        const product = document.getElementById('knowledge-product').value;
        
        try {
            await API.saveKnowledge(company, product);
            alert('Knowledge base updated successfully! ✨');
        } catch (e) {
            alert('Error saving knowledge base');
        }
    });
});
