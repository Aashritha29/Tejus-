/**
 * Authentication Routes
 * Handles patient registration and login with production-grade security
 * 
 * Security Features:
 * - Password hashing using bcryptjs (10 salt rounds)
 * - JWT token-based authentication
 * - Token expiration (7 days)
 * - Secure password validation
 * 
 * Data Storage:
 * - Database Type: JSON file-based storage (NoSQL-like structure)
 * - Password Storage: Hashed using bcryptjs (one-way encryption)
 * - Session Management: JWT tokens stored in localStorage (client-side)
 */

const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');

const patientsFile = path.join(__dirname, '..', 'data', 'patients.json');
const historyFile = path.join(__dirname, '..', 'data', 'patientHistory.json');

// JWT Secret Key (In production, use environment variable: process.env.JWT_SECRET)
const JWT_SECRET = process.env.JWT_SECRET || 'smart-hospital-portal-secret-key-change-in-production';
const JWT_EXPIRES_IN = '7d'; // Token expires in 7 days

// Helper function to read JSON file
const readJSON = (filePath) => {
    try {
        const data = fs.readFileSync(filePath, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        return [];
    }
};

// Helper function to write JSON file
const writeJSON = (filePath, data) => {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
};

// Helper function to log patient activity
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
 * POST /api/auth/register
 * Register a new patient with password hashing
 */
router.post('/register', async (req, res) => {
    try {
        const { name, age, gender, phone, email, password } = req.body;

        // Enhanced validation
        if (!name || !age || !gender || !phone || !email || !password) {
            return res.status(400).json({ 
                success: false, 
                message: 'All fields are required' 
            });
        }

        // Email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({ 
                success: false, 
                message: 'Invalid email format' 
            });
        }

        // Password validation (minimum 6 characters)
        if (password.length < 6) {
            return res.status(400).json({ 
                success: false, 
                message: 'Password must be at least 6 characters long' 
            });
        }

        // Phone validation (10 digits)
        const phoneRegex = /^[0-9]{10}$/;
        if (!phoneRegex.test(phone)) {
            return res.status(400).json({ 
                success: false, 
                message: 'Phone number must be 10 digits' 
            });
        }

        // Age validation
        const ageNum = parseInt(age);
        if (isNaN(ageNum) || ageNum < 1 || ageNum > 120) {
            return res.status(400).json({ 
                success: false, 
                message: 'Age must be between 1 and 120' 
            });
        }

        const patients = readJSON(patientsFile);

        // Check if email already exists
        if (patients.find(p => p.email.toLowerCase() === email.toLowerCase())) {
            return res.status(409).json({ 
                success: false, 
                message: 'Email already registered. Please use a different email or login.' 
            });
        }

        // Hash password using bcrypt (10 salt rounds)
        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(password, saltRounds);

        // Create new patient
        const patientId = uuidv4();
        const newPatient = {
            id: patientId,
            name: name.trim(),
            age: ageNum,
            gender,
            phone,
            email: email.toLowerCase().trim(),
            password: hashedPassword, // Store hashed password, never plain text
            registeredAt: new Date().toISOString()
        };

        patients.push(newPatient);
        writeJSON(patientsFile, patients);

        // Generate JWT token
        const token = jwt.sign(
            { 
                id: patientId, 
                email: newPatient.email 
            },
            JWT_SECRET,
            { expiresIn: JWT_EXPIRES_IN }
        );

        // Log registration activity
        logActivity(patientId, 'REGISTRATION', { name, email });

        res.status(201).json({
            success: true,
            message: 'Patient registered successfully',
            token, // Return JWT token for immediate login
            patient: {
                id: newPatient.id,
                name: newPatient.name,
                email: newPatient.email,
                age: newPatient.age,
                gender: newPatient.gender,
                phone: newPatient.phone
            }
        });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Server error. Please try again later.', 
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
});

