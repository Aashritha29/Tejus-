/**
 * Profile JavaScript
 * Handles user profile viewing and editing
 */

const API_BASE = '/api';

// Initialize profile page
document.addEventListener('DOMContentLoaded', () => {
    if (window.location.pathname.includes('profile')) {
        loadProfile();
        setupProfileForm();
        updateUserNameDisplay();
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
 * Load patient profile data
 */
async function loadProfile() {
    const patientId = localStorage.getItem('patientId');
    if (!patientId) {
        window.location.href = '/';
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE}/auth/patient/${patientId}`);
        const data = await response.json();
        
        if (data.success) {
            const patient = data.patient;
            
            // Populate form fields
            document.getElementById('profileName').value = patient.name || '';
            document.getElementById('profileAge').value = patient.age || '';
            document.getElementById('profileGender').value = patient.gender || '';
            document.getElementById('profilePhone').value = patient.phone || '';
            document.getElementById('profileEmail').value = patient.email || '';
            // Don't populate password field
            
            // Update localStorage with latest data
            localStorage.setItem('patientName', patient.name);
            localStorage.setItem('patientData', JSON.stringify(patient));
        } else {
            showError(document.getElementById('errorMessage'), data.message || 'Failed to load profile');
        }
    } catch (error) {
        console.error('Error loading profile:', error);
        showError(document.getElementById('errorMessage'), 'Error loading profile. Please try again.');
    }
}

/**
 * Setup profile form submission
 */
function setupProfileForm() {
    const form = document.getElementById('profileForm');
    if (!form) return;
    
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const patientId = localStorage.getItem('patientId');
        if (!patientId) {
            alert('Please login first');
            window.location.href = '/';
            return;
        }
        
        const formData = {
            name: document.getElementById('profileName').value,
            age: document.getElementById('profileAge').value,
            gender: document.getElementById('profileGender').value,
            phone: document.getElementById('profilePhone').value,
            email: document.getElementById('profileEmail').value
        };
        
        // Only include password if it's not empty
        const password = document.getElementById('profilePassword').value;
        if (password && password.trim() !== '') {
            formData.password = password;
        }
        
        const errorDiv = document.getElementById('errorMessage');
        const successDiv = document.getElementById('successMessage');
        
        try {
            const response = await fetch(`${API_BASE}/auth/patient/${patientId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formData)
            });
            
            const data = await response.json();
            
            if (data.success) {
                // Update localStorage
                localStorage.setItem('patientName', data.patient.name);
                localStorage.setItem('patientData', JSON.stringify(data.patient));
                
                // Update user name display
                updateUserNameDisplay();
                
                // If email changed, user might need to login again
                const currentEmail = JSON.parse(localStorage.getItem('patientData') || '{}').email;
                if (formData.email !== currentEmail) {
                    showSuccess(successDiv, 'Profile updated successfully! Please login again with your new email.');
                    setTimeout(() => {
                        logout();
                    }, 2000);
                } else {
                    showSuccess(successDiv, 'Profile updated successfully!');
                    // Clear password field
                    document.getElementById('profilePassword').value = '';
                }
            } else {
                showError(errorDiv, data.message || 'Failed to update profile');
            }
        } catch (error) {
            console.error('Error updating profile:', error);
            showError(errorDiv, 'Error updating profile. Please try again.');
        }
    });
}

/**
 * Show error message
 */
function showError(element, message) {
    if (element) {
        element.textContent = message;
        element.style.display = 'block';
        element.className = 'error-message';
        const successDiv = document.getElementById('successMessage');
        if (successDiv) successDiv.style.display = 'none';
        setTimeout(() => {
            element.style.display = 'none';
        }, 5000);
    }
}

/**
 * Show success message
 */
function showSuccess(element, message) {
    if (element) {
        element.textContent = message;
        element.style.display = 'block';
        element.className = 'success-message';
        const errorDiv = document.getElementById('errorMessage');
        if (errorDiv) errorDiv.style.display = 'none';
    }
}

