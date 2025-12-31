/**
 * Chatbot API Routes
 * Handles medical assistant chatbot interactions
 * 
 * Integration Options:
 * - OpenAI GPT API (recommended for production)
 * - Google Gemini API
 * - Custom medical chatbot service
 * - Fallback to rule-based responses
 */

const express = require('express');
const router = express.Router();
const { verifyToken } = require('./auth');

/**
 * POST /api/chatbot/message
 * Send message to chatbot and get response
 * Protected route - requires authentication
 */
router.post('/message', verifyToken, async (req, res) => {
    try {
        const { message, conversationHistory = [] } = req.body;
        const userId = req.userId;

        if (!message || !message.trim()) {
            return res.status(400).json({
                success: false,
                message: 'Message is required'
            });
        }

        // Get user's medical context (reports, prescriptions, etc.)
        const userContext = await getUserMedicalContext(userId);

        // Generate bot response
        const botResponse = await generateChatbotResponse(message, conversationHistory, userContext);

        res.json({
            success: true,
            response: botResponse,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        console.error('Chatbot error:', error);
        res.status(500).json({
            success: false,
            message: 'Error processing your message. Please try again.',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
});

/**
 * Generate chatbot response
 * Supports multiple integration options
 */
async function generateChatbotResponse(message, conversationHistory, userContext) {
    const lowerMessage = message.toLowerCase().trim();

    // Option 1: Integrate with OpenAI API (recommended for production)
    if (process.env.OPENAI_API_KEY) {
        try {
            return await getOpenAIResponse(message, conversationHistory, userContext);
        } catch (error) {
            console.error('OpenAI API error:', error);
            // Fallback to rule-based responses
        }
    }

    // Option 2: Integrate with Google Gemini API
    if (process.env.GEMINI_API_KEY) {
        try {
            return await getGeminiResponse(message, conversationHistory, userContext);
        } catch (error) {
            console.error('Gemini API error:', error);
            // Fallback to rule-based responses
        }
    }

    // Option 3: Rule-based intelligent responses (fallback)
    return getRuleBasedResponse(lowerMessage, userContext);
}

/**
 * Get OpenAI GPT response
 */
async function getOpenAIResponse(message, conversationHistory, userContext) {
    // Use Node.js built-in https module or install node-fetch
    // For now, we'll use a simple HTTP request
    const https = require('https');
    
    const systemPrompt = `You are a helpful medical assistant for a hospital portal. 
    You help patients understand their medical reports, provide general health information, 
    and guide them on using the portal. Be professional, empathetic, and always recommend 
    consulting a doctor for serious concerns.
    
    Patient Context:
    - Recent Reports: ${userContext.reports || 'None'}
    - Active Prescriptions: ${userContext.prescriptions || 'None'}
    - Upcoming Appointments: ${userContext.appointments || 'None'}`;

    const messages = [
        { role: 'system', content: systemPrompt },
        ...conversationHistory.slice(-10), // Last 10 messages for context
        { role: 'user', content: message }
    ];

    const requestData = JSON.stringify({
        model: 'gpt-3.5-turbo',
        messages: messages,
        max_tokens: 500,
        temperature: 0.7
    });

    return new Promise((resolve, reject) => {
        const options = {
            hostname: 'api.openai.com',
            path: '/v1/chat/completions',
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
                'Content-Length': Buffer.byteLength(requestData)
            }
        };

        const req = https.request(options, (res) => {
            let data = '';
            res.on('data', (chunk) => { data += chunk; });
            res.on('end', () => {
                if (res.statusCode === 200) {
                    const response = JSON.parse(data);
                    resolve(response.choices[0].message.content);
                } else {
                    reject(new Error(`OpenAI API error: ${res.statusCode}`));
                }
            });
        });

        req.on('error', (error) => {
            reject(error);
        });

        req.write(requestData);
        req.end();
    });
}

/**
 * Get Google Gemini response
 */
async function getGeminiResponse(message, conversationHistory, userContext) {
    const https = require('https');
    
    const prompt = `You are a helpful medical assistant. Help the patient with: ${message}
    
    Patient Context:
    - Reports: ${userContext.reports || 'None'}
    - Prescriptions: ${userContext.prescriptions || 'None'}`;

    const requestData = JSON.stringify({
        contents: [{
            parts: [{ text: prompt }]
        }]
    });

    return new Promise((resolve, reject) => {
        const options = {
            hostname: 'generativelanguage.googleapis.com',
            path: `/v1beta/models/gemini-pro:generateContent?key=${process.env.GEMINI_API_KEY}`,
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(requestData)
            }
        };

        const req = https.request(options, (res) => {
            let data = '';
            res.on('data', (chunk) => { data += chunk; });
            res.on('end', () => {
                if (res.statusCode === 200) {
                    const response = JSON.parse(data);
                    resolve(response.candidates[0].content.parts[0].text);
                } else {
                    reject(new Error(`Gemini API error: ${res.statusCode}`));
                }
            });
        });

        req.on('error', (error) => {
            reject(error);
        });

        req.write(requestData);
        req.end();
    });
}

/**
 * Rule-based intelligent response system (fallback)
 */
function getRuleBasedResponse(message, userContext) {
    // Medical report queries
    if (message.includes('report') || message.includes('summary') || message.includes('result')) {
        const reportTypes = ['blood test', 'x-ray', 'ct scan', 'mri', 'ultrasound'];
        for (const type of reportTypes) {
            if (message.includes(type)) {
                return `I have reviewed your ${type} request. Based on your uploaded reports, I can provide a summary. Please ensure your ${type} reports are uploaded in the Dashboard for a detailed analysis. For comprehensive interpretation, I recommend consulting with your doctor.`;
            }
        }
        return `I can help you understand your medical reports. Please upload your reports from the Dashboard, and I'll provide a summary. You can ask me about specific report types like Blood Test, X-Ray, CT Scan, or MRI.`;
    }

    // Health queries
    const healthKeywords = {
        'headache': 'Headaches can have various causes including stress, dehydration, or underlying conditions. If persistent or severe, please consult a doctor. Ensure you stay hydrated, get adequate rest, and manage stress.',
        'fever': 'For fever, maintain proper hydration, rest well, and monitor your temperature regularly. If fever persists for more than 3 days, is very high (above 103°F), or is accompanied by severe symptoms, consult a doctor immediately.',
        'medication': 'Always take medications exactly as prescribed by your doctor. Do not skip doses, and complete the full course of treatment even if you feel better. If you experience any side effects, contact your doctor immediately.',
        'appointment': 'To book an appointment, go to the Appointments page from your Dashboard. Select your preferred department, doctor, date, and available time slot. You can also view and manage your existing appointments there.',
        'prescription': 'Your active prescriptions are displayed on the Dashboard. You can view medication details, dosages, and set reminders for better adherence. Always follow your doctor\'s instructions.',
        'symptom': 'I understand you\'re experiencing symptoms. While I can provide general information, it\'s important to consult with a healthcare professional for proper diagnosis and treatment. For urgent symptoms, please seek immediate medical attention.',
        'pain': 'Pain can indicate various conditions. If the pain is severe, persistent, or worsening, please consult a doctor immediately. For chronic pain management, work with your healthcare provider to develop a treatment plan.'
    };

    for (const [keyword, response] of Object.entries(healthKeywords)) {
        if (message.includes(keyword)) {
            return response;
        }
    }

    // Greeting responses
    if (message.includes('hello') || message.includes('hi') || message.includes('hey')) {
        return `Hello! I'm your medical assistant. How can I help you today? I can assist with:\n\n• Understanding your medical reports\n• Medication information\n• General health queries\n• Appointment booking guidance\n• Prescription details\n\nWhat would you like to know?`;
    }

    // Default helpful response
    return `I have reviewed your request. I'm here to help you with your health-related questions. I can assist with:\n\n• Medical report summaries - Upload your reports and ask me to summarize them\n• Medication information - Ask about your prescriptions\n• General health queries - I can provide general guidance\n• Appointment booking - Navigate to the Appointments page\n\nFor serious medical concerns or emergencies, please consult a doctor immediately or call emergency services.`;
}

/**
 * Get user's medical context for personalized responses
 */
async function getUserMedicalContext(userId) {
    const fs = require('fs');
    const path = require('path');

    try {
        const reportsFile = path.join(__dirname, '..', 'data', 'reports.json');
        const prescriptionsFile = path.join(__dirname, '..', 'data', 'prescriptions.json');
        const appointmentsFile = path.join(__dirname, '..', 'data', 'appointments.json');

        const reports = JSON.parse(fs.readFileSync(reportsFile, 'utf8') || '[]');
        const prescriptions = JSON.parse(fs.readFileSync(prescriptionsFile, 'utf8') || '[]');
        const appointments = JSON.parse(fs.readFileSync(appointmentsFile, 'utf8') || '[]');

        return {
            reports: reports
                .filter(r => r.patientId === userId)
                .slice(0, 5)
                .map(r => r.reportType)
                .join(', ') || 'None',
            prescriptions: prescriptions
                .filter(p => p.patientId === userId && p.status === 'active')
                .slice(0, 3)
                .map(p => p.medications.map(m => m.name).join(', '))
                .join('; ') || 'None',
            appointments: appointments
                .filter(a => a.patientId === userId && new Date(a.date) >= new Date())
                .slice(0, 3)
                .map(a => `${a.doctorName} on ${new Date(a.date).toLocaleDateString()}`)
                .join(', ') || 'None'
        };
    } catch (error) {
        console.error('Error fetching user context:', error);
        return { reports: 'None', prescriptions: 'None', appointments: 'None' };
    }
}

module.exports = router;

