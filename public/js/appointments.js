/**
 * Appointments JavaScript
 * Handles appointment booking functionality
 */

const API_BASE = '/api';

/**
 * Get authentication headers for API requests
 */
function getAuthHeaders() {
    const token = localStorage.getItem('authToken');
    return {
        'Content-Type': 'application/json',
        ...(token && { 'Authorization': `Bearer ${token}` })
    };
}

// Initialize appointments page
document.addEventListener('DOMContentLoaded', () => {
    if (window.location.pathname.includes('appointments')) {
        loadAppointments();
        setupAppointmentForm();
        updateUserNameDisplay();
        
        // Set minimum date to today
        const dateInput = document.getElementById('appointmentDate');
        if (dateInput) {
            const today = new Date().toISOString().split('T')[0];
            dateInput.min = today;
        }
    }
});

/**
 * Update user name display in profile icon
 */
function updateUserNameDisplay() {
    const patientName = localStorage.getItem('patientName');
    const userNameDisplay = document.getElementById('userNameDisplay');
    if (userNameDisplay && patientName) {
        userNameDisplay.textContent = patientName;
    }
}

/**
 * Open profile page
 */
function openProfile() {
    window.location.href = '/profile';
}

/**
 * Load available departments
 */
async function loadDepartments() {
    try {
        const response = await fetch(`${API_BASE}/appointments/departments`);
        const data = await response.json();
        
        if (data.success) {
            const select = document.getElementById('department');
            if (select) {
                select.innerHTML = '<option value="">' + t('selectDepartment') + '</option>' +
                    data.departments.map(dept => 
                        `<option value="${dept}">${dept}</option>`
                    ).join('');
            }
        }
    } catch (error) {
        console.error('Error loading departments:', error);
    }
}

/**
 * Load doctors for selected department
 */
async function loadDoctors() {
    const department = document.getElementById('department').value;
    const doctorSelect = document.getElementById('doctor');
    
    if (!department) {
        doctorSelect.innerHTML = '<option value="">' + t('selectDoctor') + '</option>';
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE}/appointments/doctors?department=${encodeURIComponent(department)}`);
        const data = await response.json();
        
        if (data.success && data.doctors) {
            doctorSelect.innerHTML = '<option value="">' + t('selectDoctor') + '</option>' +
                data.doctors.map(doc => 
                    `<option value="${doc.id}" data-name="${doc.name}">${doc.name} - ${doc.specialization}</option>`
                ).join('');
        }
    } catch (error) {
        console.error('Error loading doctors:', error);
    }
}

/**
 * Check doctor availability
 */
async function checkAvailability() {
    const doctorId = document.getElementById('doctor').value;
    const date = document.getElementById('appointmentDate').value;
    const timeSelect = document.getElementById('timeSlot');
    
    if (!doctorId || !date) {
        if (timeSelect) {
            timeSelect.innerHTML = '<option value="">' + t('selectTime') + '</option>';
        }
        return;
    }
    
    try {
        const response = await fetch(
            `${API_BASE}/appointments/availability?doctorId=${doctorId}&date=${date}`
        );
        const data = await response.json();
        
        if (data.success && timeSelect) {
            if (data.availableSlots.length === 0) {
                timeSelect.innerHTML = '<option value="">No slots available</option>';
            } else {
                timeSelect.innerHTML = '<option value="">' + t('selectTime') + '</option>' +
                    data.availableSlots.map(slot => 
                        `<option value="${slot}">${slot}</option>`
                    ).join('');
            }
        }
    } catch (error) {
        console.error('Error checking availability:', error);
    }
}

/**
 * Setup appointment booking form (Enhanced - Problem-based booking)
 */
function setupAppointmentForm() {
    const form = document.getElementById('appointmentForm');
    if (!form) return;
    
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const patientId = localStorage.getItem('patientId');
        if (!patientId) {
            alert('Please login first');
            window.location.href = '/';
            return;
        }
        
        const problemDescription = document.getElementById('problemDescription').value;
        const preferredDate = document.getElementById('appointmentDate').value || null;
        const preferredTime = document.getElementById('preferredTime').value || null;
        
        if (!problemDescription.trim()) {
            alert('Please describe your problem');
            return;
        }
        
        try {
            // Show loading state
            const submitBtn = form.querySelector('button[type="submit"]');
            const originalText = submitBtn.textContent;
            submitBtn.disabled = true;
            submitBtn.textContent = 'Assigning Appointment...';
            
            const response = await fetch(`${API_BASE}/appointments/assign`, {
                method: 'POST',
                headers: getAuthHeaders(),
                body: JSON.stringify({
                    patientId,
                    problemDescription,
                    preferredDate,
                    preferredTime
                })
            });
            
            const data = await response.json();
            
            if (data.success) {
                // Get patient data for voice call
                const patientData = JSON.parse(localStorage.getItem('patientData') || '{}');
                const currentLang = localStorage.getItem('language') || 'en';
                
                // Make voice call with appointment details
                if (typeof makeVoiceCall === 'function') {
                    makeVoiceCall(data.appointment, patientData, currentLang);
                }
                
                // Show success message with assignment details
                const message = `Appointment assigned successfully!\n\n` +
                    `Hospital: ${data.appointment.hospitalName}\n` +
                    `Doctor: ${data.appointment.doctorName}\n` +
                    `Department: ${data.appointment.department}\n` +
                    `Date: ${new Date(data.appointment.date).toLocaleDateString()}\n` +
                    `Time: ${data.appointment.time}\n\n` +
                    `A voice call will be made to your registered number with these details.`;
                
                alert(message);
                form.reset();
                hideAppointmentForm();
                loadAppointments();
            } else {
                alert('Error: ' + data.message);
            }
            
            // Restore button
            submitBtn.disabled = false;
            submitBtn.textContent = originalText;
        } catch (error) {
            console.error('Error booking appointment:', error);
            alert('Error booking appointment. Please try again.');
            const submitBtn = form.querySelector('button[type="submit"]');
            submitBtn.disabled = false;
        }
    });
}

/**
 * Show appointment booking form
 */
function showBookAppointmentForm() {
    const formCard = document.getElementById('appointmentFormCard');
    if (formCard) {
        formCard.style.display = 'block';
        formCard.scrollIntoView({ behavior: 'smooth' });
    }
}

/**
 * Hide appointment booking form
 */
function hideAppointmentForm() {
    const formCard = document.getElementById('appointmentFormCard');
    if (formCard) {
        formCard.style.display = 'none';
    }
}

/**
 * Cancel an appointment (global function)
 */
window.cancelAppointment = async function(appointmentId) {
    if (!confirm('Are you sure you want to cancel this appointment?')) {
        return;
    }
    
    const patientId = localStorage.getItem('patientId');
    if (!patientId) {
        alert('Please login first');
        window.location.href = '/';
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE}/appointments/${appointmentId}/cancel`, {
            method: 'PUT',
            headers: getAuthHeaders(),
            body: JSON.stringify({ patientId })
        });
        
        if (response.status === 401) {
            localStorage.clear();
            window.location.href = '/';
            return;
        }
        
        const data = await response.json();
        
        if (data.success) {
            alert('Appointment cancelled successfully!');
            loadAppointments();
        } else {
            alert('Error: ' + (data.message || 'Failed to cancel appointment'));
        }
    } catch (error) {
        console.error('Error cancelling appointment:', error);
        alert('Error cancelling appointment: ' + error.message + '. Please try again.');
    }
}

