import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Zap, WifiOff, AlertTriangle } from 'lucide-react';
import QuestionCard from '../components/QuestionCard.jsx';
import ProgressBar from '../components/ProgressBar.jsx';
import MicroclipModal from '../components/MicroclipModal.jsx';
import NeuroDiversityToggle from '../components/NeuroDiversityToggle.jsx';
import { useQuizState } from '../hooks/useQuizState.js';
import { useNeuroDiversityMode } from '../hooks/useNeuroDiversityMode.js';

function extractVideoId(url) {
  if (!url) return null;
  const patterns = [
    /youtube\.com\/watch\?v=([a-zA-Z0-9_-]{11})/,
    /youtu\.be\/([a-zA-Z0-9_-]{11})/
  ];
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) return match[1];
  }
  return null;
}

export default function Quiz() {
  const location = useLocation();
  const navigate = useNavigate();
  const { neuroMode, toggleNeuroMode } = useNeuroDiversityMode();

  const [quizData, setQuizData] = useState(null);
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalQuestion, setModalQuestion] = useState(null);
  const sourceButtonRef = useRef(null);

  // Load quiz data from route state or URL hash
  useEffect(() => {
    if (location.state?.quizData) {
      setQuizData(location.state.quizData);
      // Cache quiz for offline
      cacheQuiz(location.state.quizData);
    } else if (window.location.hash) {
      try {
        const hash = window.location.hash.slice(1);
        const decoded = JSON.parse(decodeURIComponent(escape(atob(hash))));
        setQuizData(decoded);
      } catch (err) {
        // Try loading from cache
        loadFromCache();
      }
    } else {
      loadFromCache();
    }
  }, [location]);

  // Offline detection
  useEffect(() => {
    const handleOffline = () => setIsOffline(true);
    const handleOnline = () => setIsOffline(false);
    window.addEventListener('offline', handleOffline);
    window.addEventListener('online', handleOnline);
    return () => {
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online', handleOnline);
    };
  }, []);

  async function cacheQuiz(data) {
    if ('caches' in window && data?.quizId) {
      try {
        const cache = await caches.open('vidtrace-quiz-cache');
        await cache.put(
          `quiz-${data.quizId}`,
          new Response(JSON.stringify(data), {
            headers: { 'Content-Type': 'application/json' }
          })
        );
      } catch (err) {
        // Caching failed silently — quiz still works
      }
    }
  }

  async function loadFromCache() {
    if (!('caches' in window)) return;
    try {
      const cache = await caches.open('vidtrace-quiz-cache');
      const keys = await cache.keys();
      if (keys.length > 0) {
        const response = await cache.match(keys[keys.length - 1]);
        if (response) {
          const data = await response.json();
          setQuizData(data);
        }
      }
    } catch (err) {
      // Cache read failed
    }
  }

  const questions = quizData?.questions || [];
  const { submitAnswer, isSubmitted, getScore, getAnswer, submittedCount } = useQuizState(questions);

  const videoId = useMemo(() => {
    return extractVideoId(quizData?.videoMeta?.sourceUrl);
  }, [quizData]);

  const handleSourceClick = (question, btnRef) => {
    sourceButtonRef.current = btnRef?.current;
    setModalQuestion(question);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setModalQuestion(null);
    // Return focus to source button
    if (sourceButtonRef.current) {
      sourceButtonRef.current.focus();
    }
  };

  const handleFinish = () => {
    const score = getScore();
    navigate('/results', {
      state: {
        quizData,
        score,
        answers: questions.map(q => ({
          questionId: q.questionId,
          questionText: q.questionText,
          type: q.type,
          userAnswer: getAnswer(q.questionId),
          correctAnswer: q.correctAnswer,
          isCorrect: q.type === 'MCQ' ? getAnswer(q.questionId) === q.correctAnswer : true,
          timestampLabel: q.timestampLabel,
          microclipStart: q.microclipStart
        }))
      }
    });
  };

  if (!quizData) {
    return (
      <div className="min-h-screen bg-page-bg flex items-center justify-center">
        <div className="text-center p-8">
          <h1 className="text-2xl font-bold text-primary mb-4">No quiz loaded</h1>
          <p className="text-muted mb-6">Generate a quiz from the home page or try a demo.</p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 bg-secondary text-white px-6 py-3 rounded-xl font-medium hover:bg-primary transition-colors min-h-[48px]"
          >
            <ArrowLeft className="w-4 h-4" />
            Go Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-page-bg">
      {/* Navigation */}
      <nav className="sticky top-0 z-40 bg-white/90 backdrop-blur-sm border-b border-gray-200 px-4 py-3">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link to="/" className="flex items-center gap-1 text-sm text-muted hover:text-primary transition-colors min-h-[48px]" aria-label="Go back to home">
              <ArrowLeft className="w-4 h-4" />
              Home
            </Link>
            <div className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-secondary" />
              <span className="font-bold text-primary">VidTrace</span>
            </div>
          </div>
          <NeuroDiversityToggle neuroMode={neuroMode} onToggle={toggleNeuroMode} />
        </div>
      </nav>

      {/* Offline Banner */}
      {isOffline && (
        <div className="bg-warning/10 border-b border-warning/30 px-4 py-2 text-center">
          <div className="flex items-center justify-center gap-2 text-sm text-warning font-medium">
            <WifiOff className="w-4 h-4" />
            You&apos;re offline — showing cached quiz
          </div>
        </div>
      )}

      {/* Low Quality Fallback Banner */}
      {quizData.lowQualityFallback && (
        <div className="bg-warning/10 border-b border-warning/30 px-4 py-2 text-center">
          <div className="flex items-center justify-center gap-2 text-sm text-warning font-medium">
            <AlertTriangle className="w-4 h-4" />
            AI generation was limited. Questions may be simplified.
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-4 py-6">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Left: Video */}
          <div className="lg:w-1/2">
            <div className="sticky top-20">
              {videoId && (
                <div className="aspect-video rounded-2xl overflow-hidden bg-black shadow-lg mb-3">
                  <iframe
                    src={`https://www.youtube.com/embed/${videoId}`}
                    title={quizData.videoMeta?.title || 'Video'}
                    className="w-full h-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              )}
              <h2 className="text-lg font-semibold text-text-main mb-1">
                {quizData.videoMeta?.title || 'Quiz'}
              </h2>
              {videoId && (
                <a
                  href={`https://www.youtube.com/watch?v=${videoId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-secondary hover:text-primary transition-colors"
                >
                  Watch full video ↗
                </a>
              )}
            </div>
          </div>

          {/* Right: Questions */}
          <div className="lg:w-1/2">
            <ProgressBar current={submittedCount} total={questions.length} />

            {questions.map((question) => (
              <QuestionCard
                key={question.questionId}
                question={question}
                isSubmitted={isSubmitted(question.questionId)}
                onSubmit={submitAnswer}
                onSourceClick={handleSourceClick}
                neuroMode={neuroMode}
              />
            ))}

            {/* Finish Button */}
            {submittedCount === questions.length && questions.length > 0 && (
              <button
                onClick={handleFinish}
                className="w-full bg-success text-white font-semibold py-3 px-6 rounded-xl hover:bg-success/90 transition-colors mt-4 min-h-[48px]"
              >
                View Results
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Microclip Modal */}
      <MicroclipModal
        isOpen={modalOpen}
        question={modalQuestion}
        videoId={videoId}
        onClose={handleCloseModal}
      />
    </div>
  );
}
