# Setup Instructions

## Prerequisites
- Node.js (v14 or higher)
- npm (Node Package Manager)

## Installation Steps

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Configure Google Maps API (Optional)**
   - Get a Google Maps API key from [Google Cloud Console](https://console.cloud.google.com/)
   - Enable "Maps JavaScript API" and "Places API"
   - In `views/dashboard.html`, replace `YOUR_API_KEY` with your actual API key:
   ```html
   <script src="https://maps.googleapis.com/maps/api/js?key=YOUR_ACTUAL_API_KEY&libraries=places" async defer></script>
   ```

3. **Start the Server**
   ```bash
   npm start
   ```
   
   Or for development with auto-reload:
   ```bash
   npm run dev
   ```

4. **Access the Application**
   - Open your browser and navigate to: `http://localhost:3000`

## Default Port
The server runs on port 3000 by default. You can change this by setting the `PORT` environment variable:
```bash
PORT=4000 npm start
```

## Features

- ✅ Patient Registration & Login
- ✅ Appointment Booking
- ✅ Medical Report Upload
- ✅ Chatbot with Voice Support
- ✅ Multilingual Support (English & Hindi)
- ✅ Digital Prescriptions
- ✅ Medication Reminders
- ✅ Nearby Hospitals (requires Google Maps API key)

## Testing the Application

1. **Register a new patient** at `/register`
2. **Login** with the registered credentials
3. **Book an appointment** from the dashboard
4. **Upload a medical report** (PDF or image)
5. **Chat with the bot** to get report summaries
6. **Set medication reminders** from prescriptions

## Notes

- Data is stored in JSON files in the `data/` directory (mock database)
- Uploaded files are stored in `public/uploads/`
- This is a prototype - passwords are stored in plain text (not for production use)
- For production, implement proper password hashing and use a real database

