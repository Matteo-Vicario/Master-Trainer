import React from 'react';
import { FileText, Shield, X } from 'lucide-react';
import type { AppLanguage } from '../types';

export type LegalTab = 'privacy' | 'terms';

interface LegalModalProps {
  open: boolean;
  tab: LegalTab;
  lang: AppLanguage;
  onChangeTab: (tab: LegalTab) => void;
  onClose: () => void;
}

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
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-[var(--border)] bg-white p-5 sm:p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-[var(--border)] pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--slate-teal-light)] text-[var(--slate-teal-dark)]">
              {tab === 'privacy' ? <Shield className="h-5 w-5" /> : <FileText className="h-5 w-5" />}
            </div>
            <div>
              <h2 id="legal-modal-title" className="text-lg font-extrabold text-[var(--ink)]">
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
                  ? 'HSK 1 Master Trainer — Free Launch with Pro Waitlist'
                  : 'HSK 1 Master Trainer — Versione gratuita con Lista d’attesa Pro'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[var(--border)] p-1.5 text-[var(--muted)] hover:bg-[var(--bg-sand)] hover:text-[var(--ink)] cursor-pointer"
            aria-label={isEn ? 'Close legal notice' : 'Chiudi informativa legale'}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 inline-flex rounded-xl border border-[var(--border)] bg-[var(--bg-cream)] p-1">
          <button
            type="button"
            onClick={() => onChangeTab('privacy')}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-extrabold cursor-pointer transition ${
              tab === 'privacy'
                ? 'bg-[var(--ink)] text-white'
                : 'text-[var(--muted)] hover:text-[var(--ink)]'
            }`}
          >
            Privacy Policy
          </button>
          <button
            type="button"
            onClick={() => onChangeTab('terms')}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-extrabold cursor-pointer transition ${
              tab === 'terms'
                ? 'bg-[var(--ink)] text-white'
                : 'text-[var(--muted)] hover:text-[var(--ink)]'
            }`}
          >
            {isEn ? 'Terms of Service' : 'Termini di Servizio'}
          </button>
        </div>

        {tab === 'privacy' ? (
          <div className="mt-4 space-y-3 text-xs text-[var(--ink)] leading-relaxed">
            <section className="rounded-xl border border-[var(--border)] bg-[var(--bg-cream)] p-3.5">
              <h3 className="font-extrabold text-sm">
                {isEn ? '1. No-Login Local-First Usage' : '1. Uso senza registrazione (Local-First)'}
              </h3>
              <p className="mt-1 text-[var(--muted)]">
                {isEn
                  ? 'You can use all free features without creating an account. Your scores, SRS flashcards, and Simulation #1 answers are stored locally in your browser’s localStorage.'
                  : 'Puoi utilizzare tutte le funzioni gratuite dell’app senza creare un account. I tuoi punteggi, le flashcard SRS e i risultati della Simulazione 1 vengono salvati esclusivamente nel localStorage del tuo browser e non vengono trasmessi a terzi.'}
              </p>
            </section>

            <section className="rounded-xl border border-[var(--border)] bg-[var(--bg-cream)] p-3.5">
              <h3 className="font-extrabold text-sm">
                {isEn ? '2. HSK 1 Pro Waitlist' : '2. Lista d’attesa HSK 1 Pro'}
              </h3>
              <p className="mt-1 text-[var(--muted)]">
                {isEn
                  ? 'If you voluntarily join the Pro Waitlist, we store only your email address, feature of interest, and preferred billing cycle on Google Cloud Firestore. Data is readable solely by the project administrator, never sold, and used only to notify you when Pro launches.'
                  : 'Se scegli volontariamente di iscriverti alla Lista d’attesa Pro, raccogliamo esclusivamente il tuo indirizzo email, la funzione di interesse e il piano preferito (mensile/annuale) su Google Cloud Firestore. I dati sono accessibili unicamente all’amministratore del progetto, non vengono ceduti né venduti a terzi e saranno usati solo per inviarti un avviso al lancio del piano Pro.'}
              </p>
            </section>

            <section className="rounded-xl border border-[var(--border)] bg-[var(--bg-cream)] p-3.5">
              <h3 className="font-extrabold text-sm">
                {isEn ? '3. Optional Cloud Sync' : '3. Sincronizzazione Cloud Opzionale'}
              </h3>
              <p className="mt-1 text-[var(--muted)]">
                {isEn
                  ? 'If you optionally link your Google account in Settings, Firebase Authentication and Cloud Firestore save your study progress under your UID so you can sync across devices. You can disconnect or reset anytime.'
                  : 'Se attivi volontariamente il collegamento con il tuo account Google dalle Impostazioni, Firebase Authentication e Cloud Firestore memorizzano i tuoi progressi di studio associati al tuo UID per consentirti il ripristino su altri dispositivi. Puoi scollegare l’account o azzerare i dati in qualsiasi momento.'}
              </p>
            </section>

            <section className="rounded-xl border border-[var(--border)] bg-[var(--bg-cream)] p-3.5">
              <h3 className="font-extrabold text-sm">
                {isEn ? '4. Audio & Speech Recognition' : '4. Audio e Riconoscimento Vocale'}
              </h3>
              <p className="mt-1 text-[var(--muted)]">
                {isEn
                  ? 'Mandarin text-to-speech and pronunciation checks use your browser’s native Web Speech API. No audio recordings are stored on our servers.'
                  : 'La sintesi vocale in mandarino e la valutazione della pronuncia utilizzano le API native del browser (Web Speech API). Nessuna registrazione audio viene salvata sui nostri server.'}
              </p>
            </section>
          </div>
        ) : (
          <div className="mt-4 space-y-3 text-xs text-[var(--ink)] leading-relaxed">
            <section className="rounded-xl border border-[var(--border)] bg-[var(--bg-cream)] p-3.5">
              <h3 className="font-extrabold text-sm">
                {isEn ? '1. Independent Educational Purpose' : '1. Finalità didattica e indipendenza'}
              </h3>
              <p className="mt-1 text-[var(--muted)]">
                {isEn
                  ? 'HSK 1 Master Trainer is a 100% original, independent study tool for beginner Mandarin (HSK 1). It is not affiliated with, sponsored by, or endorsed by Hanban, CLEC, or official exam bodies.'
                  : 'HSK 1 Master Trainer è uno strumento didattico 100% originale e indipendente creato per aiutare studenti italiani nella preparazione al mandarino livello principiante (HSK 1). Non è affiliato, sponsorizzato né approvato da Hanban, CLEC o altri enti certificatori ufficiali.'}
              </p>
            </section>

            <section className="rounded-xl border border-[var(--border)] bg-[var(--bg-cream)] p-3.5">
              <h3 className="font-extrabold text-sm">
                {isEn ? '2. Free Launch Phase (No Payments)' : '2. Fase di lancio gratuita (nessun pagamento)'}
              </h3>
              <p className="mt-1 text-[var(--muted)]">
                {isEn
                  ? 'The application is currently offered free of charge on the Free plan. Joining the Pro Waitlist is completely free and involves no charge or purchase commitment.'
                  : 'Attualmente l’applicazione è distribuita gratuitamente nel piano Free. L’iscrizione alla Lista d’attesa Pro è completamente gratuita, non comporta alcun addebito e non costituisce impegno d’acquisto. Eventuali prezzi mostrati nella finestra Pro sono puramente indicativi del futuro lancio commerciale.'}
              </p>
            </section>

            <section className="rounded-xl border border-[var(--border)] bg-[var(--bg-cream)] p-3.5">
              <h3 className="font-extrabold text-sm">
                {isEn ? '3. Original Content' : '3. Contenuti originali e proprietà intellettuale'}
              </h3>
              <p className="mt-1 text-[var(--muted)]">
                {isEn
                  ? 'All dialogues, reading items, grammar notes, and translations are original and licensed solely for personal study use.'
                  : 'Tutti i dialoghi, gli esercizi di lettura, le note grammaticali e le traduzioni in italiano presenti nell’app sono originali e concessi esclusivamente per uso personale di studio.'}
              </p>
            </section>
          </div>
        )}

        <div className="mt-5 flex justify-end border-t border-[var(--border)] pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-[var(--ink)] px-5 py-2 text-xs font-extrabold text-white hover:bg-[#30353C] cursor-pointer"
          >
            {isEn ? 'Got it' : 'Ho capito'}
          </button>
        </div>
      </div>
    </div>
  );
};
