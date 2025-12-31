/**
 * Main Dashboard JavaScript
 * Handles dashboard functionality, report uploads, and data display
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

// Initialize dashboard on page load
document.addEventListener('DOMContentLoaded', () => {
    if (window.location.pathname.includes('dashboard')) {
        loadDashboard();
        setupReportUpload();
        updateUserNameDisplay();
    }
});

/**
 * Update user name display in profile icon (global function)
 */
function updateUserNameDisplay() {
    const patientName = localStorage.getItem('patientName');
    const userNameDisplay = document.getElementById('userNameDisplay');
    if (userNameDisplay) {
        userNameDisplay.textContent = patientName || 'User';
    }
}

/**
 * Toggle profile dropdown menu (global function)
 */
function toggleProfileDropdown() {
    const dropdown = document.getElementById('profileDropdownMenu');
    const profileBtn = document.querySelector('.profile-dropdown');
    
    if (dropdown) {
        const isVisible = dropdown.style.display !== 'none';
        dropdown.style.display = isVisible ? 'none' : 'block';
        
        if (profileBtn) {
            if (isVisible) {
                profileBtn.classList.remove('active');
            } else {
                profileBtn.classList.add('active');
            }
        }
    }
}

/**
 * Close profile dropdown menu (global function)
 */
function closeProfileDropdown() {
    const dropdown = document.getElementById('profileDropdownMenu');
    const profileBtn = document.querySelector('.profile-dropdown');
    
    if (dropdown) {
        dropdown.style.display = 'none';
    }
    if (profileBtn) {
        profileBtn.classList.remove('active');
    }
}

// Close dropdown when clicking outside
document.addEventListener('click', (e) => {
    const dropdown = document.getElementById('profileDropdownMenu');
    const profileBtn = document.querySelector('.profile-icon-btn');
    
    if (dropdown && profileBtn && !profileBtn.contains(e.target) && !dropdown.contains(e.target)) {
        dropdown.style.display = 'none';
        const profileDropdown = document.querySelector('.profile-dropdown');
        if (profileDropdown) {
            profileDropdown.classList.remove('active');
        }
    }
});

/**
 * Open profile page (global function)
 */
function openProfile() {
    window.location.href = '/profile';
}

/**
 * Load dashboard data
 */
async function loadDashboard() {
    const patientId = localStorage.getItem('patientId');
    const patientName = localStorage.getItem('patientName');
    
    if (!patientId) {
        window.location.href = '/';
        return;
    }
    
    // Update patient name
    const nameElement = document.getElementById('patientName');
    if (nameElement) {
        nameElement.textContent = patientName || 'Patient';
    }
    
    // Update profile icon name display
    const userNameDisplay = document.getElementById('userNameDisplay');
    if (userNameDisplay) {
        userNameDisplay.textContent = patientName || 'User';
    }
    
    // Load all dashboard sections
    await Promise.all([
        loadUpcomingAppointments(patientId),
        loadRecentReports(patientId),
        loadActivePrescriptions(patientId)
    ]);
}

/**
 * Load upcoming appointments
 */
async function loadUpcomingAppointments(patientId) {
    try {
        const response = await fetch(`${API_BASE}/appointments/patient/${patientId}`, {
            headers: getAuthHeaders()
        });
        const data = await response.json();
        
        if (!data.success && response.status === 401) {
            // Token expired or invalid
            localStorage.clear();
            window.location.href = '/';
            return;
        }
        
        const container = document.getElementById('upcomingAppointments');
        if (!container) return;
        
        if (data.success && data.appointments.length > 0) {
            const upcoming = data.appointments
                .filter(apt => new Date(apt.date) >= new Date())
                .slice(0, 5);
            
            if (upcoming.length === 0) {
                container.innerHTML = '<p>' + t('noAppointments') + '</p>';
                return;
            }
            
            container.innerHTML = upcoming.map(apt => {
                const appointmentDate = new Date(apt.date);
                const today = new Date();
                today.setHours(0, 0, 0, 0);
                const canCancel = apt.status === 'confirmed' && appointmentDate >= today;
                
                return `
                <div class="appointment-item">
                    <div class="appointment-info">
                        <strong>${apt.doctorName}</strong>
                        <span>${apt.department}</span>
                    </div>
                    <div class="appointment-date">
                        ${new Date(apt.date).toLocaleDateString()} at ${apt.time}
                        ${canCancel ? `<button onclick="window.cancelAppointmentFromDashboard('${apt.id}')" class="btn btn-small" style="margin-left: 10px;">Cancel</button>` : ''}
                    </div>
                </div>
            `;
            }).join('');
        } else {
            container.innerHTML = '<p>' + t('noAppointments') + '</p>';
        }
    } catch (error) {
        console.error('Error loading appointments:', error);
        document.getElementById('upcomingAppointments').innerHTML = '<p>Error loading appointments</p>';
    }
}

