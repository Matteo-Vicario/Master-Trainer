import type { BillingCycle, ExamTrackKey, HskLevel, PlanTier, ProFeatureKey } from '../types';

/**
 * Commercial launch mode (single switch):
 * - 'waitlist': Free public launch with real Pro Wishlist (Firestore) — zero payments collected,
 *   all Pro features (Prove 2–5, Pronunciation Studio, 5-Min Challenge) stay intact in code and
 *   accessible to the signed-in Admin for testing.
 * - 'live_billing': Full Freemium monetization with Stripe Checkout + Billing links.
 */
export type CommercialMode = 'free_open' | 'waitlist' | 'live_billing';
export const COMMERCIAL_MODE: CommercialMode = 'free_open' as CommercialMode;

export const IS_FREE_OPEN_MODE = COMMERCIAL_MODE === 'free_open';
export const IS_WAITLIST_LAUNCH = COMMERCIAL_MODE === 'waitlist';

/**
 * Toggle Google Cloud Sync sign-in in Settings.
 * Set to `true` when ready to open Google account linking to public users.
 */
export const ENABLE_CLOUD_LOGIN = false;

export const WAITLIST_LOCAL_KEY = 'hsk1_pro_waitlist_joined_email';
export const HSK1_OPTIONAL_EMAIL_PROMPT_KEY = 'hsk1_optional_email_prompt_seen';
export const UPDATES_BOX_DISMISSED_KEY = 'hsk_updates_box_dismissed_session';

/**
 * Commercial pricing configuration (single source of truth).
 * Shown as planned launch pricing in waitlist mode and active checkout pricing in live_billing mode.
 */
export const PLAN_PRICING: Record<
  BillingCycle,
  {
    id: BillingCycle;
    label: string;
    priceDisplay: string;
    periodLabel: string;
    monthlyEquivalent: string;
    badge?: string;
  }
> = {
  monthly: {
    id: 'monthly',
    label: 'Mensile',
    priceDisplay: '€4,90',
    periodLabel: '/ mese',
    monthlyEquivalent: 'Fatturazione mensile, disdici quando vuoi',
  },
  yearly: {
    id: 'yearly',
    label: 'Annuale',
    priceDisplay: '€38,90',
    periodLabel: '/ anno',
    monthlyEquivalent: 'Solo €3,24 / mese',
    badge: 'Risparmi 34%',
  },
};

export interface ProFeatureDescriptor {
  key: ProFeatureKey;
  title: string;
  shortBenefit: string;
  paywallHeadline: string;
  paywallDescription: string;
  waitlistHeadline: string;
  waitlistDescription: string;
}

export const PRO_FEATURE_META: Record<ProFeatureKey, ProFeatureDescriptor> = {
  exam_prova2_5: {
    key: 'exam_prova2_5',
    title: 'Simulazioni #2 – #5 HSK 1 & HSK 2 (500 quesiti totali)',
    shortBenefit: 'Tutte e 10 le simulazioni complete d’esame (HSK 1 + HSK 2)',
    paywallHeadline: 'Sblocca le Simulazioni #2, #3, #4 e #5',
    paywallDescription:
      'La Prova 1 è sempre gratuita. Passa a Pro per accedere a tutte le 10 simulazioni originali di ascolto e lettura (HSK 1 e HSK 2) con report per sotto-parte.',
    waitlistHeadline: 'Sblocca GRATIS tutte le 10 Prove (HSK 1 & HSK 2)',
    waitlistDescription:
      'Durante il lancio gratuito puoi accedere subito a tutte le Simulazioni #2–#5 (500 quesiti di ascolto e lettura) semplicemente lasciando la tua email in lista d’attesa Pro. Zero costi oggi.',
  },
  pronunciation_lab: {
    key: 'pronunciation_lab',
    title: 'Simulatore di Pronuncia Vocale (zh-CN)',
    shortBenefit: 'Microfono con riconoscimento vocale e punteggio immediato',
    paywallHeadline: 'Allena la pronuncia dal vivo con HSK Master Pro',
    paywallDescription:
      'Pronuncia ad alta voce parole e frasi in mandarino e ricevi una valutazione immediata carattere per carattere direttamente dal browser.',
    waitlistHeadline: 'Simulatore di Pronuncia Vocale in arrivo con Pro',
    waitlistDescription:
      'Iscriviti alla lista d’attesa per essere avvisato al lancio del laboratorio vocale — e sblocca subito GRATIS tutte le 10 Simulazioni HSK 1 & HSK 2!',
  },
  quick_challenge_5m: {
    key: 'quick_challenge_5m',
    title: 'Sfida Rapida Adattiva da 5 Minuti',
    shortBenefit: 'Sessioni miste da 10 esercizi tarate sui tuoi errori e SRS',
    paywallHeadline: 'Sblocca la Sfida Rapida Quotidiana da 5 Minuti',
    paywallDescription:
      'Crea ogni giorno una mini-sessione intelligente di 10 esercizi (ascolto, vocaboli scaduti, frasi e lettura) e costruisci la tua serie giornaliera.',
    waitlistHeadline: 'Sfida Rapida da 5 Minuti in arrivo con Pro',
    waitlistDescription:
      'Entra nella lista d’attesa Pro per ricevere l’avviso di lancio della sfida adattiva quotidiana — e sblocca subito GRATIS tutte le 10 Simulazioni!',
  },
  full_diagnostic_report: {
    key: 'full_diagnostic_report',
    title: 'Report Diagnostico Completo su Tutte le Prove',
    shortBenefit: 'Analisi precisione L1–L4 e R1–R4 su tutte le 10 simulazioni',
    paywallHeadline: 'Analisi Diagnostica Completa su Tutte le Prove',
    paywallDescription:
      'Monitora la tua preparazione reale su tutte e 10 le simulazioni con barre di precisione per ogni sotto-parte dell’esame.',
    waitlistHeadline: 'Sblocca GRATIS il Report Completo su Tutte le 10 Prove',
    waitlistDescription:
      'Inserisci la tua email in lista d’attesa per sbloccare immediatamente tutte le Simulazioni #2–#5 e i relativi report diagnostici senza alcun costo.',
  },
};

