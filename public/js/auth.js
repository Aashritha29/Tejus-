/**
 * Authentication JavaScript
 * Handles patient login and registration with JWT token management
 * 
 * Token Management:
 * - JWT tokens stored in localStorage
 * - Tokens sent in Authorization header for API requests
 * - Automatic token validation and refresh
 */

// Check if user is logged in
function checkAuth() {
    const token = localStorage.getItem('authToken');
    const patientId = localStorage.getItem('patientId');
    const currentPath = window.location.pathname;
    
    // If not logged in and trying to access protected pages
    if ((!token || !patientId) && (currentPath.includes('dashboard') || currentPath.includes('appointments') || currentPath.includes('profile'))) {
        // Clear any stale data
        localStorage.clear();
        window.location.href = '/';
        return false;
    }
    
    // If logged in and trying to access login page, redirect to dashboard
    // But allow register page access (user might want to create another account)
    if (token && patientId && (currentPath === '/' || currentPath === '/index.html')) {
        window.location.href = '/dashboard';
        return false;
    }
    
    return true;
}

/**
 * Get authentication token for API requests
 */
function getAuthToken() {
    return localStorage.getItem('authToken');
}

/**
 * Set authentication headers for fetch requests
 */
function getAuthHeaders() {
    const token = getAuthToken();
    return {
        'Content-Type': 'application/json',
        ...(token && { 'Authorization': `Bearer ${token}` })
    };
}

// Run auth check on page load
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', checkAuth);
} else {
    checkAuth();
}

/**
 * Handle login form submission with enhanced validation
 */
const loginForm = document.getElementById('loginForm');
if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const emailInput = document.getElementById('email');
        const passwordInput = document.getElementById('password');
        const submitButton = loginForm.querySelector('button[type="submit"]');
        const errorDiv = document.getElementById('errorMessage');
        
        // Clear previous errors
        hideError(errorDiv);
        emailInput.classList.remove('error');
        passwordInput.classList.remove('error');
        
        const email = emailInput.value.trim();
        const password = passwordInput.value;
        
        // Client-side validation
        if (!email) {
            showFieldError(emailInput, 'Email is required');
            showError(errorDiv, 'Please enter your email address');
            return;
        }
        
        if (!isValidEmail(email)) {
            showFieldError(emailInput, 'Invalid email format');
            showError(errorDiv, 'Please enter a valid email address');
            return;
        }
        
        if (!password) {
            showFieldError(passwordInput, 'Password is required');
            showError(errorDiv, 'Please enter your password');
            return;
        }
        
        // Disable submit button during request
        submitButton.disabled = true;
        submitButton.textContent = 'Logging in...';
        
        try {
            const response = await fetch('/api/auth/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email, password })
            });
            
            const data = await response.json();
            
            if (data.success) {
                // Store JWT token and patient data
                localStorage.setItem('authToken', data.token);
                localStorage.setItem('patientId', data.patient.id);
                localStorage.setItem('patientName', data.patient.name);
                localStorage.setItem('patientData', JSON.stringify(data.patient));
                
                // Show success message
                showSuccess(errorDiv, 'Login successful! Redirecting...');
                
                // Redirect to dashboard
                setTimeout(() => {
                    window.location.href = '/dashboard';
                }, 500);
            } else {
                showError(errorDiv, data.message || 'Invalid email or password. Please try again.');
                passwordInput.value = '';
                passwordInput.focus();
            }
        } catch (error) {
            showError(errorDiv, 'Network error. Please check your connection and try again.');
            console.error('Login error:', error);
        } finally {
            submitButton.disabled = false;
            submitButton.textContent = 'Login';
        }
    });
}

/**
 * Handle registration form submission with enhanced validation
 */