/**
 * Load recent reports
 */
async function loadRecentReports(patientId) {
    try {
        const response = await fetch(`${API_BASE}/reports/patient/${patientId}`, {
            headers: getAuthHeaders()
        });
        const data = await response.json();
        
        if (!data.success && response.status === 401) {
            localStorage.clear();
            window.location.href = '/';
            return;
        }
        
        const container = document.getElementById('recentReports');
        if (!container) return;
        
        if (data.success && data.reports.length > 0) {
            const recent = data.reports.slice(0, 5);
            
            container.innerHTML = recent.map(report => `
                <div class="report-item">
                    <div class="report-info">
                        <strong>${report.reportType}</strong>
                        <span>${new Date(report.uploadedAt).toLocaleDateString()}</span>
                    </div>
                    <div class="report-actions">
                        <a href="${report.filePath}" target="_blank" class="btn btn-small">View</a>
                        <button onclick="showReportSummary('${report.id}', '${report.reportType}')" class="btn btn-small btn-primary" data-i18n="summarize">Summarize</button>
                        <button onclick="openChatbotWithReport('${report.id}', '${report.reportType}', '${(report.description || '').replace(/'/g, "\\'")}')" class="btn btn-small btn-secondary">💬 Chat with Bot</button>
                    </div>
                </div>
            `).join('');
        } else {
            container.innerHTML = '<p>' + t('noReports') + '</p>';
        }
    } catch (error) {
        console.error('Error loading reports:', error);
        document.getElementById('recentReports').innerHTML = '<p>Error loading reports</p>';
    }
}

/**
 * Load active prescriptions
 */
async function loadActivePrescriptions(patientId) {
    try {
        const response = await fetch(`${API_BASE}/prescriptions/patient/${patientId}`, {
            headers: getAuthHeaders()
        });
        const data = await response.json();
        
        if (!data.success && response.status === 401) {
            localStorage.clear();
            window.location.href = '/';
            return;
        }
        
        const container = document.getElementById('activePrescriptions');
        if (!container) return;
        
        if (data.success && data.prescriptions.length > 0) {
            const active = data.prescriptions.filter(p => p.status === 'active').slice(0, 3);
            
            if (active.length === 0) {
                container.innerHTML = '<p>' + t('noPrescriptions') + '</p>';
                return;
            }
            
            container.innerHTML = active.map(pres => `
                <div class="prescription-item">
                    <div class="prescription-header">
                        <strong>${pres.doctorName}</strong>
                        <span>${new Date(pres.prescribedAt).toLocaleDateString()}</span>
                    </div>
                    <div class="prescription-medications">
                        ${pres.medications.map(med => `
                            <div>${med.name} - ${med.dosage} (${med.frequency})</div>
                        `).join('')}
                    </div>
                    <button onclick="setMedicationReminder('${pres.id}')" class="btn btn-small">Set Reminder</button>
                </div>
            `).join('');
        } else {
            container.innerHTML = '<p>' + t('noPrescriptions') + '</p>';
        }
    } catch (error) {
        console.error('Error loading prescriptions:', error);
        document.getElementById('activePrescriptions').innerHTML = '<p>Error loading prescriptions</p>';
    }
}

