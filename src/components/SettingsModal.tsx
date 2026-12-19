import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Clock,
  Cloud,
  CloudOff,
  Crown,
  Download,
  Globe,
  LogIn,
  LogOut,
  RefreshCw,
  RotateCcw,
  Settings,
  ShieldCheck,
  Trash2,
  Upload,
  Users,
  Volume2,
  X,
} from 'lucide-react';
import type { AppLanguage, BillingCycle, PlanTier, SubscriptionState } from '../types';
import {
  type MandarinVoiceOption,
  getAvailableMandarinVoices,
  subscribeVoicesChanged,
  testMandarinVoice,
} from '../utils/audioEngine';
import {
  COMMERCIAL_MODE,
  ENABLE_CLOUD_LOGIN,
  ENABLE_PREVIEW_PLAN_SWITCHER,
  IS_FREE_OPEN_MODE,
  PLAN_PRICING,
  PRO_FEATURE_META,
} from '../utils/entitlements';
import {
  type WaitlistEntry,
  deleteWaitlistSignupAdmin,
  downloadWaitlistCsv,
  fetchWaitlistSignupsAdmin,
} from '../utils/cloudSync';
import { PWAInstallButton } from './PWAInstallButton';

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  lang: AppLanguage;
  onChangeLanguage: (lang: AppLanguage) => void;
  showHanzi: boolean;
  onChangeShowHanzi: (show: boolean) => void;
  subscription: SubscriptionState;
  isAdmin: boolean;
  cloudUserEmail: string | null;
  cloudSyncing: boolean;
  lastCloudSyncAt: number | null;
  onConnectCloudAccount: () => Promise<{ ok: boolean; message: string }>;
  onDisconnectCloudAccount: () => Promise<void>;
  onDeleteCloudAccountData: () => Promise<{ ok: boolean; message: string }>;
  onManualCloudSync: () => Promise<{ ok: boolean; message: string }>;
  onChangePreviewPlan: (plan: PlanTier, cycle?: BillingCycle) => void;
  onOpenPaywall: () => void;
  onExportBackup: () => void;
  onImportBackup: (rawJson: string) => { ok: boolean; message: string };
  onResetScope: (scope: 'srs' | 'exams' | 'all') => void;
  preferredVoiceUri: string;
  audioSpeed: number;
  onChangePreferredVoiceUri: (uri: string) => void;
  statsSummary: {
    examAnswered: number;
    srsReviewed: number;
    dailyStreak: number;
  };
}

