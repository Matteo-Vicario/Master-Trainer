import React, { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, Compass, RotateCcw, Volume2, X } from 'lucide-react';
import type { AppLanguage, AudioSpeed, HskLevel } from '../types';
import { speakSingleText, stopAudio } from '../utils/audioEngine';

interface PlacementQuestion {
  id: string;
  level: HskLevel;
  kind: 'listen' | 'read' | 'grammar';
  promptIt: string;
  promptEn: string;
  zh: string;
  py: string;
  optionsIt: [string, string, string];
  optionsEn: [string, string, string];
  correctIndex: 0 | 1 | 2;
}

const PLACEMENT_QUESTIONS: PlacementQuestion[] = [
  {
    id: 'pl_1',
    level: 'hsk1',
    kind: 'listen',
    promptIt: 'Ascolta la frase e scegli il significato corretto:',
    promptEn: 'Listen to the sentence and pick the right meaning:',
    zh: '我明天去学校学习汉语。',
    py: 'Wǒ míngtiān qù xuéxiào xuéxí Hànyǔ.',
    optionsIt: [
      'Domani vado a scuola a studiare cinese',
      'Ieri ho comprato un libro di cinese',
      'Stasera cucino a casa con la famiglia',
    ],
    optionsEn: [
      'Tomorrow I go to school to study Chinese',
      'Yesterday I bought a Chinese book',
      'Tonight I cook at home with family',
    ],
    correctIndex: 0,
  },
  {
    id: 'pl_2',
    level: 'hsk1',
    kind: 'grammar',
    promptIt: 'Come si dice "due libri" in mandarino?',
    promptEn: 'How do you say "two books" in Mandarin?',
    zh: '___ 本书',
    py: '___ běn shū',
    optionsIt: ['二本书 (èr běn shū)', '两本书 (liǎng běn shū)', '两个书 (liǎng gè shū)'],
    optionsEn: ['二本书 (èr běn shū)', '两本书 (liǎng běn shū)', '两个书 (liǎng gè shū)'],
    correctIndex: 1,
  },
  {
    id: 'pl_3',
    level: 'hsk1',
    kind: 'read',
    promptIt: 'Leggi la frase e scegli la traduzione esatta:',
    promptEn: 'Read the sentence and choose the exact translation:',
    zh: '家里没有牛奶了。',
    py: 'Jiā lǐ méiyǒu niúnǎi le.',
    optionsIt: [
      'In casa c’è molto tè caldo.',
      'Ho appena comprato il latte.',
      'Non c’è più latte in casa.',
    ],
    optionsEn: [
      'There is plenty of hot tea at home.',
      'I just bought some milk.',
      'There is no milk left at home.',
    ],
    correctIndex: 2,
  },
  {
    id: 'pl_4',
    level: 'hsk1',
    kind: 'listen',
    promptIt: 'Ascolta l’orario indicato:',
    promptEn: 'Listen to the time mentioned:',
    zh: '现在是下午三点半。',
    py: 'Xiànzài shì xiàwǔ sān diǎn bàn.',
    optionsIt: ['Sono le 15:30', 'Sono le 13:05', 'Sono le 08:30'],
    optionsEn: ['It is 3:30 PM', 'It is 1:05 PM', 'It is 8:30 AM'],
    correctIndex: 0,
  },
  {
    id: 'pl_5',
    level: 'hsk2',
    kind: 'grammar',
    promptIt: 'Quale frase usa correttamente il comparativo con 比 (bǐ)?',
    promptEn: 'Which sentence uses the 比 (bǐ) comparison correctly?',
    zh: '今天 ___ 昨天暖和得多。',
    py: 'Jīntiān ___ zuótiān nuǎnhuo de duō.',
    optionsIt: ['今天比昨天很暖和。', '今天比昨天暖和得多。', '今天很比昨天暖和。'],
    optionsEn: ['今天比昨天很暖和。', '今天比昨天暖和得多。', '今天很比昨天暖和。'],
    correctIndex: 1,
  },
  {
    id: 'pl_6',
    level: 'hsk2',
    kind: 'listen',
    promptIt: 'Ascolta questa frase di livello HSK 2:',
    promptEn: 'Listen to this HSK 2 level sentence:',
    zh: '虽然这家饭馆不大，但是菜很好吃。',
    py: 'Suīrán zhè jiā fànguǎn bú dà, dànshì cài hěn hǎochī.',
    optionsIt: [
      'Questo ristorante è enorme ma caro',
      'Il ristorante oggi è chiuso per ferie',
      'Anche se il ristorante è piccolo, il cibo è buonissimo',
    ],
    optionsEn: [
      'This restaurant is huge but expensive',
      'The restaurant is closed for holidays today',
      'Although the restaurant is small, the food is delicious',
    ],
    correctIndex: 2,
  },
  {
    id: 'pl_7',
    level: 'hsk2',
    kind: 'grammar',
    promptIt: 'Completa la frase sull’esperienza passata ("Non sono mai stato a Shanghai"):',
    promptEn: 'Complete the past experience sentence ("I have never been to Shanghai"):',
    zh: '我没去 ___ 上海。',
    py: 'Wǒ méi qù ___ Shànghǎi.',
    optionsIt: ['过 (guo)', '着 (zhe)', '得 (de)'],
    optionsEn: ['过 (guo)', '着 (zhe)', '得 (de)'],
    correctIndex: 0,
  },
  {
    id: 'pl_8',
    level: 'hsk2',
    kind: 'read',
    promptIt: 'Cosa indica 才 (cái) in questa frase?',
    promptEn: 'What does 才 (cái) imply in this sentence?',
    zh: '电影八点开始，他八点半才到。',
    py: 'Diànyǐng bā diǎn kāishǐ, tā bā diǎn bàn cái dào.',
    optionsIt: [
      'È arrivato in largo anticipo',
      'È arrivato in ritardo rispetto all’inizio del film',
      'Non ha mai visto il film',
    ],
    optionsEn: [
      'He arrived well ahead of time',
      'He arrived late after the movie started',
      'He never saw the movie',
    ],
    correctIndex: 1,
  },
  {
    id: 'pl_9',
    level: 'hsk3',
    kind: 'grammar',
    promptIt: 'Quale frase usa correttamente la struttura 把 (bǎ)?',
    promptEn: 'Which sentence uses the 把 (bǎ) structure correctly?',
    zh: '请 ___ 护照放进包里。',
    py: 'Qǐng ___ hùzhào fàng jìn bāo lǐ.',
    optionsIt: ['请被护照放进包里。', '请把护照放进包里。', '请把放进包里护照。'],
    optionsEn: ['请被护照放进包里。', '请把护照放进包里。', '请把放进包里护照。'],
    correctIndex: 1,
  },
  {
    id: 'pl_10',
    level: 'hsk3',
    kind: 'read',
    promptIt: 'Cosa indica la coppia 只有…才 (zhǐyǒu…cái) in questa frase?',
    promptEn: 'What does 只有…才 (zhǐyǒu…cái) express in this sentence?',
    zh: '只有坚持练习，汉语水平才能提高。',
    py: 'Zhǐyǒu jiānchí liànxí, Hànyǔ shuǐpíng cái néng tígāo.',
    optionsIt: [
      'Solo esercitandosi con costanza il livello di cinese può migliorare',
      'Anche senza esercitarsi il cinese migliora subito',
      'Ha già smesso di studiare cinese da un mese',
    ],
    optionsEn: [
      'Only by practicing consistently can your Chinese level improve',
      'Even without practicing, Chinese improves immediately',
      'They already stopped studying Chinese a month ago',
    ],
    correctIndex: 0,
  },
];