/**
 * Load patient appointments
 */
async function loadAppointments() {
    const patientId = localStorage.getItem('patientId');
    if (!patientId) {
        window.location.href = '/';
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE}/appointments/patient/${patientId}`, {
            headers: getAuthHeaders()
        });
        const data = await response.json();
        
        if (!data.success && response.status === 401) {
            localStorage.clear();
            window.location.href = '/';
            return;
        }
        
        const container = document.getElementById('appointmentsList');
        if (!container) return;
        
        if (data.success && data.appointments.length > 0) {
            container.innerHTML = data.appointments.map(apt => {
                const appointmentDate = new Date(apt.date);
                const today = new Date();
                today.setHours(0, 0, 0, 0);
                const canCancel = apt.status === 'confirmed' && appointmentDate >= today;
                
                return `
                <div class="appointment-card">
                    <div class="appointment-header">
                        <h4>${apt.doctorName}</h4>
                        <span class="status-badge ${apt.status}">${apt.status}</span>
                    </div>
                    <div class="appointment-details">
                        ${apt.hospitalName ? `<p><strong>Hospital:</strong> ${apt.hospitalName}</p>` : ''}
                        ${apt.hospitalAddress ? `<p><strong>Address:</strong> ${apt.hospitalAddress}</p>` : ''}
                        <p><strong>Department:</strong> ${apt.department}</p>
                        <p><strong>Date:</strong> ${new Date(apt.date).toLocaleDateString()}</p>
                        <p><strong>Time:</strong> ${apt.time}</p>
                        ${apt.problemDescription ? `<p><strong>Problem:</strong> ${apt.problemDescription}</p>` : ''}
                        ${apt.reason ? `<p><strong>Reason:</strong> ${apt.reason}</p>` : ''}
                        <p><strong>Booked on:</strong> ${new Date(apt.bookedAt).toLocaleString()}</p>
                        ${apt.cancelledAt ? `<p><strong>Cancelled on:</strong> ${new Date(apt.cancelledAt).toLocaleString()}</p>` : ''}
                    </div>
                    ${canCancel ? `
                        <div class="appointment-actions">
                            <button onclick="window.cancelAppointment('${apt.id}')" class="btn btn-secondary btn-small" data-i18n="cancelAppointment">Cancel Appointment</button>
                        </div>
                    ` : ''}
                </div>
            `;
            }).join('');
        } else {
            container.innerHTML = '<p>' + t('noAppointments') + '</p>';
        }
    } catch (error) {
        console.error('Error loading appointments:', error);
        document.getElementById('appointmentsList').innerHTML = '<p>Error loading appointments</p>';
    }
}

