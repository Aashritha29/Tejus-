/**
 * Voice Calling Agent
 * Simulates voice calls for appointment confirmations
 * In production, this would integrate with telephony APIs like Twilio
 */

/**
 * Make a voice call to patient with appointment details
 * @param {Object} appointment - Appointment details
 * @param {Object} patient - Patient details
 * @param {string} language - Language for the call (en, hi, te)
 */
function makeVoiceCall(appointment, patient, language = 'en') {
    // IMPORTANT NOTE: This is a prototype simulation
    // Browser Speech Synthesis API only plays audio on the current device
    // To make actual phone calls, you need a telephony service like Twilio
    
    // Show call simulation notification
    showCallSimulation(patient.phone, appointment, language);
    
    // Check if browser supports speech synthesis
    if (!('speechSynthesis' in window)) {
        console.warn('Speech synthesis not supported');
        return;
    }

    // Cancel any ongoing speech
    window.speechSynthesis.cancel();

    // Generate call message based on language
    const callMessage = generateCallMessage(appointment, patient, language);

    // Create speech utterance
    const utterance = new SpeechSynthesisUtterance(callMessage);
    
    // Set language based on selection
    const langMap = {
        'en': 'en-US',
        'hi': 'hi-IN',
        'te': 'te-IN'
    };
    utterance.lang = langMap[language] || 'en-US';
    utterance.rate = 0.85; // Slightly slower for clarity
    utterance.pitch = 1.0;
    utterance.volume = 1.0;

    // Show notification
    showCallNotification(patient.phone, appointment);

    // Speak the message
    utterance.onstart = () => {
        console.log('Voice call started (simulated)');
    };

    utterance.onend = () => {
        console.log('Voice call ended');
        // Log the call in patient history
        logVoiceCall(appointment.patientId, appointment.id, language);
    };

    utterance.onerror = (event) => {
        console.error('Voice call error:', event);
    };

    window.speechSynthesis.speak(utterance);
}

/**
 * Show call simulation notification (explains this is a prototype)
 */
function showCallSimulation(phoneNumber, appointment, language) {
    const messages = {
        en: `📞 Call Simulation\n\nIn a production system, this would call ${phoneNumber}.\n\nFor this prototype, the call message is played on your device.\n\nTo enable real phone calls, integrate with Twilio API.`,
        hi: `📞 कॉल सिमुलेशन\n\nप्रोडक्शन सिस्टम में, यह ${phoneNumber} पर कॉल करेगा।\n\nइस प्रोटोटाइप के लिए, कॉल संदेश आपके डिवाइस पर चलाया जाता है।\n\nवास्तविक फोन कॉल सक्षम करने के लिए, Twilio API के साथ एकीकृत करें।`,
        te: `📞 కాల్ సిమ్యులేషన్\n\nప్రొడక్షన్ సిస్టమ్లో, ఇది ${phoneNumber}కు కాల్ చేస్తుంది.\n\nఈ ప్రోటోటైప్ కోసం, కాల్ సందేశం మీ పరికరంపై ప్లే అవుతుంది.\n\nనిజమైన ఫోన్ కాల్లను ప్రారంభించడానికి, Twilio APIతో ఇంటిగ్రేట్ చేయండి.`
    };
    
    const message = messages[language] || messages.en;
    
    // Show alert with explanation
    setTimeout(() => {
        alert(message);
    }, 500);
}

/**
 * Generate call message in the specified language
 */
function generateCallMessage(appointment, patient, language) {
    const messages = {
        en: `Hello ${patient.name}, this is Smart Hospital Portal. Your appointment has been confirmed. 
             You have an appointment with ${appointment.doctorName} on ${formatDate(appointment.date)} at ${appointment.time}. 
             Department: ${appointment.department}. 
             Please arrive 15 minutes before your scheduled time. 
             Thank you for choosing our services.`,
        
        hi: `नमस्ते ${patient.name}, यह स्मार्ट हॉस्पिटल पोर्टल है। आपका अपॉइंटमेंट पुष्टि हो गया है। 
             आपका अपॉइंटमेंट ${appointment.doctorName} के साथ ${formatDate(appointment.date)} को ${appointment.time} बजे है। 
             विभाग: ${appointment.department}। 
             कृपया अपने निर्धारित समय से 15 मिनट पहले पहुंचें। 
             हमारी सेवाओं को चुनने के लिए धन्यवाद।`,
        
        te: `హలో ${patient.name}, ఇది స్మార్ట్ హాస్పిటల్ పోర్టల్. మీ అపాయింట్మెంట్ నిర్ధారించబడింది. 
             మీకు ${formatDate(appointment.date)}న ${appointment.time}కు ${appointment.doctorName}తో అపాయింట్మెంట్ ఉంది. 
             విభాగం: ${appointment.department}। 
             దయచేసి మీ షెడ్యూల్ సమయానికి 15 నిమిషాల ముందు వచ్చండి. 
             మా సేవలను ఎంచుకున్నందుకు ధన్యవాదాలు।`
    };

    return messages[language] || messages.en;
}

/**
 * Format date for voice message
 */
function formatDate(dateString) {
    const date = new Date(dateString);
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return date.toLocaleDateString('en-US', options);
}

/**
 * Show call notification
 */
function showCallNotification(phoneNumber, appointment) {
    // Request notification permission
    if ('Notification' in window && Notification.permission === 'default') {
        Notification.requestPermission();
    }

    // Show browser notification
    if ('Notification' in window && Notification.permission === 'granted') {
        new Notification('📞 Voice Call Initiated', {
            body: `Calling ${phoneNumber} with appointment confirmation`,
            icon: '/favicon.ico',
            tag: 'voice-call'
        });
    }

    // Also show on-screen notification
    const notification = document.createElement('div');
    notification.className = 'voice-call-notification';
    notification.innerHTML = `
        <div class="notification-content">
            <h4>📞 Voice Call Active</h4>
            <p>Calling ${phoneNumber}...</p>
            <p>Sharing appointment details...</p>
        </div>
    `;
    document.body.appendChild(notification);

    // Remove notification after 5 seconds
    setTimeout(() => {
        notification.remove();
    }, 5000);
}

/**
 * Log voice call in patient history
 */
async function logVoiceCall(patientId, appointmentId, language) {
    try {
        // In a real system, this would be logged to the backend
        // For now, we'll store it in localStorage
        const callLog = JSON.parse(localStorage.getItem('voiceCallLog') || '[]');
        callLog.push({
            patientId,
            appointmentId,
            language,
            timestamp: new Date().toISOString()
        });
        localStorage.setItem('voiceCallLog', JSON.stringify(callLog));
    } catch (error) {
        console.error('Error logging voice call:', error);
    }
}

/**
 * Stop ongoing voice call
 */
function stopVoiceCall() {
    if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
    }
}

