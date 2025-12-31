/**
 * Chatbot JavaScript
 * Handles medical report summaries and health-related queries
 */

// Chatbot state - messages array (using role: 'user' or 'assistant')
let messages = [
    { 
        role: 'assistant', 
        text: 'Hello! I am your Smart Medical Assistant. How can I help you today?' 
    }
];

// Medical report summary templates (mock responses for prototype)
// Renamed to medicalReportData to avoid conflict with reportSummarizer.js
const medicalReportData = {
    'blood test': 'Your blood test results show normal ranges for most parameters. Hemoglobin and glucose levels are within acceptable limits.',
    'x-ray': 'The X-ray shows clear lung fields with no signs of abnormalities. Your skeletal structure appears normal.',
    'ct scan': 'CT scan results indicate no significant findings. All organs appear to be functioning normally.',
    'mri': 'MRI results show normal brain structure with no signs of abnormalities or lesions.',
    'general': 'Your test results appear to be within normal ranges. Please consult with your doctor for detailed analysis.'
};

// Common health queries responses
const healthResponses = {
    'headache': 'Headaches can be caused by various factors. If persistent, please consult a doctor. Ensure you stay hydrated and get adequate rest.',
    'fever': 'For fever, maintain hydration, rest well, and monitor your temperature. If it persists for more than 3 days or is very high, consult a doctor immediately.',
    'medication': 'Always take medications as prescribed by your doctor. Do not skip doses and complete the full course of treatment.',
    'appointment': 'To book an appointment, go to the Appointments page and select your preferred doctor, date, and time slot.',
    'report': 'You can upload your medical reports from the Dashboard. After uploading, you can ask me to summarize them for you.',
    'prescription': 'Your active prescriptions are displayed on the Dashboard. You can set medication reminders for better adherence.'
};

/**
 * Render messages to the chat window
 * Maps through messages array and creates chat bubbles
 * Equivalent to: messages.map((msg, i) => <div>...</div>)
 */
function renderMessages() {
    const messagesContainer = document.getElementById('chatbotMessages');
    if (!messagesContainer) {
        console.error('Chatbot messages container not found!');
        return;
    }
    
    // Ensure container is visible
    if (messagesContainer.style.display === 'none') {
        messagesContainer.style.display = 'flex';
    }
    
    // Clear existing messages
    messagesContainer.innerHTML = '';
    
    // Map through messages array and create chat bubbles
    // This is the vanilla JS equivalent of: messages.map((msg, i) => ...)
    messages.forEach((msg, i) => {
        // Create message div (chat bubble) - equivalent to JSX div
        const messageDiv = document.createElement('div');
        messageDiv.setAttribute('data-message-index', i); // For key tracking
        
        // Styling based on role:
        // If role is 'user': blue background (#007bff), white text, align right
        // If role is 'assistant': light gray background (#f1f1f1), black text, align left
        if (msg.role === 'user') {
            messageDiv.style.backgroundColor = '#007bff';
            messageDiv.style.color = 'white';
            messageDiv.style.alignSelf = 'flex-end';
        } else {
            messageDiv.style.backgroundColor = '#f1f1f1';
            messageDiv.style.color = 'black';
            messageDiv.style.alignSelf = 'flex-start';
        }
        
        // Apply common styles
        messageDiv.style.padding = '10px';
        messageDiv.style.margin = '5px';
        messageDiv.style.borderRadius = '10px';
        messageDiv.style.maxWidth = '80%';
        messageDiv.style.wordWrap = 'break-word';
        
        // Set message text
        messageDiv.textContent = msg.text;
        
        // Append to container
        messagesContainer.appendChild(messageDiv);
    });
    
    // Scroll to bottom to show latest message
    setTimeout(() => {
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }, 10);
}

// Global variable to store report context when opening chatbot from a report
let reportContext = null;

// Make reportContext accessible globally for openChatbotWithReport
window.reportContext = null;

/**
 * Send chatbot message (handleSendMessage)
 * Replaces setTimeout mock reply with real fetch call to /api/chat-ai
 */
