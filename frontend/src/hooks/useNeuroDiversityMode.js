import { useState, useEffect } from 'react';

export function useNeuroDiversityMode() {
  const [neuroMode, setNeuroMode] = useState(false);

  // Restore preference on mount
  useEffect(() => {
    const stored = localStorage.getItem('vid_neuro_mode');
    if (stored === 'true') {
      setNeuroMode(true);
      applyNeuroMode(true);
    }
  }, []);

  function applyNeuroMode(enabled) {
    if (enabled) {
      // Inject OpenDyslexic font
      if (!document.getElementById('opendyslexic-link')) {
        const link = document.createElement('link');
        link.id = 'opendyslexic-link';
        link.rel = 'stylesheet';
        link.href = 'https://fonts.cdnfonts.com/css/opendyslexic3';
        document.head.appendChild(link);
      }
      document.body.classList.add('neuro-mode');
    } else {
      document.body.classList.remove('neuro-mode');
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    }
  }

  function toggleNeuroMode() {
    const next = !neuroMode;
    setNeuroMode(next);
    applyNeuroMode(next);
    localStorage.setItem('vid_neuro_mode', String(next));
  }

  return { neuroMode, toggleNeuroMode };
}
