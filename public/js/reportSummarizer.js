/**
 * Report Summarizer
 * Provides medical report summaries in multiple languages (English, Hindi, Telugu)
 * with voice output support
 */

const reportSummaries = {
    en: {
        'blood test': 'Your blood test results show normal ranges for most parameters. Hemoglobin and glucose levels are within acceptable limits. White blood cell count is normal. Please consult with your doctor for detailed analysis.',
        'x-ray': 'The X-ray shows clear lung fields with no signs of abnormalities. Your skeletal structure appears normal. No fractures or dislocations detected. All findings are within normal limits.',
        'ct scan': 'CT scan results indicate no significant findings. All organs appear to be functioning normally. No masses or abnormalities detected. Your scan results are normal.',
        'mri': 'MRI results show normal brain structure with no signs of abnormalities or lesions. All brain regions appear healthy. No evidence of pathology detected.',
        'general': 'Your test results appear to be within normal ranges. All parameters are within acceptable limits. Please consult with your doctor for detailed analysis and any follow-up recommendations.'
    },
    hi: {
        'blood test': 'आपके रक्त परीक्षण के परिणाम अधिकांश मापदंडों के लिए सामान्य सीमा दिखाते हैं। हीमोग्लोबिन और ग्लूकोज का स्तर स्वीकार्य सीमा के भीतर है। श्वेत रक्त कोशिका की गिनती सामान्य है। विस्तृत विश्लेषण के लिए कृपया अपने डॉक्टर से परामर्श करें।',
        'x-ray': 'एक्स-रे स्पष्ट फेफड़े के क्षेत्र दिखाता है जिसमें असामान्यताओं का कोई संकेत नहीं है। आपकी कंकाल संरचना सामान्य प्रतीत होती है। कोई फ्रैक्चर या अव्यवस्था का पता नहीं चला। सभी निष्कर्ष सामान्य सीमा के भीतर हैं।',
        'ct scan': 'सीटी स्कैन के परिणाम कोई महत्वपूर्ण निष्कर्ष नहीं दिखाते हैं। सभी अंग सामान्य रूप से कार्य करते प्रतीत होते हैं। कोई द्रव्यमान या असामान्यताएं का पता नहीं चला। आपके स्कैन परिणाम सामान्य हैं।',
        'mri': 'एमआरआई परिणाम सामान्य मस्तिष्क संरचना दिखाते हैं जिसमें असामान्यताओं या घावों का कोई संकेत नहीं है। मस्तिष्क के सभी क्षेत्र स्वस्थ प्रतीत होते हैं। रोगविज्ञान का कोई सबूत नहीं मिला।',
        'general': 'आपके परीक्षण परिणाम सामान्य सीमा के भीतर प्रतीत होते हैं। सभी मापदंड स्वीकार्य सीमा के भीतर हैं। विस्तृत विश्लेषण और किसी भी अनुवर्ती सिफारिशों के लिए कृपया अपने डॉक्टर से परामर्श करें।'
    },
    te: {
        'blood test': 'మీ రక్త పరీక్ష ఫలితాలు చాలా పారామితులకు సాధారణ పరిధిని చూపుతాయి. హిమోగ్లోబిన్ మరియు గ్లూకోజ్ స్థాయిలు ఆమోదయోగ్యమైన పరిధిలో ఉన్నాయి. తెల్ల రక్త కణాల సంఖ్య సాధారణం. వివరణాత్మక విశ్లేషణ కోసం దయచేసి మీ వైద్యుడిని సంప్రదించండి।',
        'x-ray': 'ఎక్స్-రే స్పష్టమైన ఊపిరితిత్తుల క్షేత్రాలను చూపుతుంది, అసాధారణతలకు సంకేతాలు లేవు. మీ అస్థిపంజర నిర్మాణం సాధారణంగా కనిపిస్తుంది. ఫ్రాక్చర్ లేదా స్థానభ్రంశం కనుగొనబడలేదు. అన్ని ఫలితాలు సాధారణ పరిధిలో ఉన్నాయి।',
        'ct scan': 'సీటీ స్కాన్ ఫలితాలు ముఖ్యమైన ఫలితాలను చూపవు. అన్ని అవయవాలు సాధారణంగా పని చేస్తున్నట్లు కనిపిస్తాయి. ద్రవ్యరాశి లేదా అసాధారణతలు కనుగొనబడలేదు. మీ స్కాన్ ఫలితాలు సాధారణం।',
        'mri': 'ఎంఆర్ఐ ఫలితాలు సాధారణ మెదడు నిర్మాణాన్ని చూపుతాయి, అసాధారణతలు లేదా గాయాలకు సంకేతాలు లేవు. మెదడు యొక్క అన్ని ప్రాంతాలు ఆరోగ్యంగా కనిపిస్తాయి. రోగశాస్త్రం యొక్క సాక్ష్యం కనుగొనబడలేదు।',
        'general': 'మీ పరీక్ష ఫలితాలు సాధారణ పరిధిలో ఉన్నట్లు కనిపిస్తాయి. అన్ని పారామితులు ఆమోదయోగ్యమైన పరిధిలో ఉన్నాయి. వివరణాత్మక విశ్లేషణ మరియు ఏదైనా అనుసరణ సిఫార్సుల కోసం దయచేసి మీ వైద్యుడిని సంప్రదించండి।'
    }
};

/**
 * Summarize a medical report in the specified language
 * @param {string} reportType - Type of report (blood test, x-ray, etc.)
 * @param {string} language - Language code (en, hi, te)
 * @param {boolean} useVoice - Whether to read aloud
 */
function summarizeReport(reportType, language = 'en', useVoice = true) {
    const lang = language || currentLanguage || 'en';
    const type = reportType.toLowerCase();
    
    // Get summary based on report type and language
    let summary = reportSummaries[lang]?.[type] || reportSummaries[lang]?.['general'] || reportSummaries.en['general'];
    
    // If exact match not found, try to find similar
    if (!reportSummaries[lang]?.[type]) {
        for (const key in reportSummaries[lang]) {
            if (type.includes(key) || key.includes(type)) {
                summary = reportSummaries[lang][key];
                break;
            }
        }
    }
    
    // Read aloud if requested
    if (useVoice && 'speechSynthesis' in window) {
        readTextAloud(summary, lang);
    }
    
    return summary;
}

/**
 * Read text aloud in specified language
 */
function readTextAloud(text, language = 'en') {
    if (!('speechSynthesis' in window)) {
        return;
    }
    
    // Cancel any ongoing speech
    window.speechSynthesis.cancel();
    
    const utterance = new SpeechSynthesisUtterance(text);
    const langMap = {
        'en': 'en-US',
        'hi': 'hi-IN',
        'te': 'te-IN'
    };
    
    utterance.lang = langMap[language] || 'en-US';
    utterance.rate = 0.85;
    utterance.pitch = 1.0;
    utterance.volume = 1.0;
    
    window.speechSynthesis.speak(utterance);
}

/**
 * Get report summary in all languages
 */
function getMultiLanguageSummary(reportType) {
    return {
        en: summarizeReport(reportType, 'en', false),
        hi: summarizeReport(reportType, 'hi', false),
        te: summarizeReport(reportType, 'te', false)
    };
}

