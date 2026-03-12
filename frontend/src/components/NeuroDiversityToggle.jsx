import React from 'react';
import { Accessibility } from 'lucide-react';

export default function NeuroDiversityToggle({ neuroMode, onToggle }) {
  return (
    <button
      onClick={onToggle}
      role="switch"
      aria-checked={neuroMode}
      aria-label="Toggle Neurodiversity Mode"
      className={`flex items-center gap-2 px-3 py-2 rounded-full text-sm font-medium transition-all min-h-[48px] ${
        neuroMode
          ? 'bg-neuro-bg text-primary border-2 border-primary'
          : 'bg-gray-100 text-muted border-2 border-transparent hover:bg-gray-200'
      }`}
    >
      <Accessibility className="w-4 h-4" />
      <span className="hidden sm:inline">
        {neuroMode ? 'Accessibility Mode' : 'Standard'}
      </span>
      <div className={`w-8 h-5 rounded-full relative transition-colors ${
        neuroMode ? 'bg-primary' : 'bg-gray-300'
      }`}>
        <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform ${
          neuroMode ? 'translate-x-3.5' : 'translate-x-0.5'
        }`} />
      </div>
    </button>
  );
}
