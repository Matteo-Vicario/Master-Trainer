import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  AudioLines,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Layers,
  Mic,
  PenTool,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import type {
  AppLanguage,
  AppState,
  DiagnosticReport,
  PracticalDrillCategory,
  ToneDrillCategory,
  VocabItem,
} from '../types';
import { GRADED_STORIES } from '../data/gradedStoriesData';
import { getLessonsByLevel } from '../data/hsk2LessonsBank';
import { HSK3_HANDWRITING_150 } from '../data/hsk3Handwriting150';
import { HSK3_LISTENING_GYM } from '../data/listeningGymBank';
import { PRACTICAL_DRILL_META } from '../data/practicalDrillsData';
import { ROLEPLAY_SCENARIOS } from '../data/rolePlayData';
import { TONE_CATEGORY_META } from '../data/toneTrainerData';

type ReadinessMode = 'bridge_hsk3' | 'hsk3_mastery';

interface Hsk3ReadinessViewProps {
  lang: AppLanguage;
  state: AppState;
  allVocab: VocabItem[];
  diagnosticReport: DiagnosticReport;
  focusedReviewCount: number;
  hsk1BestScore: number;
  hsk2BestScore: number;
  hsk3BestScore?: number;
  onLaunchFocusedReview: () => void;
  onOpenFlashcards: () => void;
  onOpenToneTrainer: () => void;
  onOpenPracticalDrills: () => void;
  onOpenLessonsHsk2: () => void;
  onOpenLessonsHsk3?: () => void;
  onOpenWritingStudio?: () => void;
  onOpenExams?: () => void;
  onOpenHskk: () => void;
  onOpenRolePlay: () => void;
  onBack: () => void;
}

interface PillarMetric {
  id: string;
  labelIt: string;
  labelEn: string;
  valueText: string;
  pct: number;
  targetTextIt: string;
  targetTextEn: string;
}

interface PriorityAction {
  id: string;
  titleIt: string;
  titleEn: string;
  reasonIt: string;
  reasonEn: string;
  ctaIt: string;
  ctaEn: string;
  onClick: () => void;
}