/**
 * Open report upload modal
 */
function openReportUpload() {
    const modal = document.getElementById('reportUploadModal');
    if (modal) {
        modal.style.display = 'block';
    }
}

/**
 * Close report upload modal
 */
function closeReportUpload() {
    const modal = document.getElementById('reportUploadModal');
    if (modal) {
        modal.style.display = 'none';
    }
}

/**
 * Setup report upload form
 */
function setupReportUpload() {
    const form = document.getElementById('reportUploadForm');
    if (!form) return;
    
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const patientId = localStorage.getItem('patientId');
        if (!patientId) {
            alert('Please login first');
            return;
        }
        
        const formData = new FormData();
        formData.append('report', document.getElementById('reportFile').files[0]);
        formData.append('patientId', patientId);
        formData.append('reportType', document.getElementById('reportType').value);
        formData.append('description', document.getElementById('reportDescription').value);
        
        try {
            const token = localStorage.getItem('authToken');
            const response = await fetch(`${API_BASE}/reports/upload`, {
                method: 'POST',
                headers: {
                    ...(token && { 'Authorization': `Bearer ${token}` })
                },
                body: formData
            });
            
            const data = await response.json();
            
            if (data.success) {
                alert('Report uploaded successfully!');
                closeReportUpload();
                form.reset();
                loadRecentReports(patientId);
            } else {
                alert('Error: ' + data.message);
            }
        } catch (error) {
            console.error('Upload error:', error);
            alert('Error uploading report. Please try again.');
        }
    });
}

/**
 * Cancel appointment from dashboard
 */
window.cancelAppointmentFromDashboard = async function(appointmentId) {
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
        const response = await fetch(`/api/appointments/${appointmentId}/cancel`, {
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
            loadDashboard();
        } else {
            alert('Error: ' + (data.message || 'Failed to cancel appointment'));
        }
    } catch (error) {
        console.error('Error cancelling appointment:', error);
        alert('Error cancelling appointment: ' + error.message + '. Please try again.');
    }
}

/**
 * Set medication reminder
 */
function setMedicationReminder(prescriptionId) {
    const patientId = localStorage.getItem('patientId');
    
    // Request notification permission
    if ('Notification' in window && Notification.permission === 'default') {
        Notification.requestPermission();
    }
    
    // In a real app, this would set up actual reminders
    // For prototype, we'll use browser notifications
    const times = prompt('Enter reminder times (comma-separated, e.g., 09:00,21:00):');
    if (times) {
        fetch(`${API_BASE}/prescriptions/reminders`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                patientId,
                prescriptionId,
                medicationId: 'all',
                reminderTimes: times.split(',').map(t => t.trim())
            })
        }).then(() => {
            alert('Medication reminder set!');
        });
    }
}

// Leaflet map instance (global to allow cleanup)
let leafletMap = null;

/**
 * Show nearby hospitals
 */
function showNearbyHospitals() {
    const modal = document.getElementById('nearbyHospitalsModal');
    if (modal) {
        modal.style.display = 'block';
        // Small delay to ensure modal is visible before initializing map
        setTimeout(() => {
            initLeafletMap();
        }, 100);
    }
}

/**
 * Close nearby hospitals modal
 */
function closeNearbyHospitals() {
    const modal = document.getElementById('nearbyHospitalsModal');
    if (modal) {
        modal.style.display = 'none';
        // Clean up map when modal closes
        if (leafletMap) {
            leafletMap.remove();
            leafletMap = null;
        }
    }
}

/**
 * Initialize Leaflet Map
 * Shows Banjara Hills, Hyderabad with 3 hospital markers
 */
