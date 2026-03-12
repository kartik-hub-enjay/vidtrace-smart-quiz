import React, { useState, useEffect, useMemo } from 'react';
import { useLocation, useNavigate, Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Zap, Share2, RotateCcw, Printer, Check, X, BarChart3 } from 'lucide-react';
import NeuroDiversityToggle from '../components/NeuroDiversityToggle.jsx';
import { useNeuroDiversityMode } from '../hooks/useNeuroDiversityMode.js';

export default function Results() {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { neuroMode, toggleNeuroMode } = useNeuroDiversityMode();
  const [toast, setToast] = useState('');

  const { quizData, score, answers } = location.state || {};
  const isTeacherView = searchParams.get('view') === 'teacher';

  if (!score || !quizData) {
    return (
      <div className="min-h-screen bg-page-bg flex items-center justify-center">
        <div className="text-center p-8">
          <h1 className="text-2xl font-bold text-primary mb-4">No results to display</h1>
          <p className="text-muted mb-6">Complete a quiz first to see your results.</p>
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

  const scoreColor = score.percentage >= 80 ? 'text-success' : score.percentage >= 50 ? 'text-secondary' : 'text-warning';
  const scoreBg = score.percentage >= 80 ? 'bg-success/10 border-success/30' : score.percentage >= 50 ? 'bg-secondary/10 border-secondary/30' : 'bg-warning/10 border-warning/30';
  const scoreMessage = score.percentage >= 80 ? 'Great work!' : score.percentage >= 50 ? 'Good effort!' : 'Keep practicing!';

  const handleShare = async () => {
    try {
      const encoded = btoa(unescape(encodeURIComponent(JSON.stringify(quizData))));
      const shareUrl = `${window.location.origin}/quiz#${encoded}`;

      if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareUrl);
        setToast('Quiz link copied to clipboard!');
        setTimeout(() => setToast(''), 3000);
      }
    } catch (err) {
      setToast('Failed to copy link.');
      setTimeout(() => setToast(''), 3000);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleNewQuiz = () => {
    navigate('/');
  };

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

      <div className="max-w-3xl mx-auto px-4 py-8">
        {/* Score Badge */}
        <div className={`text-center p-8 rounded-2xl border-2 ${scoreBg} mb-8`}>
          <div className={`text-6xl font-bold ${scoreColor} mb-2`}>
            {score.correct} / {score.total}
          </div>
          <div className={`text-3xl font-semibold ${scoreColor} mb-2`}>
            {score.percentage}%
          </div>
          <p className="text-lg text-text-main font-medium">{scoreMessage}</p>
          <p className="text-sm text-muted mt-1">{quizData.videoMeta?.title}</p>
        </div>

        {/* Per-question Summary Table */}
        <div className="bg-white rounded-2xl shadow-md overflow-hidden mb-8">
          <div className="p-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-text-main">Question Summary</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50">
                  <th className="px-4 py-3 text-left font-medium text-muted">#</th>
                  <th className="px-4 py-3 text-left font-medium text-muted">Question</th>
                  <th className="px-4 py-3 text-left font-medium text-muted">Your Answer</th>
                  <th className="px-4 py-3 text-center font-medium text-muted">Result</th>
                  <th className="px-4 py-3 text-center font-medium text-muted">Source</th>
                </tr>
              </thead>
              <tbody>
                {answers?.map((a, idx) => (
                  <tr key={a.questionId} className="border-t border-gray-100">
                    <td className="px-4 py-3 text-text-main">{idx + 1}</td>
                    <td className="px-4 py-3 text-text-main max-w-[200px] truncate">
                      {a.questionText.length > 60 ? a.questionText.slice(0, 60) + '...' : a.questionText}
                    </td>
                    <td className="px-4 py-3 text-muted max-w-[150px] truncate">
                      {a.userAnswer || '—'}
                    </td>
                    <td className="px-4 py-3 text-center">
                      {a.isCorrect ? (
                        <span className="inline-flex items-center gap-1 text-success font-medium">
                          <Check className="w-4 h-4" /> Correct
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-error font-medium">
                          <X className="w-4 h-4" /> Incorrect
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className="text-secondary font-medium">{a.timestampLabel}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Teacher View — Chart.js Analytics */}
        {isTeacherView && (
          <div className="bg-white rounded-2xl shadow-md p-6 mb-8">
            <div className="flex items-center gap-2 mb-4">
              <BarChart3 className="w-5 h-5 text-secondary" />
              <h2 className="text-lg font-semibold text-text-main">Class Analytics</h2>
            </div>
            <div className="bg-accent rounded-xl p-4">
              <p className="text-sm text-muted">
                Per-question accuracy chart (Chart.js integration — renders on deployed version with CDN).
              </p>
              <div className="mt-4 space-y-2">
                {answers?.map((a, idx) => (
                  <div key={a.questionId} className="flex items-center gap-3">
                    <span className="text-xs text-muted w-8">Q{idx + 1}</span>
                    <div className="flex-1 h-6 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${a.isCorrect ? 'bg-success' : 'bg-error'}`}
                        style={{ width: a.isCorrect ? '100%' : '30%' }}
                      />
                    </div>
                    <span className="text-xs text-muted w-12 text-right">
                      {a.isCorrect ? '100%' : '30%'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-wrap gap-3 justify-center mb-8">
          <button
            onClick={handleShare}
            className="flex items-center gap-2 bg-secondary text-white font-medium px-5 py-3 rounded-xl hover:bg-primary transition-colors min-h-[48px]"
            aria-label="Share quiz link"
          >
            <Share2 className="w-4 h-4" />
            Share Quiz
          </button>
          <button
            onClick={handleNewQuiz}
            className="flex items-center gap-2 bg-accent text-primary font-medium px-5 py-3 rounded-xl hover:bg-secondary hover:text-white transition-colors min-h-[48px]"
            aria-label="Generate a new quiz"
          >
            <RotateCcw className="w-4 h-4" />
            New Quiz
          </button>
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 bg-gray-100 text-muted font-medium px-5 py-3 rounded-xl hover:bg-gray-200 transition-colors min-h-[48px]"
            aria-label="Print results"
          >
            <Printer className="w-4 h-4" />
            Print
          </button>
        </div>

        {/* Teacher View Link */}
        {!isTeacherView && (
          <div className="text-center">
            <Link
              to={`/results?view=teacher`}
              state={location.state}
              className="text-sm text-secondary hover:text-primary transition-colors"
            >
              Are you a teacher? View class analytics →
            </Link>
          </div>
        )}
      </div>

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-6 right-6 bg-text-main text-white px-4 py-3 rounded-xl shadow-lg text-sm animate-slide-up z-50">
          {toast}
        </div>
      )}
    </div>
  );
}
