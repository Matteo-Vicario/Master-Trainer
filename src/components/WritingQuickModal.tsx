import React, { useEffect } from 'react';
import { PenTool, X } from 'lucide-react';
import type { AppLanguage, AudioSpeed, WritingTargetItem } from '../types';
import { TianzigeWritingCanvas } from './TianzigeWritingCanvas';

interface WritingQuickModalProps {
  target: WritingTargetItem | null;
  lang: AppLanguage;
  audioSpeed: AudioSpeed;
  toneColors: boolean;
  practicedChars: string[];
  onClose: () => void;
  onCharCompleted: (char: string) => void;
}

export const WritingQuickModal: React.FC<WritingQuickModalProps> = ({
  target,
  lang,
  audioSpeed,
  toneColors,
  practicedChars,
  onClose,
  onCharCompleted,
}) => {
  const isEn = lang === 'en';

  useEffect(() => {
    if (!target) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [target, onClose]);

  if (!target) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-4 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={isEn ? 'Character Writing Practice' : 'Pratica Scrittura Caratteri'}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-[var(--border)] bg-white p-4 sm:p-5 shadow-xl max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-[var(--border)]/70">
          <div className="flex items-center gap-2 text-xs font-extrabold text-[var(--slate-teal-dark)]">
            <PenTool className="h-4 w-4" />
            <span>{isEn ? 'Tianzige Writing Pad' : 'Lavagna Scrittura · Griglia Tianzige'}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="h-9 w-9 rounded-lg border border-[var(--border)] bg-[var(--bg-cream)] text-[var(--ink)] hover:bg-[var(--bg-sand)] flex items-center justify-center cursor-pointer"
            aria-label={isEn ? 'Close' : 'Chiudi'}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <TianzigeWritingCanvas
          target={target}
          lang={lang}
          audioSpeed={audioSpeed}
          toneColors={toneColors}
          practicedChars={practicedChars}
          compact
          onCharCompleted={onCharCompleted}
        />
      </div>
    </div>
  );
};
