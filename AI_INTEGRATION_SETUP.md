# AI Integration Setup Guide

## Overview

The Medical Assistant chatbot is now connected to Google Gemini API for real AI-powered responses. The system fetches patient reports and provides contextual medical assistance.

## Backend AI Integration

### API Route: `POST /api/chat-ai`

**Location**: `routes/chat-ai.js`

**Features**:
- Fetches last 3 medical reports for the authenticated patient
- Integrates with Google Gemini API (free tier)
- Provides contextual responses based on patient's medical history
- Falls back to rule-based responses if API is unavailable

### System Prompt

The AI receives this system prompt:
```
You are a professional medical assistant. Analyze the following user data and reports:

[Report Data Here]

Instructions:
- Answer questions simply but accurately
- Do not give medical prescriptions
- Suggest consulting a doctor if the situation is serious
- Be empathetic and helpful
- Use the report data to provide context-aware responses
```

## Setup Instructions

### 1. Get Google Gemini API Key (Free)

1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Sign in with your Google account
3. Click "Create API Key"
4. Copy your API key

### 2. Set Environment Variable

**Option A: Using .env file (Recommended)**
```bash
# Create .env file in project root
GEMINI_API_KEY=your_api_key_here
```

**Option B: Set in terminal**
```bash
# Windows PowerShell
$env:GEMINI_API_KEY="your_api_key_here"

# Windows CMD
set GEMINI_API_KEY=your_api_key_here

# Linux/Mac
export GEMINI_API_KEY=your_api_key_here
```

**Option C: Set in server.js (for testing only)**
```javascript
process.env.GEMINI_API_KEY = 'your_api_key_here';
```

### 3. Install Dependencies (if needed)

The project already includes all necessary dependencies. No additional packages required.

### 4. Start the Server

```bash
npm start
```

## How It Works

### Data Flow

1. **User sends message** → Frontend calls `/api/chat-ai`
2. **Backend fetches reports** → Gets last 3 reports from `data/reports.json`
3. **Builds system prompt** → Includes report data in prompt
4. **Calls Gemini API** → Sends prompt + user message
5. **Returns AI response** → Frontend displays response

### Report Context

When user clicks "Chat with Bot" from a specific report:
- Report context is automatically included
- AI receives information about that specific report
- Response is tailored to that report

### Fallback Behavior

If Gemini API is unavailable or no API key is set:
- System uses intelligent fallback responses
- Still provides helpful information
- Suggests consulting a doctor for serious matters

## Frontend Features

### Loading State
- Shows "Generating Summary..." while waiting for AI response
- Automatically hides when response arrives

### Report Linking
- Each report has a "💬 Chat with Bot" button
- Clicking it opens chatbot with that report's context
- First message includes report information

### Error Handling
- Graceful fallback if API fails
- User-friendly error messages
- Continues to work without API key

## API Endpoints

### POST /api/chat-ai

**Headers**:
```
Authorization: Bearer <jwt_token>
Content-Type: application/json
```

**Body**:
```json
{
  "message": "What do my blood test results mean?",
  "reportContext": {
    "id": "report-id",
    "type": "Blood Test",
    "description": "Annual checkup"
  }
}
```

**Response**:
```json
{
  "success": true,
  "response": "Based on your blood test results...",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "fallback": false
}
```

## Testing

### Test Without API Key
The system works without an API key using fallback responses.

### Test With API Key
1. Set `GEMINI_API_KEY` environment variable
2. Restart server
3. Send a message in the chatbot
4. Should receive AI-generated response

### Test Report Linking
1. Go to Dashboard
2. Find a report
3. Click "💬 Chat with Bot"
4. Chatbot opens with report context
5. Ask about the report

## Troubleshooting

### API Not Responding
- Check API key is set correctly
- Verify internet connection
- Check API quota limits
- System will fallback automatically

### Reports Not Loading
- Ensure user is logged in
- Check `data/reports.json` exists
- Verify patient ID matches

### Chatbot Not Opening
- Check browser console for errors
- Verify modal HTML exists
- Ensure JavaScript files are loaded

## Security Notes

- API key should be stored in environment variables
- Never commit API keys to version control
- All routes require JWT authentication
- Patient data is only accessible to authenticated users

## Cost Information

- Google Gemini API has a free tier
- Free tier includes generous usage limits
- Check [Google AI Studio](https://makersuite.google.com/) for current pricing

## Alternative: Using Ollama (Local)

If you prefer a local LLM solution:

1. Install Ollama: https://ollama.ai/
2. Pull a model: `ollama pull llama2`
3. Update `routes/chat-ai.js` to call local Ollama API:
   ```javascript
   const response = await fetch('http://localhost:11434/api/generate', {
       method: 'POST',
       body: JSON.stringify({
           model: 'llama2',
           prompt: systemPrompt + '\n\nUser: ' + userMessage
       })
   });
   ```

---

**Note**: The system is designed to work with or without an API key. Without a key, it provides helpful fallback responses. With a key, it provides AI-powered contextual assistance.

