import React, { useState } from 'react';
import { Download, Share, WifiOff, X } from 'lucide-react';
import type { AppLanguage } from '../types';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  lang: AppLanguage;
  compact?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  lang,
  compact = false,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  const isEn = lang === 'en';

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className={`inline-flex items-center gap-1.5 rounded-[4px] border border-[var(--border-strong)] bg-[var(--paper-card)] text-[var(--ink)] hover:border-[var(--hsk-red)] hover:text-[var(--hsk-red)] transition-colors cursor-pointer font-semibold ${
          compact ? 'px-2.5 h-8 text-[12px]' : 'px-3.5 py-2 text-xs'
        }`}
        title={isEn ? 'Install HSK Master on your device' : 'Installa HSK Master sul dispositivo'}
      >
        <Download size={compact ? 14 : 15} strokeWidth={1.6} />
        <span>{isEn ? 'Install App' : 'Installa App'}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={`inline-flex items-center gap-1.5 rounded-[4px] border border-[var(--border-strong)] bg-[var(--paper-card)] text-[var(--ink)] hover:border-[var(--hsk-red)] hover:text-[var(--hsk-red)] transition-colors cursor-pointer font-semibold ${
            compact ? 'px-2.5 h-8 text-[12px]' : 'px-3.5 py-2 text-xs'
          }`}
          title={isEn ? 'Install on iPhone or iPad' : 'Installa su iPhone o iPad'}
        >
          <Download size={compact ? 14 : 15} strokeWidth={1.6} />
          <span>{isEn ? 'Install' : 'Installa'}</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
            onClick={() => setShowIOSGuide(false)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-pwa-guide-title"
          >
            <div
              className="w-full max-w-sm rounded-[8px] border border-[var(--border)] bg-[var(--card-white)] p-5 shadow-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-3 pb-3 border-b border-[var(--border)]">
                <h3
                  id="ios-pwa-guide-title"
                  className="font-editorial text-base font-semibold text-[var(--ink)]"
                >
                  {isEn ? 'Install on iPhone / iPad' : 'Installa su iPhone / iPad'}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  className="rounded-[4px] border border-[var(--border)] p-1 text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
                  aria-label={isEn ? 'Close' : 'Chiudi'}
                >
                  <X size={15} strokeWidth={1.6} />
                </button>
              </div>
              <ol className="mt-3 space-y-2 text-[13px] text-[var(--muted)] leading-relaxed list-decimal list-inside">
                <li>
                  {isEn ? (
                    <>
                      Tap the <strong className="text-[var(--ink)]">Share</strong>{' '}
                      <Share className="inline h-3.5 w-3.5 text-[var(--ink)]" strokeWidth={1.6} />{' '}
                      button in Safari.
                    </>
                  ) : (
                    <>
                      Tocca il tasto <strong className="text-[var(--ink)]">Condividi</strong>{' '}
                      <Share className="inline h-3.5 w-3.5 text-[var(--ink)]" strokeWidth={1.6} />{' '}
                      nella barra di Safari.
                    </>
                  )}
                </li>
                <li>
                  {isEn ? (
                    <>
                      Scroll down and tap{' '}
                      <strong className="text-[var(--ink)]">Add to Home Screen</strong>.
                    </>
                  ) : (
                    <>
                      Scorri e scegli{' '}
                      <strong className="text-[var(--ink)]">Aggiungi alla schermata Home</strong>.
                    </>
                  )}
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-4 w-full rounded-[5px] bg-[var(--ink)] py-2 text-xs font-semibold text-[#FAF7F1] hover:bg-[#30353C] cursor-pointer"
              >
                {isEn ? 'Got it' : 'Ho capito'}
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};

export const OfflineIndicator: React.FC<{ lang: AppLanguage }> = ({ lang }) => {
  const isOnline = useOnlineStatus();
  const [dismissed, setDismissed] = useState(false);

  React.useEffect(() => {
    if (isOnline && dismissed) {
      setDismissed(false);
    }
  }, [isOnline, dismissed]);

  if (isOnline || dismissed) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-[76px] sm:bottom-4 left-3 right-3 sm:left-4 sm:right-auto z-50 flex items-center justify-between gap-2.5 rounded-[6px] border border-[var(--border-strong)] bg-[var(--ink)] px-3.5 py-2 text-xs font-semibold text-[#FAF7F1] shadow-md max-w-md"
    >
      <div className="flex items-center gap-2 min-w-0">
        <WifiOff size={14} strokeWidth={1.7} className="shrink-0 text-[#E5B869]" />
        <span className="leading-snug">
          {lang === 'en'
            ? 'Offline mode active — lessons, stories, flashcards, and exams work locally.'
            : 'Modalità offline attiva — lezioni, storie, flashcard ed esami funzionano in locale.'}
        </span>
      </div>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        className="p-1 rounded-[4px] text-[#FAF7F1]/75 hover:text-[#FAF7F1] cursor-pointer shrink-0"
        aria-label={lang === 'en' ? 'Dismiss offline notice' : 'Chiudi avviso offline'}
      >
        <X size={14} strokeWidth={1.7} />
      </button>
    </div>
  );
};