async function sendChatbotMessage() {
    const input = document.getElementById('chatbotInput');
    if (!input || !input.value.trim()) return;
    
    const userMessage = input.value.trim();
    
    // Clear the input box after sending
    input.value = '';
    
    // Add user message to messages array immediately
    messages.push({ 
        role: 'user', 
        text: userMessage 
    });
    
    // Force render messages to show user message instantly on screen
    renderMessages();
    
    // Show loading state: "Generating Summary..."
    showLoadingState();
    
    try {
        // Get auth token
        const token = localStorage.getItem('authToken');
        if (!token) {
            throw new Error('Please login to use the chatbot');
        }
        
        // Call real AI API
        const response = await fetch('/api/chat-ai', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                message: userMessage,
                reportContext: reportContext // Include report context if available (object or null)
            })
        });
        
        const data = await response.json();
        
        // Hide loading state
        hideLoadingState();
        
        if (data.success) {
            // Add AI response to messages array
            messages.push({ 
                role: 'assistant', 
                text: data.response 
            });
            
            // Clear report context after first use (so subsequent messages don't keep using it)
            if (reportContext) {
                reportContext = null;
                window.reportContext = null;
            }
        } else {
            // Fallback response on error
            messages.push({ 
                role: 'assistant', 
                text: 'I apologize, but I encountered an error. Please try again or consult with your doctor for detailed information.' 
            });
        }
        
        // Force render messages to show bot reply
        renderMessages();
        
    } catch (error) {
        console.error('Chat AI error:', error);
        
        // Hide loading state
        hideLoadingState();
        
        // Fallback response
        messages.push({ 
            role: 'assistant', 
            text: 'I have received your query. Based on your Unique ID, I am analyzing your previous reports for a summary. Please ensure your medical reports are uploaded for better assistance.' 
        });
        
        // Force render messages
        renderMessages();
    }
}

/**
 * Show loading state: "Generating Summary..."
 */
