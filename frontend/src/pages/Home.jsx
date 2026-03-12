import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Zap, Link2, Brain, Wifi, Play, CheckCircle, XCircle, Loader2, BookOpen, Monitor, Globe } from 'lucide-react';
import { DEMO_VIDEOS } from '../data/demoVideos.js';
import NeuroDiversityToggle from '../components/NeuroDiversityToggle.jsx';
import { useNeuroDiversityMode } from '../hooks/useNeuroDiversityMode.js';

const YOUTUBE_REGEX = /^(https?:\/\/)?(www\.)?(youtube\.com\/watch\?v=|youtu\.be\/)[a-zA-Z0-9_-]{11}/;

const ERROR_MESSAGES = {
  CAPTION_FETCH_FAILED: 'Could not fetch captions. Try pasting the transcript manually.',
  TRANSCRIPTION_FAILED: 'Audio transcription failed. The video may have unclear audio.',
  VIDEO_TOO_SHORT: 'Video must be at least 30 seconds long.',
  VIDEO_TOO_LONG: 'Video must be under 60 minutes for the free tier.',
  QG_FAILED: 'Question generation failed. Please try again in a moment.',
  VALIDATION_ERROR: 'Invalid URL. Please check and try again.',
  PRIVATE_VIDEO: 'This video is private. Please use a public YouTube video.',
  RATE_LIMITED: 'Too many requests. Please try again in an hour.',
  MISSING_CONFIG: 'Server configuration error. Please try again later.'
};

const PROGRESS_STAGES = [
  { key: 'fetching', label: 'Fetching captions...' },
  { key: 'extracting', label: 'Extracting concepts...' },
  { key: 'generating', label: 'Generating questions...' }
];

