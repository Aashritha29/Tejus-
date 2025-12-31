# Quick Start Guide

## 🚀 Getting Started in 3 Steps

### Step 1: Install Dependencies
```bash
npm install
```

### Step 2: Start the Server
```bash
npm start
```

### Step 3: Open Your Browser
Navigate to: `http://localhost:3000`

## 📋 Test the Application

### 1. Register a New Patient
- Go to `/register`
- Fill in all required fields
- Click "Register"
- You'll be redirected to the login page

### 2. Login
- Enter your email and password
- Click "Login"
- You'll be taken to your dashboard

### 3. Book an Appointment
- From dashboard, click "Book Appointment"
- Or go to `/appointments`
- Select department → doctor → date → time
- Click "Book Appointment"

### 4. Upload a Medical Report
- From dashboard, click "Upload Report"
- Select report type
- Choose a file (PDF or image)
- Click "Upload"

### 5. Chat with Medical Assistant
- Click "Chat with Bot" from dashboard
- Type a message or use voice input
- Ask about reports, medications, or health queries

### 6. View Prescriptions
- Prescriptions appear on the dashboard
- Click "Set Reminder" to set medication reminders

### 7. Find Nearby Hospitals
- Click "Nearby Hospitals" from dashboard
- Allow location access or enter location manually
- View hospitals on the map

## 🔧 Optional: Configure Google Maps

To enable the "Nearby Hospitals" feature:

1. Get a Google Maps API key from [Google Cloud Console](https://console.cloud.google.com/)
2. Enable "Maps JavaScript API" and "Places API"
3. Open `views/dashboard.html`
4. Replace `YOUR_API_KEY` with your actual API key on line 134

```html
<script src="https://maps.googleapis.com/maps/api/js?key=YOUR_ACTUAL_API_KEY&libraries=places" async defer></script>
```

## 🌐 Switch Language

Click the language dropdown in the header to switch between:
- English (en)
- हिंदी (Hindi - hi)

## 📁 Where is Data Stored?

All data is stored in JSON files in the `data/` directory:
- `patients.json` - Patient accounts
- `appointments.json` - Appointment bookings
- `reports.json` - Medical report metadata
- `prescriptions.json` - Prescription records
- `patientHistory.json` - Activity log

Uploaded files are stored in `public/uploads/`

## 🎯 Key Features Demonstrated

✅ Patient registration with automatic data storage  
✅ Login authentication  
✅ Appointment booking with real-time availability  
✅ Medical report upload and access  
✅ Chatbot with voice input/output  
✅ Multilingual support (English & Hindi)  
✅ Digital prescriptions with reminders  
✅ Nearby hospitals with Google Maps  

## 🐛 Troubleshooting

**Port already in use?**
```bash
PORT=3001 npm start
```

**Can't upload files?**
- Make sure the `public/uploads/` directory exists
- Check file size (max 10MB)
- Supported formats: PDF, JPG, PNG

**Google Maps not working?**
- Make sure you've added your API key
- Check browser console for errors
- Verify API key has proper permissions

**Voice features not working?**
- Ensure you're using a modern browser (Chrome, Edge, Safari)
- Check microphone permissions
- HTTPS is recommended for speech recognition

## 📚 More Information

- See `README.md` for detailed documentation
- See `PROJECT_OVERVIEW.md` for architecture details
- See `SETUP.md` for advanced setup options

