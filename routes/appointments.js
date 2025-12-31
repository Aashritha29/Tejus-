/**
 * Appointment Routes
 * Handles appointment booking and management
 * Protected routes - require authentication
 */

const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const { verifyToken } = require('./auth');

const appointmentsFile = path.join(__dirname, '..', 'data', 'appointments.json');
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

// Automatic patient data logging removed as per requirements
// const logActivity = (patientId, activity, details) => {
//     const history = readJSON(historyFile);
//     history.push({
//         id: uuidv4(),
//         patientId,
//         activity,
//         details,
//         timestamp: new Date().toISOString()
//     });
//     writeJSON(historyFile, history);
// };

// Mock hospital and doctor data with availability
const HOSPITALS = [
    { id: 'hosp1', name: 'City General Hospital', address: '123 Main Street, City', departments: ['Cardiology', 'General Medicine', 'Pediatrics'] },
    { id: 'hosp2', name: 'Metro Medical Center', address: '456 Park Avenue, City', departments: ['Orthopedics', 'Neurology', 'General Medicine'] },
    { id: 'hosp3', name: 'Community Health Hospital', address: '789 Market Road, City', departments: ['General Medicine', 'Pediatrics', 'Cardiology'] }
];

const DOCTORS = {
    'Cardiology': [
        { id: 'doc1', name: 'Dr. Rajesh Kumar', specialization: 'Cardiologist', hospitalId: 'hosp1', availableSlots: ['09:00', '10:00', '11:00', '14:00', '15:00'] },
        { id: 'doc2', name: 'Dr. Priya Sharma', specialization: 'Cardiologist', hospitalId: 'hosp3', availableSlots: ['09:30', '10:30', '14:30', '15:30'] }
    ],
    'Orthopedics': [
        { id: 'doc3', name: 'Dr. Amit Singh', specialization: 'Orthopedic Surgeon', hospitalId: 'hosp2', availableSlots: ['09:00', '10:00', '11:00', '16:00'] },
        { id: 'doc4', name: 'Dr. Meera Patel', specialization: 'Orthopedic Surgeon', hospitalId: 'hosp2', availableSlots: ['10:00', '11:00', '14:00', '15:00'] }
    ],
    'Neurology': [
        { id: 'doc5', name: 'Dr. Anil Verma', specialization: 'Neurologist', hospitalId: 'hosp2', availableSlots: ['09:00', '10:00', '14:00', '15:00', '16:00'] }
    ],
    'General Medicine': [
        { id: 'doc6', name: 'Dr. Sunita Devi', specialization: 'General Physician', hospitalId: 'hosp1', availableSlots: ['09:00', '09:30', '10:00', '10:30', '14:00', '14:30', '15:00'] },
        { id: 'doc7', name: 'Dr. Vikram Mehta', specialization: 'General Physician', hospitalId: 'hosp3', availableSlots: ['11:00', '11:30', '15:00', '15:30', '16:00'] }
    ],
    'Pediatrics': [
        { id: 'doc8', name: 'Dr. Kavita Rao', specialization: 'Pediatrician', hospitalId: 'hosp1', availableSlots: ['09:00', '10:00', '14:00', '15:00'] }
    ]
};

/**
 * Analyze problem description and assign appropriate department
 */
function analyzeProblem(problemDescription) {
    const problem = problemDescription.toLowerCase();
    const keywords = {
        'Cardiology': ['heart', 'chest pain', 'cardiac', 'blood pressure', 'hypertension', 'heartbeat', 'cardiac'],
        'Orthopedics': ['bone', 'fracture', 'joint', 'knee', 'shoulder', 'back pain', 'spine', 'orthopedic'],
        'Neurology': ['headache', 'migraine', 'brain', 'neurological', 'seizure', 'memory', 'neurology'],
        'Pediatrics': ['child', 'baby', 'infant', 'pediatric', 'kids', 'children'],
        'General Medicine': ['fever', 'cold', 'cough', 'general', 'common', 'flu', 'infection']
    };

    // Count matches for each department
    const scores = {};
    for (const [dept, deptKeywords] of Object.entries(keywords)) {
        scores[dept] = deptKeywords.filter(keyword => problem.includes(keyword)).length;
    }

    // Find department with highest score
    const maxScore = Math.max(...Object.values(scores));
    if (maxScore === 0) {
        return 'General Medicine'; // Default to General Medicine
    }

    return Object.keys(scores).find(dept => scores[dept] === maxScore);
}

/**
 * Assign hospital and doctor based on department
 */
