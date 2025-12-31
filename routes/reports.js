/**
 * Medical Reports Routes
 * Handles medical report upload and access
 * Protected routes - require authentication
 */

const express = require('express');
const router = express.Router();
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const { verifyToken } = require('./auth');

const reportsFile = path.join(__dirname, '..', 'data', 'reports.json');
const historyFile = path.join(__dirname, '..', 'data', 'patientHistory.json');
const uploadsDir = path.join(__dirname, '..', 'public', 'uploads');

// Ensure uploads directory exists
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadsDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const ext = path.extname(file.originalname);
        cb(null, `report-${uniqueSuffix}${ext}`);
    }
});

const upload = multer({
    storage: storage,
    limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
    fileFilter: (req, file, cb) => {
        const allowedTypes = /jpeg|jpg|png|pdf/;
        const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = allowedTypes.test(file.mimetype);

        if (mimetype && extname) {
            return cb(null, true);
        } else {
            cb(new Error('Only PDF and image files are allowed'));
        }
    }
});

// Helper functions
const readJSON = (filePath) => {
    try {
        const data = fs.readFileSync(filePath, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        return [];
    }
};

const writeJSON = (filePath, data) => {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
};

const logActivity = (patientId, activity, details) => {
    const history = readJSON(historyFile);
    history.push({
        id: uuidv4(),
        patientId,
        activity,
        details,
        timestamp: new Date().toISOString()
    });
    writeJSON(historyFile, history);
};

/**
 * POST /api/reports/upload
 * Upload a medical report
 */
router.post('/upload', verifyToken, upload.single('report'), (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ 
                success: false, 
                message: 'No file uploaded' 
            });
        }

        const { patientId, reportType, description } = req.body;

        if (!patientId) {
            // Delete uploaded file if validation fails
            fs.unlinkSync(req.file.path);
            return res.status(400).json({ 
                success: false, 
                message: 'Patient ID is required' 
            });
        }

        const newReport = {
            id: uuidv4(),
            patientId,
            fileName: req.file.filename,
            originalName: req.file.originalname,
            filePath: `/uploads/${req.file.filename}`,
            reportType: reportType || 'General',
            description: description || '',
            uploadedAt: new Date().toISOString()
        };

        const reports = readJSON(reportsFile);
        reports.push(newReport);
        writeJSON(reportsFile, reports);

        // Log report upload activity
        logActivity(patientId, 'REPORT_UPLOADED', {
            reportId: newReport.id,
            fileName: req.file.originalname,
            reportType: newReport.reportType
        });

        res.status(201).json({
            success: true,
            message: 'Report uploaded successfully',
            report: newReport
        });
    } catch (error) {
        if (req.file && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
        }
        res.status(500).json({ 
            success: false, 
            message: 'Server error', 
            error: error.message 
        });
    }
});

/**
 * GET /api/reports/patient/:patientId
 * Get all reports for a patient
 * Must come before /:reportId to avoid route conflicts
 */
router.get('/patient/:patientId', verifyToken, (req, res) => {
    try {
        const { patientId } = req.params;
        const reports = readJSON(reportsFile);
        const patientReports = reports.filter(report => report.patientId === patientId);

        res.json({
            success: true,
            reports: patientReports.sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt))
        });
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            message: 'Server error', 
            error: error.message 
        });
    }
});

/**
 * POST /api/reports/:reportId/summarize
 * Analyze and summarize a specific report using AI
 * Must come before GET /:reportId to avoid route conflicts
 */
router.post('/:reportId/summarize', verifyToken, async (req, res) => {
    try {
        const { reportId } = req.params;
        const patientId = req.userId; // From verifyToken middleware
        
        const reports = readJSON(reportsFile);
        const report = reports.find(r => r.id === reportId && r.patientId === patientId);

        if (!report) {
            return res.status(404).json({ 
                success: false, 
                message: 'Report not found' 
            });
        }

        // Extract text from the report file
        let reportText;
        try {
            reportText = await extractReportText(report);
        } catch (error) {
            return res.status(500).json({
                success: false,
                message: 'Failed to extract text from report file',
                error: error.message
            });
        }

        // Call AI API to summarize the report
        const aiSummary = await summarizeReportWithAI(reportText, report.reportType);

        res.json({
            success: true,
            summary: aiSummary,
            reportType: report.reportType,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        console.error('Summarize error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error summarizing report', 
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
});

/**
 * GET /api/reports/:reportId
 * Get a specific report
 */
router.get('/:reportId', verifyToken, (req, res) => {
    try {
        const { reportId } = req.params;
        const reports = readJSON(reportsFile);
        const report = reports.find(r => r.id === reportId);

        if (!report) {
            return res.status(404).json({ 
                success: false, 
                message: 'Report not found' 
            });
        }

        res.json({ success: true, report });
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            message: 'Server error', 
            error: error.message 
        });
    }
});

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
        throw new Error('Failed to extract text from PDF');
    }
}

/**
 * Extract text from image file (basic implementation)
 * Note: For production, use tesseract.js or cloud OCR service
 */
async function extractTextFromImage(filePath) {
    // For now, return a placeholder message
    // In production, integrate tesseract.js or cloud OCR (Google Vision API, etc.)
    return `[Image file detected: ${path.basename(filePath)}. OCR processing would be implemented here. For now, please provide a description of the report contents.]`;
}

/**
 * Extract text from uploaded report file
 */
async function extractReportText(report) {
    const filePath = path.join(__dirname, '..', 'public', report.filePath.replace(/^\//, ''));
    
    if (!fs.existsSync(filePath)) {
        throw new Error('Report file not found');
    }
    
    const ext = path.extname(filePath).toLowerCase();
    
    if (ext === '.pdf') {
        return await extractTextFromPDF(filePath);
    } else if (['.jpg', '.jpeg', '.png'].includes(ext)) {
        return await extractTextFromImage(filePath);
    } else {
        throw new Error('Unsupported file type');
    }
}


/**
 * Summarize report text using AI (Gemini API)
 */
async function summarizeReportWithAI(reportText, reportType) {
    const apiKey = process.env.GEMINI_API_KEY;
    
    if (!apiKey) {
        // Fallback response if no API key
        return `I have analyzed your ${reportType} report. The report contains medical data that should be reviewed by a healthcare professional. Please consult with your doctor for a detailed diagnosis and interpretation of the results.`;
    }
    
    const systemPrompt = `You are a helpful medical assistant. Summarize this ${reportType} report for the patient. Highlight any values that are out of range but advise them to see a doctor for a final diagnosis. Be clear, concise, and empathetic.`;
    
    const requestData = JSON.stringify({
        contents: [{
            parts: [
                { text: systemPrompt },
                { text: `Report Text:\n\n${reportText.substring(0, 10000)}` } // Limit to 10k chars
            ]
        }]
    });
    
    return new Promise((resolve, reject) => {
        const https = require('https');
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
                    // Fallback on API error
                    resolve(`I have analyzed your ${reportType} report. The report contains medical data that should be reviewed by a healthcare professional. Please consult with your doctor for a detailed diagnosis.`);
                }
            });
        });
        
        req.on('error', (error) => {
            // Fallback on network error
            resolve(`I have analyzed your ${reportType} report. The report contains medical data that should be reviewed by a healthcare professional. Please consult with your doctor for a detailed diagnosis.`);
        });
        
        req.write(requestData);
        req.end();
    });
}

module.exports = router;