export default function Home() {
  const navigate = useNavigate();
  const { neuroMode, toggleNeuroMode } = useNeuroDiversityMode();
  const [url, setUrl] = useState('');
  const [isValid, setIsValid] = useState(null);
  const [loading, setLoading] = useState(false);
  const [progressStage, setProgressStage] = useState(0);
  const [error, setError] = useState('');

  const validateUrl = useCallback((value) => {
    if (!value.trim()) {
      setIsValid(null);
      return;
    }
    setIsValid(YOUTUBE_REGEX.test(value));
  }, []);

  const handleUrlChange = (e) => {
    const value = e.target.value;
    setUrl(value);
    validateUrl(value);
    setError('');
  };

  const handleGenerate = async () => {
    if (!isValid || loading) return;

    setLoading(true);
    setError('');
    setProgressStage(0);

    try {
      setProgressStage(0);
      const progressTimer1 = setTimeout(() => setProgressStage(1), 3000);
      const progressTimer2 = setTimeout(() => setProgressStage(2), 7000);

      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: url.trim() })
      });

      clearTimeout(progressTimer1);
      clearTimeout(progressTimer2);

      const data = await response.json();

      if (!response.ok) {
        const msg = ERROR_MESSAGES[data.errorCode] || data.error || 'Something went wrong. Please try again.';
        setError(msg);
        setLoading(false);
        return;
      }

      navigate('/quiz', { state: { quizData: data } });
    } catch (err) {
      setError('Network error. Please check your connection and try again.');
      setLoading(false);
    }
  };

  const handleDemoClick = (demo) => {
    navigate('/quiz', { state: { quizData: demo.quizJson } });
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && isValid && !loading) {
      handleGenerate();
    }
  };

  return (
    <div className="min-h-screen bg-page-bg">
      {/* Navigation */}
      <nav className="sticky top-0 z-40 bg-white/90 backdrop-blur-sm border-b border-gray-200 px-4 py-3">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Zap className="w-6 h-6 text-secondary" />
            <span className="text-xl font-bold text-primary">VidTrace</span>
          </div>
          <NeuroDiversityToggle neuroMode={neuroMode} onToggle={toggleNeuroMode} />
        </div>
      </nav>

      {/* Hero */}
      <section className="px-4 pt-16 pb-12 text-center">
        <h1 className="text-4xl md:text-5xl font-bold text-primary mb-4 leading-tight">
          Turn any lecture into a quiz — instantly.
        </h1>
        <p className="text-lg text-muted max-w-2xl mx-auto">
          Timestamped. Accessible. Works offline.
        </p>
      </section>

      {/* URL Input Section */}
      <section className="px-4 pb-12 max-w-2xl mx-auto">
        <div className="bg-white rounded-2xl shadow-lg p-6 md:p-8">
          <label htmlFor="youtube-url" className="block text-sm font-medium text-text-main mb-2">
            Paste a YouTube URL
          </label>
          <div className="relative">
            <input
              id="youtube-url"
              type="url"
              value={url}
              onChange={handleUrlChange}
              onKeyDown={handleKeyDown}
              placeholder="https://www.youtube.com/watch?v=..."
              className={`w-full px-4 py-3 pr-12 text-base border-2 rounded-xl outline-none transition-colors min-h-[48px] ${
                isValid === null ? 'border-gray-300 focus:border-secondary' :
                isValid ? 'border-success' : 'border-error'
              }`}
              disabled={loading}
              aria-describedby="url-validation-msg"
            />
            <div className="absolute right-3 top-1/2 -translate-y-1/2">
              {isValid === true && <CheckCircle className="w-5 h-5 text-success" />}
              {isValid === false && <XCircle className="w-5 h-5 text-error" />}
            </div>
          </div>
          {isValid === false && (
            <p id="url-validation-msg" className="text-sm text-error mt-1">
              Please enter a valid YouTube URL.
            </p>
          )}

          <button
            onClick={handleGenerate}
            disabled={!isValid || loading}
            className="w-full mt-4 bg-secondary text-white font-semibold py-3 px-6 rounded-xl hover:bg-primary transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 min-h-[48px]"
            aria-label="Generate Quiz from YouTube URL"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Play className="w-5 h-5" />
                Generate Quiz
              </>
            )}
          </button>

          {/* Progress Stages */}
          {loading && (
            <div className="mt-4 space-y-2">
              {PROGRESS_STAGES.map((stage, i) => (
                <div key={stage.key} className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-full transition-colors ${
                    i < progressStage ? 'bg-success' :
                    i === progressStage ? 'bg-secondary animate-pulse' :
                    'bg-gray-300'
                  }`} />
                  <span className={`text-sm ${
                    i <= progressStage ? 'text-text-main' : 'text-muted'
                  }`}>
                    {stage.label}
                  </span>
                  {i < progressStage && <CheckCircle className="w-4 h-4 text-success" />}
                </div>
              ))}
            </div>
          )}

          {/* Error Banner */}
          {error && (
            <div className="mt-4 bg-red-50 border border-error/30 text-error rounded-xl p-3 text-sm" role="alert">
              {error}
            </div>
          )}
        </div>
      </section>

      {/* Demo Section */}
      <section className="px-4 pb-16 max-w-6xl mx-auto">
        <h2 className="text-2xl font-bold text-primary text-center mb-8">Try a demo</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {DEMO_VIDEOS.map((demo) => (
            <div key={demo.id} className="bg-white rounded-2xl shadow-md overflow-hidden hover:shadow-lg transition-shadow">
              <div className="aspect-video bg-accent flex items-center justify-center">
                <div className="text-center">
                  <BookOpen className="w-12 h-12 text-secondary mx-auto mb-2" />
                  <span className="text-sm font-medium text-primary">{demo.subject}</span>
                </div>
              </div>
              <div className="p-4">
                <h3 className="font-semibold text-text-main mb-1">{demo.title}</h3>
                <p className="text-sm text-muted mb-4">{demo.description}</p>
                <button
                  onClick={() => handleDemoClick(demo)}
                  className="w-full bg-accent text-primary font-medium py-2 px-4 rounded-lg hover:bg-secondary hover:text-white transition-colors min-h-[48px]"
                  aria-label={`Try demo quiz for ${demo.title}`}
                >
                  Try Demo
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section className="px-4 pb-16 max-w-4xl mx-auto">
        <h2 className="text-2xl font-bold text-primary text-center mb-8">How it works</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="text-center">
            <div className="w-16 h-16 bg-accent rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Link2 className="w-8 h-8 text-secondary" />
            </div>
            <h3 className="font-semibold text-text-main mb-2">1. Paste URL</h3>
            <p className="text-sm text-muted">Drop any YouTube lecture link</p>
          </div>
          <div className="text-center">
            <div className="w-16 h-16 bg-accent rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Brain className="w-8 h-8 text-secondary" />
            </div>
            <h3 className="font-semibold text-text-main mb-2">2. AI Generates</h3>
            <p className="text-sm text-muted">Questions linked to exact timestamps</p>
          </div>
          <div className="text-center">
            <div className="w-16 h-16 bg-accent rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Monitor className="w-8 h-8 text-secondary" />
            </div>
            <h3 className="font-semibold text-text-main mb-2">3. Learn Actively</h3>
            <p className="text-sm text-muted">Take the quiz, click Source to rewatch</p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 py-6 px-4 text-center">
        <div className="flex items-center justify-center gap-2 text-muted text-sm">
          <Globe className="w-4 h-4" />
          <span>Free. No account. Privacy first.</span>
        </div>
      </footer>
    </div>
  );
}