function assignHospitalAndDoctor(department, date) {
    // Find hospitals with the required department
    const availableHospitals = HOSPITALS.filter(hosp => 
        hosp.departments.includes(department)
    );

    if (availableHospitals.length === 0) {
        return null;
    }

    // Select first available hospital (can be enhanced with location-based logic)
    const selectedHospital = availableHospitals[0];

    // Find available doctors in that department
    const departmentDoctors = DOCTORS[department] || [];
    
    if (departmentDoctors.length === 0) {
        return null;
    }

    // Find doctor with available slots
    const appointments = readJSON(appointmentsFile);
    for (const doctor of departmentDoctors) {
        const bookedSlots = appointments
            .filter(apt => apt.doctorId === doctor.id && apt.date === date && apt.status === 'confirmed')
            .map(apt => apt.time);
        
        const availableSlots = doctor.availableSlots.filter(slot => !bookedSlots.includes(slot));
        
        if (availableSlots.length > 0) {
            return {
                hospital: selectedHospital,
                doctor: doctor,
                availableSlots: availableSlots
            };
        }
    }

    return null;
}

/**
 * GET /api/appointments/doctors
 * Get available doctors by department
 */
router.get('/doctors', (req, res) => {
    try {
        const { department } = req.query;
        
        if (department && DOCTORS[department]) {
            return res.json({ success: true, doctors: DOCTORS[department] });
        }
        
        res.json({ success: true, doctors: DOCTORS });
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            message: 'Server error', 
            error: error.message 
        });
    }
});

/**
 * GET /api/appointments/availability
 * Check doctor availability for a specific date and time
 */