export const Hsk3ReadinessView: React.FC<Hsk3ReadinessViewProps> = ({
  lang,
  state,
  allVocab,
  diagnosticReport,
  focusedReviewCount,
  hsk1BestScore,
  hsk2BestScore,
  hsk3BestScore = 0,
  onLaunchFocusedReview,
  onOpenFlashcards,
  onOpenToneTrainer,
  onOpenPracticalDrills,
  onOpenLessonsHsk2,
  onOpenLessonsHsk3,
  onOpenWritingStudio,
  onOpenExams,
  onOpenHskk,
  onOpenRolePlay,
  onBack,
}) => {
  const isEn = lang === 'en';
  const [mode, setMode] = useState<ReadinessMode>(
    state.level === 'hsk3' ? 'hsk3_mastery' : 'bridge_hsk3'
  );

  useEffect(() => {
    setMode(state.level === 'hsk3' ? 'hsk3_mastery' : 'bridge_hsk3');
  }, [state.level]);

  const analysis = useMemo(() => {
    // -----------------------------------------------------------------------
    // MODE B: HSK 3 MASTERY CHECK-UP (HSK 3 → HSK 4)
    // -----------------------------------------------------------------------
    if (mode === 'hsk3_mastery') {
      const hsk3Vocab = allVocab.filter((v) => v.level === 'hsk3');
      const hsk3Ids = new Set(hsk3Vocab.map((v) => v.id));
      const masteredSet = new Set((state.masteredIds || []).filter((id) => hsk3Ids.has(id)));
      const srsLearned = Object.entries(state.srsCards || {}).filter(
        ([id, c]) => hsk3Ids.has(id) && c.repetitions >= 1
      ).length;
      const vocabKnown = Math.max(masteredSet.size, srsLearned);
      const vocabTotal = Math.max(1, hsk3Vocab.length);
      const vocabPct = Math.min(100, Math.round((vocabKnown / vocabTotal) * 100));

      const hsk3Lessons = getLessonsByLevel('hsk3');
      const doneLessons = hsk3Lessons.filter((l) =>
        (state.completedLessonIds || []).includes(l.id)
      ).length;
      const lessonsPct = Math.round((doneLessons / Math.max(1, hsk3Lessons.length)) * 100);

      const examPct = Math.min(100, Math.round((hsk3BestScore / 300) * 100));

      // 150 HSK 3 handwriting characters (from persisted practicedChars)
      const hw150Set = new Set(HSK3_HANDWRITING_150.map((c) => c.char));
      const hwMastered = (state.practicedChars || []).filter((ch) =>
        hw150Set.has(ch)
      ).length;
      const hwPct = Math.min(100, Math.round((hwMastered / Math.max(1, hw150Set.size)) * 100));

      // 150 HSK 3 Listening Gym dialogues
      const hsk3GymIds = new Set(HSK3_LISTENING_GYM.map((q) => q.id));
      const gymOk = Object.entries(state.listeningGymAnswers || {}).filter(
        ([id, rec]) => hsk3GymIds.has(id) && rec?.isCorrect
      ).length;
      const gymTotal = Math.max(1, HSK3_LISTENING_GYM.length);
      const gymPct = Math.min(100, Math.round((gymOk / gymTotal) * 100));

      // Applied HSK 3: 10 stories + 4 role-plays + HSKK
      const hsk3Stories = GRADED_STORIES.filter((s) => s.level === 'hsk3');
      const doneHsk3Stories = hsk3Stories.filter((s) =>
        (state.completedStoryIds || []).includes(s.id)
      ).length;
      const hsk3RolePlays = ROLEPLAY_SCENARIOS.filter((r) => r.level === 'hsk3');
      const doneHsk3RolePlays = hsk3RolePlays.filter((r) =>
        (state.completedRolePlayIds || []).includes(r.id)
      ).length;
      const passedHskk = (state.hskkHistory || []).some((h) => h.passed);
      const appliedPct = Math.min(
        100,
        Math.round(
          (doneHsk3Stories / Math.max(1, hsk3Stories.length)) * 50 +
            (doneHsk3RolePlays / Math.max(1, hsk3RolePlays.length)) * 30 +
            (passedHskk ? 20 : (state.hskkHistory || []).length > 0 ? 10 : 0)
        )
      );

      const overallPct = Math.round(
        vocabPct * 0.28 +
          lessonsPct * 0.2 +
          examPct * 0.22 +
          hwPct * 0.1 +
          gymPct * 0.1 +
          appliedPct * 0.1
      );

      const pillars: PillarMetric[] = [
        {
          id: 'h3_vocab',
          labelIt: 'Lessico HSK 3 (500 nuovi vocaboli)',
          labelEn: 'HSK 3 Vocabulary (500 new words)',
          valueText: `${vocabKnown}/${vocabTotal}`,
          pct: vocabPct,
          targetTextIt: 'Obiettivo esame: ≥ 80% (400/500)',
          targetTextEn: 'Exam target: ≥ 80% (400/500)',
        },
        {
          id: 'h3_lessons',
          labelIt: 'Lezioni guidate HSK 3 (5 Moduli)',
          labelEn: 'HSK 3 Guided Lessons (5 Modules)',
          valueText: `${doneLessons}/${hsk3Lessons.length}`,
          pct: lessonsPct,
          targetTextIt: 'Tutte le 15 unità intermedie completate',
          targetTextEn: 'All 15 intermediate lessons completed',
        },
        {
          id: 'h3_exams',
          labelIt: 'Simulazioni d’esame HSK 3 (Prove 1–5)',
          labelEn: 'HSK 3 Exam Simulations (Tests 1–5)',
          valueText: `${hsk3BestScore}/300`,
          pct: examPct,
          targetTextIt: 'Idoneità: 180/300 · Solido: ≥ 225/300',
          targetTextEn: 'Pass: 180/300 · Solid: ≥ 225/300',
        },
        {
          id: 'h3_writing',
          labelIt: 'Scrittura a mano HSK 3 (150 caratteri)',
          labelEn: 'HSK 3 Handwriting (150 characters)',
          valueText: `${hwMastered}/${hw150Set.size}`,
          pct: hwPct,
          targetTextIt: 'Target ufficiale HSK 3.0 (250 cumulativi)',
          targetTextEn: 'Official HSK 3.0 target (250 cumulative)',
        },
        {
          id: 'h3_gym',
          labelIt: 'Palestra d’Ascolto HSK 3 (150 dialoghi)',
          labelEn: 'HSK 3 Listening Gym (150 dialogues)',
          valueText: `${gymOk}/${gymTotal}`,
          pct: gymPct,
          targetTextIt: 'Ascolto naturale 1.0× e trappole 1.15×',
          targetTextEn: 'Natural 1.0× & trap-speed 1.15× listening',
        },
        {
          id: 'h3_applied',
          labelIt: 'Storie, Role-Play e Orale HSK 3',
          labelEn: 'HSK 3 Stories, Role-Play & Oral',
          valueText: `${doneHsk3Stories}/${hsk3Stories.length} storie · ${doneHsk3RolePlays}/${hsk3RolePlays.length} dialoghi`,
          pct: appliedPct,
          targetTextIt: 'Lettura fluente e produzione attiva',
          targetTextEn: 'Fluent reading & active production',
        },
      ];

      const priorities: PriorityAction[] = [];

      if (vocabPct < 75) {
        priorities.push({
          id: 'h3_prio_vocab',
          titleIt: `Espandi il lessico HSK 3 oltre il 75% (ora ${vocabPct}%)`,
          titleEn: `Grow HSK 3 vocabulary past 75% (now ${vocabPct}%)`,
          reasonIt: 'I 500 nuovi vocaboli HSK 3 sbloccano lettura di testi medi e composti d’esame.',
          reasonEn: 'The 500 new HSK 3 words unlock intermediate passages and exam compounds.',
          ctaIt: 'Ripassa Flashcard HSK 3',
          ctaEn: 'Review HSK 3 Flashcards',
          onClick: onOpenFlashcards,
        });
      }

      if (lessonsPct < 80) {
        priorities.push({
          id: 'h3_prio_lessons',
          titleIt: `Completa le lezioni HSK 3 (${doneLessons}/${hsk3Lessons.length})`,
          titleEn: `Finish HSK 3 lessons (${doneLessons}/${hsk3Lessons.length})`,
          reasonIt: 'Padroneggia 把, 被, 只有…才…, 只要…就… e complementi direzionali prima della simulazione.',
          reasonEn: 'Master 把, 被, 只有…才…, 只要…就…, and directional complements before testing.',
          ctaIt: 'Vai alle Lezioni HSK 3',
          ctaEn: 'Open HSK 3 Lessons',
          onClick: onOpenLessonsHsk3 || onOpenLessonsHsk2,
        });
      }

      if (hsk3BestScore < 210) {
        priorities.push({
          id: 'h3_prio_exam',
          titleIt:
            hsk3BestScore === 0
              ? 'Affronta la tua prima simulazione ufficiale HSK 3 (60 domande)'
              : `Porta il miglior punteggio HSK 3 sopra 210/300 (ora ${hsk3BestScore}/300)`,
          titleEn:
            hsk3BestScore === 0
              ? 'Take your first full HSK 3 mock exam (60 questions)'
              : `Push best HSK 3 score above 210/300 (now ${hsk3BestScore}/300)`,
          reasonIt: 'Allenare il ritmo da 65 minuti su Ascolto, Lettura e Scrittura stabilizza il punteggio reale.',
          reasonEn: 'Practicing the 65-minute pace across Listening, Reading & Writing locks in exam readiness.',
          ctaIt: 'Apri Simulazioni HSK 3',
          ctaEn: 'Open HSK 3 Exams',
          onClick: onOpenExams || onLaunchFocusedReview,
        });
      }

      if (hwPct < 60 && onOpenWritingStudio) {
        priorities.push({
          id: 'h3_prio_hw',
          titleIt: `Allena i 150 caratteri di scrittura HSK 3 (${hwMastered}/${hw150Set.size})`,
          titleEn: `Practice the 150 HSK 3 handwriting characters (${hwMastered}/${hw150Set.size})`,
          reasonIt: 'La sezione W2 richiede il riconoscimento e la scrittura precisa dei caratteri intermedi.',
          reasonEn: 'Writing section W2 tests accurate recall and stroke structure of intermediate Hanzi.',
          ctaIt: 'Apri Studio Scrittura',
          ctaEn: 'Open Writing Studio',
          onClick: onOpenWritingStudio,
        });
      }

      if (doneHsk3RolePlays < hsk3RolePlays.length) {
        priorities.push({
          id: 'h3_prio_rp',
          titleIt: `Completa i Role-Play HSK 3 (${doneHsk3RolePlays}/${hsk3RolePlays.length})`,
          titleEn: `Complete HSK 3 Role-Plays (${doneHsk3RolePlays}/${hsk3RolePlays.length})`,
          reasonIt: 'Treno alta velocità, hotel, medico e ufficio fissano le strutture HSK 3 in dialogo reale.',
          reasonEn: 'Bullet train, hotel, doctor, and office scenarios anchor HSK 3 grammar in live dialogue.',
          ctaIt: 'Apri Role-Play',
          ctaEn: 'Open Role-Play',
          onClick: onOpenRolePlay,
        });
      }

      return {
        overallPct,
        pillars,
        priorities: priorities.slice(0, 3),
        ready: overallPct >= 75 && hsk3BestScore >= 180,
      };
    }

    // -----------------------------------------------------------------------
    // MODE A: BRIDGE CHECK-UP (HSK 1–2 → HSK 3)
    // -----------------------------------------------------------------------
    const hsk12Vocab = allVocab.filter((v) => (v.level || 'hsk1') !== 'hsk3');
    const hsk12Ids = new Set(hsk12Vocab.map((v) => v.id));
    const masteredSet = new Set((state.masteredIds || []).filter((id) => hsk12Ids.has(id)));
    const srsLearned = Object.entries(state.srsCards || {}).filter(
      ([id, c]) => hsk12Ids.has(id) && c.repetitions >= 1
    ).length;
    const vocabKnown = Math.max(masteredSet.size, srsLearned);
    const vocabTotal = Math.max(1, hsk12Vocab.length);
    const vocabPct = Math.min(100, Math.round((vocabKnown / vocabTotal) * 100));

    const allLessons = [...getLessonsByLevel('hsk1'), ...getLessonsByLevel('hsk2')];
    const doneLessons = allLessons.filter((l) =>
      (state.completedLessonIds || []).includes(l.id)
    ).length;
    const lessonsPct = Math.round((doneLessons / Math.max(1, allLessons.length)) * 100);

    // Exams best score combined percentage (HSK 1 max 200, HSK 2 max 300)
    const hsk1ExamPct = Math.min(100, Math.round((hsk1BestScore / 200) * 100));
    const hsk2ExamPct = Math.min(100, Math.round((hsk2BestScore / 300) * 100));
    const examsPct = Math.round((hsk1ExamPct + hsk2ExamPct) / 2);

    // Tone trainer stats
    const toneEntries = Object.entries(state.toneDrillStats || {}) as [
      ToneDrillCategory,
      { correct: number; total: number } | undefined,
    ][];
    let toneCorrect = 0;
    let toneTotal = 0;
    let weakestTone: { cat: ToneDrillCategory; pct: number } | null = null;
    for (const [cat, st] of toneEntries) {
      if (!st || st.total <= 0) continue;
      toneCorrect += st.correct;
      toneTotal += st.total;
      const p = Math.round((st.correct / st.total) * 100);
      if (!weakestTone || p < weakestTone.pct) {
        weakestTone = { cat, pct: p };
      }
    }
    const tonePct = toneTotal > 0 ? Math.round((toneCorrect / toneTotal) * 100) : 0;

    // Practical drills stats
    const practEntries = Object.entries(state.practicalDrillStats || {}) as [
      PracticalDrillCategory,
      { correct: number; total: number } | undefined,
    ][];
    let practCorrect = 0;
    let practTotal = 0;
    let weakestPractical: { cat: PracticalDrillCategory; pct: number } | null = null;
    for (const [cat, st] of practEntries) {
      if (!st || st.total <= 0) continue;
      practCorrect += st.correct;
      practTotal += st.total;
      const p = Math.round((st.correct / st.total) * 100);
      if (!weakestPractical || p < weakestPractical.pct) {
        weakestPractical = { cat, pct: p };
      }
    }
    const practPct = practTotal > 0 ? Math.round((practCorrect / practTotal) * 100) : 0;

    // Applied practice (HSK 1–2 Stories + Role-Play + HSKK)
    const hsk12Stories = GRADED_STORIES.filter((s) => s.level !== 'hsk3');
    const doneStories = hsk12Stories.filter((s) =>
      (state.completedStoryIds || []).includes(s.id)
    ).length;
    const hsk12RolePlays = ROLEPLAY_SCENARIOS.filter((r) => r.level !== 'hsk3');
    const doneRolePlay = hsk12RolePlays.filter((r) =>
      (state.completedRolePlayIds || []).includes(r.id)
    ).length;
    const passedHskk = (state.hskkHistory || []).some((h) => h.passed);
    const appliedScore = Math.min(
      100,
      Math.round(
        (doneStories / Math.max(1, hsk12Stories.length)) * 45 +
          (doneRolePlay / Math.max(1, hsk12RolePlays.length)) * 35 +
          (passedHskk ? 20 : (state.hskkHistory || []).length > 0 ? 10 : 0)
      )
    );

    const overallPct = Math.round(
      vocabPct * 0.28 +
        lessonsPct * 0.22 +
        examsPct * 0.2 +
        tonePct * 0.1 +
        practPct * 0.1 +
        appliedScore * 0.1
    );

    const pillars: PillarMetric[] = [
      {
        id: 'vocab',
        labelIt: 'Lessico HSK 1–2 (SRS / Padronanza)',
        labelEn: 'HSK 1–2 Vocabulary (SRS / Mastered)',
        valueText: `${vocabKnown}/${vocabTotal}`,
        pct: vocabPct,
        targetTextIt: 'Obiettivo HSK 3: ≥ 80% dei 500 vocaboli',
        targetTextEn: 'HSK 3 target: ≥ 80% of 500 words',
      },
      {
        id: 'lessons',
        labelIt: 'Lezioni guidate HSK 1 + HSK 2',
        labelEn: 'HSK 1 + HSK 2 Guided Lessons',
        valueText: `${doneLessons}/${allLessons.length}`,
        pct: lessonsPct,
        targetTextIt: 'Tutte le strutture base completate',
        targetTextEn: 'Core grammar foundations completed',
      },
      {
        id: 'exams',
        labelIt: 'Simulazioni d’esame HSK 1 & HSK 2',
        labelEn: 'HSK 1 & HSK 2 Exam Simulations',
        valueText: `HSK1 ${hsk1BestScore}/200 · HSK2 ${hsk2BestScore}/300`,
        pct: examsPct,
        targetTextIt: 'Soglia solida: ≥ 75% in entrambi i livelli',
        targetTextEn: 'Solid threshold: ≥ 75% on both levels',
      },
      {
        id: 'tones',
        labelIt: 'Toni e suoni difficili (z/zh, q/x)',
        labelEn: 'Tones & Minimal Pairs',
        valueText: toneTotal > 0 ? `${tonePct}% (${toneCorrect}/${toneTotal})` : '—',
        pct: tonePct,
        targetTextIt: 'Obiettivo: ≥ 80% su almeno 20 prove',
        targetTextEn: 'Target: ≥ 80% across ≥ 20 drills',
      },
      {
        id: 'practical',
        labelIt: 'Classificatori, Numeri, Orari e Prezzi',
        labelEn: 'Classifiers, Numbers, Time & Prices',
        valueText: practTotal > 0 ? `${practPct}% (${practCorrect}/${practTotal})` : '—',
        pct: practPct,
        targetTextIt: 'Obiettivo: automatismo ≥ 80%',
        targetTextEn: 'Target: ≥ 80% automatic recall',
      },
      {
        id: 'applied',
        labelIt: 'Storie, Role-Play e Orale HSKK',
        labelEn: 'Stories, Role-Play & HSKK Oral',
        valueText: `${doneStories}/${hsk12Stories.length} storie · ${doneRolePlay}/${hsk12RolePlays.length} dialoghi`,
        pct: appliedScore,
        targetTextIt: 'Comprensione fluida e produzione orale',
        targetTextEn: 'Fluent comprehension and spoken output',
      },
    ];

    // Build concrete Top 3 Priorities
    const priorities: PriorityAction[] = [];

    if (weakestTone && weakestTone.pct < 80) {
      const tMeta = TONE_CATEGORY_META[weakestTone.cat];
      priorities.push({
        id: 'prio_tone',
        titleIt: `Consolida ${tMeta.labelIt} (${weakestTone.pct}%)`,
        titleEn: `Strengthen ${tMeta.labelEn} (${weakestTone.pct}%)`,
        reasonIt: 'Su HSK 3 i dialoghi diventano più veloci e le coppie di toni cambiano il senso della frase.',
        reasonEn: 'HSK 3 dialogues move faster and tone pairs decide sentence meaning.',
        ctaIt: 'Apri Allenatore Toni',
        ctaEn: 'Open Tone Trainer',
        onClick: onOpenToneTrainer,
      });
    } else if (toneTotal < 10) {
      priorities.push({
        id: 'prio_tone_start',
        titleIt: 'Fai un check su Toni e Suoni Difficili',
        titleEn: 'Run a Tone & Minimal-Pair check',
        reasonIt: 'Non hai ancora abbastanza dati sui toni: bastano 10 prove rapide per calibrare l’orecchio.',
        reasonEn: 'Not enough tone data yet — 10 quick drills calibrate your ear.',
        ctaIt: 'Allena Toni',
        ctaEn: 'Train Tones',
        onClick: onOpenToneTrainer,
      });
    }

    if (weakestPractical && weakestPractical.pct < 80) {
      const pMeta = PRACTICAL_DRILL_META[weakestPractical.cat];
      priorities.push({
        id: 'prio_pract',
        titleIt: `Ripassa ${pMeta.shortIt} (${weakestPractical.pct}%)`,
        titleEn: `Review ${pMeta.shortEn} (${weakestPractical.pct}%)`,
        reasonIt: 'Classificatori, orari e prezzi compaiono in quasi ogni prova d’ascolto HSK 2–3.',
        reasonEn: 'Measure words, times, and prices appear in nearly every HSK 2–3 listening section.',
        ctaIt: 'Apri Palestra Pratica',
        ctaEn: 'Open Practical Drills',
        onClick: onOpenPracticalDrills,
      });
    } else if (practTotal < 8) {
      priorities.push({
        id: 'prio_pract_start',
        titleIt: 'Testa Classificatori, Numeri, Orari e Prezzi',
        titleEn: 'Test Classifiers, Numbers, Time & Prices',
        reasonIt: 'Verifica di avere automatizzati gè/běn/jiàn, èr/liǎng e i prezzi in kuài prima di HSK 3.',
        reasonEn: 'Verify instant recall on classifiers, èr/liǎng, and RMB prices before HSK 3.',
        ctaIt: 'Inizia Palestra',
        ctaEn: 'Start Drills',
        onClick: onOpenPracticalDrills,
      });
    }

    if (vocabPct < 75) {
      priorities.push({
        id: 'prio_vocab',
        titleIt: `Porta il lessico HSK 1–2 oltre il 75% (ora ${vocabPct}%)`,
        titleEn: `Push HSK 1–2 vocabulary past 75% (now ${vocabPct}%)`,
        reasonIt: 'HSK 3 introduce nuovi composti costruiti direttamente sui 500 vocaboli di base.',
        reasonEn: 'HSK 3 builds compound words directly on top of the 500 foundational words.',
        ctaIt: 'Ripassa Flashcard SRS',
        ctaEn: 'Review SRS Flashcards',
        onClick: onOpenFlashcards,
      });
    }

    if (lessonsPct < 80) {
      priorities.push({
        id: 'prio_lessons',
        titleIt: `Completa le lezioni HSK 2 mancanti (${doneLessons}/${allLessons.length})`,
        titleEn: `Finish remaining HSK 2 lessons (${doneLessons}/${allLessons.length})`,
        reasonIt: 'Le strutture chiave di HSK 2 (bǐ, guo, zhe, complemento di grado) sono prerequisito di HSK 3.',
        reasonEn: 'Core HSK 2 grammar (bǐ, guo, zhe, degree complement) is required for HSK 3.',
        ctaIt: 'Vai alle Lezioni HSK 2',
        ctaEn: 'Go to HSK 2 Lessons',
        onClick: onOpenLessonsHsk2,
      });
    }

    if (!passedHskk) {
      priorities.push({
        id: 'prio_hskk',
        titleIt: 'Metti alla prova il parlato con HSKK Base',
        titleEn: 'Test spoken fluency with HSKK Elementary',
        reasonIt: 'Consolidare la risposta orale rapida ti prepara al salto comunicativo di HSK 3.',
        reasonEn: 'Building quick oral responses prepares you for HSK 3 communication.',
        ctaIt: 'Apri Simulatore HSKK',
        ctaEn: 'Open HSKK Simulator',
        onClick: onOpenHskk,
      });
    }

    if (doneRolePlay < 3) {
      priorities.push({
        id: 'prio_rp',
        titleIt: 'Completa almeno 3 Role-Play situazionali',
        titleEn: 'Complete at least 3 situational Role-Plays',
        reasonIt: 'Usare le frasi in contesti reali fissa la memoria molto meglio delle liste isolate.',
        reasonEn: 'Using phrases in real contexts anchors memory far better than isolated lists.',
        ctaIt: 'Apri Role-Play',
        ctaEn: 'Open Role-Play',
        onClick: onOpenRolePlay,
      });
    }

    return {
      overallPct,
      pillars,
      priorities: priorities.slice(0, 3),
      ready: overallPct >= 75,
    };
  }, [
    mode,
    state,
    allVocab,
    hsk1BestScore,
    hsk2BestScore,
    hsk3BestScore,
    onOpenToneTrainer,
    onOpenPracticalDrills,
    onOpenFlashcards,
    onOpenLessonsHsk2,
    onOpenLessonsHsk3,
    onOpenWritingStudio,
    onOpenExams,
    onLaunchFocusedReview,
    onOpenHskk,
    onOpenRolePlay,
  ]);

  const isHsk3Mastery = mode === 'hsk3_mastery';

  const verdictLabel = isHsk3Mastery
    ? analysis.ready
      ? isEn
        ? 'Exam-ready for HSK 3 (and ready for HSK 4)'
        : 'Pronto per superare l’esame HSK 3 (e passare a HSK 4)'
      : analysis.overallPct >= 50
      ? isEn
        ? 'Solid intermediate progress — sharpen exam & writing'
        : 'Buon livello intermedio — affina esami e scrittura'
      : isEn
      ? 'Building core HSK 3 mastery'
      : 'Fase di costruzione del livello HSK 3'
    : analysis.overallPct >= 80
    ? isEn
      ? 'Ready for HSK 3'
      : 'Pronto per il salto ad HSK 3'
    : analysis.overallPct >= 55
    ? isEn
      ? 'Strong foundation — polish weak spots'
      : 'Ottima base — consolida gli ultimi punti deboli'
    : isEn
    ? 'Building HSK 1–2 foundations'
    : 'Fase di consolidamento HSK 1–2';

  return (
    <div className="space-y-6 min-w-0 overflow-x-hidden">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--border)]">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[40px] inline-flex items-center gap-1.5 text-[13px] font-semibold text-[var(--muted)] hover:text-[var(--ink)] transition-colors cursor-pointer whitespace-nowrap"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.6} />
          <span>{isEn ? 'Back to Home' : 'Torna alla Home'}</span>
        </button>

        <div
          className="inline-flex rounded-[5px] border border-[var(--border)] bg-[var(--card-white)] p-0.5"
          role="group"
          aria-label={isEn ? 'Check-up scope' : 'Ambito Check-Up'}
        >
          <button
            type="button"
            onClick={() => setMode('bridge_hsk3')}
            className={`min-h-[34px] px-3 py-1 text-[12px] font-semibold rounded-[4px] transition-colors cursor-pointer whitespace-nowrap ${
              mode === 'bridge_hsk3'
                ? 'bg-[var(--ink)] text-[#FAF7F1]'
                : 'text-[var(--muted)] hover:text-[var(--ink)]'
            }`}
          >
            HSK 1–2 → HSK 3
          </button>
          <button
            type="button"
            onClick={() => setMode('hsk3_mastery')}
            className={`min-h-[34px] px-3 py-1 text-[12px] font-semibold rounded-[4px] transition-colors cursor-pointer whitespace-nowrap ${
              mode === 'hsk3_mastery'
                ? 'bg-[var(--ink)] text-[#FAF7F1]'
                : 'text-[var(--muted)] hover:text-[var(--ink)]'
            }`}
          >
            HSK 3 → HSK 4
          </button>
        </div>
      </div>

      {/* Hero Diagnostic Summary */}
      <section className="rounded-[6px] border border-[var(--border)] bg-[var(--card-white)] p-5 sm:p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 pb-5 border-b border-[var(--border)]">
          <div className="space-y-1.5">
            <div className="text-[11px] font-bold uppercase tracking-[0.09em] text-[var(--muted)]">
              {isHsk3Mastery
                ? isEn
                  ? 'Mastery Check-Up · HSK 3 → HSK 4'
                  : 'Check-Up Padronanza · HSK 3 → HSK 4'
                : isEn
                ? 'Bridge Check-Up · HSK 1–2 → HSK 3'
                : 'Check-Up Ponte · HSK 1–2 → HSK 3'}
            </div>
            <h1 className="font-editorial text-[26px] sm:text-[32px] font-semibold leading-tight text-[var(--ink)]">
              {isHsk3Mastery
                ? isEn
                  ? 'Are You Ready to Pass HSK 3?'
                  : 'Sei pronto per l’esame HSK 3?'
                : isEn
                ? 'Are You Ready for HSK 3?'
                : 'Sei pronto per HSK 3?'}
            </h1>
            <div className="flex items-center gap-2 text-[14px] font-semibold">
              {analysis.ready ? (
                <CheckCircle2 className="h-4 w-4 text-[var(--forest-green)] shrink-0" strokeWidth={1.8} />
              ) : (
                <ClipboardCheck className="h-4 w-4 text-[var(--hsk-red)] shrink-0" strokeWidth={1.8} />
              )}
              <span className={analysis.ready ? 'text-[var(--forest-green)]' : 'text-[var(--ink)]'}>
                {verdictLabel}
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-3 shrink-0">
            <div className="text-left sm:text-right">
              <div className="text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--muted)]">
                {isHsk3Mastery
                  ? isEn
                    ? 'HSK 3 mastery index'
                    : 'Indice padronanza HSK 3'
                  : isEn
                  ? 'Overall bridge index'
                  : 'Indice ponte HSK 1–2'}
              </div>
              <div className="font-editorial text-[34px] font-semibold leading-none text-[var(--ink)] tabular-nums mt-0.5">
                {analysis.overallPct}%
              </div>
            </div>

            <button
              type="button"
              onClick={onLaunchFocusedReview}
              className="min-h-[46px] inline-flex items-center justify-center gap-2 rounded-[5px] bg-[var(--hsk-red)] px-5 py-2.5 text-[14px] font-semibold text-[#FAF7F1] hover:bg-[var(--hsk-red-dark)] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Sparkles className="h-4 w-4" strokeWidth={1.8} />
              <span>
                {isEn
                  ? `Start targeted recovery (${Math.max(1, focusedReviewCount)})`
                  : `Avvia recupero mirato (${Math.max(1, focusedReviewCount)})`}
              </span>
            </button>
          </div>
        </div>

        {/* 6 Real Pillars Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {analysis.pillars.map((p) => (
            <div
              key={p.id}
              className="rounded-[5px] border border-[var(--border)] bg-[var(--bg-cream)]/60 p-4 space-y-2"
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-[14px] font-semibold text-[var(--ink)]">
                  {isEn ? p.labelEn : p.labelIt}
                </span>
                <span className="text-[13px] font-bold text-[var(--ink)] tabular-nums shrink-0">
                  {p.pct}%
                </span>
              </div>
              <div className="h-[5px] w-full rounded-[2px] bg-[var(--border)] overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 ${
                    p.pct >= 75
                      ? 'bg-[var(--forest-green)]'
                      : p.pct >= 45
                      ? 'bg-[var(--gold)]'
                      : 'bg-[var(--hsk-red)]'
                  }`}
                  style={{ width: `${p.pct}%` }}
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-1 text-[12px] text-[var(--muted)] tabular-nums">
                <span>{p.valueText}</span>
                <span>{isEn ? p.targetTextEn : p.targetTextIt}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Top 3 Concrete Priorities */}
      <section className="rounded-[6px] border border-[var(--border)] bg-[var(--card-white)] p-5 sm:p-6 space-y-4">
        <div className="pb-3 border-b border-[var(--border)]">
          <div className="text-[11px] font-bold uppercase tracking-[0.09em] text-[var(--muted)]">
            {isEn ? 'Recommended Action Plan' : 'Piano di Consolidamento Prioritario'}
          </div>
          <h2 className="mt-0.5 font-editorial text-[22px] font-semibold text-[var(--ink)]">
            {isHsk3Mastery
              ? isEn
                ? 'Top 3 Priorities to Master HSK 3'
                : 'Le 3 aree prioritarie per padroneggiare HSK 3'
              : isEn
              ? 'Top 3 Areas to Strengthen Before HSK 3'
              : 'Le 3 aree prioritarie da rafforzare prima di HSK 3'}
          </h2>
        </div>

        <div className="divide-y divide-[var(--border)]">
          {analysis.priorities.length === 0 ? (
            <div className="py-4 text-[14px] text-[var(--forest-green)] font-semibold flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>
                {isEn
                  ? 'All key targets met — keep maintaining your daily SRS streak!'
                  : 'Tutti i traguardi chiave raggiunti — mantieni vivo il ripasso SRS quotidiano!'}
              </span>
            </div>
          ) : (
            analysis.priorities.map((item, idx) => (
              <div
                key={item.id}
                className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <span className="w-6 pt-0.5 text-xs font-bold text-[var(--hsk-red)] tabular-nums shrink-0">
                    0{idx + 1}
                  </span>
                  <div className="min-w-0">
                    <div className="text-[15px] font-semibold text-[var(--ink)]">
                      {isEn ? item.titleEn : item.titleIt}
                    </div>
                    <p className="text-[13px] text-[var(--muted)] mt-0.5 leading-relaxed">
                      {isEn ? item.reasonEn : item.reasonIt}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={item.onClick}
                  className="min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-[5px] border border-[var(--ink)] bg-[var(--bg-cream)] px-4 py-1.5 text-[13px] font-semibold text-[var(--ink)] hover:bg-[var(--ink)] hover:text-[#FAF7F1] transition-colors cursor-pointer shrink-0 self-start sm:self-center whitespace-nowrap"
                >
                  <span>{isEn ? item.ctaEn : item.ctaIt}</span>
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.8} />
                </button>
              </div>
            ))
          )}
        </div>

        {/* Recent Diagnostic Focus Reminder */}
        {diagnosticReport.totalTracked > 0 && (
          <div className="pt-4 border-t border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[13px]">
            <div className="flex items-start gap-2 text-[var(--muted)]">
              <AlertCircle className="h-4 w-4 text-[var(--hsk-red)] shrink-0 mt-0.5" strokeWidth={1.7} />
              <span>
                <strong className="text-[var(--ink)]">
                  {isEn ? 'Recent error pattern:' : 'Focus errori recenti:'}
                </strong>{' '}
                {isEn ? diagnosticReport.recommendedFocusEn : diagnosticReport.recommendedFocusIt}
              </span>
            </div>
            <div className="flex flex-wrap gap-2 shrink-0">
              <button
                type="button"
                onClick={onOpenToneTrainer}
                className="min-h-[34px] inline-flex items-center gap-1 rounded-[4px] border border-[var(--border)] px-2.5 py-1 text-[12px] font-semibold text-[var(--ink)] cursor-pointer whitespace-nowrap"
              >
                <AudioLines className="h-3.5 w-3.5" />
                <span>{isEn ? 'Tones' : 'Toni'}</span>
              </button>
              <button
                type="button"
                onClick={onOpenPracticalDrills}
                className="min-h-[34px] inline-flex items-center gap-1 rounded-[4px] border border-[var(--border)] px-2.5 py-1 text-[12px] font-semibold text-[var(--ink)] cursor-pointer whitespace-nowrap"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span>{isEn ? 'Drills' : 'Pratica'}</span>
              </button>
              <button
                type="button"
                onClick={onOpenFlashcards}
                className="min-h-[34px] inline-flex items-center gap-1 rounded-[4px] border border-[var(--border)] px-2.5 py-1 text-[12px] font-semibold text-[var(--ink)] cursor-pointer whitespace-nowrap"
              >
                <Layers className="h-3.5 w-3.5" />
                <span>SRS</span>
              </button>
              {isHsk3Mastery && onOpenWritingStudio ? (
                <button
                  type="button"
                  onClick={onOpenWritingStudio}
                  className="min-h-[34px] inline-flex items-center gap-1 rounded-[4px] border border-[var(--border)] px-2.5 py-1 text-[12px] font-semibold text-[var(--ink)] cursor-pointer whitespace-nowrap"
                >
                  <PenTool className="h-3.5 w-3.5" />
                  <span>{isEn ? '150 Hanzi' : '150 Caratteri'}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onOpenLessonsHsk2}
                  className="min-h-[34px] inline-flex items-center gap-1 rounded-[4px] border border-[var(--border)] px-2.5 py-1 text-[12px] font-semibold text-[var(--ink)] cursor-pointer whitespace-nowrap"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>HSK 2</span>
                </button>
              )}
              <button
                type="button"
                onClick={onOpenHskk}
                className="min-h-[34px] inline-flex items-center gap-1 rounded-[4px] border border-[var(--border)] px-2.5 py-1 text-[12px] font-semibold text-[var(--ink)] cursor-pointer whitespace-nowrap"
              >
                <Mic className="h-3.5 w-3.5" />
                <span>HSKK</span>
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
