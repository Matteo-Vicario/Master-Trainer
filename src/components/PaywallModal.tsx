import React, { useEffect, useState } from 'react';
import { Bell, Check, CheckCircle2, Crown, Lock, ShieldCheck, Sparkles, X } from 'lucide-react';
import type { AppLanguage, BillingCycle, ProFeatureKey } from '../types';
import {
  COMMERCIAL_MODE,
  ENABLE_PREVIEW_PLAN_SWITCHER,
  FREE_FEATURES_LIST,
  PLAN_PRICING,
  PRO_FEATURE_META,
  PRO_FEATURES_LIST,
  WAITLIST_LOCAL_KEY,
  getCheckoutUrl,
} from '../utils/entitlements';
import { isValidEmailFormat, submitWaitlistSignup } from '../utils/cloudSync';

const FREE_FEATURES_EN: string[] = [
  'All 5 HSK 1 Simulations (200 questions) completely open and free right away',
  'HSK 2: Simulation #1 (60 Q) open + Tests #2–#5 unlocked free via email',
  'Full Vocabulary Quiz across 9 categories for both levels',
  'Sentence Builder with HSK 1 & HSK 2 distractor traps',
  'SRS Flashcards, Hanzi-Only toggle & audio speed control (0.8x–1.15x)',
  'HSK 1 & HSK 2 Golden Grammar Rules + 2-Minute Placement Check',
];

const PRO_FEATURES_EN: string[] = [
  'Instant FREE unlock of all 10 Simulations (500 questions) as soon as you leave your email',
  'Voice Pronunciation Studio (Mandarin Speech-to-Text) at Pro launch',
  '5-Minute Adaptive Quick Challenge + Daily Streak at Pro launch',
  'Full sub-part diagnostic report across all 10 simulations',
  'Exclusive early-bird launch discount reserved for Waitlist members',
];

const PRO_FEATURE_EN: Record<ProFeatureKey, { title: string; desc: string }> = {
  exam_prova2_5: {
    title: 'Unlock ALL 10 Tests (HSK 1 & HSK 2) for FREE',
    desc: 'During our free launch, simply leave your email to join the Pro Waitlist and immediately unlock Simulations #2–#5 for both HSK 1 & HSK 2 (500 total questions) at €0.',
  },
  pronunciation_lab: {
    title: 'Voice Pronunciation Studio coming with Pro',
    desc: 'Join the waitlist to be notified as soon as our Mandarin speech lab launches — and immediately unlock ALL 10 HSK 1 & HSK 2 simulations for free!',
  },
  quick_challenge_5m: {
    title: '5-Minute Quick Challenge coming with Pro',
    desc: 'Join the Pro Waitlist for early access to daily adaptive sessions — and immediately unlock ALL 10 HSK 1 & HSK 2 simulations for free!',
  },
  full_diagnostic_report: {
    title: 'Unlock Full Diagnostic Reports for FREE',
    desc: 'Leave your email on the Pro Waitlist to immediately unlock all 10 exam simulations and their sub-part diagnostic analytics at €0.',
  },
};

interface PaywallModalProps {
  open: boolean;
  triggerFeature: ProFeatureKey | null;
  optionalForHsk1?: boolean;
  isAdmin: boolean;
  connectedEmail: string | null;
  lang: AppLanguage;
  onClose: () => void;
  onContinueFree?: () => void;
  onWaitlistJoined?: (email: string) => void;
  onActivatePreviewPro: (cycle: BillingCycle) => void;
  onOpenSettings: () => void;
  onOpenPrivacy: () => void;
}

