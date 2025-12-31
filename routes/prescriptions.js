/**
 * Prescription Routes
 * Handles digital prescriptions and medication reminders
 * Protected routes - require authentication
 */

const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const { verifyToken } = require('./auth');

const prescriptionsFile = path.join(__dirname, '..', 'data', 'prescriptions.json');
const historyFile = path.join(__dirname, '..', 'data', 'patientHistory.json');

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
 * POST /api/prescriptions
 * Create a new prescription (mock doctor role)
 */
router.post('/', verifyToken, (req, res) => {
    try {
        const { patientId, doctorName, medications, instructions, diagnosis } = req.body;

        if (!patientId || !medications || !Array.isArray(medications) || medications.length === 0) {
            return res.status(400).json({ 
                success: false, 
                message: 'Patient ID and medications are required' 
            });
        }

        const newPrescription = {
            id: uuidv4(),
            patientId,
            doctorName: doctorName || 'Dr. Unknown',
            medications: medications.map(med => ({
                id: uuidv4(),
                name: med.name,
                dosage: med.dosage || '',
                frequency: med.frequency || '',
                duration: med.duration || '',
                instructions: med.instructions || ''
            })),
            instructions: instructions || '',
            diagnosis: diagnosis || '',
            prescribedAt: new Date().toISOString(),
            status: 'active'
        };

        const prescriptions = readJSON(prescriptionsFile);
        prescriptions.push(newPrescription);
        writeJSON(prescriptionsFile, prescriptions);

        // Log prescription creation activity
        logActivity(patientId, 'PRESCRIPTION_CREATED', {
            prescriptionId: newPrescription.id,
            doctorName: newPrescription.doctorName,
            medicationCount: medications.length
        });

        res.status(201).json({
            success: true,
            message: 'Prescription created successfully',
            prescription: newPrescription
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
 * GET /api/prescriptions/patient/:patientId
 * Get all prescriptions for a patient
 */
router.get('/patient/:patientId', verifyToken, (req, res) => {
    try {
        const { patientId } = req.params;
        const prescriptions = readJSON(prescriptionsFile);
        const patientPrescriptions = prescriptions.filter(p => p.patientId === patientId);

        res.json({
            success: true,
            prescriptions: patientPrescriptions.sort((a, b) => new Date(b.prescribedAt) - new Date(a.prescribedAt))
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
 * POST /api/prescriptions/reminders
 * Set medication reminders
 */
router.post('/reminders', verifyToken, (req, res) => {
    try {
        const { patientId, prescriptionId, medicationId, reminderTimes } = req.body;

        if (!patientId || !prescriptionId || !medicationId || !reminderTimes) {
            return res.status(400).json({ 
                success: false, 
                message: 'All fields are required' 
            });
        }

        // In a real application, this would be stored in a reminders database
        // For prototype, we'll just acknowledge the reminder setup
        logActivity(patientId, 'MEDICATION_REMINDER_SET', {
            prescriptionId,
            medicationId,
            reminderTimes
        });

        res.json({
            success: true,
            message: 'Medication reminder set successfully',
            reminder: {
                prescriptionId,
                medicationId,
                reminderTimes
            }
        });
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            message: 'Server error', 
            error: error.message 
        });
    }
});

module.exports = router;

