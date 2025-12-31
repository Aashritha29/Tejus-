/**
 * Internationalization (i18n) Support
 * Provides multilingual support for English, Hindi, and Telugu
 */

const translations = {
    en: {
        // Login Page
        loginTitle: "Patient Login",
        loginSubtitle: "Access your medical records and appointments",
        emailLabel: "Email Address",
        emailPlaceholder: "Enter your email",
        passwordLabel: "Password",
        passwordPlaceholder: "Enter your password",
        loginButton: "Login",
        noAccount: "Don't have an account?",
        registerLink: "Register here",
        
        // Register Page
        registerTitle: "Patient Registration",
        registerSubtitle: "Create your account to access hospital services",
        nameLabel: "Full Name",
        namePlaceholder: "Enter your full name",
        ageLabel: "Age",
        agePlaceholder: "Enter your age",
        genderLabel: "Gender",
        selectGender: "Select Gender",
        male: "Male",
        female: "Female",
        other: "Other",
        phoneLabel: "Phone Number",
        phonePlaceholder: "10-digit phone number",
        registerButton: "Register",
        haveAccount: "Already have an account?",
        loginLink: "Login here",
        
        // Dashboard
        welcomeBack: "Welcome back,",
        dashboardSubtitle: "Manage your health records and appointments",
        quickActions: "Quick Actions",
        bookAppointment: "Book Appointment",
        uploadReport: "Upload Report",
        chatWithBot: "Chat with Bot",
        nearbyHospitals: "Nearby Hospitals",
        upcomingAppointments: "Upcoming Appointments",
        recentReports: "Recent Medical Reports",
        activePrescriptions: "Active Prescriptions",
        logout: "Logout",
        dashboard: "Dashboard",
        appointments: "Appointments",
        settings: "Settings",
        loading: "Loading...",
        noAppointments: "No upcoming appointments",
        noReports: "No reports available",
        noPrescriptions: "No active prescriptions",
        
        // Appointments
        myAppointments: "My Appointments",
        newAppointment: "New Appointment",
        appointmentDetails: "Appointment Details",
        department: "Department",
        selectDepartment: "Select Department",
        doctor: "Doctor",
        selectDoctor: "Select Doctor",
        date: "Date",
        time: "Time Slot",
        selectTime: "Select Time",
        reason: "Reason for Visit (Optional)",
        cancel: "Cancel",
        cancelAppointment: "Cancel Appointment",
        
        // Reports
        uploadMedicalReport: "Upload Medical Report",
        reportType: "Report Type",
        bloodTest: "Blood Test",
        xray: "X-Ray",
        ctScan: "CT Scan",
        mri: "MRI",
        general: "General",
        description: "Description (Optional)",
        selectFile: "Select File (PDF/Image)",
        uploadButton: "Upload",
        summarize: "Summarize",
        readAloud: "Read Aloud",
        
        // Chatbot
        medicalAssistant: "Medical Assistant",
        chatbotPlaceholder: "Ask about your reports or health...",
        send: "Send",
        voice: "Voice",
        
        // Maps
        mapNote: "Enter your location or allow location access to see nearby hospitals",
        
        // Common
        success: "Success",
        error: "Error",
        
        // New fields for enhanced booking
        describeProblem: "Describe Your Problem",
        problemPlaceholder: "Please describe your health problem or symptoms in detail...",
        assignHospital: "Assign Hospital",
        assignedHospital: "Assigned Hospital",
        assignedDoctor: "Assigned Doctor",
        appointmentConfirmed: "Appointment Confirmed",
        voiceCall: "Voice Call",
        reportSummary: "Report Summary"
    },
    hi: {
        // Login Page
        loginTitle: "मरीज़ लॉगिन",
        loginSubtitle: "अपनी चिकित्सा रिकॉर्ड और अपॉइंटमेंट तक पहुंचें",
        emailLabel: "ईमेल पता",
        emailPlaceholder: "अपना ईमेल दर्ज करें",
        passwordLabel: "पासवर्ड",
        passwordPlaceholder: "अपना पासवर्ड दर्ज करें",
        loginButton: "लॉगिन",
        noAccount: "खाता नहीं है?",
        registerLink: "यहां पंजीकरण करें",
        
        // Register Page
        registerTitle: "मरीज़ पंजीकरण",
        registerSubtitle: "अस्पताल सेवाओं तक पहुंच के लिए अपना खाता बनाएं",
        nameLabel: "पूरा नाम",
        namePlaceholder: "अपना पूरा नाम दर्ज करें",
        ageLabel: "उम्र",
        agePlaceholder: "अपनी उम्र दर्ज करें",
        genderLabel: "लिंग",
        selectGender: "लिंग चुनें",
        male: "पुरुष",
        female: "महिला",
        other: "अन्य",
        phoneLabel: "फोन नंबर",
        phonePlaceholder: "10 अंकों का फोन नंबर",
        registerButton: "पंजीकरण करें",
        haveAccount: "पहले से खाता है?",
        loginLink: "यहां लॉगिन करें",
        
        // Dashboard
        welcomeBack: "वापसी पर स्वागत है,",
        dashboardSubtitle: "अपने स्वास्थ्य रिकॉर्ड और अपॉइंटमेंट प्रबंधित करें",
        quickActions: "त्वरित कार्य",
        bookAppointment: "अपॉइंटमेंट बुक करें",
        uploadReport: "रिपोर्ट अपलोड करें",
        chatWithBot: "बॉट से चैट करें",
        nearbyHospitals: "निकटतम अस्पताल",
        upcomingAppointments: "आगामी अपॉइंटमेंट",
        recentReports: "हाल की चिकित्सा रिपोर्ट",
        activePrescriptions: "सक्रिय प्रिस्क्रिप्शन",
        logout: "लॉगआउट",
        dashboard: "डैशबोर्ड",
        appointments: "अपॉइंटमेंट",
        settings: "सेटिंग्स",
        loading: "लोड हो रहा है...",
        noAppointments: "कोई आगामी अपॉइंटमेंट नहीं",
        noReports: "कोई रिपोर्ट उपलब्ध नहीं",
        noPrescriptions: "कोई सक्रिय प्रिस्क्रिप्शन नहीं",
        
        // Appointments
        myAppointments: "मेरे अपॉइंटमेंट",
        newAppointment: "नया अपॉइंटमेंट",
        appointmentDetails: "अपॉइंटमेंट विवरण",
        department: "विभाग",
        selectDepartment: "विभाग चुनें",
        doctor: "डॉक्टर",
        selectDoctor: "डॉक्टर चुनें",
        date: "तारीख",
        time: "समय स्लॉट",
        selectTime: "समय चुनें",
        reason: "दौरे का कारण (वैकल्पिक)",
        cancel: "रद्द करें",
        cancelAppointment: "अपॉइंटमेंट रद्द करें",
        
        // Reports
        uploadMedicalReport: "चिकित्सा रिपोर्ट अपलोड करें",
        reportType: "रिपोर्ट प्रकार",
        bloodTest: "खून की जांच",
        xray: "एक्स-रे",
        ctScan: "सीटी स्कैन",
        mri: "एमआरआई",
        general: "सामान्य",
        description: "विवरण (वैकल्पिक)",
        selectFile: "फ़ाइल चुनें (PDF/छवि)",
        uploadButton: "अपलोड",
        summarize: "सारांश",
        readAloud: "जोर से पढ़ें",
        
        // Chatbot
        medicalAssistant: "चिकित्सा सहायक",
        chatbotPlaceholder: "अपनी रिपोर्ट या स्वास्थ्य के बारे में पूछें...",
        send: "भेजें",
        voice: "आवाज़",
        
        // Maps
        mapNote: "निकटतम अस्पताल देखने के लिए अपना स्थान दर्ज करें या स्थान पहुंच की अनुमति दें",
        
        // Common
        success: "सफलता",
        error: "त्रुटि",
        
        // New fields for enhanced booking
        describeProblem: "अपनी समस्या बताएं",
        problemPlaceholder: "अपनी स्वास्थ्य समस्या का विवरण दें...",
        assignHospital: "अस्पताल असाइन करें",
        assignedHospital: "असाइन किया गया अस्पताल",
        assignedDoctor: "असाइन किया गया डॉक्टर",
        appointmentConfirmed: "अपॉइंटमेंट पुष्टि",
        voiceCall: "वॉइस कॉल",
        reportSummary: "रिपोर्ट सारांश"
    },
    te: {
        // Login Page
        loginTitle: "రోగి లాగిన్",
        loginSubtitle: "మీ వైద్య రికార్డులు మరియు అపాయింట్మెంట్లకు ప్రాప్యత పొందండి",
        emailLabel: "ఇమెయిల్ చిరునామా",
        emailPlaceholder: "మీ ఇమెయిల్ నమోదు చేయండి",
        passwordLabel: "పాస్వర్డ్",
        passwordPlaceholder: "మీ పాస్వర్డ్ నమోదు చేయండి",
        loginButton: "లాగిన్",
        noAccount: "ఖాతా లేదా?",
        registerLink: "ఇక్కడ నమోదు చేయండి",
        
        // Register Page
        registerTitle: "రోగి నమోదు",
        registerSubtitle: "ఆసుపత్రి సేవలకు ప్రాప్యత పొందడానికి మీ ఖాతాను సృష్టించండి",
        nameLabel: "పూర్తి పేరు",
        namePlaceholder: "మీ పూర్తి పేరు నమోదు చేయండి",
        ageLabel: "వయస్సు",
        agePlaceholder: "మీ వయస్సు నమోదు చేయండి",
        genderLabel: "లింగం",
        selectGender: "లింగం ఎంచుకోండి",
        male: "పురుషుడు",
        female: "స్త్రీ",
        other: "ఇతర",
        phoneLabel: "ఫోన్ నంబర్",
        phonePlaceholder: "10 అంకెల ఫోన్ నంబర్",
        registerButton: "నమోదు చేయండి",
        haveAccount: "ఇప్పటికే ఖాతా ఉందా?",
        loginLink: "ఇక్కడ లాగిన్ చేయండి",
        
        // Dashboard
        welcomeBack: "మళ్లీ స్వాగతం,",
        dashboardSubtitle: "మీ ఆరోగ్య రికార్డులు మరియు అపాయింట్మెంట్లను నిర్వహించండి",
        quickActions: "త్వరిత చర్యలు",
        bookAppointment: "అపాయింట్మెంట్ బుక్ చేయండి",
        uploadReport: "రిపోర్ట్ అప్లోడ్ చేయండి",
        chatWithBot: "బాట్తో చాట్ చేయండి",
        nearbyHospitals: "సమీప ఆసుపత్రులు",
        upcomingAppointments: "రాబోయే అపాయింట్మెంట్లు",
        recentReports: "ఇటీవలి వైద్య రిపోర్ట్లు",
        activePrescriptions: "సక్రియ ప్రిస్క్రిప్షన్లు",
        logout: "లాగ్అవుట్",
        dashboard: "డాష్బోర్డ్",
        appointments: "అపాయింట్మెంట్లు",
        settings: "సెట్టింగ్‌లు",
        loading: "లోడ్ అవుతోంది...",
        noAppointments: "రాబోయే అపాయింట్మెంట్లు లేవు",
        noReports: "రిపోర్ట్లు అందుబాటులో లేవు",
        noPrescriptions: "సక్రియ ప్రిస్క్రిప్షన్లు లేవు",
        
        // Appointments
        myAppointments: "నా అపాయింట్మెంట్లు",
        newAppointment: "కొత్త అపాయింట్మెంట్",
        appointmentDetails: "అపాయింట్మెంట్ వివరాలు",
        department: "విభాగం",
        selectDepartment: "విభాగం ఎంచుకోండి",
        doctor: "డాక్టర్",
        selectDoctor: "డాక్టర్ ఎంచుకోండి",
        date: "తేదీ",
        time: "సమయ స్లాట్",
        selectTime: "సమయం ఎంచుకోండి",
        reason: "సందర్శన కారణం (ఐచ్ఛికం)",
        cancel: "రద్దు చేయండి",
        cancelAppointment: "అపాయింట్మెంట్ రద్దు చేయండి",
        
        // Reports
        uploadMedicalReport: "వైద్య రిపోర్ట్ అప్లోడ్ చేయండి",
        reportType: "రిపోర్ట్ రకం",
        bloodTest: "రక్త పరీక్ష",
        xray: "ఎక్స్-రే",
        ctScan: "సీటీ స్కాన్",
        mri: "ఎంఆర్ఐ",
        general: "సాధారణ",
        description: "వివరణ (ఐచ్ఛికం)",
        selectFile: "ఫైల్ ఎంచుకోండి (PDF/చిత్రం)",
        uploadButton: "అప్లోడ్",
        summarize: "సారాంశం",
        readAloud: "బిగ్గరగా చదవండి",
        
        // Chatbot
        medicalAssistant: "వైద్య సహాయకుడు",
        chatbotPlaceholder: "మీ రిపోర్ట్లు లేదా ఆరోగ్యం గురించి అడగండి...",
        send: "పంపండి",
        voice: "వాయిస్",
        
        // Maps
        mapNote: "సమీప ఆసుపత్రులను చూడడానికి మీ స్థానాన్ని నమోదు చేయండి లేదా స్థాన ప్రాప్యతను అనుమతించండి",
        
        // Common
        success: "విజయం",
        error: "దోషం",
        
        // New fields for enhanced booking
        describeProblem: "మీ సమస్యను వివరించండి",
        problemPlaceholder: "మీ ఆరోగ్య సమస్య వివరణను ఇవ్వండి...",
        assignHospital: "ఆసుపత్రిని కేటాయించండి",
        assignedHospital: "కేటాయించిన ఆసుపత్రి",
        assignedDoctor: "కేటాయించిన డాక్టర్",
        appointmentConfirmed: "అపాయింట్మెంట్ నిర్ధారించబడింది",
        voiceCall: "వాయిస్ కాల్",
        reportSummary: "రిపోర్ట్ సారాంశం"
    }
};