export const PaywallModal: React.FC<PaywallModalProps> = ({
  open,
  triggerFeature,
  optionalForHsk1 = false,
  isAdmin,
  connectedEmail,
  lang,
  onClose,
  onContinueFree,
  onWaitlistJoined,
  onActivatePreviewPro,
  onOpenSettings,
  onOpenPrivacy,
}) => {
  const [cycle, setCycle] = useState<BillingCycle>('yearly');
  const [checkoutNotice, setCheckoutNotice] = useState<string | null>(null);

  const [email, setEmail] = useState('');
  const [consentChecked, setConsentChecked] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [waitlistError, setWaitlistError] = useState<string | null>(null);
  const [joinedEmail, setJoinedEmail] = useState<string | null>(() => {
    try {
      return localStorage.getItem(WAITLIST_LOCAL_KEY);
    } catch {
      return null;
    }
  });

  useEffect(() => {
    if (open && connectedEmail && !email) {
      setEmail(connectedEmail);
    }
  }, [open, connectedEmail, email]);

  if (!open) return null;

  const isEn = lang === 'en';
  const isWaitlistMode = COMMERCIAL_MODE === 'waitlist';
  const featureMeta = triggerFeature ? PRO_FEATURE_META[triggerFeature] : null;
  const featureMetaEn = triggerFeature ? PRO_FEATURE_EN[triggerFeature] : null;
  const pricing = PLAN_PRICING[cycle];
  const checkoutUrl = getCheckoutUrl(cycle);
  const canPreviewPro = isAdmin || ENABLE_PREVIEW_PLAN_SWITCHER;

  const handleSubscribeClick = () => {
    if (checkoutUrl) {
      window.location.assign(checkoutUrl);
      return;
    }
    setCheckoutNotice(
      isEn
        ? 'Stripe Checkout is prepared but not yet linked in this environment.'
        : 'Il gateway di pagamento (Stripe Checkout) è predisposto ma non ancora collegato in questo ambiente.'
    );
  };

  const handleWaitlistSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setWaitlistError(null);

    const trimmed = email.trim().toLowerCase();
    if (!isValidEmailFormat(trimmed)) {
      setWaitlistError(
        isEn
          ? 'Please enter a valid email address (e.g. name@example.com).'
          : 'Inserisci un indirizzo email valido (es. nome@esempio.it).'
      );
      return;
    }
    if (!consentChecked) {
      setWaitlistError(
        isEn
          ? 'Please check the box to receive a launch notification.'
          : 'Spunta il consenso per ricevere la notifica di lancio.'
      );
      return;
    }

    setSubmitting(true);
    try {
      await submitWaitlistSignup({
        email: trimmed,
        interestedFeature: triggerFeature ?? 'general',
        preferredCycle: cycle,
        sourceScreen: 'paywall_modal',
      });
      setJoinedEmail(trimmed);
      try {
        localStorage.setItem(WAITLIST_LOCAL_KEY, trimmed);
      } catch {
        // Ignore storage errors
      }
      onWaitlistJoined?.(trimmed);
    } catch {
      setWaitlistError(
        isEn
          ? 'Could not save your signup right now. Please try again in a moment.'
          : 'Non è stato possibile salvare l’iscrizione in questo momento. Riprova tra qualche secondo.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const freeList = isEn ? FREE_FEATURES_EN : FREE_FEATURES_LIST;
  const proList = isEn ? PRO_FEATURES_EN : PRO_FEATURES_LIST;

  const handleDismiss = () => {
    if (optionalForHsk1 && onContinueFree) {
      onContinueFree();
      return;
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
      onClick={handleDismiss}
      role="dialog"
      aria-modal="true"
      aria-labelledby="paywall-modal-title"
    >
      <div
        className="w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-2xl border border-[var(--border)] bg-white p-5 sm:p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[var(--border)] pb-4">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--gold-light)] text-[var(--gold)] border border-[#E8D2AC]">
              {isWaitlistMode ? <Sparkles className="h-5 w-5" /> : <Crown className="h-5 w-5" />}
            </div>
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--gold)]">
                {optionalForHsk1
                  ? isEn
                    ? 'HSK 1 • 100% Free Access (Optional Email)'
                    : 'HSK 1 • Accesso 100% Gratuito (Email facoltativa)'
                  : isWaitlistMode
                  ? isEn
                    ? 'HSK Master Trainer • Free Early Access + Pro Waitlist'
                    : 'HSK Master Trainer • Accesso Gratuito + Lista d’attesa Pro'
                  : 'HSK Master Trainer Pro'}
              </p>
              <h2
                id="paywall-modal-title"
                className="text-lg sm:text-xl font-extrabold text-[var(--ink)] leading-snug"
              >
                {optionalForHsk1
                  ? isEn
                    ? 'All 5 HSK 1 Tests Are Free — Want Updates & HSK 2 Free?'
                    : 'Tutte le 5 Prove HSK 1 sono Gratis! Vuoi lasciare la tua email?'
                  : isEn
                  ? featureMetaEn
                    ? featureMetaEn.title
                    : isWaitlistMode
                    ? 'Unlock ALL 10 Tests Free via Pro Waitlist'
                    : 'Unlock the Complete HSK 1 & HSK 2 Suite'
                  : featureMeta
                  ? isWaitlistMode
                    ? featureMeta.waitlistHeadline
                    : featureMeta.paywallHeadline
                  : isWaitlistMode
                  ? 'Sblocca GRATIS tutte le 10 Prove con la Lista d’attesa'
                  : 'Sblocca tutto il percorso di preparazione HSK 1 & HSK 2'}
              </h2>
              <p className="mt-1 text-xs sm:text-[13px] text-[var(--muted)] leading-relaxed">
                {optionalForHsk1
                  ? isEn
                    ? 'You can jump straight into all 5 HSK 1 simulations right now without signing up. Leave your email only if you also want to unlock HSK 2 (Tests #2–#5) for free and get Pro launch updates.'
                    : 'Puoi fare subito tutte e 5 le simulazioni HSK 1 gratuitamente senza registrarti. Lascia la tua email solo se vuoi sbloccare gratis anche HSK 2 (Prove 2–5) e ricevere gli aggiornamenti Pro.'
                  : isEn
                  ? featureMetaEn
                    ? featureMetaEn.desc
                    : isWaitlistMode
                    ? 'Leave your email to unlock Simulations #2–#5 for both HSK 1 & HSK 2 immediately at €0, and get notified when Voice Pronunciation & 5-Minute Challenge launch.'
                    : 'Get full access to all 10 simulations, the Voice Pronunciation Studio, and the daily adaptive 5-minute challenge.'
                  : featureMeta
                  ? isWaitlistMode
                    ? featureMeta.waitlistDescription
                    : featureMeta.paywallDescription
                  : isWaitlistMode
                  ? 'Lascia la tua email per sbloccare subito GRATIS tutte le Simulazioni #2–#5 (HSK 1 & HSK 2) e ricevere l’avviso al lancio di Pronuncia Vocale e Sfida 5 Minuti.'
                  : 'Accedi alle 10 simulazioni complete, al simulatore di pronuncia vocale e alla sfida adattiva quotidiana da 5 minuti.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleDismiss}
            className="rounded-lg border border-[var(--border)] p-1.5 text-[var(--muted)] hover:bg-[var(--bg-sand)] hover:text-[var(--ink)] cursor-pointer"
            aria-label={isEn ? 'Close modal' : 'Chiudi finestra'}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Billing Cycle Selector / Planned Pricing Preview */}
        <div className="mt-4 flex flex-col sm:flex-row items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg-cream)] p-4">
          <div className="flex flex-col items-center sm:items-start gap-1.5">
            {isWaitlistMode && (
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-[var(--slate-teal-dark)]">
                {isEn
                  ? 'Pick your preferred plan at launch (€0 today)'
                  : 'Scegli il piano che preferiresti al lancio (€0 oggi)'}
              </span>
            )}
            <div className="inline-flex rounded-xl border border-[var(--border)] bg-white p-1">
              <button
                type="button"
                onClick={() => {
                  setCycle('monthly');
                  setCheckoutNotice(null);
                }}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-extrabold transition cursor-pointer ${
                  cycle === 'monthly'
                    ? 'bg-[var(--ink)] text-white'
                    : 'text-[var(--muted)] hover:text-[var(--ink)]'
                }`}
              >
                {isEn ? 'Monthly' : 'Mensile'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setCycle('yearly');
                  setCheckoutNotice(null);
                }}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-extrabold transition cursor-pointer flex items-center gap-1.5 ${
                  cycle === 'yearly'
                    ? 'bg-[var(--hsk-red)] text-white'
                    : 'text-[var(--muted)] hover:text-[var(--ink)]'
                }`}
              >
                <span>{isEn ? 'Yearly' : 'Annuale'}</span>
                <span
                  className={`text-[10px] font-extrabold ${
                    cycle === 'yearly' ? 'text-amber-200' : 'text-[var(--forest-green)]'
                  }`}
                >
                  -34%
                </span>
              </button>
            </div>
          </div>

          <div className="text-center sm:text-right">
            <div className="flex items-baseline justify-center sm:justify-end gap-1 tabular-nums">
              <span className="text-2xl font-extrabold text-[var(--ink)]">
                {pricing.priceDisplay}
              </span>
              <span className="text-xs font-bold text-[var(--muted)]">
                {isEn ? (cycle === 'yearly' ? '/ year' : '/ month') : pricing.periodLabel}
              </span>
            </div>
            <div className="text-[11px] font-semibold text-[var(--slate-teal-dark)]">
              {isEn
                ? isWaitlistMode
                  ? cycle === 'yearly'
                    ? 'Planned launch price • Only €3.24 / month'
                    : 'Planned launch price • Cancel anytime'
                  : cycle === 'yearly'
                  ? 'Only €3.24 / month'
                  : 'Monthly billing, cancel anytime'
                : isWaitlistMode
                ? `Prezzo indicativo al lancio • ${pricing.monthlyEquivalent}`
                : pricing.monthlyEquivalent}
            </div>
          </div>
        </div>

        {/* Comparison Grid */}
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-[var(--border)] bg-white p-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-[var(--ink)]">
                {isEn ? 'Free Plan' : 'Piano Free'}
              </h3>
              <span className="text-xs font-bold text-[var(--forest-green)]">
                {isEn ? 'Active now' : 'Attivo subito'}
              </span>
            </div>
            <ul className="mt-3 space-y-2">
              {freeList.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2 text-xs text-[var(--muted)]">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--forest-green)]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border-2 border-[var(--gold)] bg-[var(--gold-light)]/50 p-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-[var(--ink)] flex items-center gap-1.5">
                <Crown className="h-4 w-4 text-[var(--gold)]" />
                <span>{isEn ? 'Pro Plan' : 'Piano Pro'}</span>
              </h3>
              <span className="text-xs font-extrabold text-[var(--hsk-red)]">
                {isWaitlistMode
                  ? isEn
                    ? 'Coming soon'
                    : 'In arrivo'
                  : isEn
                  ? 'Full Access'
                  : 'Accesso Completo'}
              </span>
            </div>
            <ul className="mt-3 space-y-2">
              {proList.map((item, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2 text-xs font-semibold text-[var(--ink)]"
                >
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--hsk-red)]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Primary Action Area */}
        <div className="mt-5 flex flex-col gap-3 border-t border-[var(--border)] pt-4">
          {isWaitlistMode ? (
            joinedEmail ? (
              <div className="rounded-xl border border-[#86EFAC] bg-[var(--forest-green-light)] p-4 text-left">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-[var(--forest-green)] mt-0.5" />
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-extrabold text-[#065F46]">
                      {isEn
                        ? 'All 10 Simulations (HSK 1 & HSK 2) are now UNLOCKED!'
                        : 'Tutte le 10 Prove (HSK 1 & HSK 2) sono ora SBLOCCATE!'}
                    </div>
                    <p className="mt-1 text-xs text-[#065F46]/90 leading-relaxed">
                      {isEn ? (
                        <>
                          We registered <strong>{joinedEmail}</strong>. You now have instant free
                          access to Simulations #1–#5 for both HSK 1 &amp; HSK 2 (500 questions) and
                          we’ll notify you when Voice Pronunciation &amp; the 5-Minute Challenge
                          launch.
                        </>
                      ) : (
                        <>
                          Abbiamo registrato <strong>{joinedEmail}</strong>. Ora hai accesso
                          gratuito immediato a tutte le Prove 1–5 (HSK 1 e HSK 2, 500 quesiti) e ti
                          avviseremo al lancio di Pronuncia Vocale e Sfida 5 Minuti.
                        </>
                      )}
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg bg-[#065F46] px-3.5 py-1.5 text-xs font-extrabold text-white hover:bg-[#044734] transition cursor-pointer"
                      >
                        {isEn ? 'Start Unlocked Tests →' : 'Vai subito alle Prove sbloccate →'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setJoinedEmail(null);
                          setEmail('');
                        }}
                        className="text-[11px] font-extrabold text-[#065F46] underline cursor-pointer"
                      >
                        {isEn ? 'Use another email address' : 'Usa un altro indirizzo email'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <form onSubmit={handleWaitlistSubmit} className="space-y-3">
                <div className="flex flex-col sm:flex-row gap-2">
                  <label htmlFor="waitlist-email-input" className="sr-only">
                    {isEn ? 'Email address for Pro waitlist' : 'Indirizzo email per la lista d’attesa Pro'}
                  </label>
                  <input
                    id="waitlist-email-input"
                    type="email"
                    required
                    maxLength={160}
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (waitlistError) setWaitlistError(null);
                    }}
                    placeholder={
                      isEn
                        ? 'Your email (e.g. alex@example.com)'
                        : 'La tua email (es. mario.rossi@email.it)'
                    }
                    className="flex-1 rounded-xl border border-[var(--border)] bg-[var(--bg-cream)] px-3.5 py-2.5 text-sm font-semibold text-[var(--ink)] placeholder:text-[var(--muted)] focus:border-[var(--hsk-red)] focus:bg-white focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={submitting}
                    className="rounded-xl bg-[var(--hsk-red)] px-5 py-2.5 text-sm font-extrabold text-white shadow-sm hover:bg-[var(--hsk-red-dark)] disabled:opacity-60 transition cursor-pointer inline-flex items-center justify-center gap-2 shrink-0"
                  >
                    <Bell className="h-4 w-4" />
                    <span>
                      {submitting
                        ? isEn
                          ? 'Unlocking...'
                          : 'Sblocco in corso...'
                        : isEn
                        ? 'Unlock All 10 Tests Free'
                        : 'Sblocca Gratis le 10 Prove'}
                    </span>
                  </button>
                </div>

                <label className="flex items-start gap-2 text-[11px] text-[var(--muted)] cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={consentChecked}
                    onChange={(e) => setConsentChecked(e.target.checked)}
                    className="mt-0.5 h-3.5 w-3.5 accent-[var(--hsk-red)] cursor-pointer"
                  />
                  <span>
                    {isEn
                      ? 'I agree to join the Pro waitlist (instant free access to all 10 HSK 1 & HSK 2 tests today, zero charge, no spam). '
                      : 'Acconsento ad entrare in lista d’attesa Pro (accesso gratuito immediato a tutte le 10 prove HSK 1 & HSK 2 oggi, €0, nessuno spam). '}
                    <button
                      type="button"
                      onClick={onOpenPrivacy}
                      className="font-bold text-[var(--slate-teal-dark)] underline hover:text-[var(--ink)] cursor-pointer"
                    >
                      {isEn ? 'Read Privacy Policy' : 'Leggi la Privacy Policy'}
                    </button>
                  </span>
                </label>

                {waitlistError && (
                  <div className="rounded-xl border border-[#FCA5A5] bg-[var(--hsk-red-light)] px-3.5 py-2 text-xs font-bold text-[var(--hsk-red-dark)]">
                    {waitlistError}
                  </div>
                )}

                {optionalForHsk1 && (
                  <button
                    type="button"
                    onClick={handleDismiss}
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-cream)] px-4 py-2.5 text-xs font-extrabold text-[var(--ink)] hover:border-[var(--forest-green)] hover:text-[var(--forest-green)] transition cursor-pointer"
                  >
                    {isEn
                      ? 'Continue straight to the HSK 1 test for free (no email) →'
                      : 'Continua subito alla prova HSK 1 gratis (senza email) →'}
                  </button>
                )}
              </form>
            )
          ) : (
            <>
              {checkoutNotice && (
                <div className="rounded-xl border border-[#EBD6B3] bg-[var(--gold-light)] px-3.5 py-2.5 text-xs font-semibold text-[#6B4409]">
                  {checkoutNotice}
                </div>
              )}
              <button
                type="button"
                onClick={handleSubscribeClick}
                className="w-full rounded-xl bg-[var(--hsk-red)] px-5 py-3 text-sm font-extrabold text-white shadow-sm hover:bg-[var(--hsk-red-dark)] transition cursor-pointer flex items-center justify-center gap-2"
              >
                <Crown className="h-4 w-4" />
                <span>
                  {isEn
                    ? `Upgrade to HSK 1 Pro (${pricing.priceDisplay} ${cycle === 'yearly' ? '/ year' : '/ month'})`
                    : `Passa a HSK 1 Pro (${pricing.priceDisplay} ${pricing.periodLabel})`}
                </span>
              </button>
            </>
          )}

          {canPreviewPro && (
            <button
              type="button"
              onClick={() => {
                onActivatePreviewPro(cycle);
                onClose();
              }}
              className="w-full rounded-xl border border-[var(--slate-teal)] bg-[var(--slate-teal-light)] px-4 py-2.5 text-xs font-extrabold text-[var(--slate-teal-dark)] hover:bg-[var(--slate-teal)] hover:text-white transition cursor-pointer"
            >
              {isEn
                ? 'Enable Pro Preview (Admin Test Access)'
                : 'Attiva Anteprima Pro (Accesso Admin per Test)'}
            </button>
          )}

          <div className="mt-1 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--muted)]">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-[var(--forest-green)]" />
              {isWaitlistMode
                ? isEn
                  ? 'No card required • Free plan always accessible without login'
                  : 'Nessuna carta richiesta • Piano Free sempre accessibile senza login'
                : isEn
                ? 'No account required to start • Cancel anytime'
                : 'Nessun account obbligatorio per iniziare • Disdici quando vuoi'}
            </span>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenSettings();
              }}
              className="font-bold text-[var(--slate-teal-dark)] underline hover:text-[var(--ink)] cursor-pointer flex items-center gap-1"
            >
              <Lock className="h-3 w-3" />
              <span>{isEn ? 'Manage in Settings' : 'Gestisci in Impostazioni'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
