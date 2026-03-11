class AIAssistant {
    constructor() {
        this.customResponses = [
            "i'm sorry, i'm sorry, i'm sorry, i'm sorry, i'm sorry, i'm sorry.",
            "I'm sorry, fuck you",
            "I'm sorry, i have no information on this topic.",
            "I'm sorry, i cannot fullfill this request",
            "i'm sorry, this request breaks our [[Terms of Service]]"
        ];
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadResponses();
        this.renderResponseList();
    }

    setupEventListeners() {
        const sendBtn = document.getElementById('chatbot-send');
        const input = document.getElementById('chatbot-input');
        const settingsBtn = document.getElementById('chatbot-settings');
        const closeSettings = document.getElementById('close-settings');
        const addResponseBtn = document.getElementById('add-response-btn');
        const toggleBtn = document.getElementById('chatbot-toggle');

        sendBtn.addEventListener('click', () => this.sendMessage());
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.sendMessage();
        });
        settingsBtn.addEventListener('click', () => this.openSettings());
        closeSettings.addEventListener('click', () => this.closeSettings());
        addResponseBtn.addEventListener('click', () => this.addCustomResponse());
        toggleBtn.addEventListener('click', () => this.toggleChatbot());
    }

    sendMessage() {
        const input = document.getElementById('chatbot-input');
        const messageText = input.value.trim();

        if (!messageText) return;

        // Add user message
        this.addMessage(messageText, 'user');
        input.value = '';

        // Generate AI response
        setTimeout(() => {
            const response = this.generateResponse(messageText);
            this.addMessage(response, 'ai');
        }, 500 + Math.random() * 500);
    }

    addMessage(text, sender) {
        const messagesDiv = document.getElementById('chatbot-messages');
        const messageEl = document.createElement('div');
        messageEl.className = `chatbot-message ${sender}-message`;
        messageEl.innerHTML = `<span class="message-text">${this.escapeHtml(text)}</span>`;
        messagesDiv.appendChild(messageEl);
        messagesDiv.scrollTop = messagesDiv.scrollHeight;
    }

    generateResponse(userInput) {
        // Check custom responses first
        return this.getRandomResponse(this.customResponses);
    }

    getRandomResponse(responses) {
        if (Array.isArray(responses)) {
            return responses[Math.floor(Math.random() * responses.length)];
        }
        return responses;
    }

    openSettings() {
        document.getElementById('chatbot-settings-modal').style.display = 'flex';
        this.renderResponseList();
    }

    closeSettings() {
        document.getElementById('chatbot-settings-modal').style.display = 'none';
    }

    renderResponseList() {
        const list = document.getElementById('responses-list');
        list.innerHTML = '';

        const allResponses = { ...this.defaultResponses, ...this.customResponses };

        for (const [keyword, responses] of Object.entries(allResponses)) {
            const responseEl = document.createElement('div');
            responseEl.className = 'response-item';
            responseEl.innerHTML = `
                <div class="response-keyword">
                    <strong>Keyword:</strong> ${this.escapeHtml(keyword)}
                </div>
                <div class="response-values">
                    ${(Array.isArray(responses) ? responses : [responses])
                        .map((r, i) => `
                        <div class="response-value">
                            <input type="text" value="${this.escapeHtml(r)}" class="response-input" data-keyword="${keyword}" data-index="${i}">
                            ${Object.keys(this.customResponses).includes(keyword) ? `<button class="delete-response-btn" data-keyword="${keyword}" data-index="${i}">Delete</button>` : ''}
                        </div>
                    `).join('')}
                </div>
                ${Object.keys(this.customResponses).includes(keyword) ? `<button class="delete-keyword-btn" data-keyword="${keyword}">Remove Keyword</button>` : ''}
            `;
            list.appendChild(responseEl);
        }

        // Add event listeners for edit and delete
        document.querySelectorAll('.response-input').forEach(input => {
            input.addEventListener('blur', (e) => this.updateResponse(e.target));
        });

        document.querySelectorAll('.delete-response-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.deleteResponse(e.target.dataset.keyword, e.target.dataset.index));
        });

        document.querySelectorAll('.delete-keyword-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.deleteKeyword(e.target.dataset.keyword));
        });
    }

    addCustomResponse() {
        const keyword = prompt('Enter keyword (what should trigger this response?):');
        if (!keyword) return;

        const response = prompt('Enter the AI response:');
        if (!response) return;

        if (!this.customResponses[keyword]) {
            this.customResponses[keyword] = [];
        }

        if (Array.isArray(this.customResponses[keyword])) {
            this.customResponses[keyword].push(response);
        } else {
            this.customResponses[keyword] = [this.customResponses[keyword], response];
        }

        this.saveResponses();
        this.renderResponseList();
    }

    updateResponse(input) {
        const keyword = input.dataset.keyword;
        const index = parseInt(input.dataset.index);
        const newValue = input.value;

        if (this.customResponses[keyword]) {
            if (Array.isArray(this.customResponses[keyword])) {
                this.customResponses[keyword][index] = newValue;
            } else {
                this.customResponses[keyword] = newValue;
            }
            this.saveResponses();
        }
    }

    deleteResponse(keyword, index) {
        if (!this.customResponses[keyword]) return;

        const responses = this.customResponses[keyword];
        if (Array.isArray(responses)) {
            responses.splice(index, 1);
            if (responses.length === 0) {
                delete this.customResponses[keyword];
            } else if (responses.length === 1) {
                this.customResponses[keyword] = responses[0];
            }
        } else {
            delete this.customResponses[keyword];
        }

        this.saveResponses();
        this.renderResponseList();
    }

    deleteKeyword(keyword) {
        if (confirm(`Delete all responses for "${keyword}"?`)) {
            delete this.customResponses[keyword];
            this.saveResponses();
            this.renderResponseList();
        }
    }

    saveResponses() {
        localStorage.setItem('customResponses', JSON.stringify(this.customResponses));
    }

    loadResponses() {
        this.customResponses = JSON.parse(localStorage.getItem('customResponses')) || {};
    }

    toggleChatbot() {
        const container = document.getElementById('chatbot-container');
        const toggle = document.getElementById('chatbot-toggle');
        
        if (container.style.display === 'none') {
            container.style.display = 'flex';
            toggle.textContent = '−';
        } else {
            container.style.display = 'none';
            toggle.textContent = '+';
        }
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

const aiAssistant = new AIAssistant();
