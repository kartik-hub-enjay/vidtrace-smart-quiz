/**
 * Local Express server wrapping the Vercel serverless function.
 * Loads .env.local and serves POST /api/generate on port 3000.
 */

const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '..', '.env.local') });

const express = require('express');
const cors = require('cors');
const handler = require('./generate.js');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({ limit: '1mb' }));

// Health check
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    keys: {
      gemini: !!process.env.GEMINI_API_KEY,
      groq: !!process.env.GROQ_API_KEY,
      hf: !!process.env.HF_API_KEY,
    }
  });
});

// Main quiz generation endpoint
app.post('/api/generate', (req, res) => handler(req, res));

app.listen(PORT, () => {
  console.log(`[VidTrace API] Running on http://localhost:${PORT}`);
  console.log(`[VidTrace API] Keys loaded — Gemini: ${!!process.env.GEMINI_API_KEY}, Groq: ${!!process.env.GROQ_API_KEY}, HF: ${!!process.env.HF_API_KEY}`);
});
