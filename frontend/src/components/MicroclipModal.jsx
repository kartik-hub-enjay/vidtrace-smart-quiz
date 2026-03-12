import React, { useState, useEffect, useRef, useCallback } from 'react';
import { X, ExternalLink, WifiOff } from 'lucide-react';

export default function MicroclipModal({ isOpen, question, videoId, onClose }) {
  const modalRef = useRef(null);
  const closeButtonRef = useRef(null);
  const [isLowBandwidth, setIsLowBandwidth] = useState(false);

  // Low-bandwidth detection
  useEffect(() => {
    const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    if (conn && (conn.effectiveType === '2g' || conn.effectiveType === 'slow-2g')) {
      setIsLowBandwidth(true);
    }
  }, []);

  // Focus trap and keyboard handling
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }

      // Focus trap
      if (e.key === 'Tab' && modalRef.current) {
        const focusable = modalRef.current.querySelectorAll(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (e.shiftKey) {
          if (document.activeElement === first) {
            e.preventDefault();
            last.focus();
          }
        } else {
          if (document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    // Focus the close button on open
    if (closeButtonRef.current) {
      closeButtonRef.current.focus();
    }

    // Prevent body scroll
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  if (!isOpen || !question) return null;

  const youtubeEmbedUrl = videoId
    ? `https://www.youtube.com/embed/${videoId}?start=${question.microclipStart}&autoplay=1`
    : null;

  const youtubeWatchUrl = videoId
    ? `https://www.youtube.com/watch?v=${videoId}&t=${question.microclipStart}`
    : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      {/* Overlay */}
      <div className="absolute inset-0 bg-black/70" aria-hidden="true" />

      {/* Modal */}
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-label="Source video clip for question"
        className="relative bg-white rounded-2xl max-w-[640px] w-full max-h-[90vh] overflow-y-auto shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <span className="font-semibold text-text-main">
            Source: {question.timestampLabel}
          </span>
          <button
            ref={closeButtonRef}
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors min-h-[48px] min-w-[48px] flex items-center justify-center"
            aria-label="Close source video modal"
          >
            <X className="w-5 h-5 text-muted" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4">
          {/* Video or Low-bandwidth fallback */}
          {isLowBandwidth ? (
            <div className="bg-accent rounded-xl p-4 mb-4">
              <div className="flex items-center gap-2 mb-2">
                <WifiOff className="w-4 h-4 text-warning" />
                <span className="text-sm font-medium text-warning">Low bandwidth detected</span>
              </div>
              <p className="text-sm text-muted">Video hidden to save data. Read the transcript below.</p>
            </div>
          ) : youtubeEmbedUrl ? (
            <div className="aspect-video rounded-xl overflow-hidden mb-4 bg-black">
              <iframe
                src={youtubeEmbedUrl}
                title="Source video clip"
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          ) : null}

          {/* Transcript text */}
          {question.chunkText && (
            <div className="bg-gray-50 rounded-xl p-3 mb-4">
              <p className="text-sm text-text-main leading-relaxed">
                &ldquo;{question.chunkText}&rdquo;
              </p>
            </div>
          )}

          {/* Watch full video link */}
          {youtubeWatchUrl && (
            <a
              href={youtubeWatchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-sm font-medium text-secondary hover:text-primary transition-colors"
            >
              Watch full video from here
              <ExternalLink className="w-4 h-4" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