/**
 * POST /api/auth/login
 * Patient login with password verification and JWT token generation
 */
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validation
        if (!email || !password) {
            return res.status(400).json({ 
                success: false, 
                message: 'Email and password are required' 
            });
        }

        const patients = readJSON(patientsFile);
        const patient = patients.find(p => p.email.toLowerCase() === email.toLowerCase());

        if (!patient) {
            // Don't reveal if email exists (security best practice)
            return res.status(401).json({ 
                success: false, 
                message: 'Invalid email or password' 
            });
        }

        // Verify password using bcrypt
        const isPasswordValid = await bcrypt.compare(password, patient.password);

        if (!isPasswordValid) {
            return res.status(401).json({ 
                success: false, 
                message: 'Invalid email or password' 
            });
        }

        // Generate JWT token
        const token = jwt.sign(
            { 
                id: patient.id, 
                email: patient.email 
            },
            JWT_SECRET,
            { expiresIn: JWT_EXPIRES_IN }
        );

        // Log login activity
        logActivity(patient.id, 'LOGIN', { email });

        res.json({
            success: true,
            message: 'Login successful',
            token, // Return JWT token
            patient: {
                id: patient.id,
                name: patient.name,
                email: patient.email,
                age: patient.age,
                gender: patient.gender,
                phone: patient.phone
            }
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Server error. Please try again later.', 
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
});

/**
 * GET /api/auth/patient/:id
 * Get patient details
 */
router.get('/patient/:id', (req, res) => {
    try {
        const { id } = req.params;
        const patients = readJSON(patientsFile);
        const patient = patients.find(p => p.id === id);

        if (!patient) {
            return res.status(404).json({ 
                success: false, 
                message: 'Patient not found' 
            });
        }

        // Remove password before sending
        const { password, ...patientData } = patient;
        res.json({ success: true, patient: patientData });
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            message: 'Server error', 
            error: error.message 
        });
    }
});

/**
 * Middleware to verify JWT token
 */
const verifyToken = (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1] || req.headers['x-access-token'];
    
    if (!token) {
        return res.status(401).json({ 
            success: false, 
            message: 'Access denied. No token provided.' 
        });
    }

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.userId = decoded.id;
        req.userEmail = decoded.email;
        next();
    } catch (error) {
        return res.status(401).json({ 
            success: false, 
            message: 'Invalid or expired token. Please login again.' 
        });
    }
};

/**
 * PUT /api/auth/patient/:id
 * Update patient details (protected route)
 */
router.put('/patient/:id', verifyToken, async (req, res) => {
    try {
        const { id } = req.params;
        const { name, age, gender, phone, email, password } = req.body;

        // Verify user can only update their own profile
        if (req.userId !== id) {
            return res.status(403).json({ 
                success: false, 
                message: 'Access denied. You can only update your own profile.' 
            });
        }

        const patients = readJSON(patientsFile);
        const patientIndex = patients.findIndex(p => p.id === id);

        if (patientIndex === -1) {
            return res.status(404).json({ 
                success: false, 
                message: 'Patient not found' 
            });
        }

        // Check if email is being changed and if it's already taken
        if (email && email.toLowerCase() !== patients[patientIndex].email.toLowerCase()) {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email)) {
                return res.status(400).json({ 
                    success: false, 
                    message: 'Invalid email format' 
                });
            }
            
            const emailExists = patients.find(p => p.email.toLowerCase() === email.toLowerCase() && p.id !== id);
            if (emailExists) {
                return res.status(409).json({ 
                    success: false, 
                    message: 'Email already registered' 
                });
            }
        }

        // Update patient details
        const updatedPatient = {
            ...patients[patientIndex],
            ...(name && { name: name.trim() }),
            ...(age && { age: parseInt(age) }),
            ...(gender && { gender }),
            ...(phone && { phone }),
            ...(email && { email: email.toLowerCase().trim() }),
            updatedAt: new Date().toISOString()
        };

        // Hash new password if provided
        if (password) {
            if (password.length < 6) {
                return res.status(400).json({ 
                    success: false, 
                    message: 'Password must be at least 6 characters long' 
                });
            }
            const saltRounds = 10;
            updatedPatient.password = await bcrypt.hash(password, saltRounds);
        }

        patients[patientIndex] = updatedPatient;
        writeJSON(patientsFile, patients);

        // Remove password before sending
        const { password: _, ...patientData } = updatedPatient;
        res.json({
            success: true,
            message: 'Profile updated successfully',
            patient: patientData
        });
    } catch (error) {
        console.error('Update error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Server error. Please try again later.', 
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
});

// Export router and middleware
module.exports = router;
module.exports.verifyToken = verifyToken;

