# 🚀 Deployment Guide for Smart QPD System

This guide provides step-by-step instructions to deploy the Smart OPD Queue System. The system consists of two parts:
1.  **Backend**: A Node.js Express server (Handles SMS/WhatsApp alerts, AI Chat, and Cron jobs).
2.  **Frontend**: A React + Vite application (User Interface).

---

## 📋 Prerequisites

Before you begin, ensure you have accounts for:
-   **GitHub** (To host your code).
-   **Render** (Recommended for Backend) or Railway/Heroku.
-   **Vercel** (Recommended for Frontend) or Netlify.
-   **Twilio** (For SMS/WhatsApp credentials).
-   **Google Gemini** (API Key for AI).

---

## 🛠️ Step 1: Prepare Your Code

1.  **Push your code to GitHub**.
    Make sure your project structure in the repository looks like this:
    ```
    / (root)
    ├── backend/
    │   ├── package.json
    │   ├── server.js
    │   └── ...
    └── frontend/
        └── queue-buddy/
            ├── package.json
            ├── vite.config.ts
            └── ...
    ```

---

## 🖥️ Step 2: Deploy Backend (Render.com)

We will deploy the Node.js backend first because we need its URL for the frontend configuration.

1.  **Log in to [Render.com](https://render.com/)**.
2.  Click **New +** -> **Web Service**.
3.  Connect your GitHub repository.
4.  **Configure the Service**:
    *   **Name**: `queue-buddy-backend` (or similar).
    *   **Root Directory**: `backend` (⚠️ Important: Do not leave this empty).
    *   **Runtime**: Node.    *   **Build Command**: `npm install`.
    *   **Start Command**: `node server.js`.
5.  **Environment Variables**:
    Scroll down to "Environment Variables" and add the following keys from your local `.env` file:
    *   `GEMINI_API_KEY`: `your_gemini_key`
    *   `TWILIO_ACCOUNT_SID`: `your_twilio_sid`
    *   `TWILIO_AUTH_TOKEN`: `your_twilio_auth_token`
    *   `TWILIO_PHONE_NUMBER`: `your_twilio_phone`
    *   `TWILIO_WHATSAPP_NUMBER`: `your_twilio_whatsapp_number`
    *   `PORT`: `3000` (Optional, Render sets `PORT` automatically).

6.  Click **Create Web Service**.
7.  Wait for the deployment to finish. **Copy the URL** provided by Render (e.g., `https://queue-buddy-backend.onrender.com`). You will need this for the frontend.

---

## 🌐 Step 3: Deploy Frontend (Vercel)

1.  **Log in to [Vercel](https://vercel.com/)**.
2.  Click **Add New...** -> **Project**.
3.  Import your GitHub repository.
4.  **Configure the Project**:
    *   **Framework Preset**: Vite.
    *   **Root Directory**: Click "Edit" and select `frontend/queue-buddy`.
5.  **Environment Variables**:
    Add the following variables:
    *   `VITE_BACKEND_URL`: Paste the **Backend URL** from Step 2 (Result should look like `https://queue-buddy-backend.onrender.com`).
    *   `VITE_OPENROUTER_API_KEY`: Your OpenRouter Key (if using it).
    *   `VITE_GEMINI_API_KEY`: Your Google Gemini API Key.
6.  Click **Deploy**.

---

## 🔒 Step 4: Final Configuration

### 1. Update Firebase Authorized Domains
Since your frontend is now hosted on a public domain (e.g., `queue-buddy.vercel.app`), you need to allow this domain in Firebase.
1.  Go to the [Firebase Console](https://console.firebase.google.com/).
2.  Select your project (`smart-queue-opd`).
3.  Go to **Authentication** -> **Settings** -> **Authorized Domains**.
4.  Click **Add Domain** and enter your Vercel domain (e.g., `your-app.vercel.app`).

### 2. Verify CORS (Optional)
Currently, the backend allows all origins (`cors()`). If you want to secure it further:
1.  Open `backend/server.js`.
2.  Change `app.use(cors());` to:
    ```javascript
    app.use(cors({
        origin: 'https://your-frontend-app.vercel.app' // Replace with your actual frontend URL
    }));
    ```
3.  Commit and push the change. Render will auto-deploy the update.

---

## ✅ Step 5: Verification Checklist

1.  **Visit your Vercel URL**.
2.  **Try the Chatbot**: Ensure it responds (verifies `VITE_GEMINI_API_KEY` or `VITE_OPENROUTER_API_KEY`).
3.  **Register a Patient**: Go through the registration flow.
4.  **Check Alerts**: Ensure the backend sends an SMS/WhatsApp to the provided number (verifies `VITE_BACKEND_URL` connection and Twilio credentials).

---

## 🆘 Troubleshooting

*   **Backend Health Check**: Visit `https://your-backend.onrender.com`. You should see `Cannot GET /` (or create a root route `/` in `server.js` that returns "Server is running" to easily check).
*   **Twilio Errors**: Check the "Logs" tab in the Render dashboard to see if Twilio is failing (e.g., Trial number restrictions).
*   **Frontend Network Errors**: Open Browser Developer Tools (F12) -> Console. If you see "Network Error" or "Connection Refused", double-check the `VITE_BACKEND_URL` variable in Vercel settings (ensure no trailing slash issues).
