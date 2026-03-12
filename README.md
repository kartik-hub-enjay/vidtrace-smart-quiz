# VidTrace: Smart-Quiz ⚡

**Turn any YouTube educational video into a timestamped, accessibility-first quiz in one click** — built for neurodivergent and low-resource learners worldwide.

VidTrace auto-generates quiz questions from any YouTube video, linking each question to the exact timestamp where the answer is explained. With built-in Neurodiversity Mode (simplified text, OpenDyslexic font, text-to-speech), offline PWA support, and a 100% free tech stack, VidTrace makes active learning accessible to everyone.

## Live Demo

> **[Deploy URL placeholder]**

## Setup Instructions

1. **Clone the repository**
   ```bash
   git clone https://github.com/YOUR_USERNAME/vidtrace-smart-quiz.git
   cd vidtrace-smart-quiz
   ```

2. **Install frontend dependencies**
   ```bash
   cd frontend
   npm install
   ```

3. **Configure environment variables**
   Copy `.env.local` to the project root and add your API keys:
   ```bash
   cp .env.local.example .env.local
   ```

4. **Run the development server**
   ```bash
   cd frontend
   npm run dev
   ```

5. **Install Python dependencies (for concept extraction)**
   ```bash
   pip install keybert sentence-transformers
   ```

## Environment Variables

| Variable | Where to Get It | Free? |
|---|---|---|
| `GEMINI_API_KEY` | [aistudio.google.com](https://aistudio.google.com) → Get API Key | ✅ Yes, no CC |
| `GROQ_API_KEY` | [console.groq.com](https://console.groq.com) → API Keys | ✅ Yes, no CC |
| `HF_API_KEY` | [huggingface.co/settings/tokens](https://huggingface.co/settings/tokens) | ✅ Yes, no CC |

## Tech Stack

- **Frontend:** React 18 + Vite 5 + Tailwind CSS 3
- **Backend:** Node.js Serverless (Vercel Functions)
- **AI:** Google Gemini 1.5 Flash (primary) + Groq llama3-8b (fallback)
- **NLP:** KeyBERT + sentence-transformers
- **Transcription:** yt-dlp + Hugging Face Whisper
- **PWA:** Workbox 7 (offline-first)
- **TTS:** Web Speech API (browser native)
- **Deployment:** Vercel (free Hobby tier)

## Features

- ⚡ One-click quiz generation from YouTube URLs
- 🎯 Every question linked to exact video timestamp
- ♿ Neurodiversity Mode (OpenDyslexic, TTS, simplified text)
- 📱 PWA — installable, works offline
- 📊 Per-question analytics for teachers
- 🔗 Shareable quiz links
- 🌐 Low-bandwidth detection and fallback
- 🔒 Privacy-first — no accounts required

## License

MIT
