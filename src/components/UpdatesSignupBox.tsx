import React, { useState } from 'react';
import { Bell, CheckCircle2, Mail, X } from 'lucide-react';
import type { AppLanguage } from '../types';
import { UPDATES_BOX_DISMISSED_KEY, WAITLIST_LOCAL_KEY } from '../utils/entitlements';
import { isValidEmailFormat, submitWaitlistSignup } from '../utils/cloudSync';

interface UpdatesSignupBoxProps {
  lang: AppLanguage;
  sourceScreen: string;
  connectedEmail?: string | null;
  onSubscribed?: (email: string) => void;
}

/**
 * Discreet, non-intrusive inline email box shown ONLY at the end of an exercise/test
 * so learners can opt in to updates about new HSK levels and extra features.
 */
export const UpdatesSignupBox: React.FC<UpdatesSignupBoxProps> = ({
  lang,
  sourceScreen,
  connectedEmail = null,
  onSubscribed,
}) => {
  const isEn = lang === 'en';
  const [savedEmail, setSavedEmail] = useState<string | null>(() => {
    try {
      return localStorage.getItem(WAITLIST_LOCAL_KEY);
    } catch {
      return null;
    }
  });
  const [dismissed, setDismissed] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(UPDATES_BOX_DISMISSED_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [email, setEmail] = useState<string>(connectedEmail || '');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [justJoined, setJustJoined] = useState(false);

  if (dismissed) return null;

  if (savedEmail && !justJoined) {
    return null;
  }

  const handleDismiss = () => {
    setDismissed(true);
    try {
      sessionStorage.setItem(UPDATES_BOX_DISMISSED_KEY, '1');
    } catch {
      // ignore storage errors
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const trimmed = email.trim().toLowerCase();
    if (!isValidEmailFormat(trimmed)) {
      setErrorMsg(
        isEn
          ? 'Please enter a valid email address.'
          : 'Inserisci un indirizzo email valido.'
      );
      return;
    }

    setSubmitting(true);
    try {
      await submitWaitlistSignup({
        email: trimmed,
        interestedFeature: 'general',
        preferredCycle: 'yearly',
        sourceScreen: sourceScreen.slice(0, 40),
      });
      try {
        localStorage.setItem(WAITLIST_LOCAL_KEY, trimmed);
      } catch {
        // ignore
      }
      setSavedEmail(trimmed);
      setJustJoined(true);
      onSubscribed?.(trimmed);
    } catch {
      setErrorMsg(
        isEn
          ? 'Could not save your email right now. Please try again.'
          : 'Impossibile salvare l’email in questo momento. Riprova tra poco.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (justJoined && savedEmail) {
    return (
      <div className="mt-4 rounded-xl border border-[#86EFAC] bg-[var(--forest-green-light)] px-4 py-3 flex items-center justify-between gap-3 text-left">
        <div className="flex items-center gap-2.5 min-w-0">
          <CheckCircle2 className="h-5 w-5 text-[var(--forest-green)] shrink-0" />
          <div className="text-xs font-bold text-[#064E3B]">
            {isEn
              ? `You’re subscribed (${savedEmail})! We’ll notify you when new features and HSK levels arrive.`
              : `Iscrizione confermata (${savedEmail})! Ti avviseremo appena rilasciamo nuove funzioni e livelli HSK.`}
          </div>
        </div>
        <button
          type="button"
          onClick={handleDismiss}
          className="rounded-lg p-1 text-[#064E3B]/70 hover:text-[#064E3B] cursor-pointer shrink-0"
          aria-label={isEn ? 'Close' : 'Chiudi'}
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    );
  }

  return (
    <div className="mt-4 rounded-xl border border-[var(--border)] bg-[var(--bg-cream)] p-4 text-left">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-2.5 min-w-0">
          <div className="mt-0.5 flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--slate-teal-light)] text-[var(--slate-teal-dark)] shrink-0">
            <Bell className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-extrabold text-[var(--ink)]">
              {isEn
                ? 'Want updates on new features and HSK levels?'
                : 'Vuoi ricevere novità su nuovi rilasci e funzioni extra?'}
            </div>
            <p className="mt-0.5 text-[11px] text-[var(--muted)] leading-snug">
              {isEn
                ? 'Optional: leave your email to get notified when we add new listening packs, HSK 3, and extra study tools. Zero spam.'
                : 'Facoltativo: lascia la tua email per sapere quando aggiungiamo nuovi set di esercizi, HSK 3 e funzioni extra. Zero spam.'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleDismiss}
          className="rounded-lg p-1 text-[var(--muted)] hover:bg-[var(--bg-sand)] hover:text-[var(--ink)] cursor-pointer shrink-0"
          title={isEn ? 'No thanks' : 'No grazie'}
          aria-label={isEn ? 'Dismiss updates box' : 'Chiudi riquadro novità'}
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="mt-3 flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1">
          <Mail className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--muted)]" />
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={isEn ? 'your@email.com' : 'la-tua@email.it'}
            className="w-full min-h-[40px] rounded-xl border border-[var(--border)] bg-white pl-9 pr-3 py-2 text-xs font-semibold text-[var(--ink)] placeholder:text-[var(--muted)]/70 focus:border-[var(--slate-teal)] focus:outline-none"
            disabled={submitting}
          />
        </div>
        <button
          type="submit"
          disabled={submitting}
          className="min-h-[40px] rounded-xl bg-[var(--slate-teal)] px-4 py-2 text-xs font-extrabold text-white hover:bg-[var(--slate-teal-dark)] transition cursor-pointer disabled:opacity-60 shrink-0"
        >
          {submitting
            ? isEn
              ? 'Saving…'
              : 'Salvataggio…'
            : isEn
            ? 'Notify me'
            : 'Avvisami'}
        </button>
      </form>

      {errorMsg && (
        <div className="mt-1.5 text-[11px] font-bold text-[var(--hsk-red)]">{errorMsg}</div>
      )}
    </div>
  );
};