router.get('/availability', (req, res) => {
    try {
        const { doctorId, date, time } = req.query;
        
        if (!doctorId || !date) {
            return res.status(400).json({ 
                success: false, 
                message: 'Doctor ID and date are required' 
            });
        }

        const appointments = readJSON(appointmentsFile);
        const bookedSlots = appointments
            .filter(apt => apt.doctorId === doctorId && apt.date === date && apt.status === 'confirmed')
            .map(apt => apt.time);

        // Find doctor in all departments
        let doctor = null;
        Object.values(DOCTORS).forEach(deptDoctors => {
            const found = deptDoctors.find(d => d.id === doctorId);
            if (found) doctor = found;
        });

        if (!doctor) {
            return res.status(404).json({ 
                success: false, 
                message: 'Doctor not found' 
            });
        }

        const availableSlots = doctor.availableSlots.filter(slot => !bookedSlots.includes(slot));

        res.json({
            success: true,
            availableSlots,
            bookedSlots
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
 * POST /api/appointments/assign
 * New booking system: Patient describes problem, system assigns hospital and doctor
 */
router.post('/assign', async (req, res) => {
    try {
        const { patientId, problemDescription, preferredDate, preferredTime } = req.body;

        if (!patientId || !problemDescription) {
            return res.status(400).json({ 
                success: false, 
                message: 'Patient ID and problem description are required' 
            });
        }

        // Analyze problem and assign department
        const assignedDepartment = analyzeProblem(problemDescription);
        
        // Determine date (use preferred or next available)
        const appointmentDate = preferredDate || new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0];
        
        // Assign hospital and doctor
        const assignment = assignHospitalAndDoctor(assignedDepartment, appointmentDate);
        
        if (!assignment) {
            return res.status(404).json({ 
                success: false, 
                message: 'No available doctors found for this problem. Please try again later.' 
            });
        }

        // Select time slot
        const selectedTime = preferredTime && assignment.availableSlots.includes(preferredTime) 
            ? preferredTime 
            : assignment.availableSlots[0];

        // Create appointment
        const newAppointment = {
            id: uuidv4(),
            patientId,
            department: assignedDepartment,
            hospitalId: assignment.hospital.id,
            hospitalName: assignment.hospital.name,
            hospitalAddress: assignment.hospital.address,
            doctorId: assignment.doctor.id,
            doctorName: assignment.doctor.name,
            date: appointmentDate,
            time: selectedTime,
            problemDescription: problemDescription,
            status: 'confirmed',
            assignedBy: 'system',
            bookedAt: new Date().toISOString()
        };

        const appointments = readJSON(appointmentsFile);
        appointments.push(newAppointment);
        writeJSON(appointmentsFile, appointments);

        // Automatic logging removed

        res.status(201).json({
            success: true,
            message: 'Appointment assigned successfully',
            appointment: newAppointment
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
 * POST /api/appointments
 * Book a new appointment (legacy - for manual selection)
 */
router.post('/', verifyToken, (req, res) => {
    try {
        const { patientId, department, doctorId, doctorName, date, time, reason, hospitalId, hospitalName } = req.body;

        if (!patientId || !department || !doctorId || !date || !time) {
            return res.status(400).json({ 
                success: false, 
                message: 'Required fields: patientId, department, doctorId, date, time' 
            });
        }

        // Check if slot is already booked
        const appointments = readJSON(appointmentsFile);
        const conflictingAppointment = appointments.find(
            apt => apt.doctorId === doctorId && apt.date === date && apt.time === time && apt.status === 'confirmed'
        );

        if (conflictingAppointment) {
            return res.status(400).json({ 
                success: false, 
                message: 'This time slot is already booked' 
            });
        }

        // Get hospital info if doctor has hospitalId
        let hospitalInfo = {};
        if (hospitalId && hospitalName) {
            hospitalInfo = { hospitalId, hospitalName };
        } else {
            // Find hospital from doctor
            const doctor = Object.values(DOCTORS).flat().find(d => d.id === doctorId);
            if (doctor && doctor.hospitalId) {
                const hospital = HOSPITALS.find(h => h.id === doctor.hospitalId);
                if (hospital) {
                    hospitalInfo = {
                        hospitalId: hospital.id,
                        hospitalName: hospital.name,
                        hospitalAddress: hospital.address
                    };
                }
            }
        }

        const newAppointment = {
            id: uuidv4(),
            patientId,
            department,
            ...hospitalInfo,
            doctorId,
            doctorName: doctorName || 'Dr. Unknown',
            date,
            time,
            reason: reason || '',
            status: 'confirmed',
            bookedAt: new Date().toISOString()
        };

        appointments.push(newAppointment);
        writeJSON(appointmentsFile, appointments);

        // Automatic logging removed

        res.status(201).json({
            success: true,
            message: 'Appointment booked successfully',
            appointment: newAppointment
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
 * GET /api/appointments/patient/:patientId
 * Get all appointments for a patient
 */
router.get('/patient/:patientId', verifyToken, (req, res) => {
    try {
        const { patientId } = req.params;
        const appointments = readJSON(appointmentsFile);
        const patientAppointments = appointments.filter(apt => apt.patientId === patientId);

        res.json({
            success: true,
            appointments: patientAppointments.sort((a, b) => new Date(b.bookedAt) - new Date(a.bookedAt))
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
 * GET /api/appointments/departments
 * Get all available departments
 */
router.get('/departments', (req, res) => {
    try {
        const departments = Object.keys(DOCTORS);
        res.json({ success: true, departments });
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            message: 'Server error', 
            error: error.message 
        });
    }
});

/**
 * GET /api/appointments/hospitals
 * Get all hospitals
 */
router.get('/hospitals', (req, res) => {
    try {
        res.json({ success: true, hospitals: HOSPITALS });
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            message: 'Server error', 
            error: error.message 
        });
    }
});

/**
 * PUT /api/appointments/:appointmentId/cancel
 * Cancel an appointment
 */
router.put('/:appointmentId/cancel', verifyToken, (req, res) => {
    try {
        const { appointmentId } = req.params;
        const { patientId } = req.body;

        if (!patientId) {
            return res.status(400).json({ 
                success: false, 
                message: 'Patient ID is required' 
            });
        }

        const appointments = readJSON(appointmentsFile);
        const appointmentIndex = appointments.findIndex(
            apt => apt.id === appointmentId && apt.patientId === patientId
        );

        if (appointmentIndex === -1) {
            return res.status(404).json({ 
                success: false, 
                message: 'Appointment not found' 
            });
        }

        const appointment = appointments[appointmentIndex];

        // Check if appointment can be cancelled (not already cancelled or past date)
        if (appointment.status === 'cancelled') {
            return res.status(400).json({ 
                success: false, 
                message: 'Appointment is already cancelled' 
            });
        }

        const appointmentDate = new Date(appointment.date);
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (appointmentDate < today) {
            return res.status(400).json({ 
                success: false, 
                message: 'Cannot cancel past appointments' 
            });
        }

        // Update appointment status
        appointments[appointmentIndex].status = 'cancelled';
        appointments[appointmentIndex].cancelledAt = new Date().toISOString();
        writeJSON(appointmentsFile, appointments);

        res.json({
            success: true,
            message: 'Appointment cancelled successfully',
            appointment: appointments[appointmentIndex]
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

