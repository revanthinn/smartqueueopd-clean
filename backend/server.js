const express = require('express');
const https = require('https');
const path = require('path');
const cors = require('cors');
require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');
const twilio = require('twilio');
const schedule = require('node-schedule');

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Twilio Setup
let twilioClient;
if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
    twilioClient = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
}

// Gemini Setup
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Verification endpoint for external patient info (if needed)
app.get('/api/verify', (req, res) => {
    const { token } = req.query;
    if (!token) return res.status(400).json({ error: 'Token required' });

    const url = `https://6773950f77ea696245100063.mockapi.io/api/v1/patient/info?search=${token}`;

    https.get(url, (response) => {
        let data = '';
        response.on('data', (chunk) => { data += chunk; });
        response.on('end', () => {
            try {
                const results = JSON.parse(data);
                if (results.length > 0) res.json(results[0]);
                else res.status(404).json({ error: 'Not found' });
            } catch (e) { res.status(500).json({ error: 'Parse error' }); }
        });
    }).on("error", (err) => {
        res.status(500).json({ error: err.message });
    });
});

// Alert sending logic
async function sendNotification(mobile, name, messageBody, retryCount = 0) {
    if (!twilioClient) {
        console.warn('Twilio not configured. Message:', messageBody);
        return;
    }
    const formattedMobile = mobile.startsWith('+') ? mobile : `+91${mobile}`;
    try {
        if (process.env.TWILIO_PHONE_NUMBER) {
            console.log(`[SMS] Sending to: ${formattedMobile}`);
            const sms = await twilioClient.messages.create({
                body: messageBody,
                from: process.env.TWILIO_PHONE_NUMBER,
                to: formattedMobile
            });
            console.log(`[SMS] Success! SID: ${sms.sid}`);
        }
        if (process.env.TWILIO_WHATSAPP_NUMBER) {
            console.log(`[WhatsApp] Sending to: ${formattedMobile}`);
            const whatsapp = await twilioClient.messages.create({
                body: messageBody,
                from: `whatsapp:${process.env.TWILIO_WHATSAPP_NUMBER}`,
                to: `whatsapp:${formattedMobile}`
            });
            console.log(`[WhatsApp] Success! SID: ${whatsapp.sid}`);
        }
    } catch (err) {
        console.error(`[Twilio Error] Failed for ${formattedMobile}:`, err.message);

        // Retry logic for ETIMEDOUT or network errors
        if ((err.code === 'ETIMEDOUT' || err.code === 'ESOCKETTIMEDOUT') && retryCount < 3) {
            console.log(`[Retry] Retrying notification for ${formattedMobile} (Attempt ${retryCount + 1})...`);
            await new Promise(resolve => setTimeout(resolve, 2000)); // Wait 2s
            return sendNotification(mobile, name, messageBody, retryCount + 1);
        }

        if (err.code === 21608) {
            console.error(`Hint: The number ${formattedMobile} is not verified in your Twilio Trial account.`);
        }
    }
}

// Simple in-memory cache for deduplication
const recentlySentTokens = new Set();

// 1. Registration Alert
app.post('/api/send-registration-alert', async (req, res) => {
    const { mobile, name, tokenNumber, department, estimatedWait } = req.body;
    if (!mobile) return res.status(400).json({ error: 'Missing mobile' });

    // Idempotency check
    if (recentlySentTokens.has(tokenNumber)) {
        console.log(`[Duplicate Prevented] Alert already sent for token ${tokenNumber}`);
        return res.json({ success: true, message: 'Duplicate suppressed' });
    }

    // Add to cache
    recentlySentTokens.add(tokenNumber);
    // Remove after 60 seconds
    setTimeout(() => recentlySentTokens.delete(tokenNumber), 60000);

    const msg = `Hello ${name} Your token ${tokenNumber} for ${department} is confirmed. your estimated time to wait is ~${estimatedWait} minutes Thanks!\nThanks for using smart QPD system`;
    await sendNotification(mobile, name, msg);
    res.json({ success: true });
});

// 2. Trigger Proximity Alerts (Optional trigger point)
app.post('/api/trigger-proximity-alerts', async (req, res) => {
    res.json({ success: true, message: 'Proximity check triggered' });
});

// 3. Custom Alert (Proximity Alerts use this)
app.post('/api/send-custom-alert', async (req, res) => {
    const { mobile, message } = req.body;
    if (!mobile || !message) return res.status(400).json({ error: 'Missing data' });
    await sendNotification(mobile, 'Patient', message);
    res.json({ success: true });
});

// Chatbot endpoint
app.post('/api/chat', async (req, res) => {
    const { message, context, language } = req.body;
    try {
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
        const prompt = `You are a helpful hospital assistant. 
        Context: ${JSON.stringify(context)}
        User Language: ${language}
        Question: ${message}
        Provide a concise, helpful answer.`;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        res.json({ reply: response.text() });
    } catch (error) {
        console.error('Chat error:', error);
        res.status(500).json({ error: 'Failed to get AI response' });
    }
});

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});