export const FREE_FEATURES_LIST: string[] = [
  'Tutte e 5 le Simulazioni HSK 1 (200 quesiti) subito aperte e gratuite',
  'HSK 2: Prova 1 (60 Q) subito aperta + Prove 2–5 sbloccate gratis con email',
  'Quiz Vocaboli completo (9 categorie per entrambi i livelli)',
  'Componi Frasi con parole-trappola HSK 1 e HSK 2',
  'Flashcard SRS, modalità Solo Hanzi e velocità audio (0.8x–1.15x)',
  'Regole d’Oro HSK 1 & HSK 2 con audio + Test di Livello rapido',
];

export const PRO_FEATURES_LIST: string[] = [
  'Accesso gratuito immediato a tutte le 10 Prove (500 quesiti) appena lasci l’email',
  'Simulatore di Pronuncia Vocale (Speech-to-Text mandarino) al lancio Pro',
  'Sfida Rapida Adattiva da 5 Minuti + Serie Giornaliera al lancio Pro',
  'Report diagnostico completo per sotto-parte su tutte le 10 simulazioni',
  'Tariffa lancio riservata in esclusiva agli iscritti in Lista d’attesa',
];

/**
 * Public self-unlock preview switcher is disabled for public launch so visitors
 * experience the authentic Free + Waitlist flow. Signed-in Admin always sees
 * the Admin Preview toggle in Settings/Paywall to test all Pro modules.
 */
export const ENABLE_PREVIEW_PLAN_SWITCHER = false;

export function hasFeatureAccess(plan: PlanTier, _feature: ProFeatureKey): boolean {
  if (IS_FREE_OPEN_MODE) return true;
  return plan === 'pro';
}

export function canAccessTrack(
  plan: PlanTier,
  track: ExamTrackKey,
  waitlistUnlocked = false,
  level: HskLevel = 'hsk1'
): boolean {
  if (IS_FREE_OPEN_MODE) return true;
  if (level === 'hsk1') return true;
  if (track === 'prova1') return true;
  if (IS_WAITLIST_LAUNCH && waitlistUnlocked) return true;
  return hasFeatureAccess(plan, 'exam_prova2_5');
}

export function canAccessDiagnosticReport(
  plan: PlanTier,
  track: ExamTrackKey,
  waitlistUnlocked = false,
  level: HskLevel = 'hsk1'
): boolean {
  if (IS_FREE_OPEN_MODE) return true;
  if (level === 'hsk1') return true;
  if (track === 'prova1') return true;
  if (IS_WAITLIST_LAUNCH && waitlistUnlocked) return true;
  return hasFeatureAccess(plan, 'full_diagnostic_report');
}

export interface CloudSyncStatus {
  provider: 'local_only' | 'firebase';
  connected: boolean;
  email: string | null;
  lastSyncedAt: number | null;
}

/**
 * Payment links reserved for future 'live_billing' activation.
 * Kept empty during Free + Waitlist launch so publishing never prompts for payment secrets.
 */
const FUTURE_CHECKOUT_LINKS: Record<BillingCycle, string> = {
  monthly: '',
  yearly: '',
};

export function getCheckoutUrl(cycle: BillingCycle): string | null {
  if (COMMERCIAL_MODE !== 'live_billing') return null;
  const raw = FUTURE_CHECKOUT_LINKS[cycle];
  if (!raw) return null;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === 'https:') return parsed.toString();
  } catch {
    return null;
  }
  return null;
}
