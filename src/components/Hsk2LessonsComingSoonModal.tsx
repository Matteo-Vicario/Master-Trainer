import React, { useState } from 'react';
import { Bell, BookOpen, CheckCircle2, Mail, X } from 'lucide-react';
import type { AppLanguage } from '../types';
import { HSK2_LESSONS_PREVIEW_MODULES } from '../data/hsk1LessonsBank';
import { isValidEmailFormat, submitWaitlistSignup } from '../utils/cloudSync';
import { WAITLIST_LOCAL_KEY } from '../utils/entitlements';

interface Hsk2LessonsComingSoonModalProps {
  open: boolean;
  lang: AppLanguage;
  connectedEmail?: string | null;
  onClose: () => void;
  onSubscribed?: (email: string) => void;
  onSwitchToHsk1Lessons: () => void;
}

/**
 * Clean notification popup displayed when a user on HSK 2 clicks "Lezioni".
 * Zero payment or plan references — purely collects optional email for launch notification.
 */
export const Hsk2LessonsComingSoonModal: React.FC<Hsk2LessonsComingSoonModalProps> = ({
  open,
  lang,
  connectedEmail = null,
  onClose,
  onSubscribed,
  onSwitchToHsk1Lessons,
}) => {
  const isEn = lang === 'en';
  const [email, setEmail] = useState<string>(() => {
    if (connectedEmail) return connectedEmail;
    try {
      return localStorage.getItem(WAITLIST_LOCAL_KEY) || '';
    } catch {
      return '';
    }
  });
  const [submitting, setSubmitting] = useState(false);
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!open) return null;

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
        sourceScreen: 'hsk2_lessons_popup',
      });
      try {
        localStorage.setItem(WAITLIST_LOCAL_KEY, trimmed);
      } catch {
        // ignore storage errors
      }
      setSubmittedEmail(trimmed);
      onSubscribed?.(trimmed);
    } catch {
      setErrorMsg(
        isEn
          ? 'Could not save your email right now. Please try again in a moment.'
          : 'Impossibile salvare l’email in questo momento. Riprova tra poco.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="hsk2-lessons-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-[var(--border)] bg-white shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-[var(--bg-cream)] border-b border-[var(--border)] px-5 py-4 flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--slate-teal-light)] text-[var(--slate-teal-dark)] shrink-0">
              <Bell className="h-5 w-5" />
            </div>
            <div>
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--slate-teal-dark)]">
                HSK 2 · {isEn ? 'Coming Soon' : 'In Arrivo'}
              </div>
              <h3
                id="hsk2-lessons-modal-title"
                className="text-lg font-extrabold text-[var(--ink)] leading-snug"
              >
                {isEn
                  ? 'HSK 2 Interactive Lessons are on the way'
                  : 'Le Lezioni Interattive HSK 2 sono in preparazione'}
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[var(--muted)] hover:bg-[var(--bg-sand)] hover:text-[var(--ink)] cursor-pointer shrink-0"
            aria-label={isEn ? 'Close' : 'Chiudi'}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 flex flex-col gap-4">
          <p className="text-sm text-[var(--muted)] leading-relaxed m-0">
            {isEn
              ? 'Right now the 15 interactive lessons are exclusively available for HSK 1. Leave your email below and we will notify you as soon as HSK 2 Lessons go live!'
              : 'Al momento le 15 lezioni guidate sono disponibili in esclusiva per HSK 1. Lascia la tua email qui sotto per ricevere un avviso appena rilasciamo il corso Lezioni HSK 2!'}
          </p>

          {/* Upcoming HSK 2 Syllabus Preview */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-cream)]/60 p-3.5 flex flex-col gap-2">
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--muted)]">
              {isEn ? 'What is coming in HSK 2 Lessons' : 'Cosa includeranno le Lezioni HSK 2'}
            </div>
            {HSK2_LESSONS_PREVIEW_MODULES.map((m) => (
              <div key={m.number} className="text-xs text-[var(--ink)] leading-snug">
                <span className="font-extrabold text-[var(--slate-teal-dark)]">
                  0{m.number}. {isEn ? m.titleEn : m.titleIt}
                </span>
                <span className="text-[var(--muted)]"> — {isEn ? m.topicsEn : m.topicsIt}</span>
              </div>
            ))}
          </div>

          {/* Email Form or Confirmation */}
          {submittedEmail ? (
            <div className="rounded-xl border border-[#86EFAC] bg-[var(--forest-green-light)] p-4 flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-[var(--forest-green)] shrink-0 mt-0.5" />
              <div className="text-xs sm:text-sm font-bold text-[#064E3B] leading-snug">
                {isEn
                  ? `You're on the list (${submittedEmail})! We'll email you the day HSK 2 Lessons launch.`
                  : `Perfetto, ti abbiamo registrato (${submittedEmail})! Ti scriveremo appena le Lezioni HSK 2 saranno online.`}
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-2.5">
              <label className="text-xs font-extrabold text-[var(--ink)]">
                {isEn ? 'Notify me when HSK 2 Lessons launch' : 'Avvisami quando escono le Lezioni HSK 2'}
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <div className="relative flex-1">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={isEn ? 'your@email.com' : 'la-tua@email.it'}
                    className="w-full min-h-[44px] rounded-xl border border-[var(--border)] bg-white pl-9 pr-3 py-2 text-sm font-semibold text-[var(--ink)] placeholder:text-[var(--muted)]/70 focus:border-[var(--slate-teal)] focus:outline-none"
                    disabled={submitting}
                  />
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="min-h-[44px] rounded-xl bg-[var(--slate-teal)] px-5 py-2 text-sm font-extrabold text-white hover:bg-[var(--slate-teal-dark)] transition cursor-pointer disabled:opacity-60 shrink-0"
                >
                  {submitting
                    ? isEn
                      ? 'Saving…'
                      : 'Invio…'
                    : isEn
                    ? 'Notify me'
                    : 'Avvisami'}
                </button>
              </div>
              {errorMsg && (
                <div className="text-xs font-bold text-[var(--hsk-red)]">{errorMsg}</div>
              )}
              <div className="text-[11px] text-[var(--muted)]">
                {isEn ? 'Only launch updates, zero spam.' : 'Solo un avviso al lancio delle lezioni, zero spam.'}
              </div>
            </form>
          )}

          {/* Helpful shortcut to try HSK 1 Lessons immediately */}
          <div className="pt-3 border-t border-[var(--border)] flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onSwitchToHsk1Lessons();
              }}
              className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[var(--hsk-red)] hover:underline cursor-pointer"
            >
              <BookOpen className="h-3.5 w-3.5" />
              {isEn
                ? 'Explore HSK 1 Lessons now →'
                : 'Nel frattempo esplora le Lezioni HSK 1 →'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[var(--border)] bg-[var(--bg-cream)] px-3.5 py-2 text-xs font-extrabold text-[var(--ink)] hover:bg-[var(--bg-sand)] cursor-pointer"
            >
              {isEn ? 'Close' : 'Chiudi'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