// Current language
let currentLanguage = localStorage.getItem('language') || 'en';

// Initialize language on page load
document.addEventListener('DOMContentLoaded', () => {
    changeLanguage(currentLanguage);
    const select = document.getElementById('languageSelect');
    if (select) {
        select.value = currentLanguage;
    }
});

/**
 * Change the current language
 */
function changeLanguage(lang = null) {
    if (lang) {
        currentLanguage = lang;
    } else {
        const select = document.getElementById('languageSelect');
        currentLanguage = select ? select.value : 'en';
    }
    
    localStorage.setItem('language', currentLanguage);
    
    // Update all elements with data-i18n attribute
    document.querySelectorAll('[data-i18n]').forEach(element => {
        const key = element.getAttribute('data-i18n');
        if (translations[currentLanguage][key]) {
            element.textContent = translations[currentLanguage][key];
        }
    });
    
    // Update placeholders
    document.querySelectorAll('[data-i18n-placeholder]').forEach(element => {
        const key = element.getAttribute('data-i18n-placeholder');
        if (translations[currentLanguage][key]) {
            element.placeholder = translations[currentLanguage][key];
        }
    });
}

/**
 * Get translation for a key
 */
function t(key) {
    return translations[currentLanguage][key] || translations.en[key] || key;
}