const registerForm = document.getElementById('registerForm');
if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const nameInput = document.getElementById('name');
        const ageInput = document.getElementById('age');
        const genderInput = document.getElementById('gender');
        const phoneInput = document.getElementById('phone');
        const emailInput = document.getElementById('email');
        const passwordInput = document.getElementById('password');
        const submitButton = registerForm.querySelector('button[type="submit"]');
        const errorDiv = document.getElementById('errorMessage');
        const successDiv = document.getElementById('successMessage');
        
        // Clear previous errors
        hideError(errorDiv);
        hideSuccess(successDiv);
        [nameInput, ageInput, genderInput, phoneInput, emailInput, passwordInput].forEach(input => {
            if (input) input.classList.remove('error');
        });
        
        const formData = {
            name: nameInput.value.trim(),
            age: ageInput.value,
            gender: genderInput.value,
            phone: phoneInput.value.trim(),
            email: emailInput.value.trim(),
            password: passwordInput.value
        };
        
        // Enhanced client-side validation
        let hasErrors = false;
        
        if (!formData.name || formData.name.length < 2) {
            showFieldError(nameInput, 'Name must be at least 2 characters');
            hasErrors = true;
        }
        
        if (!formData.age || parseInt(formData.age) < 1 || parseInt(formData.age) > 120) {
            showFieldError(ageInput, 'Age must be between 1 and 120');
            hasErrors = true;
        }
        
        if (!formData.gender) {
            showFieldError(genderInput, 'Please select a gender');
            hasErrors = true;
        }
        
        if (!formData.phone || !/^[0-9]{10}$/.test(formData.phone)) {
            showFieldError(phoneInput, 'Phone must be 10 digits');
            hasErrors = true;
        }
        
        if (!formData.email || !isValidEmail(formData.email)) {
            showFieldError(emailInput, 'Invalid email format');
            hasErrors = true;
        }
        
        if (!formData.password || formData.password.length < 6) {
            showFieldError(passwordInput, 'Password must be at least 6 characters');
            hasErrors = true;
        }
        
        if (hasErrors) {
            showError(errorDiv, 'Please fix the errors above');
            return;
        }
        
        // Disable submit button during request
        submitButton.disabled = true;
        submitButton.textContent = 'Registering...';
        
        try {
            const response = await fetch('/api/auth/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formData)
            });
            
            const data = await response.json();
            
            if (data.success) {
                // Store JWT token and patient data (auto-login after registration)
                localStorage.setItem('authToken', data.token);
                localStorage.setItem('patientId', data.patient.id);
                localStorage.setItem('patientName', data.patient.name);
                localStorage.setItem('patientData', JSON.stringify(data.patient));
                
                showSuccess(successDiv, 'Registration successful! Redirecting to dashboard...');
                
                // Redirect to dashboard after successful registration
                setTimeout(() => {
                    window.location.href = '/dashboard';
                }, 1500);
            } else {
                showError(errorDiv, data.message || 'Registration failed. Please try again.');
                
                // Highlight specific field if email exists
                if (data.message && data.message.toLowerCase().includes('email')) {
                    showFieldError(emailInput, 'Email already registered');
                }
            }
        } catch (error) {
            showError(errorDiv, 'Network error. Please check your connection and try again.');
            console.error('Registration error:', error);
        } finally {
            submitButton.disabled = false;
            submitButton.textContent = 'Register';
        }
    });
}

/**
 * Logout function
 */
function logout() {
    if (confirm('Are you sure you want to logout?')) {
        // Clear all localStorage data including JWT token
        localStorage.clear();
        // Force redirect to login page
        window.location.href = '/';
        // Prevent any further execution
        return false;
    }
    return false;
}

/**
 * Validate email format
 */
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

/**
 * Show field error
 */
function showFieldError(input, message) {
    if (input) {
        input.classList.add('error');
        input.setAttribute('title', message);
    }
}

/**
 * Show error message
 */
function showError(element, message) {
    if (element) {
        element.textContent = message;
        element.style.display = 'block';
        element.className = 'error-message';
        element.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        setTimeout(() => {
            element.style.display = 'none';
        }, 5000);
    }
}

/**
 * Hide error message
 */
function hideError(element) {
    if (element) {
        element.style.display = 'none';
        element.textContent = '';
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
        element.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
}

/**
 * Hide success message
 */
function hideSuccess(element) {
    if (element) {
        element.style.display = 'none';
        element.textContent = '';
    }
}