function initLeafletMap() {
    const mapContainer = document.getElementById('mapContainer');
    if (!mapContainer) return;
    
    // Check if Leaflet is loaded
    if (typeof L === 'undefined') {
        mapContainer.innerHTML = '<div style="padding: 20px; text-align: center;"><p>Loading map library...</p></div>';
        // Retry after a short delay
        setTimeout(initLeafletMap, 500);
        return;
    }
    
    // Clear any existing content
    mapContainer.innerHTML = '';
    
    // Banjara Hills, Hyderabad coordinates (default view)
    const banjaraHillsCenter = [17.4239, 78.4478];
    
    // Initialize map centered on Banjara Hills
    leafletMap = L.map('mapContainer').setView(banjaraHillsCenter, 13);
    
    // Add OpenStreetMap tiles (free, no API key required)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19
    }).addTo(leafletMap);
    
    // Hospital locations in Hyderabad, Telangana
    const hospitals = [
        {
            name: 'Apollo Hospitals',
            address: 'Road No. 72, Jubilee Hills, Hyderabad - 500033',
            phone: '+91-40-2360-7777',
            coordinates: [17.4326, 78.4071] // Jubilee Hills area
        },
        {
            name: 'Yashoda Hospitals',
            address: 'Raj Bhavan Road, Somajiguda, Hyderabad - 500082',
            phone: '+91-40-2455-5555',
            coordinates: [17.4100, 78.4500] // Somajiguda area
        },
        {
            name: 'Care Hospitals',
            address: 'Road No. 1, Banjara Hills, Hyderabad - 500034',
            phone: '+91-40-3041-8888',
            coordinates: [17.4239, 78.4478] // Banjara Hills area
        }
    ];
    
    // Add markers for each hospital
    hospitals.forEach(hospital => {
        // Create custom icon (red medical cross)
        const hospitalIcon = L.divIcon({
            className: 'hospital-marker',
            html: '<div style="background-color: #dc3545; color: white; width: 30px; height: 30px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: bold; border: 3px solid white; box-shadow: 0 2px 8px rgba(0,0,0,0.3);">🏥</div>',
            iconSize: [30, 30],
            iconAnchor: [15, 15],
            popupAnchor: [0, -15]
        });
        
        // Create marker
        const marker = L.marker(hospital.coordinates, { icon: hospitalIcon })
            .addTo(leafletMap)
            .bindPopup(`
                <div style="min-width: 200px;">
                    <h4 style="margin: 0 0 8px 0; color: #2c5aa0;">${hospital.name}</h4>
                    <p style="margin: 4px 0; color: #666; font-size: 14px;">📍 ${hospital.address}</p>
                    <p style="margin: 4px 0; color: #666; font-size: 14px;">📞 ${hospital.phone}</p>
                    <button onclick="getDirections('${hospital.name}', '${hospital.address}')" 
                            style="margin-top: 8px; padding: 6px 12px; background: #2c5aa0; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 12px;">
                        🗺️ Get Directions
                    </button>
                </div>
            `);
    });
}

/**
 * Search location using Nominatim API
 */