function getFeatureShortLabel(featureKey: WaitlistEntry['interestedFeature']): string {
  if (featureKey === 'general') return 'Generale';
  return PRO_FEATURE_META[featureKey]?.title ?? featureKey;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  open,
  onClose,
  lang,
  onChangeLanguage,
  showHanzi,
  onChangeShowHanzi,
  subscription,
  isAdmin,
  cloudUserEmail,
  cloudSyncing,
  lastCloudSyncAt,
  onConnectCloudAccount,
  onDisconnectCloudAccount,
  onDeleteCloudAccountData,
  onManualCloudSync,
  onChangePreviewPlan,
  onOpenPaywall,
  onExportBackup,
  onImportBackup,
  onResetScope,
  preferredVoiceUri,
  audioSpeed,
  onChangePreferredVoiceUri,
  statsSummary,
}) => {
  const [confirmReset, setConfirmReset] = useState<'srs' | 'exams' | 'all' | null>(null);
  const [confirmDeleteCloud, setConfirmDeleteCloud] = useState(false);
  const [statusBanner, setStatusBanner] = useState<{ ok: boolean; text: string } | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [mandarinVoices, setMandarinVoices] = useState<MandarinVoiceOption[]>(() =>
    getAvailableMandarinVoices()
  );

  // Admin Waitlist Viewer state
  const [waitlistEntries, setWaitlistEntries] = useState<WaitlistEntry[]>([]);
  const [waitlistLoading, setWaitlistLoading] = useState(false);
  const [waitlistError, setWaitlistError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    setMandarinVoices(getAvailableMandarinVoices());
    return subscribeVoicesChanged(() => {
      setMandarinVoices(getAvailableMandarinVoices());
    });
  }, [open]);

  const loadAdminWaitlist = useCallback(async () => {
    if (!isAdmin) return;
    setWaitlistLoading(true);
    setWaitlistError(null);
    try {
      const items = await fetchWaitlistSignupsAdmin();
      setWaitlistEntries(items);
    } catch {
      setWaitlistError('Impossibile caricare la lista d’attesa in questo momento.');
    } finally {
      setWaitlistLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (open && isAdmin) {
      void loadAdminWaitlist();
    }
  }, [open, isAdmin, loadAdminWaitlist]);

  if (!open) return null;

  const isEn = lang === 'en';
  const isPro = subscription.plan === 'pro';
  const isWaitlistMode = COMMERCIAL_MODE === 'waitlist';
  const canSwitchPreview = isAdmin || ENABLE_PREVIEW_PLAN_SWITCHER;

  const handleConnect = async () => {
    setAuthBusy(true);
    setStatusBanner(null);
    try {
      const res = await onConnectCloudAccount();
      setStatusBanner({ ok: res.ok, text: res.message });
    } finally {
      setAuthBusy(false);
    }
  };

  const handleDisconnect = async () => {
    setAuthBusy(true);
    setStatusBanner(null);
    try {
      await onDisconnectCloudAccount();
      setWaitlistEntries([]);
      setStatusBanner({
        ok: true,
        text: isEn
          ? 'Google account disconnected. Your progress remains safely saved locally in this browser.'
          : 'Account Google scollegato. I tuoi progressi restano comunque salvati localmente su questo browser.',
      });
    } finally {
      setAuthBusy(false);
    }
  };

  const handleManualSync = async () => {
    setAuthBusy(true);
    try {
      const res = await onManualCloudSync();
      setStatusBanner({ ok: res.ok, text: res.message });
    } finally {
      setAuthBusy(false);
    }
  };

  const handleDeleteCloudData = async () => {
    if (!confirmDeleteCloud) {
      setConfirmDeleteCloud(true);
      return;
    }
    setAuthBusy(true);
    setConfirmDeleteCloud(false);
    setStatusBanner(null);
    try {
      const res = await onDeleteCloudAccountData();
      if (res.ok) {
        setWaitlistEntries([]);
      }
      setStatusBanner({ ok: res.ok, text: res.message });
    } finally {
      setAuthBusy(false);
    }
  };

  const handleDeleteWaitlistItem = async (id: string) => {
    try {
      await deleteWaitlistSignupAdmin(id);
      setWaitlistEntries((prev) => prev.filter((item) => item.id !== id));
    } catch {
      setWaitlistError(
        isEn ? 'Error removing entry.' : 'Errore durante la rimozione del contatto.'
      );
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setStatusBanner({
        ok: false,
        text: isEn
          ? 'File too large (max 2 MB). Select a valid JSON backup.'
          : 'File troppo grande (massimo 2 MB). Seleziona un backup JSON valido.',
      });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      const result = onImportBackup(content);
      setStatusBanner({ ok: result.ok, text: result.message });
    };
    reader.onerror = () => {
      setStatusBanner({
        ok: false,
        text: isEn ? 'Could not read the selected file.' : 'Impossibile leggere il file selezionato.',
      });
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const triggerReset = (scope: 'srs' | 'exams' | 'all') => {
    if (confirmReset === scope) {
      onResetScope(scope);
      setConfirmReset(null);
      setStatusBanner({
        ok: true,
        text: isEn
          ? scope === 'srs'
            ? 'SRS flashcard history cleared.'
            : scope === 'exams'
            ? 'All 5 simulation scores cleared.'
            : 'All local progress has been reset.'
          : scope === 'srs'
          ? 'Cronologia SRS delle flashcard azzerata.'
          : scope === 'exams'
          ? 'Risultati delle 5 simulazioni azzerati.'
          : 'Tutti i progressi locali sono stati azzerati.',
      });
    } else {
      setConfirmReset(scope);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
    >
      <div
        className="w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-2xl border border-[var(--border)] bg-white p-5 sm:p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[var(--border)] pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--bg-sand)] text-[var(--ink)]">
              <Settings className="h-5 w-5" />
            </div>
            <div>
              <h2 id="settings-modal-title" className="text-lg font-extrabold text-[var(--ink)]">
                {IS_FREE_OPEN_MODE
                  ? isEn
                    ? 'Settings & Cloud Account'
                    : 'Impostazioni & Account Cloud'
                  : isEn
                  ? 'Settings, Plan & Cloud Account'
                  : 'Impostazioni, Piano & Account Cloud'}
              </h2>
              <p className="text-xs text-[var(--muted)]">
                {IS_FREE_OPEN_MODE
                  ? isEn
                    ? 'Manage language, optional Google cloud sync, and local backups.'
                    : 'Gestisci lingua, sincronizzazione cloud opzionale con Google e backup locali.'
                  : isEn
                  ? 'Manage language, plan, optional Google cloud sync, and local backups.'
                  : 'Gestisci lingua, piano, sincronizzazione cloud opzionale con Google e backup locali.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[var(--border)] p-1.5 text-[var(--muted)] hover:bg-[var(--bg-sand)] hover:text-[var(--ink)] cursor-pointer"
            aria-label={isEn ? 'Close settings' : 'Chiudi impostazioni'}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Quick Language Bar */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-[6px] border border-[var(--border)] bg-[var(--bg-cream)] px-4 py-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--ink)]">
              <Globe className="h-3.5 w-3.5 text-[var(--muted)]" strokeWidth={1.6} />
              <span>{isEn ? 'Interface Language' : 'Lingua Interfaccia'}</span>
            </div>
            <div className="text-[11px] text-[var(--muted)]">
              {isEn ? 'Switch instantly between Italian and English' : 'Cambia istantaneamente tra Italiano e English'}
            </div>
          </div>
          <div className="inline-flex rounded-[4px] border border-[var(--border)] bg-[var(--card-white)] p-0.5">
            <button
              type="button"
              onClick={() => onChangeLanguage('it')}
              className={`rounded-[3px] px-3 py-1 text-xs font-semibold cursor-pointer transition ${
                lang === 'it'
                  ? 'bg-[var(--hsk-red)] text-white'
                  : 'text-[var(--muted)] hover:text-[var(--ink)]'
              }`}
            >
              Italiano
            </button>
            <button
              type="button"
              onClick={() => onChangeLanguage('en')}
              className={`rounded-[3px] px-3 py-1 text-xs font-semibold cursor-pointer transition ${
                lang === 'en'
                  ? 'bg-[var(--hsk-red)] text-white'
                  : 'text-[var(--muted)] hover:text-[var(--ink)]'
              }`}
            >
              English
            </button>
          </div>
        </div>

        {/* Global Chinese Script Display Toggle (Pinyin-first) */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-[6px] border border-[var(--border)] bg-[var(--bg-cream)] px-4 py-3">
          <div className="min-w-0 flex-1">
            <div className="text-xs font-semibold text-[var(--ink)]">
              {isEn ? 'Chinese Display (Pinyin-first)' : 'Visualizzazione Cinese (Pinyin principale)'}
            </div>
            <div className="text-[11px] text-[var(--muted)]">
              {isEn
                ? 'Hide secondary Hanzi characters across lessons, quizzes, flashcards and stories (kept in Writing & Radicals).'
                : 'Nascondi i caratteri cinesi secondari in lezioni, quiz, flashcard e storie (restano visibili in Scrittura e Radicali).'}
            </div>
          </div>
          <div className="inline-flex rounded-[4px] border border-[var(--border)] bg-[var(--card-white)] p-0.5 shrink-0">
            <button
              type="button"
              onClick={() => onChangeShowHanzi(true)}
              className={`rounded-[3px] px-3 py-1 text-xs font-semibold cursor-pointer transition ${
                showHanzi
                  ? 'bg-[var(--ink)] text-[#FAF7F1]'
                  : 'text-[var(--muted)] hover:text-[var(--ink)]'
              }`}
            >
              {isEn ? 'Pinyin + Hanzi' : 'Pinyin + Caratteri'}
            </button>
            <button
              type="button"
              onClick={() => onChangeShowHanzi(false)}
              className={`rounded-[3px] px-3 py-1 text-xs font-semibold cursor-pointer transition ${
                !showHanzi
                  ? 'bg-[var(--hsk-red)] text-white'
                  : 'text-[var(--muted)] hover:text-[var(--ink)]'
              }`}
            >
              {isEn ? 'Pinyin Only' : 'Solo Pinyin'}
            </button>
          </div>
        </div>

        {/* Mandarin Voice Selector & Audio Test */}
        <div className="mt-3 rounded-[6px] border border-[var(--border)] bg-[var(--bg-cream)] px-4 py-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--ink)]">
                <Volume2 className="h-3.5 w-3.5 text-[var(--muted)]" strokeWidth={1.6} />
                <span>{isEn ? 'Mandarin Voice & Audio Test' : 'Voce Mandarina & Test Audio'}</span>
              </div>
              <div className="text-[11px] text-[var(--muted)]">
                {mandarinVoices.length > 0
                  ? isEn
                    ? `${mandarinVoices.length} Mandarin device voices detected`
                    : `${mandarinVoices.length} voci cinesi rilevate sul dispositivo`
                  : isEn
                  ? 'No local zh-CN voice installed — automatic Mandarin MP3 fallback active.'
                  : 'Nessuna voce zh-CN locale rilevata: attivo il motore MP3 Mandarino automatico.'}
              </div>
            </div>
            <button
              type="button"
              onClick={() => testMandarinVoice(preferredVoiceUri, audioSpeed)}
              className="inline-flex items-center gap-1.5 rounded-[4px] border border-[var(--border-strong)] bg-[var(--card-white)] px-3 py-1.5 text-xs font-semibold text-[var(--ink)] hover:border-[var(--hsk-red)] hover:text-[var(--hsk-red)] transition-colors cursor-pointer"
            >
              <Volume2 className="h-3.5 w-3.5" strokeWidth={1.6} />
              <span>{isEn ? 'Test Audio' : 'Prova audio'}</span>
            </button>
          </div>
          {mandarinVoices.length > 0 && (
            <div className="mt-2.5">
              <select
                value={preferredVoiceUri}
                onChange={(e) => onChangePreferredVoiceUri(e.target.value)}
                aria-label={isEn ? 'Select Mandarin voice' : 'Seleziona voce Mandarina'}
                className="w-full rounded-[4px] border border-[var(--border)] bg-[var(--card-white)] px-3 py-2 text-xs font-medium text-[var(--ink)] focus:border-[var(--hsk-red)] focus:outline-none"
              >
                <option value="">
                  {isEn
                    ? 'Automatic (best available male/female alternation)'
                    : 'Automatica (alternanza migliore uomo/donna)'}
                </option>
                {mandarinVoices.map((v) => (
                  <option key={v.voiceURI} value={v.voiceURI}>
                    {v.name} ({v.lang})
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {statusBanner && (
          <div
            className={`mt-4 rounded-xl border px-3.5 py-2.5 text-xs font-bold ${
              statusBanner.ok
                ? 'border-[#86EFAC] bg-[var(--forest-green-light)] text-[#065F46]'
                : 'border-[#FCA5A5] bg-[var(--hsk-red-light)] text-[var(--hsk-red-dark)]'
            }`}
          >
            {statusBanner.text}
          </div>
        )}

        {/* Section 1: Subscription & Plan (hidden in free_open mode, kept in standby) */}
        {!IS_FREE_OPEN_MODE && (
          <section className="mt-4 rounded-xl border border-[var(--border)] bg-[var(--bg-cream)] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Crown className={`h-4 w-4 ${isPro ? 'text-[var(--gold)]' : 'text-[var(--muted)]'}`} />
                <h3 className="text-sm font-extrabold text-[var(--ink)]">1. Piano e Funzioni Pro</h3>
              </div>
              <span
                className={`text-xs font-extrabold ${
                  isPro ? 'text-[var(--forest-green)]' : 'text-[var(--muted)]'
                }`}
              >
                {isPro
                  ? `Piano Pro attivo (${PLAN_PRICING[subscription.billingCycle].label})`
                  : isWaitlistMode
                  ? 'Piano Free attivo • Pro in lista d’attesa'
                  : 'Piano Free attivo'}
              </span>
            </div>

            <p className="mt-1.5 text-xs text-[var(--muted)] leading-relaxed">
              {isPro
                ? 'Hai accesso completo a tutte le 10 simulazioni HSK 1 & HSK 2 (500 quesiti), al Simulatore di Pronuncia Vocale e alla Sfida Rapida da 5 Minuti.'
                : isWaitlistMode
                ? 'Prova 1, Vocabolario, Componi Frasi, Flashcard SRS e Regole d’Oro sono subito aperti. Lascia la tua email in Lista d’attesa Pro per sbloccare subito GRATIS tutte le 10 Prove (HSK 1 & HSK 2)!'
                : 'La Prova 1, il Vocabolario, Componi Frasi, SRS e le Regole d’Oro sono gratuiti. Passa a Pro per sbloccare Prove 2–5, Pronuncia e Sfida 5 Minuti.'}
            </p>

            <div className="mt-3 flex flex-wrap gap-2">
              {!isPro && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenPaywall();
                  }}
                  className="rounded-xl bg-[var(--hsk-red)] px-4 py-2 text-xs font-extrabold text-white hover:bg-[var(--hsk-red-dark)] cursor-pointer"
                >
                  {isWaitlistMode ? 'Sblocca Gratis le 10 Prove (Email)' : 'Scopri HSK Master Pro'}
                </button>
              )}
            </div>

            {canSwitchPreview && (
              <div className="mt-3 rounded-lg border border-dashed border-[#C8C0B2] bg-white p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-extrabold text-[var(--ink)]">
                      Modalità Anteprima Pro (Solo Admin)
                    </div>
                    <div className="text-[11px] text-[var(--muted)]">
                      Attiva o disattiva Pro localmente per testare tutte le funzioni già pronte. I
                      visitatori pubblici vedono sempre il piano Free + Lista d’attesa.
                    </div>
                  </div>
                  <div className="inline-flex rounded-lg border border-[var(--border)] bg-[var(--bg-cream)] p-0.5">
                    <button
                      type="button"
                      onClick={() => {
                        onChangePreviewPlan('free');
                        setStatusBanner({
                          ok: true,
                          text: 'Modalità Free attiva: Prove 2–5, Pronuncia e Sfida 5 Minuti aprono la Lista d’attesa Pro.',
                        });
                      }}
                      className={`rounded-md px-3 py-1 text-xs font-extrabold cursor-pointer transition ${
                        !isPro
                          ? 'bg-[var(--ink)] text-white'
                          : 'text-[var(--muted)] hover:text-[var(--ink)]'
                      }`}
                    >
                      Free
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onChangePreviewPlan('pro', 'yearly');
                        setStatusBanner({
                          ok: true,
                          text: 'Modalità Pro Admin attiva: tutte le 5 simulazioni, Pronuncia e Sfida 5 Minuti sono sbloccate.',
                        });
                      }}
                      className={`rounded-md px-3 py-1 text-xs font-extrabold cursor-pointer transition ${
                        isPro
                          ? 'bg-[var(--gold)] text-white'
                          : 'text-[var(--muted)] hover:text-[var(--ink)]'
                      }`}
                    >
                      Pro
                    </button>
                  </div>
                </div>
              </div>
            )}
          </section>
        )}

        {/* Section: Optional Cloud Account */}
        <section className="mt-4 rounded-xl border border-[var(--border)] bg-[var(--bg-cream)] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {cloudUserEmail ? (
                <Cloud className="h-4 w-4 text-[var(--forest-green)]" />
              ) : (
                <CloudOff className="h-4 w-4 text-[var(--slate-teal)]" />
              )}
              <h3 className="text-sm font-extrabold text-[var(--ink)]">
                {IS_FREE_OPEN_MODE ? '1.' : '2.'}{' '}
                {isEn
                  ? 'Account & Cloud Sync'
                  : 'Account & Sincronizzazione Cloud'}
              </h3>
            </div>
            <span
              className={`text-xs font-bold ${
                cloudUserEmail
                  ? 'text-[var(--forest-green)]'
                  : !ENABLE_CLOUD_LOGIN
                  ? 'text-[var(--muted)]'
                  : 'text-[var(--slate-teal-dark)]'
              }`}
            >
              {cloudUserEmail
                ? isEn
                  ? 'Cloud Connected'
                  : 'Cloud Collegato'
                : !ENABLE_CLOUD_LOGIN
                ? isEn
                  ? 'Coming Soon'
                  : 'In arrivo'
                : isEn
                ? 'Local Storage Only'
                : 'Solo Archiviazione Locale'}
            </span>
          </div>

          <p className="mt-1.5 text-xs text-[var(--muted)] leading-relaxed">
            {cloudUserEmail ? (
              <>
                Account collegato: <strong className="text-[var(--ink)]">{cloudUserEmail}</strong>.
                I tuoi progressi ({statsSummary.examAnswered} risposte d’esame,{' '}
                {statsSummary.srsReviewed} carte SRS, serie {statsSummary.dailyStreak}g) vengono
                salvati automaticamente sul cloud.
                {lastCloudSyncAt && (
                  <>
                    {' '}
                    Ultimo salvataggio:{' '}
                    <span className="tabular-nums">
                      {new Date(lastCloudSyncAt).toLocaleTimeString('it-IT', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                    .
                  </>
                )}
              </>
            ) : !ENABLE_CLOUD_LOGIN ? (
              isEn ? (
                <>
                  Google Sign-In and cross-device cloud sync are coming soon. Right now no account is
                  needed: your progress ({statsSummary.examAnswered} exam answers,{' '}
                  {statsSummary.srsReviewed} SRS cards, {statsSummary.dailyStreak}d streak) stays
                  saved locally on this device, and you can export or restore a JSON backup below
                  anytime.
                </>
              ) : (
                <>
                  L’accesso con Google e la sincronizzazione tra dispositivi arriveranno a breve. Al
                  momento non serve alcun account: i tuoi progressi ({statsSummary.examAnswered}{' '}
                  risposte d’esame, {statsSummary.srsReviewed} carte SRS, serie{' '}
                  {statsSummary.dailyStreak}g) restano salvati in locale su questo dispositivo e
                  puoi sempre esportarli o ripristinarli con il Backup JSON qui sotto.
                </>
              )
            ) : (
              <>
                Nessun login è obbligatorio per studiare: i tuoi progressi (
                {statsSummary.examAnswered} risposte d’esame, {statsSummary.srsReviewed} carte SRS,
                serie {statsSummary.dailyStreak}g) restano sul browser. Collega il tuo account
                Google quando vuoi per sincronizzarli tra telefono e PC.
              </>
            )}
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            {cloudUserEmail ? (
              <>
                <button
                  type="button"
                  disabled={authBusy || cloudSyncing}
                  onClick={handleManualSync}
                  className="rounded-xl border border-[var(--slate-teal)] bg-[var(--slate-teal-light)] px-3.5 py-2 text-xs font-extrabold text-[var(--slate-teal-dark)] hover:bg-[var(--slate-teal)] hover:text-white disabled:opacity-60 transition cursor-pointer inline-flex items-center gap-1.5"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${cloudSyncing ? 'animate-spin' : ''}`} />
                  <span>{cloudSyncing ? 'Sincronizzazione...' : 'Sincronizza ora'}</span>
                </button>
                <button
                  type="button"
                  disabled={authBusy}
                  onClick={handleDisconnect}
                  className="rounded-xl border border-[var(--border)] bg-white px-3.5 py-2 text-xs font-extrabold text-[var(--ink)] hover:bg-[var(--bg-sand)] disabled:opacity-60 transition cursor-pointer inline-flex items-center gap-1.5"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>{isEn ? 'Disconnect' : 'Disconnetti'}</span>
                </button>
                <button
                  type="button"
                  disabled={authBusy}
                  onClick={handleDeleteCloudData}
                  className="rounded-xl border border-[#FCA5A5] bg-[var(--hsk-red-light)] px-3.5 py-2 text-xs font-extrabold text-[var(--hsk-red-dark)] hover:bg-[var(--hsk-red)] hover:text-white disabled:opacity-60 transition cursor-pointer inline-flex items-center gap-1.5"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>
                    {confirmDeleteCloud
                      ? isEn
                        ? 'Confirm permanent cloud deletion?'
                        : 'Conferma eliminazione dati cloud?'
                      : isEn
                      ? 'Delete Cloud Data'
                      : 'Elimina dati cloud'}
                  </span>
                </button>
              </>
            ) : ENABLE_CLOUD_LOGIN ? (
              <button
                type="button"
                disabled={authBusy}
                onClick={handleConnect}
                className="rounded-xl border border-[var(--slate-teal)] bg-[var(--slate-teal-light)] px-4 py-2 text-xs font-extrabold text-[var(--slate-teal-dark)] hover:bg-[var(--slate-teal)] hover:text-white disabled:opacity-60 transition cursor-pointer inline-flex items-center gap-1.5"
              >
                <LogIn className="h-3.5 w-3.5" />
                <span>{authBusy ? 'Collegamento...' : 'Collega Account Google (Opzionale)'}</span>
              </button>
            ) : (
              <div
                aria-disabled="true"
                className="inline-flex items-center gap-1.5 rounded-[5px] border border-[var(--border)] bg-[var(--card-white)] px-3.5 py-2 text-xs font-semibold text-[var(--muted)]"
              >
                <Clock className="h-3.5 w-3.5" strokeWidth={1.6} />
                <span>
                  {isEn ? 'Google Sign-In — Coming Soon' : 'Accesso con Google — In arrivo'}
                </span>
              </div>
            )}
          </div>
        </section>

        {/* Admin-Only Section: Waitlist Dashboard */}
        {isAdmin && (
          <section className="mt-4 rounded-xl border-2 border-[#C3DFE3] bg-[var(--slate-teal-light)]/40 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-[var(--slate-teal-dark)]" />
                <h3 className="text-sm font-extrabold text-[var(--ink)]">
                  {IS_FREE_OPEN_MODE
                    ? `Pannello Admin: Iscritti Novità & Aggiornamenti (${waitlistEntries.length})`
                    : `Pannello Admin: Lista d’attesa Pro (${waitlistEntries.length})`}
                </h3>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={waitlistLoading}
                  onClick={() => void loadAdminWaitlist()}
                  className="rounded-lg border border-[var(--border)] bg-white px-2.5 py-1 text-[11px] font-extrabold text-[var(--ink)] hover:bg-[var(--bg-sand)] cursor-pointer inline-flex items-center gap-1"
                >
                  <RefreshCw className={`h-3 w-3 ${waitlistLoading ? 'animate-spin' : ''}`} />
                  <span>Aggiorna</span>
                </button>
                <button
                  type="button"
                  disabled={waitlistEntries.length === 0}
                  onClick={() => downloadWaitlistCsv(waitlistEntries)}
                  className="rounded-lg bg-[var(--slate-teal)] px-2.5 py-1 text-[11px] font-extrabold text-white hover:bg-[var(--slate-teal-dark)] disabled:opacity-50 cursor-pointer inline-flex items-center gap-1"
                >
                  <Download className="h-3 w-3" />
                  <span>Scarica CSV</span>
                </button>
              </div>
            </div>

            <p className="mt-1 text-[11px] text-[var(--muted)] flex items-center gap-1">
              <ShieldCheck className="h-3.5 w-3.5 text-[var(--forest-green)] shrink-0" />
              Visibile solo al tuo account amministratore verificato.
            </p>

            {waitlistError && (
              <div className="mt-2 rounded-lg border border-[#FCA5A5] bg-[var(--hsk-red-light)] px-3 py-1.5 text-xs font-bold text-[var(--hsk-red-dark)]">
                {waitlistError}
              </div>
            )}

            {waitlistLoading ? (
              <div className="mt-3 text-xs font-semibold text-[var(--muted)]">
                Caricamento iscritti...
              </div>
            ) : waitlistEntries.length === 0 ? (
              <div className="mt-3 rounded-lg border border-dashed border-[var(--border)] bg-white/80 p-3 text-xs text-[var(--muted)]">
                {IS_FREE_OPEN_MODE
                  ? 'Nessun iscritto alle novità finora. Appena gli studenti lasceranno la loro email a fine esercizio, compariranno qui pronte per l’export CSV.'
                  : 'Nessuna iscrizione alla Lista d’attesa Pro finora. Appena i visitatori lasceranno la loro email, compariranno qui pronte per l’export CSV.'}
              </div>
            ) : (
              <div className="mt-3 max-h-56 overflow-y-auto rounded-lg border border-[var(--border)] bg-white divide-y divide-[var(--border)]">
                {waitlistEntries.map((entry) => (
                  <div
                    key={entry.id}
                    className="flex items-center justify-between gap-2 px-3 py-2 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="font-extrabold text-[var(--ink)] truncate">{entry.email}</div>
                      <div className="text-[11px] text-[var(--muted)]">
                        {IS_FREE_OPEN_MODE ? (
                          <>
                            Origine: <strong>{entry.sourceScreen || 'app'}</strong>
                          </>
                        ) : (
                          <>
                            {getFeatureShortLabel(entry.interestedFeature)} • Piano:{' '}
                            <strong>{entry.preferredCycle === 'yearly' ? 'Annuale' : 'Mensile'}</strong>
                          </>
                        )}
                        {entry.createdAtMs && (
                          <> • {new Date(entry.createdAtMs).toLocaleDateString('it-IT')}</>
                        )}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleDeleteWaitlistItem(entry.id)}
                      className="rounded-md p-1 text-[var(--muted)] hover:bg-[var(--hsk-red-light)] hover:text-[var(--hsk-red)] cursor-pointer shrink-0"
                      title="Rimuovi iscrizione"
                      aria-label={`Rimuovi ${entry.email}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Section: Backup & Data Management */}
        <section className="mt-4 rounded-xl border border-[var(--border)] bg-[var(--bg-cream)] p-4">
          <h3 className="text-sm font-extrabold text-[var(--ink)]">
            {IS_FREE_OPEN_MODE ? '2.' : '3.'} Backup Locale &amp; Gestione Dati
          </h3>
          <p className="mt-1 text-xs text-[var(--muted)]">
            Esporta i tuoi progressi in un file JSON o ripristinali su un altro dispositivo anche
            senza account cloud.
          </p>

          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                onExportBackup();
                setStatusBanner({
                  ok: true,
                  text: 'Backup JSON scaricato sul dispositivo.',
                });
              }}
              className="rounded-xl border border-[var(--border)] bg-white px-3.5 py-2 text-xs font-extrabold text-[var(--ink)] hover:bg-[var(--bg-sand)] cursor-pointer inline-flex items-center gap-1.5"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Esporta Backup JSON</span>
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="rounded-xl border border-[var(--border)] bg-white px-3.5 py-2 text-xs font-extrabold text-[var(--ink)] hover:bg-[var(--bg-sand)] cursor-pointer inline-flex items-center gap-1.5"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>Importa Backup</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleFileChange}
              className="hidden"
            />
          </div>

          <div className="mt-3 border-t border-dashed border-[var(--border)] pt-3 flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-bold text-[var(--muted)] flex items-center gap-1 mr-1">
              <RotateCcw className="h-3 w-3" />
              Reset selettivo:
            </span>
            <button
              type="button"
              onClick={() => triggerReset('srs')}
              className="rounded-lg border border-[var(--border)] bg-white px-2.5 py-1 text-[11px] font-bold text-[var(--ink)] hover:border-[var(--hsk-red)] hover:text-[var(--hsk-red)] cursor-pointer"
            >
              {confirmReset === 'srs' ? 'Conferma reset SRS?' : 'Azzera SRS'}
            </button>
            <button
              type="button"
              onClick={() => triggerReset('exams')}
              className="rounded-lg border border-[var(--border)] bg-white px-2.5 py-1 text-[11px] font-bold text-[var(--ink)] hover:border-[var(--hsk-red)] hover:text-[var(--hsk-red)] cursor-pointer"
            >
              {confirmReset === 'exams' ? 'Conferma reset Prove?' : 'Azzera Simulazioni'}
            </button>
            <button
              type="button"
              onClick={() => triggerReset('all')}
              className="rounded-lg border border-[#FCA5A5] bg-[var(--hsk-red-light)] px-2.5 py-1 text-[11px] font-bold text-[var(--hsk-red-dark)] hover:bg-[var(--hsk-red)] hover:text-white cursor-pointer"
            >
              {confirmReset === 'all' ? 'Sicuro? Clicca ancora' : 'Azzera Tutto'}
            </button>
          </div>
        </section>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-4">
          <PWAInstallButton lang={lang} />
          <button
            type="button"
            onClick={onClose}
            className="ml-auto rounded-xl bg-[var(--ink)] px-5 py-2 text-xs font-extrabold text-white hover:bg-[#30353C] cursor-pointer"
          >
            {isEn ? 'Close Settings' : 'Chiudi Impostazioni'}
          </button>
        </div>
      </div>
    </div>
  );
};
