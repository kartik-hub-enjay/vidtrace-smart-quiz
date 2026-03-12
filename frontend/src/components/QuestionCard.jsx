import React, { useState, useEffect, useRef } from 'react';
import { Play, Check, X, Volume2, VolumeX } from 'lucide-react';

export default function QuestionCard({ question, isSubmitted, onSubmit, onSourceClick, neuroMode }) {
  const [selectedOption, setSelectedOption] = useState('');
  const [saqAnswer, setSaqAnswer] = useState('');
  const [ttsUnavailable, setTtsUnavailable] = useState(false);
  const sourceButtonRef = useRef(null);

  // TTS in Neurodiversity Mode
  useEffect(() => {
    if (!neuroMode) return;

    if (!('speechSynthesis' in window)) {
      setTtsUnavailable(true);
      return;
    }

    window.speechSynthesis.cancel();
    const text = question.simplifiedText || question.questionText;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.85;
    window.speechSynthesis.speak(utterance);

    return () => {
      window.speechSynthesis.cancel();
    };
  }, [neuroMode, question.questionId]);

  const displayText = neuroMode ? (question.simplifiedText || question.questionText) : question.questionText;
  const isCorrect = isSubmitted && (
    question.type === 'MCQ'
      ? selectedOption === question.correctAnswer
      : saqAnswer.trim().length > 0
  );

  const handleSubmit = () => {
    if (question.type === 'MCQ' && !selectedOption) return;
    if (question.type === 'SAQ' && !saqAnswer.trim()) return;
    onSubmit(question.questionId, question.type === 'MCQ' ? selectedOption : saqAnswer.trim());
  };

  const handleSourceClick = () => {
    onSourceClick(question, sourceButtonRef);
  };

  return (
    <div className={`bg-white rounded-2xl shadow-md p-5 mb-4 transition-all ${
      isSubmitted ? (isCorrect ? 'ring-2 ring-success/30' : 'ring-2 ring-error/30') : ''
    }`}>
      {/* Question Header */}
      <div className="flex items-start justify-between gap-3 mb-4">
        <div>
          <span className="inline-block text-xs font-medium text-white bg-secondary px-2 py-0.5 rounded-full mb-2">
            {question.type}
          </span>
          <p className="text-base font-medium text-text-main leading-relaxed">
            {displayText}
          </p>
        </div>
      </div>

      {/* TTS Unavailable Badge */}
      {neuroMode && ttsUnavailable && (
        <div className="flex items-center gap-1.5 text-xs text-muted bg-gray-100 rounded-lg px-2 py-1 mb-3 w-fit">
          <VolumeX className="w-3.5 h-3.5" />
          <span>Audio unavailable on this browser</span>
        </div>
      )}

      {/* MCQ Options */}
      {question.type === 'MCQ' && (
        <div className="space-y-2 mb-4">
          {question.options.map((option, idx) => (
            <label
              key={idx}
              className={`flex items-center gap-3 p-3 rounded-xl border-2 cursor-pointer transition-all min-h-[48px] ${
                isSubmitted
                  ? option === question.correctAnswer
                    ? 'border-success bg-success/5'
                    : option === selectedOption
                      ? 'border-error bg-error/5'
                      : 'border-gray-200'
                  : selectedOption === option
                    ? 'border-secondary bg-secondary/5'
                    : 'border-gray-200 hover:border-secondary/50'
              } ${isSubmitted ? 'pointer-events-none' : ''}`}
            >
              <input
                type="radio"
                name={`q-${question.questionId}`}
                value={option}
                checked={selectedOption === option}
                onChange={(e) => setSelectedOption(e.target.value)}
                disabled={isSubmitted}
                className="sr-only"
                aria-label={option}
              />
              <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                isSubmitted && option === question.correctAnswer
                  ? 'border-success bg-success'
                  : isSubmitted && option === selectedOption
                    ? 'border-error bg-error'
                    : selectedOption === option
                      ? 'border-secondary bg-secondary'
                      : 'border-gray-300'
              }`}>
                {(selectedOption === option || (isSubmitted && option === question.correctAnswer)) && (
                  <div className="w-2 h-2 bg-white rounded-full" />
                )}
              </div>
              <span className="text-sm text-text-main">{option}</span>
            </label>
          ))}
        </div>
      )}

      {/* SAQ Input */}
      {question.type === 'SAQ' && (
        <div className="mb-4">
          <label htmlFor={`saq-${question.questionId}`} className="sr-only">
            Your answer for: {displayText}
          </label>
          <textarea
            id={`saq-${question.questionId}`}
            rows={3}
            value={saqAnswer}
            onChange={(e) => setSaqAnswer(e.target.value)}
            placeholder="Type your answer here..."
            disabled={isSubmitted}
            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl text-sm outline-none focus:border-secondary transition-colors resize-none disabled:bg-gray-50 min-h-[48px]"
          />
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex items-center gap-3 flex-wrap">
        <button
          ref={sourceButtonRef}
          onClick={handleSourceClick}
          className="flex items-center gap-1.5 text-sm font-medium text-secondary hover:text-primary transition-colors px-3 py-2 rounded-lg hover:bg-accent min-h-[48px]"
          aria-label={`View source for question at timestamp ${question.timestampLabel}`}
        >
          <Play className="w-4 h-4" />
          Source {question.timestampLabel}
        </button>

        {!isSubmitted && (
          <button
            onClick={handleSubmit}
            disabled={question.type === 'MCQ' ? !selectedOption : !saqAnswer.trim()}
            className="ml-auto bg-secondary text-white font-medium px-5 py-2 rounded-lg hover:bg-primary transition-colors disabled:opacity-50 disabled:cursor-not-allowed min-h-[48px]"
            aria-label="Submit answer"
          >
            Submit
          </button>
        )}
      </div>

      {/* Feedback */}
      {isSubmitted && (
        <div className={`mt-4 p-3 rounded-xl ${isCorrect ? 'bg-success/10' : 'bg-error/10'}`}>
          <div className="flex items-center gap-2 mb-1">
            {isCorrect ? (
              <>
                <Check className="w-4 h-4 text-success" />
                <span className="text-sm font-semibold text-success">Correct!</span>
              </>
            ) : (
              <>
                <X className="w-4 h-4 text-error" />
                <span className="text-sm font-semibold text-error">Incorrect</span>
              </>
            )}
          </div>
          {question.type === 'MCQ' && !isCorrect && (
            <p className="text-xs text-muted mb-1">
              Correct answer: {question.correctAnswer}
            </p>
          )}
          <p className="text-sm text-text-main">{question.explanation}</p>
        </div>
      )}
    </div>
  );
}