async function searchLocation() {
    const input = document.getElementById('locationSearchInput');
    if (!input || !input.value.trim()) {
        alert('Please enter a location to search');
        return;
    }
    
    if (!leafletMap) {
        alert('Map is not initialized. Please wait...');
        return;
    }
    
    const query = input.value.trim();
    const searchButton = input.nextElementSibling;
    const originalText = searchButton.textContent;
    searchButton.textContent = 'Searching...';
    searchButton.disabled = true;
    
    try {
        // Use Nominatim API (free, no API key required)
        const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query + ', Hyderabad, Telangana')}&limit=1`);
        const data = await response.json();
        
        if (data && data.length > 0) {
            const result = data[0];
            const lat = parseFloat(result.lat);
            const lon = parseFloat(result.lon);
            
            // Use flyTo for smooth animation
            leafletMap.flyTo([lat, lon], 15, {
                animate: true,
                duration: 1.5
            });
            
            // Add a marker at the searched location
            if (window.searchMarker) {
                leafletMap.removeLayer(window.searchMarker);
            }
            
            window.searchMarker = L.marker([lat, lon])
                .addTo(leafletMap)
                .bindPopup(`<strong>${result.display_name}</strong>`)
                .openPopup();
        } else {
            alert('Location not found. Please try a different search term.');
        }
    } catch (error) {
        console.error('Search error:', error);
        alert('Error searching location. Please try again.');
    } finally {
        searchButton.textContent = originalText;
        searchButton.disabled = false;
    }
}

/**
 * Use geolocation to center map on user's location
 */
function useMyLocation() {
    if (!leafletMap) {
        alert('Map is not initialized. Please wait...');
        return;
    }
    
    if (!navigator.geolocation) {
        alert('Geolocation is not supported by your browser.');
        return;
    }
    
    const locationButton = document.querySelector('button[onclick="useMyLocation()"]');
    const originalText = locationButton.textContent;
    locationButton.textContent = 'Locating...';
    locationButton.disabled = true;
    
    navigator.geolocation.getCurrentPosition(
        (position) => {
            const lat = position.coords.latitude;
            const lon = position.coords.longitude;
            
            // Use flyTo for smooth animation
            leafletMap.flyTo([lat, lon], 15, {
                animate: true,
                duration: 1.5
            });
            
            // Remove previous user location marker if exists
            if (window.userLocationMarker) {
                leafletMap.removeLayer(window.userLocationMarker);
            }
            
            // Add marker for user location
            const userIcon = L.divIcon({
                className: 'user-location-marker',
                html: '<div style="background-color: #2c5aa0; color: white; width: 30px; height: 30px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: bold; border: 3px solid white; box-shadow: 0 2px 8px rgba(0,0,0,0.3);">📍</div>',
                iconSize: [30, 30],
                iconAnchor: [15, 15],
                popupAnchor: [0, -15]
            });
            
            window.userLocationMarker = L.marker([lat, lon], { icon: userIcon })
                .addTo(leafletMap)
                .bindPopup('<strong>Your Location</strong>')
                .openPopup();
            
            locationButton.textContent = originalText;
            locationButton.disabled = false;
        },
        (error) => {
            console.error('Geolocation error:', error);
            alert('Unable to get your location. Please check your browser permissions.');
            locationButton.textContent = originalText;
            locationButton.disabled = false;
        }
    );
}

// Allow Enter key to trigger search
document.addEventListener('DOMContentLoaded', () => {
    const searchInput = document.getElementById('locationSearchInput');
    if (searchInput) {
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                searchLocation();
            }
        });
    }
});

/**
 * Get directions to hospital (opens in new tab)
 */
window.getDirections = function(hospitalName, address) {
    const query = encodeURIComponent(`${hospitalName}, ${address}, Hyderabad, Telangana`);
    window.open(`https://www.google.com/maps/search/?api=1&query=${query}`, '_blank');
};

/**
 * Open chatbot modal
 */
function openChatbot() {
    const modal = document.getElementById('chatbotModal');
    if (modal) {
        modal.style.display = 'block';
        // Clear any report context when opening normally
        if (typeof window.reportContext !== 'undefined') {
            window.reportContext = null;
        }
        // initChatbot is defined in chatbot.js - initialize with a small delay to ensure DOM is ready
        setTimeout(() => {
        if (typeof initChatbot === 'function') {
            initChatbot();
        }
        }, 100);
    }
}

/**
 * Close chatbot modal
 */
function closeChatbot() {
    const modal = document.getElementById('chatbotModal');
    if (modal) {
        modal.style.display = 'none';
    }
}

// Close modals when clicking outside
window.onclick = function(event) {
    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => {
        if (event.target === modal) {
            modal.style.display = 'none';
        }
    });
};

/**
 * Show report summary modal with AI analysis
 */
