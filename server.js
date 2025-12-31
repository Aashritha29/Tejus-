/**
 * Smart Hospital Web Portal - Express Server
 * Main server file that handles all backend operations
 */

const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public'));
app.use('/uploads', express.static('uploads'));

// Ensure data directory exists
const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
}

// Initialize JSON databases if they don't exist
const initializeDatabase = () => {
    const dbFiles = {
        patients: path.join(dataDir, 'patients.json'),
        appointments: path.join(dataDir, 'appointments.json'),
        reports: path.join(dataDir, 'reports.json'),
        prescriptions: path.join(dataDir, 'prescriptions.json'),
        patientHistory: path.join(dataDir, 'patientHistory.json')
    };

    Object.entries(dbFiles).forEach(([key, filePath]) => {
        if (!fs.existsSync(filePath)) {
            fs.writeFileSync(filePath, JSON.stringify([], null, 2));
        }
    });
};

initializeDatabase();

// Import routes
const authRoutes = require('./routes/auth');
const appointmentRoutes = require('./routes/appointments');
const reportRoutes = require('./routes/reports');
const prescriptionRoutes = require('./routes/prescriptions');
const chatbotRoutes = require('./routes/chatbot');
const chatAIRoutes = require('./routes/chat-ai');

// Use routes
app.use('/api/auth', authRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/prescriptions', prescriptionRoutes);
app.use('/api/chatbot', chatbotRoutes);
app.use('/api/chat-ai', chatAIRoutes);

// Serve HTML pages
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'index.html'));
});

app.get('/register', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'register.html'));
});

app.get('/dashboard', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'dashboard.html'));
});

app.get('/appointments', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'appointments.html'));
});

app.get('/profile', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'profile.html'));
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 Smart Hospital Portal server running on http://localhost:${PORT}`);
    console.log(`📁 Data directory: ${dataDir}`);
});

module.exports = app;

