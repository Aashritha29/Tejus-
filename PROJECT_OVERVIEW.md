# Smart Hospital Portal - Project Overview

## Project Structure

```
smart-hospital-portal/
│
├── server.js                 # Main Express server
├── package.json              # Node.js dependencies
│
├── routes/                   # API Routes
│   ├── auth.js              # Authentication (login/register)
│   ├── appointments.js      # Appointment booking
│   ├── reports.js           # Medical report upload
│   └── prescriptions.js     # Prescription management
│
├── data/                     # Mock Database (JSON files)
│   ├── patients.json
│   ├── appointments.json
│   ├── reports.json
│   ├── prescriptions.json
│   └── patientHistory.json
│
├── public/                   # Static Files
│   ├── css/
│   │   └── style.css        # Main stylesheet
│   ├── js/
│   │   ├── i18n.js          # Multilingual support
│   │   ├── auth.js          # Authentication logic
│   │   ├── main.js          # Dashboard functionality
│   │   ├── appointments.js  # Appointment booking logic
│   │   └── chatbot.js       # Chatbot & voice features
│   └── uploads/             # Uploaded medical reports
│
└── views/                    # HTML Pages
    ├── index.html           # Login page
    ├── register.html        # Registration page
    ├── dashboard.html       # Patient dashboard
    └── appointments.html    # Appointment management
```

## Module Explanation

### 1. Authentication Module (`routes/auth.js` + `public/js/auth.js`)
- **Purpose**: Handles patient registration and login
- **Features**:
  - Patient registration with validation
  - Login authentication
  - Automatic activity logging to patient history
- **Data Flow**: 
  - Registration → Stores in `patients.json` → Logs activity
  - Login → Validates credentials → Returns patient data

### 2. Appointment Booking Module (`routes/appointments.js` + `public/js/appointments.js`)
- **Purpose**: Manages appointment scheduling
- **Features**:
  - Department and doctor selection
  - Real-time availability checking
  - Appointment booking with conflict detection
- **Data Flow**:
  - Load departments → Load doctors → Check availability → Book appointment → Log activity

### 3. Medical Reports Module (`routes/reports.js` + `public/js/main.js`)
- **Purpose**: Handles medical report uploads and access
- **Features**:
  - File upload (PDF/Images)
  - Report categorization
  - Secure file storage
- **Data Flow**:
  - Upload file → Save to `uploads/` → Store metadata in `reports.json` → Log activity

### 4. Chatbot Module (`public/js/chatbot.js`)
- **Purpose**: Provides AI-like medical assistance
- **Features**:
  - Report summaries (mock responses)
  - Health queries responses
  - Voice input/output support
  - Text-to-speech for responses
- **How it works**:
  - User sends message → Pattern matching → Generate response → Display + voice output

### 5. Multilingual Support (`public/js/i18n.js`)
- **Purpose**: Provides English and Hindi language support
- **Features**:
  - Language switching
  - Persistent language preference
  - Dynamic UI text updates
- **Implementation**: 
  - Translation object with keys
  - `changeLanguage()` function updates all UI elements

### 6. Prescription Module (`routes/prescriptions.js`)
- **Purpose**: Manages digital prescriptions
- **Features**:
  - Prescription creation (mock doctor role)
  - Medication listing
  - Reminder setup
- **Data Flow**:
  - Create prescription → Store in `prescriptions.json` → Log activity

### 7. Google Maps Integration (`public/js/main.js`)
- **Purpose**: Shows nearby hospitals
- **Features**:
  - Geolocation support
  - Hospital search
  - Map markers
- **Requirements**: Google Maps API key

## Data Storage (Mock Database)

All data is stored in JSON files in the `data/` directory:

1. **patients.json**: Patient registration data
2. **appointments.json**: Appointment bookings
3. **reports.json**: Medical report metadata
4. **prescriptions.json**: Prescription records
5. **patientHistory.json**: All patient activities (for audit trail)

## Key Features Implementation

### Automatic Patient Data Recording
Every patient action is automatically logged in `patientHistory.json`:
- Registration
- Login
- Appointment booking
- Report upload
- Prescription creation
- Reminder setup

### Real-time Availability
- Checks existing appointments for time conflicts
- Filters available time slots based on doctor schedule and bookings

### Voice Features
- **Voice Input**: Uses Web Speech API for voice recognition
- **Voice Output**: Uses Speech Synthesis API for text-to-speech
- Supports both English and Hindi

### Medication Reminders
- Browser notification permission request
- Stores reminder preferences (in prototype, just logs the activity)
- Could be extended with actual scheduling logic

## API Endpoints Summary

### Authentication
- `POST /api/auth/register` - Register new patient
- `POST /api/auth/login` - Patient login
- `GET /api/auth/patient/:id` - Get patient details

### Appointments
- `GET /api/appointments/departments` - Get all departments
- `GET /api/appointments/doctors` - Get doctors (optionally by department)
- `GET /api/appointments/availability` - Check doctor availability
- `POST /api/appointments` - Book appointment
- `GET /api/appointments/patient/:patientId` - Get patient appointments

### Reports
- `POST /api/reports/upload` - Upload medical report
- `GET /api/reports/patient/:patientId` - Get patient reports
- `GET /api/reports/:reportId` - Get specific report

### Prescriptions
- `POST /api/prescriptions` - Create prescription
- `GET /api/prescriptions/patient/:patientId` - Get patient prescriptions
- `POST /api/prescriptions/reminders` - Set medication reminder

## Security Notes (Prototype)

⚠️ **This is a prototype for academic evaluation. For production use:**
- Hash passwords (use bcrypt)
- Implement JWT tokens for authentication
- Validate and sanitize all inputs
- Use a real database (MongoDB, PostgreSQL)
- Implement proper file upload security
- Add CSRF protection
- Use HTTPS

## Testing Checklist

- [ ] Patient registration
- [ ] Patient login
- [ ] Book appointment
- [ ] Upload medical report
- [ ] View reports
- [ ] Chat with bot
- [ ] Voice input/output
- [ ] Language switching
- [ ] View prescriptions
- [ ] Set medication reminders
- [ ] View nearby hospitals (requires API key)

## Future Enhancements

- Real database integration (MongoDB)
- Email notifications
- SMS reminders
- Doctor portal
- Payment integration
- Video consultation
- Advanced chatbot with AI/ML
- Integration with lab systems

