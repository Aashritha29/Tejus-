<<<<<<< HEAD
# Smart Hospital Web Portal

A comprehensive web portal prototype for patient convenience and hospital data management.

## Features

- ✅ Patient Registration & Login
- ✅ Online Appointment Booking
- ✅ Automatic Patient Data Recording
- ✅ Medical Report Upload & Access
- ✅ Chatbot with Voice Support
- ✅ Multilingual Support (English & Hindi)
- ✅ Digital Prescriptions & Medication Reminders
- ✅ Google Maps Integration (Nearby Hospitals)

## Tech Stack

- **Frontend**: HTML, CSS, JavaScript
- **Backend**: Node.js with Express
- **Database**: JSON-based mock database (can be replaced with MongoDB)
- **APIs**: Google Maps API

## Installation

1. Install dependencies:
```bash
npm install
```

2. Start the server:
```bash
npm start
```

3. Open your browser and navigate to:
```
http://localhost:3000
```

## Project Structure

```
smart-hospital-portal/
├── server.js              # Express server setup
├── routes/                # API routes
│   ├── auth.js           # Authentication routes
│   ├── appointments.js   # Appointment routes
│   ├── reports.js        # Medical reports routes
│   └── prescriptions.js  # Prescription routes
├── data/                  # Mock database (JSON files)
│   ├── patients.json
│   ├── appointments.json
│   └── reports.json
├── public/                # Static files
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   ├── main.js
│   │   ├── auth.js
│   │   ├── appointments.js
│   │   └── chatbot.js
│   └── uploads/          # Uploaded medical reports
├── views/                 # HTML pages
│   ├── index.html        # Landing/Login page
│   ├── register.html
│   ├── dashboard.html
│   └── appointments.html
└── package.json
```

## Usage

1. **Patient Registration**: Create a new account with personal details
2. **Login**: Access patient dashboard
3. **Book Appointments**: Select department, doctor, date, and time
4. **Upload Reports**: Upload medical reports (PDF/Image)
5. **View History**: Access appointment history and reports
6. **Chatbot**: Get report summaries and medical information
7. **Prescriptions**: View digital prescriptions and set reminders

## API Endpoints

- `POST /api/auth/register` - Patient registration
- `POST /api/auth/login` - Patient login
- `GET /api/patients/:id` - Get patient details
- `POST /api/appointments` - Book appointment
- `GET /api/appointments/:patientId` - Get patient appointments
- `POST /api/reports/upload` - Upload medical report
- `GET /api/reports/:patientId` - Get patient reports

## Notes

- This is a prototype for academic evaluation (Tejas Project)
- Uses mock data for demonstration purposes
- Google Maps API requires a valid API key

=======
# Tejus-
>>>>>>> 324c867b3819ab323b6fe865880aef1f1cd79f05
