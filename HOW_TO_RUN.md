# How to Run the Smart Hospital Portal

## Simple 3-Step Process

### Step 1: Install Dependencies (Already Done ✅)
```bash
npm install
```
*Note: This is already completed in your project*

### Step 2: Start the Server
Run one of these commands:

**Option A: Normal Start**
```bash
npm start
```

**Option B: Development Mode (Auto-restart on changes)**
```bash
npm run dev
```

### Step 3: Open in Browser
Once the server starts, you'll see:
```
🚀 Smart Hospital Portal server running on http://localhost:3000
📁 Data directory: ...
```

Then open your browser and go to:
```
http://localhost:3000
```

## What You'll See

1. **Login Page** - First page when you open the application
2. **Register** - Click "Register here" to create a new account
3. **Dashboard** - After login, you'll see the patient dashboard

## Testing the Application

1. **Create an Account**:
   - Click "Register here" on the login page
   - Fill in all fields (name, age, gender, phone, email, password)
   - Click "Register"

2. **Login**:
   - Enter your email and password
   - Click "Login"

3. **Explore Features**:
   - Book an appointment
   - Upload a medical report
   - Chat with the medical assistant bot
   - Switch between English and Hindi
   - View nearby hospitals (requires Google Maps API key)

## Stopping the Server

Press `Ctrl + C` in the terminal to stop the server.

## Troubleshooting

**Port 3000 already in use?**
- Change the port by setting environment variable:
  ```bash
  $env:PORT=3001; npm start
  ```
- Or modify `server.js` to use a different port

**Server won't start?**
- Make sure Node.js is installed: `node --version`
- Check if port 3000 is free
- Look for error messages in the terminal

**Can't access the website?**
- Make sure the server is running
- Check the URL: `http://localhost:3000` (not `https://`)
- Try `http://127.0.0.1:3000` if localhost doesn't work



