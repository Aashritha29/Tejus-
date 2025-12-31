/**
 * AI Chat Routes
 * Connects Medical Assistant to real LLM (Google Gemini API)
 * Fetches patient reports and provides contextual responses
 */

const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const https = require('https');
const { verifyToken } = require('./auth');

const reportsFile = path.join(__dirname, '..', 'data', 'reports.json');
const uploadsDir = path.join(__dirname, '..', 'public', 'uploads');

// Helper function to read JSON file
const readJSON = (filePath) => {
    try {
        const data = fs.readFileSync(filePath, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        return [];
    }
};

/**
 * Extract text from PDF file
 */
async function extractTextFromPDF(filePath) {
    try {
        const pdfParse = require('pdf-parse');
        const pdfBuffer = fs.readFileSync(filePath);
        const data = await pdfParse(pdfBuffer);
        return data.text;
    } catch (error) {
        console.error('PDF extraction error:', error);
        return null;
    }
}

/**
 * Get last 3 medical reports for a patient with extracted text
 */
async function getPatientReports(patientId) {
    const reports = readJSON(reportsFile);
    const patientReports = reports
        .filter(r => r.patientId === patientId)
        .sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt))
        .slice(0, 3);
    
    // Try to extract text from reports
    const reportsWithText = await Promise.all(patientReports.map(async (report) => {
        let extractedText = null;
        const fullPath = path.join(__dirname, '..', 'public', report.filePath.replace(/^\//, ''));
        
        if (fs.existsSync(fullPath)) {
            const ext = path.extname(fullPath).toLowerCase();
            if (ext === '.pdf') {
                extractedText = await extractTextFromPDF(fullPath);
            }
        }
        
        return {
            type: report.reportType,
            description: report.description || '',
            uploadedAt: report.uploadedAt,
            filePath: report.filePath,
            extractedText: extractedText ? extractedText.substring(0, 2000) : null // Limit text length
        };
    }));
    
    return reportsWithText;
}

/**
 * Call Google Gemini API
 */
async function callGeminiAPI(systemPrompt, userMessage) {
    const apiKey = process.env.GEMINI_API_KEY;
    
    if (!apiKey) {
        // Fallback to rule-based response if no API key
        return null;
    }
    
    const requestData = JSON.stringify({
        contents: [{
            parts: [
                { text: systemPrompt },
                { text: userMessage }
            ]
        }]
    });
    
    return new Promise((resolve, reject) => {
        const options = {
            hostname: 'generativelanguage.googleapis.com',
            path: `/v1beta/models/gemini-pro:generateContent?key=${apiKey}`,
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
                    try {
                        const response = JSON.parse(data);
                        if (response.candidates && response.candidates[0]) {
                            resolve(response.candidates[0].content.parts[0].text);
                        } else {
                            reject(new Error('Invalid response from Gemini API'));
                        }
                    } catch (error) {
                        reject(error);
                    }
                } else {
                    reject(new Error(`Gemini API error: ${res.statusCode} - ${data}`));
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
 * POST /api/chat-ai
 * Send message to AI with patient report context
 */
router.post('/', verifyToken, async (req, res) => {
    try {
        const { message, reportContext } = req.body;
        const patientId = req.userId; // From verifyToken middleware
        
        if (!message || !message.trim()) {
            return res.status(400).json({
                success: false,
                message: 'Message is required'
            });
        }
        
        // Fetch last 3 medical reports for the patient (with extracted text)
        const patientReports = await getPatientReports(patientId);
        
        // Build report data string with extracted text
        let reportData = 'No medical reports found.';
        if (patientReports.length > 0) {
            reportData = patientReports.map((report, index) => {
                let reportInfo = `Report ${index + 1}:
- Type: ${report.type}
- Description: ${report.description || 'No description'}
- Uploaded: ${new Date(report.uploadedAt).toLocaleDateString()}`;
                
                // Add extracted text if available
                if (report.extractedText) {
                    reportInfo += `\n\nExtracted Content:\n${report.extractedText}`;
                }
                
                return reportInfo;
            }).join('\n\n---\n\n');
        }
        
        // Add report context if provided (when clicking from a specific report)
        if (reportContext) {
            let contextString = '';
            let extractedText = null;
            
            if (typeof reportContext === 'object' && reportContext !== null) {
                contextString = `Report ID: ${reportContext.id || 'Unknown'}\nReport Type: ${reportContext.type || 'Unknown'}\nDescription: ${reportContext.description || 'No description provided'}`;
                
                // Try to extract text from the specific report file
                if (reportContext.id) {
                    const reports = readJSON(reportsFile);
                    const specificReport = reports.find(r => r.id === reportContext.id && r.patientId === patientId);
                    if (specificReport) {
                        const fullPath = path.join(__dirname, '..', 'public', specificReport.filePath.replace(/^\//, ''));
                        if (fs.existsSync(fullPath)) {
                            const ext = path.extname(fullPath).toLowerCase();
                            if (ext === '.pdf') {
                                extractedText = await extractTextFromPDF(fullPath);
                            }
                        }
                    }
                }
            } else if (typeof reportContext === 'string') {
                contextString = reportContext;
            }
            
            if (extractedText) {
                contextString += `\n\nExtracted Report Content:\n${extractedText.substring(0, 5000)}`;
            }
            
            reportData = `CURRENT REPORT CONTEXT (User is asking about this specific report):\n${contextString}\n\n---\n\nPREVIOUS REPORTS:\n${reportData}`;
        }
        
        // System prompt
        const systemPrompt = `You are a professional medical assistant. Analyze the following user data and reports:

${reportData}

Instructions:
- Answer questions simply but accurately
- Do not give medical prescriptions
- Suggest consulting a doctor if the situation is serious
- Be empathetic and helpful
- Use the report data to provide context-aware responses
- If asked about reports, reference the specific report information provided above`;
        
        // Call Gemini API
        try {
            const aiResponse = await callGeminiAPI(systemPrompt, message);
            
            if (aiResponse) {
                return res.json({
                    success: true,
                    response: aiResponse,
                    timestamp: new Date().toISOString()
                });
            }
        } catch (error) {
            console.error('Gemini API error:', error);
            // Fall through to fallback response
        }
        
        // Fallback response if API fails or no API key
        const fallbackResponse = `I have received your query. Based on your Unique ID, I am analyzing your previous reports for a summary. ${patientReports.length > 0 ? `I found ${patientReports.length} recent report(s) in your records.` : 'No recent reports found. Please upload your medical reports for better assistance.'} For detailed analysis, please consult with your doctor.`;
        
        res.json({
            success: true,
            response: fallbackResponse,
            timestamp: new Date().toISOString(),
            fallback: true
        });
        
    } catch (error) {
        console.error('Chat AI error:', error);
        res.status(500).json({
            success: false,
            message: 'Error processing your message. Please try again.',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
});

module.exports = router;