interface PlacementTestModalProps {
  open: boolean;
  lang: AppLanguage;
  audioSpeed: AudioSpeed;
  onClose: () => void;
  onSelectRecommendedLevel: (level: HskLevel) => void;
}

export const PlacementTestModal: React.FC<PlacementTestModalProps> = ({
  open,
  lang,
  audioSpeed,
  onClose,
  onSelectRecommendedLevel,
}) => {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    if (!open) {
      stopAudio();
      return;
    }
    const q = PLACEMENT_QUESTIONS[step];
    if (!finished && q && q.kind === 'listen') {
      const timer = window.setTimeout(() => {
        speakSingleText(q.zh, audioSpeed);
      }, 220);
      return () => window.clearTimeout(timer);
    }
  }, [open, step, finished, audioSpeed]);

  if (!open) return null;

  const isEn = lang === 'en';
  const currentQ = PLACEMENT_QUESTIONS[step];

  const handleRestart = () => {
    stopAudio();
    setStep(0);
    setAnswers({});
    setFinished(false);
  };

  const handleChoose = (optIdx: number) => {
    stopAudio();
    const nextAnswers = { ...answers, [currentQ.id]: optIdx };
    setAnswers(nextAnswers);
    if (step + 1 < PLACEMENT_QUESTIONS.length) {
      setStep((prev) => prev + 1);
    } else {
      setFinished(true);
    }
  };

  const hsk1Ok = PLACEMENT_QUESTIONS.filter(
    (q) => q.level === 'hsk1' && answers[q.id] === q.correctIndex
  ).length;
  const hsk2Ok = PLACEMENT_QUESTIONS.filter(
    (q) => q.level === 'hsk2' && answers[q.id] === q.correctIndex
  ).length;
  const hsk3Ok = PLACEMENT_QUESTIONS.filter(
    (q) => q.level === 'hsk3' && answers[q.id] === q.correctIndex
  ).length;
  const totalOk = hsk1Ok + hsk2Ok + hsk3Ok;
  const recommendedLevel: HskLevel =
    hsk1Ok >= 3 && hsk2Ok >= 3 && hsk3Ok >= 2
      ? 'hsk3'
      : hsk1Ok >= 3 && totalOk >= 5
      ? 'hsk2'
      : 'hsk1';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={isEn ? '2-Minute Level Check' : 'Test di Livello Rapido'}
    >
      <div className="w-full max-w-xl overflow-hidden rounded-2xl border border-[#E2DACD] bg-[#FFFFFF] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E2DACD] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <Compass className="h-5 w-5 text-[#20666E]" />
            <div>
              <h2 className="text-base font-extrabold text-[#1A1D21]">
                {isEn ? '2-Minute Placement Check' : 'Test di Livello Rapido (2 min)'}
              </h2>
              <p className="text-xs text-[#5A606B]">
                {isEn
                  ? '10 mixed HSK 1, HSK 2 & HSK 3 items to find your starting level'
                  : '10 domande miste HSK 1, HSK 2 e HSK 3 per trovare il livello giusto'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              stopAudio();
              onClose();
            }}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[#E2DACD] text-[#5A606B] hover:bg-[#F8F5EE] hover:text-[#1A1D21]"
            aria-label={isEn ? 'Close' : 'Chiudi'}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6">
          {!finished ? (
            <div>
              <div className="mb-4 flex items-center justify-between text-xs font-bold text-[#5A606B]">
                <span className="tabular-nums">
                  {isEn
                    ? `Question ${step + 1} of ${PLACEMENT_QUESTIONS.length}`
                    : `Domanda ${step + 1} di ${PLACEMENT_QUESTIONS.length}`}
                </span>
                <span>
                  {currentQ.level === 'hsk1' ? 'HSK 1' : currentQ.level === 'hsk2' ? 'HSK 2' : 'HSK 3'} ·{' '}
                  {currentQ.kind === 'listen'
                    ? isEn
                      ? 'Listening'
                      : 'Ascolto'
                    : currentQ.kind === 'grammar'
                    ? isEn
                      ? 'Grammar'
                      : 'Grammatica'
                    : isEn
                    ? 'Reading'
                    : 'Lettura'}
                </span>
              </div>

              <div className="mb-5 h-1.5 w-full overflow-hidden rounded-full bg-[#EFE9DC]">
                <div
                  className="h-full rounded-full bg-[#20666E] transition-all duration-200"
                  style={{ width: `${((step + 1) / PLACEMENT_QUESTIONS.length) * 100}%` }}
                />
              </div>

              <p className="mb-3 text-sm font-bold text-[#1A1D21]">
                {isEn ? currentQ.promptEn : currentQ.promptIt}
              </p>

              {currentQ.kind === 'listen' ? (
                <div className="mb-5 flex items-center justify-between rounded-xl border border-[#E2DACD] bg-[#F8F5EE] px-4 py-3.5">
                  <div>
                    <div className="text-xs font-bold text-[#5A606B]">
                      {isEn ? 'Listen carefully (Mandarin audio)' : 'Ascolta con attenzione (audio mandarino)'}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => speakSingleText(currentQ.zh, audioSpeed)}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#A82424] px-4 py-2 text-xs font-extrabold text-white hover:bg-[#861B1B]"
                  >
                    <Volume2 className="h-4 w-4" />
                    <span>{isEn ? 'Play Audio' : 'Ascolta Audio'}</span>
                  </button>
                </div>
              ) : (
                <div className="mb-5 rounded-xl border border-[#E2DACD] bg-[#F8F5EE] px-5 py-4 text-center">
                  <div className="hanzi-text text-2xl font-bold text-[#1A1D21]">{currentQ.zh}</div>
                  <div className="mt-1 text-xs font-semibold text-[#5A606B]">{currentQ.py}</div>
                </div>
              )}

              <div className="flex flex-col gap-2.5">
                {(isEn ? currentQ.optionsEn : currentQ.optionsIt).map((opt, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleChoose(idx)}
                    className="flex w-full cursor-pointer items-center gap-3 rounded-xl border border-[#E2DACD] bg-white px-4 py-3 text-left text-sm font-semibold text-[#1A1D21] transition-colors hover:border-[#20666E] hover:bg-[#EEF7F8]"
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#F8F5EE] text-xs font-extrabold text-[#5A606B]">
                      {['A', 'B', 'C'][idx]}
                    </span>
                    <span>{opt}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="text-center">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#ECFDF5] text-[#1F7A4C]">
                <CheckCircle2 className="h-7 w-7" />
              </div>

              <div className="text-xs font-bold text-[#5A606B]">
                {isEn ? 'Recommended Starting Level' : 'Livello consigliato per te'}
              </div>
              <h3 className="mt-1 text-2xl font-extrabold text-[#1A1D21]">
                {recommendedLevel === 'hsk3'
                  ? isEn
                    ? 'Ready for HSK 3'
                    : 'Pronto per HSK 3'
                  : recommendedLevel === 'hsk2'
                  ? isEn
                    ? 'Ready for HSK 2'
                    : 'Pronto per HSK 2'
                  : isEn
                  ? 'Start with HSK 1'
                  : 'Inizia da HSK 1'}
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm text-[#5A606B]">
                {recommendedLevel === 'hsk3'
                  ? isEn
                    ? 'Strong HSK 1–2 command! Jump directly into HSK 3 (500 new words, 15 guided lessons, and 60-question simulations).'
                    : 'Ottima padronanza di HSK 1–2! Passa subito a HSK 3 (500 nuovi vocaboli, 15 lezioni guidate e simulazioni da 60 domande).'
                  : recommendedLevel === 'hsk2'
                  ? isEn
                    ? 'Your HSK 1 foundations are solid! Jump straight into HSK 2 simulations (60 questions), grammar rules, and vocabulary.'
                    : 'Le tue basi HSK 1 sono solide! Puoi passare direttamente alle simulazioni HSK 2 (60 domande), alle Regole d’Oro e al vocabolario di livello 2.'
                  : isEn
                  ? 'Consolidating HSK 1 core vocabulary, tones, and the 40-question simulations first will give you a rock-solid base before HSK 2.'
                  : 'Consolidare prima il lessico base, i toni e le simulazioni da 40 domande di HSK 1 ti darà fondamenta solidissime prima di passare a HSK 2.'}
              </p>

              <div className="mt-5 flex flex-wrap items-center justify-center gap-4 border-y border-[#E2DACD] py-3 text-xs font-bold text-[#1A1D21] tabular-nums">
                <span>
                  {isEn ? 'Total:' : 'Totale:'} {totalOk}/{PLACEMENT_QUESTIONS.length}
                </span>
                <span className="text-[#E2DACD]">·</span>
                <span>HSK 1: {hsk1Ok}/4</span>
                <span className="text-[#E2DACD]">·</span>
                <span>HSK 2: {hsk2Ok}/4</span>
                <span className="text-[#E2DACD]">·</span>
                <span>HSK 3: {hsk3Ok}/2</span>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    onSelectRecommendedLevel(recommendedLevel);
                    onClose();
                  }}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#A82424] px-5 py-2.5 text-sm font-extrabold text-white hover:bg-[#861B1B]"
                >
                  <span>
                    {recommendedLevel === 'hsk3'
                      ? isEn
                        ? 'Switch to HSK 3'
                        : 'Passa a HSK 3'
                      : recommendedLevel === 'hsk2'
                      ? isEn
                        ? 'Switch to HSK 2'
                        : 'Passa a HSK 2'
                      : isEn
                      ? 'Continue with HSK 1'
                      : 'Continua con HSK 1'}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={handleRestart}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#E2DACD] bg-white px-4 py-2.5 text-xs font-bold text-[#5A606B] hover:bg-[#F8F5EE] hover:text-[#1A1D21]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>{isEn ? 'Retake check' : 'Ripeti test'}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