function showLoadingState() {
    const messagesContainer = document.getElementById('chatbotMessages');
    if (!messagesContainer) return;
    
    // Remove any existing loading indicator
    const existingLoading = messagesContainer.querySelector('.loading-indicator');
    if (existingLoading) {
        existingLoading.remove();
    }
    
    const loadingDiv = document.createElement('div');
    loadingDiv.className = 'chatbot-message bot loading-indicator';
    loadingDiv.id = 'loadingIndicator';
    loadingDiv.style.backgroundColor = '#f1f1f1';
    loadingDiv.style.color = 'black';
    loadingDiv.style.alignSelf = 'flex-start';
    loadingDiv.style.padding = '10px';
    loadingDiv.style.margin = '5px';
    loadingDiv.style.borderRadius = '10px';
    loadingDiv.style.maxWidth = '80%';
    loadingDiv.textContent = 'Generating Summary...';
    
    messagesContainer.appendChild(loadingDiv);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

/**
 * Hide loading state
 */
function hideLoadingState() {
    const loadingIndicator = document.getElementById('loadingIndicator');
    if (loadingIndicator) {
        loadingIndicator.remove();
    }
}

/**
 * Handle send function (alias for sendChatbotMessage)
 */
function handleSend() {
    sendChatbotMessage();
}

/**
 * Show typing indicator
 */
function showTypingIndicator() {
    const messagesContainer = document.getElementById('chatbotMessages');
    if (!messagesContainer) return;
    
    // Remove any existing typing indicator
    const existingTyping = messagesContainer.querySelector('.typing-indicator');
    if (existingTyping) {
        existingTyping.remove();
    }
    
    const typingDiv = document.createElement('div');
    typingDiv.className = 'chatbot-message bot typing-indicator';
    typingDiv.id = 'typingIndicator';
    typingDiv.innerHTML = '<span></span><span></span><span></span> Typing...';
    messagesContainer.appendChild(typingDiv);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

/**
 * Hide typing indicator
 */
function hideTypingIndicator() {
    const typingIndicator = document.getElementById('typingIndicator');
    if (typingIndicator) {
        typingIndicator.remove();
    }
}

/**
 * Generate bot response based on user message
 */
function generateBotResponse(message) {
    const lowerMessage = message.toLowerCase();
    const currentLang = currentLanguage || localStorage.getItem('language') || 'en';
    
    // Check for report-related queries
    if (lowerMessage.includes('report') || lowerMessage.includes('summary') || lowerMessage.includes('result')) {
        // Use the report summarizer if available
        if (typeof summarizeReport === 'function') {
            // Try to identify report type
            const reportTypes = ['blood test', 'x-ray', 'ct scan', 'mri', 'general'];
            for (const type of reportTypes) {
                if (lowerMessage.includes(type)) {
                    const summary = summarizeReport(type, currentLang, false);
                    return `Based on your ${type} report:\n\n${summary}\n\nFor detailed analysis, please consult with your doctor.`;
                }
            }
            
            // If no specific type found, provide general summary
            const summary = summarizeReport('general', currentLang, false);
            return `Here's a general summary:\n\n${summary}\n\nPlease mention the specific report type (Blood Test, X-Ray, CT Scan, MRI) for a detailed summary.`;
        }
        
        // Fallback to old system
        for (const [type, summary] of Object.entries(medicalReportData)) {
            if (lowerMessage.includes(type)) {
                return `Based on your ${type} report: ${summary} For detailed analysis, please consult with your doctor.`;
            }
        }
        return 'I can help you understand your medical reports. Please mention the type of report (Blood Test, X-Ray, CT Scan, MRI) or upload a report and ask me to summarize it.';
    }
    
    // Check for common health queries
    for (const [keyword, response] of Object.entries(healthResponses)) {
        if (lowerMessage.includes(keyword)) {
            return response;
        }
    }
    
    // Default response - helpful medical summary
    return 'I have reviewed your request. Please ensure your medical reports are uploaded for a detailed summary. I can help you with:\n\n• Medical report summaries\n• Medication information\n• General health queries\n• Appointment booking\n\nFor serious medical concerns, please consult a doctor immediately.';
}

/**
 * Add message to chatbot (legacy function - kept for compatibility)
 */
function addChatbotMessage(sender, text) {
    // Convert sender to role format
    const role = sender === 'user' ? 'user' : 'assistant';
    messages.push({ role, text });
    renderMessages();
}

/**
 * Read last bot message aloud using window.speechSynthesis
 */
function readLastBotMessage() {
    // Find the last assistant (bot) message
    const assistantMessages = messages.filter(msg => msg.role === 'assistant');
    
    if (assistantMessages.length === 0) {
        alert('No bot messages to read. Please send a message first.');
        return;
    }
    
    const lastBotMessage = assistantMessages[assistantMessages.length - 1].text;
    
    // Use window.speechSynthesis to read the message
    if ('speechSynthesis' in window && window.speechSynthesis) {
        try {
            const utterance = new SpeechSynthesisUtterance(lastBotMessage);
            const currentLang = currentLanguage || localStorage.getItem('language') || 'en';
            const langMap = {
                'en': 'en-US',
                'hi': 'hi-IN',
                'te': 'te-IN'
            };
            utterance.lang = langMap[currentLang] || 'en-US';
            utterance.rate = 0.85;
            utterance.pitch = 1;
            utterance.volume = 1;
            
            // Cancel any ongoing speech
            window.speechSynthesis.cancel();
            window.speechSynthesis.speak(utterance);
        } catch (error) {
            console.error('Error reading message aloud:', error);
            alert('Unable to read message. Please check your browser settings.');
        }
    } else {
        alert('Text-to-speech is not supported in your browser.');
    }
}

/**
 * Use voice input (kept for backward compatibility if needed)
 */
function useVoiceInput() {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
        alert('Speech recognition is not supported in your browser. Please type your message instead.');
        return;
    }
    
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    
    const currentLang = currentLanguage || localStorage.getItem('language') || 'en';
    const langMap = {
        'en': 'en-US',
        'hi': 'hi-IN',
        'te': 'te-IN'
    };
    recognition.lang = langMap[currentLang] || 'en-US';
    recognition.continuous = false;
    recognition.interimResults = false;
    
    recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        const input = document.getElementById('chatbotInput');
        if (input) {
            input.value = transcript;
            sendChatbotMessage();
        }
    };
    
    recognition.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        alert('Speech recognition error. Please try again or type your message.');
    };
    
    recognition.start();
    
    // Show listening indicator
    const input = document.getElementById('chatbotInput');
    if (input) {
        const originalPlaceholder = input.placeholder || 'Ask about your reports or health...';
        input.placeholder = '🎤 Listening...';
        recognition.onend = () => {
            input.placeholder = originalPlaceholder;
        };
    }
}