window.showReportSummary = async function(reportId, reportType) {
    // Create modal with loading state
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.style.display = 'block';
    modal.innerHTML = `
        <div class="modal-content" style="max-width: 600px;">
            <span class="close" onclick="this.closest('.modal').remove()">&times;</span>
            <h3>Report Summary - ${reportType}</h3>
            <div class="summary-content">
                <div class="summary-text" id="summaryText">
                    <div class="loading-spinner" style="text-align: center; padding: 2rem;">
                        <div style="display: inline-block; width: 40px; height: 40px; border: 4px solid #f3f3f3; border-top: 4px solid #2c5aa0; border-radius: 50%; animation: spin 1s linear infinite;"></div>
                        <p style="margin-top: 1rem; color: #666;">Thinking... Analyzing your report...</p>
                    </div>
                </div>
                <div class="summary-actions" style="margin-top: 1.5rem; display: none;" id="summaryActions">
                    <button onclick="readSummaryAloud('${reportId}')" class="btn btn-primary btn-small">🔊 Read Aloud</button>
                    <button onclick="openChatbotWithReportSummary('${reportId}', '${reportType}')" class="btn btn-secondary btn-small">💬 Chat About This Report</button>
                </div>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
    
    // Add spinner animation CSS if not exists
    if (!document.getElementById('spinnerStyle')) {
        const style = document.createElement('style');
        style.id = 'spinnerStyle';
        style.textContent = `
            @keyframes spin {
                0% { transform: rotate(0deg); }
                100% { transform: rotate(360deg); }
            }
        `;
        document.head.appendChild(style);
    }
    
    // Close on outside click
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.remove();
        }
    });
    
    try {
        // Get auth token
        const token = localStorage.getItem('authToken');
        if (!token) {
            throw new Error('Please login to summarize reports');
        }
        
        // Call API to get AI summary
        const response = await fetch(`/api/reports/${reportId}/summarize`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            }
        });
        
        const data = await response.json();
        
        // Update modal with real AI summary
        const summaryText = document.getElementById('summaryText');
        const summaryActions = document.getElementById('summaryActions');
        
        if (data.success) {
            summaryText.innerHTML = `<div style="white-space: pre-wrap; line-height: 1.6;">${data.summary}</div>`;
            summaryActions.style.display = 'block';
            
            // Store summary for voice reading
            window.currentReportSummary = data.summary;
            window.currentReportId = reportId;
        } else {
            summaryText.innerHTML = `<p style="color: #dc3545;">Error: ${data.message || 'Failed to summarize report'}</p>`;
        }
    } catch (error) {
        console.error('Summary error:', error);
        const summaryText = document.getElementById('summaryText');
        summaryText.innerHTML = `<p style="color: #dc3545;">Error analyzing report. Please try again or consult with your doctor.</p>`;
    }
}

/**
 * Open chatbot with report summary context
 */
window.openChatbotWithReportSummary = function(reportId, reportType) {
    // Close summary modal
    const modals = document.querySelectorAll('.modal');
    modals.forEach(m => {
        if (m.querySelector('#summaryText')) {
            m.remove();
        }
    });
    
    // Open chatbot with report context
    if (typeof openChatbotWithReport === 'function') {
        openChatbotWithReport(reportId, reportType, 'AI-analyzed report summary available');
    } else {
        openChatbot();
    }
}

/**
 * Read summary aloud (reads the real AI-generated summary)
 */
window.readSummaryAloud = function(reportId) {
    // Get the stored AI summary
    const summary = window.currentReportSummary;
    
    if (!summary) {
        alert('No summary available to read. Please generate a summary first.');
        return;
    }
    
    // Use window.speechSynthesis to read the real summary
    if ('speechSynthesis' in window && window.speechSynthesis) {
        try {
            const utterance = new SpeechSynthesisUtterance(summary);
            const currentLang = localStorage.getItem('language') || 'en';
            const langMap = {
                'en': 'en-US',
                'hi': 'hi-IN',
                'te': 'te-IN'
            };
            utterance.lang = langMap[currentLang] || 'en-US';
            utterance.rate = 0.85;
            utterance.pitch = 1;
            utterance.volume = 1;
            
            // Cancel any ongoing speech
            window.speechSynthesis.cancel();
            window.speechSynthesis.speak(utterance);
        } catch (error) {
            console.error('Error reading summary aloud:', error);
            alert('Unable to read summary. Please check your browser settings.');
        }
    } else {
        alert('Text-to-speech is not supported in your browser.');
    }
}

