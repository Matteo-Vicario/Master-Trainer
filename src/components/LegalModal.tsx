import React from 'react';
import { FileText, Shield, X } from 'lucide-react';
import type { AppLanguage } from '../types';
import { ENABLE_CLOUD_LOGIN } from '../utils/entitlements';

export type LegalTab = 'privacy' | 'terms';

interface LegalModalProps {
  open: boolean;
  tab: LegalTab;
  lang: AppLanguage;
  onChangeTab: (tab: LegalTab) => void;
  onClose: () => void;
}

const CONTACT_EMAIL = 'matteo.vicario97@gmail.com';

export const LegalModal: React.FC<LegalModalProps> = ({
  open,
  tab,
  lang,
  onChangeTab,
  onClose,
}) => {
  if (!open) return null;

  const isEn = lang === 'en';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-[8px] border border-[var(--border)] bg-[var(--card-white)] p-5 sm:p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-[var(--border)] pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-[6px] border border-[var(--border)] bg-[var(--bg-cream)] text-[var(--ink)]">
              {tab === 'privacy' ? (
                <Shield className="h-5 w-5" strokeWidth={1.6} />
              ) : (
                <FileText className="h-5 w-5" strokeWidth={1.6} />
              )}
            </div>
            <div>
              <h2
                id="legal-modal-title"
                className="font-editorial text-lg font-semibold text-[var(--ink)]"
              >
                {tab === 'privacy'
                  ? isEn
                    ? 'Privacy Policy (GDPR)'
                    : 'Informativa Privacy (GDPR)'
                  : isEn
                  ? 'Terms of Service'
                  : 'Termini di Utilizzo'}
              </h2>
              <p className="text-xs text-[var(--muted)]">
                {isEn
                  ? 'HSK Master — Independent HSK 3.0 Study App (HSK 1, HSK 2 & HSK 3)'
                  : 'HSK Master — App indipendente di preparazione HSK 3.0 (HSK 1, HSK 2 e HSK 3)'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-[5px] border border-[var(--border)] p-1.5 text-[var(--muted)] hover:bg-[var(--bg-sand)] hover:text-[var(--ink)] cursor-pointer"
            aria-label={isEn ? 'Close legal notice' : 'Chiudi informativa legale'}
          >
            <X className="h-4 w-4" strokeWidth={1.6} />
          </button>
        </div>

        <div className="mt-4 inline-flex rounded-[5px] border border-[var(--border)] bg-[var(--bg-cream)] p-0.5">
          <button
            type="button"
            onClick={() => onChangeTab('privacy')}
            className={`rounded-[4px] px-3.5 py-1.5 text-xs font-semibold cursor-pointer transition ${
              tab === 'privacy'
                ? 'bg-[var(--ink)] text-[#FAF7F1]'
                : 'text-[var(--muted)] hover:text-[var(--ink)]'
            }`}
          >
            Privacy Policy
          </button>
          <button
            type="button"
            onClick={() => onChangeTab('terms')}
            className={`rounded-[4px] px-3.5 py-1.5 text-xs font-semibold cursor-pointer transition ${
              tab === 'terms'
                ? 'bg-[var(--ink)] text-[#FAF7F1]'
                : 'text-[var(--muted)] hover:text-[var(--ink)]'
            }`}
          >
            {isEn ? 'Terms of Service' : 'Termini di Servizio'}
          </button>
        </div>

        {tab === 'privacy' ? (
          <div className="mt-4 space-y-3 text-xs text-[var(--ink)] leading-relaxed">
            <section className="rounded-[6px] border border-[var(--border)] bg-[var(--bg-cream)] p-3.5">
              <h3 className="font-semibold text-[13px] text-[var(--ink)]">
                {isEn ? '1. Data Controller & Contact' : '1. Titolare del trattamento e contatti'}
              </h3>
              <p className="mt-1 text-[var(--muted)]">
                {isEn ? (
                  <>
                    This independent educational web app is maintained by{' '}
                    <strong className="text-[var(--ink)]">Matteo Vicario</strong>. For any GDPR
                    request (access, correction, or deletion of your email or cloud data), contact{' '}
                    <a
                      href={`mailto:${CONTACT_EMAIL}`}
                      className="font-semibold text-[var(--ink)] underline underline-offset-2"
                    >
                      {CONTACT_EMAIL}
                    </a>
                    .
                  </>
                ) : (
                  <>
                    Questa applicazione didattica indipendente è gestita da{' '}
                    <strong className="text-[var(--ink)]">Matteo Vicario</strong>. Per qualsiasi
                    richiesta GDPR (accesso, rettifica o cancellazione della tua email o dei dati
                    cloud) puoi scrivere a{' '}
                    <a
                      href={`mailto:${CONTACT_EMAIL}`}
                      className="font-semibold text-[var(--ink)] underline underline-offset-2"
                    >
                      {CONTACT_EMAIL}
                    </a>
                    .
                  </>
                )}
              </p>
            </section>

            <section className="rounded-[6px] border border-[var(--border)] bg-[var(--bg-cream)] p-3.5">
              <h3 className="font-semibold text-[13px] text-[var(--ink)]">
                {isEn
                  ? '2. Local-First Storage & Zero Tracking Cookies'
                  : '2. Uso locale (Local-First) e nessun cookie pubblicitario'}
              </h3>
              <p className="mt-1 text-[var(--muted)]">
                {isEn
                  ? 'All study tools work without an account. Scores, SRS flashcards, exam answers, attempt history, lessons, and voice preferences stay locally in your browser’s localStorage. The app uses no advertising cookies or third-party behavioral trackers.'
                  : 'Tutte le funzioni di studio funzionano senza registrazione. Punteggi, flashcard SRS, risposte alle simulazioni, storico dei tentativi, lezioni e preferenze audio restano esclusivamente nel localStorage del tuo browser. L’app non usa cookie pubblicitari né tracker di profilazione.'}
              </p>
            </section>

            <section className="rounded-[6px] border border-[var(--border)] bg-[var(--bg-cream)] p-3.5">
              <h3 className="font-semibold text-[13px] text-[var(--ink)]">
                {ENABLE_CLOUD_LOGIN
                  ? isEn
                    ? '3. Optional Google Cloud Sync & Self-Service Deletion'
                    : '3. Sincronizzazione Cloud Google (opzionale) e cancellazione autonoma'
                  : isEn
                  ? '3. Google Cloud Sync (Coming Soon)'
                  : '3. Sincronizzazione Cloud Google (In arrivo)'}
              </h3>
              <p className="mt-1 text-[var(--muted)]">
                {ENABLE_CLOUD_LOGIN
                  ? isEn
                    ? 'If you explicitly connect a Google account in Settings, Google Firebase Authentication and Cloud Firestore store your study progress under your personal UID so you can sync across phone and desktop. You can export a JSON copy, disconnect, or permanently delete your cloud data at any time directly from Settings.'
                    : 'Solo se colleghi volontariamente un account Google dalle Impostazioni, Google Firebase Authentication e Cloud Firestore salvano i tuoi progressi associati al tuo UID per sincronizzarli tra telefono e PC. Puoi esportare un backup JSON, scollegare l’account oppure eliminare definitivamente i tuoi dati cloud in autonomia direttamente dalle Impostazioni.'
                  : isEn
                  ? 'Google Sign-In and cross-device cloud sync are currently disabled (coming soon). No user account is created and all study progress stays strictly on your device; you can export or import a local JSON backup anytime from Settings.'
                  : 'L’accesso con Google e la sincronizzazione cloud tra dispositivi sono attualmente disattivati (in arrivo). Non viene creato alcun account utente e tutti i progressi restano esclusivamente sul tuo dispositivo; puoi esportare o importare un backup JSON in locale dalle Impostazioni in qualsiasi momento.'}
              </p>
            </section>

            <section className="rounded-[6px] border border-[var(--border)] bg-[var(--bg-cream)] p-3.5">
              <h3 className="font-semibold text-[13px] text-[var(--ink)]">
                {isEn ? '4. Optional Updates Email List' : '4. Iscrizione facoltativa agli aggiornamenti'}
              </h3>
              <p className="mt-1 text-[var(--muted)]">
                {isEn
                  ? 'If you voluntarily submit your email for app updates, we store only your email address and consent timestamp on Google Cloud Firestore. It is readable strictly by the administrator, never sold or shared with third parties, and deleted promptly upon request.'
                  : 'Se lasci volontariamente la tua email per ricevere aggiornamenti sull’app, salviamo esclusivamente indirizzo email e data del consenso su Google Cloud Firestore. Il dato è visibile solo all’amministratore, non viene mai ceduto a terzi e viene rimosso su semplice richiesta.'}
              </p>
            </section>

            <section className="rounded-[6px] border border-[var(--border)] bg-[var(--bg-cream)] p-3.5">
              <h3 className="font-semibold text-[13px] text-[var(--ink)]">
                {isEn ? '5. Audio & Speech Recognition' : '5. Audio e Riconoscimento Vocale'}
              </h3>
              <p className="mt-1 text-[var(--muted)]">
                {isEn
                  ? 'Mandarin audio playback and pronunciation checks run via your browser’s Web Speech API (with automatic Mandarin TTS audio fallback when local voices are unavailable). No microphone recordings are stored on our servers.'
                  : 'La sintesi vocale in mandarino e la prova di pronuncia utilizzano la Web Speech API del browser (con motore audio Mandarino di riserva se il dispositivo non ha voci locali). Nessuna registrazione vocale viene salvata sui nostri server.'}
              </p>
            </section>
          </div>
        ) : (
          <div className="mt-4 space-y-3 text-xs text-[var(--ink)] leading-relaxed">
            <section className="rounded-[6px] border border-[var(--border)] bg-[var(--bg-cream)] p-3.5">
              <h3 className="font-semibold text-[13px] text-[var(--ink)]">
                {isEn
                  ? '1. Independent Educational Project (No CTI / CLEC Affiliation)'
                  : '1. Progetto didattico indipendente (nessuna affiliazione CTI / CLEC)'}
              </h3>
              <p className="mt-1 text-[var(--muted)]">
                {isEn
                  ? 'HSK Master is an independent study application aligned with the HSK 3.0 syllabus for levels 1 and 2. HSK is a registered trademark of Chinese Testing International (CTI) / CLEC. This application is not affiliated with, endorsed by, or sponsored by CTI, CLEC, or Hanban.'
                  : 'HSK Master è un’applicazione didattica indipendente allineata al programma HSK 3.0 per i livelli 1 e 2. “HSK” è un marchio registrato di Chinese Testing International (CTI) / CLEC. Questa app non è affiliata, approvata né sponsorizzata da CTI, CLEC o Hanban.'}
              </p>
            </section>

            <section className="rounded-[6px] border border-[var(--border)] bg-[var(--bg-cream)] p-3.5">
              <h3 className="font-semibold text-[13px] text-[var(--ink)]">
                {isEn ? '2. Free Access & No Payments' : '2. Accesso gratuito e assenza di pagamenti'}
              </h3>
              <p className="mt-1 text-[var(--muted)]">
                {isEn
                  ? 'The application is currently offered completely free of charge for personal study, with no subscriptions, hidden fees, or payment collection.'
                  : 'L’applicazione è attualmente offerta gratuitamente per lo studio personale, senza abbonamenti attivi, costi nascosti né raccolta di pagamenti.'}
              </p>
            </section>

            <section className="rounded-[6px] border border-[var(--border)] bg-[var(--bg-cream)] p-3.5">
              <h3 className="font-semibold text-[13px] text-[var(--ink)]">
                {isEn ? '3. Original Content & Personal Use' : '3. Contenuti originali e uso personale'}
              </h3>
              <p className="mt-1 text-[var(--muted)]">
                {isEn
                  ? 'All practice exams, listening dialogues, reading passages, grammar explanations, and Italian/English translations in HSK Master are original educational materials provided strictly for personal study, with no guarantee of official exam outcome.'
                  : 'Tutte le simulazioni d’esame, i dialoghi di ascolto, i testi di lettura, le spiegazioni grammaticali e le traduzioni presenti in HSK Master sono materiali didattici originali destinati esclusivamente allo studio personale, senza garanzia sull’esito dell’esame ufficiale.'}
              </p>
            </section>
          </div>
        )}

        <div className="mt-5 flex justify-end border-t border-[var(--border)] pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-[5px] bg-[var(--ink)] px-5 py-2 text-xs font-semibold text-[#FAF7F1] hover:bg-[#30353C] cursor-pointer"
          >
            {isEn ? 'Close' : 'Chiudi'}
          </button>
        </div>
      </div>
    </div>
  );
};