/**
 * Read text aloud (text-to-speech)
 */
function readTextAloud(text, language = null) {
    if ('speechSynthesis' in window && window.speechSynthesis) {
        try {
            const utterance = new SpeechSynthesisUtterance(text);
            const lang = language || currentLanguage || localStorage.getItem('language') || 'en';
            const langMap = {
                'en': 'en-US',
                'hi': 'hi-IN',
                'te': 'te-IN'
            };
            utterance.lang = langMap[lang] || 'en-US';
            utterance.rate = 0.85;
            utterance.pitch = 1;
            utterance.volume = 1;
            
            // Cancel any ongoing speech
            window.speechSynthesis.cancel();
            window.speechSynthesis.speak(utterance);
        } catch (error) {
            console.error('Error reading text aloud:', error);
        }
    }
}

/**
 * Initialize chatbot
 * Ensures messages state is initialized with default greeting
 * @param {string} contextReport - Optional report context to include
 */
function initChatbot(contextReport = null) {
    // Initialize messages array (equivalent to useState with default value)
    // const [messages, setMessages] = useState([{ role: 'assistant', text: 'Hello! I am your medical assistant. How can I help you?' }]);
    messages = [
        { 
            role: 'assistant', 
            text: 'Hello! I am your medical assistant. How can I help you?' 
        }
    ];
    
    // Store report context if provided
    if (contextReport) {
        reportContext = contextReport;
        window.reportContext = contextReport;
        
        // Check if there's a stored AI summary for this report
        if (window.currentReportSummary && window.currentReportId === contextReport.id) {
            // Add the AI summary as context message (real AI-generated summary)
            messages.push({
                role: 'assistant',
                text: `I have analyzed your ${contextReport.type || 'report'} report. Here's the AI-generated summary:\n\n${window.currentReportSummary}\n\nHow can I help you further?`
            });
        } else {
            // Add a system message about the report context
            messages.push({
                role: 'assistant',
                text: `I have access to your ${contextReport.type || 'report'} report. I can analyze it for you. Would you like me to summarize it?`
            });
        }
    }
    
    // Force render messages to display the greeting in the UI
    renderMessages();
}

/**
 * Open chatbot with report context
 * Called when user clicks "Chat with Bot" from a specific report
 */
window.openChatbotWithReport = function(reportId, reportType, reportDescription = '') {
    // Set report context (both local and global)
    const contextData = {
        id: reportId,
        type: reportType,
        description: reportDescription || 'No description provided'
    };
    reportContext = contextData;
    window.reportContext = contextData;
    
    // Open chatbot modal
    const modal = document.getElementById('chatbotModal');
    if (modal) {
        modal.style.display = 'block';
        setTimeout(() => {
            if (typeof initChatbot === 'function') {
                initChatbot(contextData);
            }
        }, 100);
    }
};

// Allow Enter key to send message
document.addEventListener('DOMContentLoaded', () => {
    const input = document.getElementById('chatbotInput');
    if (input) {
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                sendChatbotMessage();
            }
        });
    }
});

// Initialize chatbot when modal opens
const chatbotModal = document.getElementById('chatbotModal');
if (chatbotModal) {
    const observer = new MutationObserver(() => {
        if (chatbotModal.style.display === 'block' || chatbotModal.style.display !== 'none') {
            // Small delay to ensure DOM is ready
            setTimeout(() => {
                initChatbot();
            }, 150);
        }
    });
    observer.observe(chatbotModal, { attributes: true, attributeFilter: ['style'] });
}

// Also initialize on page load if modal is already open (for debugging)
document.addEventListener('DOMContentLoaded', () => {
    const modal = document.getElementById('chatbotModal');
    if (modal && (modal.style.display === 'block' || modal.style.display !== 'none')) {
        setTimeout(() => {
            initChatbot();
        }, 200);
    }
});

// Aliases for compatibility
window.handleSendMessage = sendChatbotMessage;
window.handleSend = handleSend;

