import type { LessonUnit } from '../types';

/**
 * Original HSK 1 guided lessons (Lessons 1–8), pedagogically aligned to the
 * 15-unit progression of foundation Mandarin (HSK 3.0) with freshly written
 * Italian/English explanations, visual grammar blocks, dialogues, and quizzes.
 */
export const HSK1_LESSONS_PART1: LessonUnit[] = [
  // =========================================================================
  // LEZIONE 1
  // =========================================================================
  {
    id: 'hsk1_l01',
    number: 1,
    moduleId: 'mod1',
    sceneId: 'polite_bow',
    titleIt: 'Saluti, Cortesia e i 4 Toni',
    titleEn: 'Greetings, Politeness & the 4 Tones',
    subtitleIt: 'Salutare in modo informale e formale, ringraziare e capire come il tono cambia il significato.',
    subtitleEn: 'Greet casually or formally, say thank you, and hear how pitch changes meaning.',
    keyPhrase: {
      zh: '你好！很高兴认识你。',
      py: 'Nǐ hǎo! Hěn gāoxìng rènshi nǐ.',
      it: 'Ciao! Molto piacere di conoscerti.',
      en: 'Hello! Very nice to meet you.',
    },
    objectivesIt: [
      'Distinguere il saluto informale 你好 da quello di cortesia 您好',
      'Usare il suffisso plurale 们 per salutare un gruppo',
      'Ringraziare e rispondere in modo naturale (谢谢 · 不客气 · 再见)',
      'Riconoscere i 4 toni del mandarino e la regola del doppio terzo tono',
    ],
    objectivesEn: [
      'Distinguish casual 你好 from respectful 您好',
      'Use the plural suffix 们 to greet a group',
      'Thank and reply naturally (谢谢 · 不客气 · 再见)',
      'Recognize the 4 Mandarin tones and the double third-tone rule',
    ],
    interactiveLab: 'tones',
    grammarPoints: [
      {
        id: 'l01_g1',
        titleIt: 'Saluto informale vs formale: 你 vs 您',
        titleEn: 'Casual vs Formal Greeting: 你 vs 您',
        formulaIt: 'Pronome (你 / 您 / 你们 / 大家) + 好',
        formulaEn: 'Pronoun (你 / 您 / 你们 / 大家) + 好',
        explanationIt:
          'In cinese salutare significa letteralmente augurare "bene" (好) alla persona. Usa 你 con amici o coetanei, e 您 (che sotto porta il radicale del "cuore") con insegnanti, anziani o clienti.',
        explanationEn:
          'Greeting in Chinese literally wishes "good" (好) to someone. Use 你 with peers, and 您 (which carries the "heart" radical underneath) with teachers, elders, or clients.',
        blocks: [
          { role: 'subject', zh: '您', py: 'Nín', labelIt: 'Lei (cortesia)', labelEn: 'You (polite)' },
          { role: 'verb', zh: '好', py: 'hǎo', labelIt: 'bene / saluto', labelEn: 'good / hello' },
        ],
        examples: [
          { zh: '你好！', py: 'Nǐ hǎo!', it: 'Ciao!', en: 'Hello!' },
          { zh: '老师，您好！', py: 'Lǎoshī, nín hǎo!', it: 'Buongiorno, professore!', en: 'Hello, teacher!' },
          { zh: '大家好！', py: 'Dàjiā hǎo!', it: 'Ciao a tutti!', en: 'Hello everyone!' },
        ],
      },
      {
        id: 'l01_g2',
        titleIt: 'Il suffisso plurale 们 e la regola dei due terzi toni',
        titleEn: 'Plural Suffix 们 & Double Third-Tone Rule',
        formulaIt: '你 + 们 = 你们 · 3° tono + 3° tono → si legge 2° + 3°',
        formulaEn: '你 + 们 = 你们 · Tone 3 + Tone 3 → spoken as Tone 2 + Tone 3',
        explanationIt:
          'Aggiungendo 们 (tono neutro) a un pronome personale ottieni il plurale: 我们 (noi), 你们 (voi), 他们 (loro). Inoltre, quando due terzi toni si incontrano come in 你好 (nǐ + hǎo), la prima sillaba si pronuncia come un secondo tono ascendente: "ní hǎo"!',
        explanationEn:
          'Adding neutral-tone 们 turns personal pronouns plural: 我们 (we), 你们 (you all), 他们 (they). When two third tones meet as in 你好 (nǐ + hǎo), the first shifts to a rising second tone in speech ("ní hǎo").',
        blocks: [
          { role: 'subject', zh: '你们', py: 'Nǐmen', labelIt: 'Voi', labelEn: 'You all' },
          { role: 'verb', zh: '好', py: 'hǎo', labelIt: 'saluto', labelEn: 'hello' },
        ],
        examples: [
          { zh: '你们好！', py: 'Nǐmen hǎo!', it: 'Ciao a tutti voi!', en: 'Hello, you all!' },
          { zh: '谢谢你！', py: 'Xièxie nǐ!', it: 'Grazie a te!', en: 'Thank you!' },
          { zh: '不客气，再见！', py: 'Bú kèqi, zàijiàn!', it: 'Prego, arrivederci!', en: "You're welcome, goodbye!" },
        ],
      },
    ],
    mistakeAlert: {
      titleIt: 'Non usare 们 dopo un numero!',
      titleEn: 'Never add 们 after a number!',
      wrongZh: '三个学生们',
      wrongPy: 'sān gè xuéshengmen',
      rightZh: '三个学生',
      rightPy: 'sān gè xuésheng',
      whyIt:
        'In italiano il plurale si marca sempre ("tre studenti"). In cinese i sostantivi sono invariabili: se c’è già un numero (come 三), NON si aggiunge mai 们.',
      whyEn:
        'Chinese nouns do not inflect for plural after numbers. Once a quantity like 三 is present, never attach 们.',
    },
    vocab: [
      { zh: '你', py: 'nǐ', it: 'tu', en: 'you (singular)' },
      { zh: '您', py: 'nín', it: 'Lei (formale)', en: 'you (polite)', tipIt: 'Usalo con insegnanti e persone più grandi', tipEn: 'Use with teachers and elders' },
      { zh: '好', py: 'hǎo', it: 'bene, buono', en: 'good, well' },
      { zh: '你们', py: 'nǐmen', it: 'voi', en: 'you (plural)' },
      { zh: '大家', py: 'dàjiā', it: 'tutti, ognuno', en: 'everyone' },
      { zh: '老师', py: 'lǎoshī', it: 'insegnante', en: 'teacher' },
      { zh: '谢谢', py: 'xièxie', it: 'grazie', en: 'thank you', tipIt: 'La seconda sillaba è tono neutro', tipEn: 'Second syllable is neutral tone' },
      { zh: '不客气', py: 'bú kèqi', it: 'prego, di nulla', en: "you're welcome" },
      { zh: '再见', py: 'zàijiàn', it: 'arrivederci', en: 'goodbye', tipIt: 'Letteralmente "rivedersi ancora"', tipEn: 'Literally "see again"' },
    ],
    dialogueTitleIt: 'Primo incontro in aula',
    dialogueTitleEn: 'First meeting in the classroom',
    dialogue: [
      { speaker: 'm', nameZh: '大卫', namePy: 'Dàwèi', zh: '老师，您好！', py: 'Lǎoshī, nín hǎo!', it: 'Buongiorno, professoressa!', en: 'Hello, teacher!' },
      { speaker: 'f', nameZh: '王老师', namePy: 'Wáng lǎoshī', zh: '你好！大家好！', py: 'Nǐ hǎo! Dàjiā hǎo!', it: 'Ciao! Buongiorno a tutti!', en: 'Hello! Hello everyone!' },
      { speaker: 'm', nameZh: '大卫', namePy: 'Dàwèi', zh: '谢谢老师！', py: 'Xièxie lǎoshī!', it: 'Grazie, professoressa!', en: 'Thank you, teacher!' },
      { speaker: 'f', nameZh: '王老师', namePy: 'Wáng lǎoshī', zh: '不客气！明天见，再见！', py: 'Bú kèqi! Míngtiān jiàn, zàijiàn!', it: 'Prego! A domani, arrivederci!', en: "You're welcome! See you tomorrow, goodbye!" },
    ],
    cultureTitleIt: 'Perché i toni contano più dell’accento',
    cultureTitleEn: 'Why tones matter more than accent',
    cultureBodyIt:
      'In italiano l’intonazione esprime solo emozione (domanda, sorpresa). In mandarino il tono fa parte della parola stessa: la sillaba "mā" (1° tono) significa mamma, "má" (2°) canapa, "mǎ" (3°) cavallo e "mà" (4°) rimproverare. Allenare subito l’orecchio con il laboratorio qui sopra ti farà risparmiare mesi di confusione!',
    cultureBodyEn:
      'In Mandarin, pitch contour is part of a word’s core meaning: "mā" means mother, "má" hemp, "mǎ" horse, and "mà" scold. Training your ear early prevents the most common beginner misunderstandings.',
    quiz: [
      {
        id: 'l01_q1',
        promptIt: 'Come saluti educatamente la tua insegnante di cinese?',
        promptEn: 'How do you politely greet your Chinese teacher?',
        options: [
          { zh: '老师，您好！', py: 'Lǎoshī, nín hǎo!' },
          { zh: '老师，不客气！', py: 'Lǎoshī, bú kèqi!' },
          { zh: '老师，谢谢你们！', py: 'Lǎoshī, xièxie nǐmen!' },
        ],
        correctIndex: 0,
        explanationIt: 'Con un insegnante si usa il pronome di cortesia 您 (nín) seguito da 好.',
        explanationEn: 'Use the respectful pronoun 您 (nín) + 好 when greeting a teacher.',
      },
      {
        id: 'l01_q2',
        promptIt: 'Qualcuno ti dice "谢谢！" (Grazie!). Qual è la risposta naturale?',
        promptEn: 'Someone says "谢谢!" (Thank you!). What is the natural reply?',
        options: [
          { zh: '大家好！', py: 'Dàjiā hǎo!' },
          { zh: '不客气！', py: 'Bú kèqi!' },
          { zh: '再见！', py: 'Zàijiàn!' },
        ],
        correctIndex: 1,
        explanationIt: '不客气 (bú kèqi) significa "prego / non fare complimenti" ed è la risposta standard a 谢谢.',
        explanationEn: '不客气 (bú kèqi) means "you’re welcome" and is the standard response to 谢谢.',
      },
      {
        id: 'l01_q3',
        promptIt: 'Come si pronuncia in pratica 你好 (nǐ + hǎo) nel parlato naturale?',
        promptEn: 'How is 你好 (nǐ + hǎo) pronounced in natural speech?',
        options: [
          { zh: 'Con il primo tono alto su 你', it: 'nī hǎo' },
          { zh: 'Il primo 3° tono diventa un 2° tono ascendente', it: 'ní hǎo' },
          { zh: 'Entrambi diventano toni neutri', it: 'ni hao' },
        ],
        correctIndex: 1,
        explanationIt: 'Quando due terzi toni si susseguono, il primo sale come un secondo tono: nǐ hǎo → ní hǎo.',
        explanationEn: 'When two third tones appear back-to-back, the first rises like a second tone: nǐ hǎo → ní hǎo.',
      },
    ],
  },

  // =========================================================================
  // LEZIONE 2
  // =========================================================================
  {
    id: 'hsk1_l02',
    number: 2,
    moduleId: 'mod1',
    sceneId: 'speaking_chinese',
    titleIt: 'Presentarsi, Nome e Scuse',
    titleEn: 'Introductions, Names & Apologies',
    subtitleIt: 'Chiedere il nome, usare la negazione 不, aggiungere 也 ("anche") e scusarsi.',
    subtitleEn: 'Ask someone’s name, negate with 不, add 也 ("also"), and apologize politely.',
    keyPhrase: {
      zh: '请问，你叫什么名字？',
      py: 'Qǐngwèn, nǐ jiào shénme míngzi?',
      it: 'Scusi, come ti chiami?',
      en: 'Excuse me, what is your name?',
    },
    objectivesIt: [
      'Costruire la frase cinese base: Soggetto + Verbo + Oggetto',
      'Chiedere e dire il nome con 叫什么名字 e conoscere persone con 认识',
      'Negare azioni con 不 (e ricordare il cambio di tono bú davanti al 4° tono)',
      'Usare 也 ("anche") sempre prima del verbo e scusarsi con 对不起 / 没关系',
    ],
    objectivesEn: [
      'Build the core Chinese sentence: Subject + Verb + Object',
      'Ask and state names with 叫什么名字 and meet people with 认识',
      'Negate verbs with 不 (and its tone change to bú before Tone 4)',
      'Place 也 ("also") before the verb and apologize with 对不起 / 没关系',
    ],
    grammarPoints: [
      {
        id: 'l02_g1',
        titleIt: 'Ordine base e domande con 什么 (senza inversione!)',
        titleEn: 'Core SVO Order & Questions with 什么',
        formulaIt: 'Soggetto + Verbo + 什么 (+ Nome)?',
        formulaEn: 'Subject + Verb + 什么 (+ Noun)?',
        explanationIt:
          'In cinese le parole interrogative (come 什么 "che cosa") NON si spostano mai all’inizio della frase: restano esattamente nello stesso posto in cui andrà la risposta!',
        explanationEn:
          'Question words like 什么 ("what") never move to the front of the sentence—they sit right where the answer belongs.',
        blocks: [
          { role: 'subject', zh: '你', py: 'Nǐ', labelIt: 'Soggetto', labelEn: 'Subject' },
          { role: 'verb', zh: '叫', py: 'jiào', labelIt: 'Verbo', labelEn: 'Verb' },
          { role: 'object', zh: '什么名字', py: 'shénme míngzi', labelIt: 'Oggetto / Domanda', labelEn: 'Object / Question' },
        ],
        examples: [
          { zh: '你叫什么名字？', py: 'Nǐ jiào shénme míngzi?', it: 'Come ti chiami?', en: 'What is your name?' },
          { zh: '我叫李明。', py: 'Wǒ jiào Lǐ Míng.', it: 'Mi chiamo Li Ming.', en: 'My name is Li Ming.' },
          { zh: '这是什么？这是汉语书。', py: 'Zhè shì shénme? Zhè shì Hànyǔ shū.', it: 'Che cos’è questo? È un libro di cinese.', en: 'What is this? This is a Chinese book.' },
        ],
      },
      {
        id: 'l02_g2',
        titleIt: 'Negazione 不 e avverbio 也 ("anche")',
        titleEn: 'Negation 不 & Adverb 也 ("also")',
        formulaIt: 'Soggetto + (也) + (不) + Verbo + Oggetto',
        formulaEn: 'Subject + (也) + (不) + Verb + Object',
        explanationIt:
          'L’avverbio 也 va sempre PRIMA del verbo (e prima di 不 se la frase è negativa). Ricorda: 不 è 4° tono (bù), ma diventa 2° tono (bú) davanti a un’altra sillaba di 4° tono (es. 不是 bú shì, 不叫 bú jiào).',
        explanationEn:
          'The adverb 也 always sits before the verb (and before 不 in negative sentences). Note: 不 (bù) shifts to 2nd tone (bú) before another 4th-tone syllable (e.g., 不是 bú shì).',
        blocks: [
          { role: 'subject', zh: '我', py: 'Wǒ', labelIt: 'Soggetto', labelEn: 'Subject' },
          { role: 'adverb', zh: '也', py: 'yě', labelIt: 'Avverbio', labelEn: 'Adverb' },
          { role: 'adverb', zh: '不', py: 'bù', labelIt: 'Negazione', labelEn: 'Negation' },
          { role: 'verb', zh: '认识', py: 'rènshi', labelIt: 'Verbo', labelEn: 'Verb' },
          { role: 'object', zh: '他', py: 'tā', labelIt: 'Oggetto', labelEn: 'Object' },
        ],
        examples: [
          { zh: '我也叫安娜。', py: 'Wǒ yě jiào Ānnà.', it: 'Anch’io mi chiamo Anna.', en: 'My name is also Anna.' },
          { zh: '我不是老师，我是学生。', py: 'Wǒ bú shì lǎoshī, wǒ shì xuéshēng.', it: 'Non sono un insegnante, sono uno studente.', en: "I'm not a teacher, I'm a student." },
          { zh: '对不起！— 没关系。', py: 'Duìbuqǐ! — Méi guānxi.', it: 'Mi dispiace! — Non fa niente.', en: "I'm sorry! — It doesn't matter." },
        ],
      },
    ],
    mistakeAlert: {
      titleIt: 'Mai mettere 也 prima del soggetto!',
      titleEn: 'Never put 也 before the subject!',
      wrongZh: '也我叫李明。',
      wrongPy: 'Yě wǒ jiào Lǐ Míng.',
      rightZh: '我也叫李明。',
      rightPy: 'Wǒ yě jiào Lǐ Míng.',
      whyIt:
        'In italiano diciamo "Anche io mi chiamo Li Ming", ma in cinese 也 è un avverbio e deve stare rigorosamente DOPO il soggetto e PRIMA del verbo.',
      whyEn:
        'Unlike English "Me too / Also I...", Chinese 也 is strictly an adverb placed after the subject and directly before the verb.',
    },
    vocab: [
      { zh: '请问', py: 'qǐngwèn', it: 'scusi, posso chiedere', en: 'excuse me, may I ask' },
      { zh: '叫', py: 'jiào', it: 'chiamarsi', en: 'to be called' },
      { zh: '什么', py: 'shénme', it: 'che cosa, quale', en: 'what' },
      { zh: '名字', py: 'míngzi', it: 'nome', en: 'name' },
      { zh: '高兴', py: 'gāoxìng', it: 'felice, contento', en: 'happy, glad' },
      { zh: '不', py: 'bù', it: 'non', en: 'not', tipIt: 'Diventa bú prima di un 4° tono', tipEn: 'Becomes bú before Tone 4' },
      { zh: '也', py: 'yě', it: 'anche', en: 'also, too' },
      { zh: '认识', py: 'rènshi', it: 'conoscere', en: 'to know (a person)' },
      { zh: '对不起', py: 'duìbuqǐ', it: 'scusa, mi dispiace', en: 'sorry' },
      { zh: '没关系', py: 'méi guānxi', it: 'non fa niente', en: "it's okay, never mind" },
    ],
    dialogueTitleIt: 'Un piccolo equivoco sul nome',
    dialogueTitleEn: 'A small mix-up over a name',
    dialogue: [
      { speaker: 'f', nameZh: '安娜', namePy: 'Ānnà', zh: '请问，你叫什么名字？', py: 'Qǐngwèn, nǐ jiào shénme míngzi?', it: 'Scusa, come ti chiami?', en: 'Excuse me, what is your name?' },
      { speaker: 'm', nameZh: '张明', namePy: 'Zhāng Míng', zh: '我叫张明。你呢？', py: 'Wǒ jiào Zhāng Míng. Nǐ ne?', it: 'Mi chiamo Zhang Ming. E tu?', en: 'My name is Zhang Ming. And you?' },
      { speaker: 'f', nameZh: '安娜', namePy: 'Ānnà', zh: '我叫安娜。对不起，你是王老师吗？', py: 'Wǒ jiào Ānnà. Duìbuqǐ, nǐ shì Wáng lǎoshī ma?', it: 'Mi chiamo Anna. Scusa, sei il professor Wang?', en: 'My name is Anna. Sorry, are you Teacher Wang?' },
      { speaker: 'm', nameZh: '张明', namePy: 'Zhāng Míng', zh: '没关系，我不是王老师，我是学生。很高兴认识你！', py: 'Méi guānxi, wǒ bú shì Wáng lǎoshī, wǒ shì xuéshēng. Hěn gāoxìng rènshi nǐ!', it: 'Non fa niente, non sono il professor Wang, sono uno studente. Piacere di conoscerti!', en: "No problem, I'm not Teacher Wang, I'm a student. Nice to meet you!" },
    ],
    cultureTitleIt: 'In Cina il cognome viene sempre prima',
    cultureTitleEn: 'In China the family name always comes first',
    cultureBodyIt:
      'In cinese la famiglia precede l’individuo: in "张明" (Zhāng Míng), 张 è il cognome e 明 è il nome proprio. Per questo rivolgendosi a un insegnante si dice "王老师" (Cognome + Titolo) e mai "老师王".',
    cultureBodyEn:
      'Chinese names place the family surname first and the given name second: in 张明 (Zhāng Míng), 张 is the surname. Titles also follow the surname: 王老师 (Teacher Wang).',
    quiz: [
      {
        id: 'l02_q1',
        promptIt: 'Scegli la frase grammaticalmente corretta per dire "Anche io conosco Wang Ming".',
        promptEn: 'Choose the correct sentence for "I also know Wang Ming."',
        options: [
          { zh: '也我认识王明。', py: 'Yě wǒ rènshi Wáng Míng.' },
          { zh: '我也认识王明。', py: 'Wǒ yě rènshi Wáng Míng.' },
          { zh: '我认识也王明。', py: 'Wǒ rènshi yě Wáng Míng.' },
        ],
        correctIndex: 1,
        explanationIt: 'L’avverbio 也 sta sempre tra il soggetto (我) e il verbo (认识).',
        explanationEn: 'The adverb 也 always goes between the subject (我) and the verb (认识).',
      },
      {
        id: 'l02_q2',
        promptIt: 'Un compagno urta il tuo zaino e dice "对不起！". Come rispondi?',
        promptEn: 'A classmate bumps your bag and says "对不起!". How do you reply?',
        options: [
          { zh: '请问！', py: 'Qǐngwèn!' },
          { zh: '没关系。', py: 'Méi guānxi.' },
          { zh: '我叫李明。', py: 'Wǒ jiào Lǐ Míng.' },
        ],
        correctIndex: 1,
        explanationIt: '没关系 significa "non fa niente / nessun problema" ed è la risposta standard a 对不起.',
        explanationEn: '没关系 means "never mind / it’s okay" and pairs directly with 对不起.',
      },
      {
        id: 'l02_q3',
        promptIt: 'Come chiedi "Come ti chiami?" rispettando l’ordine cinese?',
        promptEn: 'How do you ask "What is your name?" in Chinese word order?',
        options: [
          { zh: '什么你叫名字？', py: 'Shénme nǐ jiào míngzi?' },
          { zh: '你叫名字什么？', py: 'Nǐ jiào míngzi shénme?' },
          { zh: '你叫什么名字？', py: 'Nǐ jiào shénme míngzi?' },
        ],
        correctIndex: 2,
        explanationIt: 'L’ordine è Soggetto (你) + Verbo (叫) + 什么名字.',
        explanationEn: 'Word order is Subject (你) + Verb (叫) + 什么名字.',
      },
    ],
  },

  // =========================================================================
  // LEZIONE 3
  // =========================================================================
  {
    id: 'hsk1_l03',
    number: 3,
    moduleId: 'mod1',
    sceneId: 'lecture_hall',
    titleIt: 'Nazionalità, Possesso 的 e Domande 吗',
    titleEn: 'Nationality, Possession 的 & 吗 Questions',
    subtitleIt: 'Usare 是 per collegare nomi, fare domande sì/no con 吗 ed esprimere il possesso.',
    subtitleEn: 'Link nouns with 是, ask yes/no questions with 吗, and show possession with 的.',
    keyPhrase: {
      zh: '你是意大利人吗？',
      py: 'Nǐ shì Yìdàlì rén ma?',
      it: 'Sei italiano/a?',
      en: 'Are you Italian?',
    },
    objectivesIt: [
      'Usare il verbo 是 ("essere") per collegare due sostantivi e la forma negativa 不是',
      'Trasformare qualsiasi affermazione in domanda sì/no aggiungendo 吗 alla fine',
      'Chiedere "chi?" con 谁 e "di quale Paese?" con 哪国人',
      'Usare la particella possessiva 的 e sapere quando si omette con i familiari',
    ],
    objectivesEn: [
      'Use 是 ("to be") to link nouns and 不是 for negation',
      'Turn any statement into a yes/no question by adding 吗 at the end',
      'Ask "who?" with 谁 and "which country?" with 哪国人',
      'Use possessive 的 and know when to omit it with close relationships',
    ],
    grammarPoints: [
      {
        id: 'l03_g1',
        titleIt: 'Frasi con 是 e domande Sì/No con 吗',
        titleEn: '是 Sentences & Yes/No Questions with 吗',
        formulaIt: 'A + 是 / 不是 + B (+ 吗?)',
        formulaEn: 'A + 是 / 不是 + B (+ 吗?)',
        explanationIt:
          'Il verbo 是 collega due nomi (identità, professione, nazionalità). Per fare una domanda a risposta sì/no, non cambiare nulla nell’ordine delle parole: aggiungi semplicemente 吗 alla fine!',
        explanationEn:
          '是 links two nouns (identity, profession, nationality). To make a yes/no question, keep the exact same word order and simply append 吗 at the end.',
        blocks: [
          { role: 'subject', zh: '她', py: 'Tā', labelIt: 'Soggetto', labelEn: 'Subject' },
          { role: 'verb', zh: '是', py: 'shì', labelIt: 'Verbo essere', labelEn: 'Verb "to be"' },
          { role: 'object', zh: '中国人', py: 'Zhōngguó rén', labelIt: 'Nazionalità', labelEn: 'Nationality' },
          { role: 'particle', zh: '吗', py: 'ma', labelIt: 'Particella ?', labelEn: '? Particle' },
        ],
        examples: [
          { zh: '我是大学生。', py: 'Wǒ shì dàxuéshēng.', it: 'Sono uno studente universitario.', en: 'I am a university student.' },
          { zh: '他不是老师，他是医生。', py: 'Tā bú shì lǎoshī, tā shì yīshēng.', it: 'Lui non è un insegnante, è un medico.', en: "He isn't a teacher, he's a doctor." },
          { zh: '你是哪国人？', py: 'Nǐ shì nǎ guó rén?', it: 'Di che Paese sei?', en: 'Which country are you from?' },
        ],
      },
      {
        id: 'l03_g2',
        titleIt: 'La particella di possesso 的 e chi è 谁',
        titleEn: 'Possessive 的 & Question Word 谁',
        formulaIt: 'Possessore + 的 + Cosa/Persona · A + 是 + 谁?',
        formulaEn: 'Owner + 的 + Noun · A + 是 + 谁?',
        explanationIt:
          '的 lega il possessore all’oggetto: 我的书 (il mio libro), 老师的手机 (il telefono del prof). Con familiari o rapporti stretti, 的 spesso si omette: 我妈妈 (mia mamma), 我朋友 (il mio amico).',
        explanationEn:
          '的 connects possessor to noun: 我的书 (my book). With close family or personal ties, 的 is often dropped: 我妈妈 (my mom), 我老师 (my teacher).',
        blocks: [
          { role: 'modifier', zh: '我的', py: 'Wǒ de', labelIt: 'Possessivo', labelEn: 'Possessive' },
          { role: 'subject', zh: '汉语老师', py: 'Hànyǔ lǎoshī', labelIt: 'Persona', labelEn: 'Person' },
          { role: 'verb', zh: '是', py: 'shì', labelIt: 'È', labelEn: 'Is' },
          { role: 'object', zh: '中国人', py: 'Zhōngguó rén', labelIt: 'Identità', labelEn: 'Identity' },
        ],
        examples: [
          { zh: '他是谁？他是我同学。', py: 'Tā shì shéi? Tā shì wǒ tóngxué.', it: 'Chi è lui? È un mio compagno di classe.', en: 'Who is he? He is my classmate.' },
          { zh: '这是我的中文书。', py: 'Zhè shì wǒ de Zhōngwén shū.', it: 'Questo è il mio libro di cinese.', en: 'This is my Chinese book.' },
        ],
      },
    ],
    mistakeAlert: {
      titleIt: 'Mai mettere 吗 insieme a 谁, 什么 o 哪!',
      titleEn: 'Never combine 吗 with 谁, 什么, or 哪!',
      wrongZh: '你是哪国人吗？',
      wrongPy: 'Nǐ shì nǎ guó rén ma?',
      rightZh: '你是哪国人？',
      rightPy: 'Nǐ shì nǎ guó rén?',
      whyIt:
        'Se nella frase c’è già una parola interrogativa (什么, 谁, 哪), la frase è GIÀ una domanda aperta: aggiungere 吗 alla fine è un errore molto frequente.',
      whyEn:
        'When a question word (什么, 谁, 哪) is already present, never add 吗—吗 is strictly for yes/no questions.',
    },
    vocab: [
      { zh: '是', py: 'shì', it: 'essere', en: 'to be' },
      { zh: '吗', py: 'ma', it: 'particella interrogativa sì/no', en: 'yes/no question particle' },
      { zh: '谁', py: 'shéi', it: 'chi', en: 'who' },
      { zh: '哪', py: 'nǎ', it: 'quale', en: 'which' },
      { zh: '中国', py: 'Zhōngguó', it: 'Cina', en: 'China' },
      { zh: '意大利', py: 'Yìdàlì', it: 'Italia', en: 'Italy' },
      { zh: '人', py: 'rén', it: 'persona', en: 'person', tipIt: 'Paese + 人 = nazionalità', tipEn: 'Country + 人 = nationality' },
      { zh: '的', py: 'de', it: 'di (possesso)', en: 'possessive particle' },
      { zh: '学生', py: 'xuésheng', it: 'studente', en: 'student' },
      { zh: '同学', py: 'tóngxué', it: 'compagno di classe', en: 'classmate' },
    ],
    dialogueTitleIt: 'In università con nuovi compagni',
    dialogueTitleEn: 'At university with new classmates',
    dialogue: [
      { speaker: 'f', nameZh: '陈女士', namePy: 'Chén nǚshì', zh: '你好！你是新同学吗？', py: 'Nǐ hǎo! Nǐ shì xīn tóngxué ma?', it: 'Ciao! Sei un nuovo compagno di corso?', en: 'Hi! Are you a new classmate?' },
      { speaker: 'm', nameZh: '大卫', namePy: 'Dàwèi', zh: '是，我是意大利人。你呢？', py: 'Shì, wǒ shì Yìdàlì rén. Nǐ ne?', it: 'Sì, sono italiano. E tu?', en: 'Yes, I am Italian. And you?' },
      { speaker: 'f', nameZh: '陈女士', namePy: 'Chén nǚshì', zh: '我是中国人。那个人是谁？', py: 'Wǒ shì Zhōngguó rén. Nàge rén shì shéi?', it: 'Sono cinese. Chi è quella persona?', en: 'I am Chinese. Who is that person?' },
      { speaker: 'm', nameZh: '大卫', namePy: 'Dàwèi', zh: '他不是学生，他是我们的汉语老师。', py: 'Tā bú shì xuésheng, tā shì wǒmen de Hànyǔ lǎoshī.', it: 'Non è uno studente, è il nostro insegnante di cinese.', en: "He isn't a student, he is our Chinese teacher." },
    ],
    cultureTitleIt: 'Come nascono i nomi dei Paesi in cinese',
    cultureTitleEn: 'How country names are formed in Chinese',
    cultureBodyIt:
      'I Paesi europei e americani usano spesso caratteri scelti per il suono e per un significato positivo: 意大利 (Yìdàlì, Italia), 美国 (Měiguó, "Paese bello" = USA), 中国 (Zhōngguó, Cina). Per dire la nazionalità basta aggiungere 人: 意大利人, 中国人!',
    cultureBodyEn:
      'Foreign country names combine phonetic similarity with positive characters: 意大利 (Italy), 美国 ("beautiful country", USA), 中国 (China). Add 人 to form any nationality.',
    quiz: [
      {
        id: 'l03_q1',
        promptIt: 'Quale domanda è corretta per chiedere "Chi è lei?"',
        promptEn: 'Which question correctly asks "Who is she?"',
        options: [
          { zh: '她是谁吗？', py: 'Tā shì shéi ma?' },
          { zh: '她是谁？', py: 'Tā shì shéi?' },
          { zh: '谁是她吗？', py: 'Shéi shì tā ma?' },
        ],
        correctIndex: 1,
        explanationIt: 'Con 谁 non si aggiunge mai 吗 alla fine.',
        explanationEn: 'Never add 吗 when 谁 is already in the sentence.',
      },
      {
        id: 'l03_q2',
        promptIt: 'Come si dice "Non sono americano" (美国人)?',
        promptEn: 'How do you say "I am not American" (美国人)?',
        options: [
          { zh: '我不是美国人。', py: 'Wǒ bú shì Měiguó rén.' },
          { zh: '我没是美国人。', py: 'Wǒ méi shì Měiguó rén.' },
          { zh: '我不美国人。', py: 'Wǒ bù Měiguó rén.' },
        ],
        correctIndex: 0,
        explanationIt: 'Il verbo 是 si nega sempre con 不 → 不是 (bú shì).',
        explanationEn: 'The verb 是 is always negated with 不 → 不是 (bú shì).',
      },
      {
        id: 'l03_q3',
        promptIt: 'Completa: "Questo è il libro della professoressa" → 这是老师___书。',
        promptEn: 'Complete: "This is the teacher’s book" → 这是老师___书。',
        options: [
          { zh: '吗', py: 'ma' },
          { zh: '的', py: 'de' },
          { zh: '们', py: 'men' },
        ],
        correctIndex: 1,
        explanationIt: '的 esprime il possesso tra 老师 (possessore) e 书 (libro).',
        explanationEn: '的 marks possession between 老师 (teacher) and 书 (book).',
      },
    ],
  },

  // =========================================================================
  // LEZIONE 4
  // =========================================================================
  {
    id: 'hsk1_l04',
    number: 4,
    moduleId: 'mod2',
    sceneId: 'family_photo',
    titleIt: 'Famiglia, Numeri e Classificatori',
    titleEn: 'Family, Numbers & Measure Words',
    subtitleIt: 'Parlare della famiglia con 有/没有, contare fino a 99, usare 个/口 e chiedere l’età.',
    subtitleEn: 'Talk about family with 有/没有, count to 99, use 个/口, and ask someone’s age.',
    keyPhrase: {
      zh: '我家有四口人，我有两个孩子。',
      py: 'Wǒ jiā yǒu sì kǒu rén, wǒ yǒu liǎng gè háizi.',
      it: 'La mia famiglia è composta da quattro persone e ho due figli.',
      en: 'There are four people in my family, and I have two children.',
    },
    objectivesIt: [
      'Esprimere possesso con 有 e ricordare che la sua negazione è SEMPRE 没有',
      'Usare lo schema [Numero + Classificatore + Nome] con 个 e 口',
      'Distinguere 二 (nel conteggio) da 两 (davanti a un classificatore)',
      'Chiedere l’età con 几岁 (bambini) vs 多大 (ragazzi e adulti) e rilanciare con 呢',
    ],
    objectivesEn: [
      'Express possession with 有 and always negate it with 没有',
      'Apply [Number + Measure Word + Noun] with 个 and 口',
      'Distinguish 二 (counting) from 两 (before measure words)',
      'Ask age with 几岁 (young kids) vs 多大 (teens/adults) and bounce back with 呢',
    ],
    interactiveLab: 'numbers',
    grammarPoints: [
      {
        id: 'l04_g1',
        titleIt: 'Possesso 有 / 没有 e Classificatori (个, 口)',
        titleEn: 'Possession 有 / 没有 & Measure Words (个, 口)',
        formulaIt: 'Soggetto + 有 + Numero + Classificatore + Nome',
        formulaEn: 'Subject + 有 + Number + Measure Word + Noun',
        explanationIt:
          'In cinese tra un numero e un sostantivo serve SEMPRE un classificatore: 个 è quello universale, mentre 口 si usa per i membri della famiglia. Attenzione: 有 si nega solo con 没(有), mai con 不!',
        explanationEn:
          'Chinese always places a measure word between a number and a noun: 个 is the general default, and 口 counts household members. Remember: 有 is negated ONLY with 没(有), never 不.',
        blocks: [
          { role: 'subject', zh: '我', py: 'Wǒ', labelIt: 'Soggetto', labelEn: 'Subject' },
          { role: 'verb', zh: '有', py: 'yǒu', labelIt: 'Avere', labelEn: 'Have' },
          { role: 'modifier', zh: '两', py: 'liǎng', labelIt: 'Numero (2)', labelEn: 'Number (2)' },
          { role: 'particle', zh: '个', py: 'gè', labelIt: 'Classificatore', labelEn: 'Measure word' },
          { role: 'object', zh: '哥哥', py: 'gēge', labelIt: 'Nome', labelEn: 'Noun' },
        ],
        examples: [
          { zh: '我家有三口人。', py: 'Wǒ jiā yǒu sān kǒu rén.', it: 'Nella mia famiglia siamo in tre.', en: 'There are three people in my family.' },
          { zh: '我没有妹妹，我有一个弟弟。', py: 'Wǒ méiyǒu mèimei, wǒ yǒu yí gè dìdi.', it: 'Non ho sorelle minori, ho un fratello minore.', en: "I don't have a younger sister, I have one younger brother." },
        ],
      },
      {
        id: 'l04_g2',
        titleIt: 'Chiedere l’età (几岁 vs 多大) e rilanciare con 呢',
        titleEn: 'Asking Age (几岁 vs 多大) & Follow-up 呢',
        formulaIt: 'Soggetto + 几岁了 / 多大了? · Nome + 呢?',
        formulaEn: 'Subject + 几岁了 / 多大了? · Noun + 呢?',
        explanationIt:
          'Usa 几岁 per bambini piccoli (di solito sotto i 10 anni) e 多大 per ragazzi o adulti. La particella 呢 dopo un nome o pronome significa "E ...?" evitando di ripetere tutta la domanda.',
        explanationEn:
          'Use 几岁 for young children (usually under 10) and 多大 for teens and adults. Placing 呢 after a pronoun/noun means "And what about ...?" without repeating the question.',
        blocks: [
          { role: 'subject', zh: '你女儿', py: 'Nǐ nǚ’ér', labelIt: 'Soggetto', labelEn: 'Subject' },
          { role: 'time', zh: '今年', py: 'jīnnián', labelIt: 'Quest’anno', labelEn: 'This year' },
          { role: 'object', zh: '几岁', py: 'jǐ suì', labelIt: 'Quanti anni?', labelEn: 'How old?' },
          { role: 'particle', zh: '了', py: 'le', labelIt: 'Particella', labelEn: 'Particle' },
        ],
        examples: [
          { zh: '你儿子今年几岁了？— 五岁。', py: 'Nǐ érzi jīnnián jǐ suì le? — Wǔ suì.', it: 'Quanti anni ha tuo figlio? — Cinque anni.', en: 'How old is your son this year? — Five.' },
          { zh: '你今年多大了？— 我二十四岁。你呢？', py: 'Nǐ jīnnián duō dà le? — Wǒ èrshísì suì. Nǐ ne?', it: 'Quanti anni hai? — 24 anni. E tu?', en: 'How old are you? — 24. And you?' },
        ],
      },
    ],
    mistakeAlert: {
      titleIt: 'Mai dire 不有 né 二个人!',
      titleEn: 'Never say 不有 or 二个人!',
      wrongZh: '我不有二个孩子。',
      wrongPy: 'Wǒ bù yǒu èr gè háizi.',
      rightZh: '我没有两个孩子。',
      rightPy: 'Wǒ méiyǒu liǎng gè háizi.',
      whyIt:
        'Due errori classici insieme: il verbo 有 vuole SEMPRE 没 (没有), e il numero "due" davanti a un classificatore (个, 口, 本) diventa SEMPRE 两 (liǎng), mai 二.',
      whyEn:
        'Two rules to lock in: 有 is always negated with 没 (没有), and "two" before a measure word is always 两 (liǎng), never 二.',
    },
    vocab: [
      { zh: '家', py: 'jiā', it: 'famiglia, casa', en: 'family, home' },
      { zh: '有', py: 'yǒu', it: 'avere, esserci', en: 'to have, there is' },
      { zh: '没有', py: 'méiyǒu', it: 'non avere', en: 'not have' },
      { zh: '两', py: 'liǎng', it: 'due (con classificatore)', en: 'two (with measure word)' },
      { zh: '个', py: 'gè', it: 'classificatore generico', en: 'general measure word' },
      { zh: '口', py: 'kǒu', it: 'classificatore membri famiglia', en: 'measure word for family members' },
      { zh: '孩子', py: 'háizi', it: 'bambino, figlio', en: 'child' },
      { zh: '几', py: 'jǐ', it: 'quanti (numeri piccoli)', en: 'how many (small number)' },
      { zh: '岁', py: 'suì', it: 'anni di età', en: 'years of age' },
      { zh: '呢', py: 'ne', it: 'e tu? / e...?', en: 'what about...?' },
    ],
    dialogueTitleIt: 'Guardando una foto di famiglia',
    dialogueTitleEn: 'Looking at a family photo',
    dialogue: [
      { speaker: 'f', nameZh: '安娜', namePy: 'Ānnà', zh: '你家有几口人？', py: 'Nǐ jiā yǒu jǐ kǒu rén?', it: 'In quanti siete in famiglia?', en: 'How many people are in your family?' },
      { speaker: 'm', nameZh: '大卫', namePy: 'Dàwèi', zh: '我家有四口人：爸爸、妈妈、姐姐和我。你呢？', py: 'Wǒ jiā yǒu sì kǒu rén: bàba, māma, jiějie hé wǒ. Nǐ ne?', it: 'Siamo in quattro: papà, mamma, sorella maggiore e io. E tu?', en: 'Four: dad, mom, older sister, and me. And you?' },
      { speaker: 'f', nameZh: '安娜', namePy: 'Ānnà', zh: '我没有姐姐，我有两个弟弟。', py: 'Wǒ méiyǒu jiějie, wǒ yǒu liǎng gè dìdi.', it: 'Non ho sorelle maggiori, ho due fratelli minori.', en: "I don't have an older sister, I have two younger brothers." },
      { speaker: 'm', nameZh: '大卫', namePy: 'Dàwèi', zh: '你的小弟弟今年几岁了？', py: 'Nǐ de xiǎo dìdi jīnnián jǐ suì le?', it: 'Quanti anni ha il tuo fratellino?', en: 'How old is your youngest brother this year?' },
      { speaker: 'f', nameZh: '安娜', namePy: 'Ānnà', zh: '他今年八岁。', py: 'Tā jīnnián bā suì.', it: 'Quest’anno ha otto anni.', en: 'He is eight years old this year.' },
    ],
    cultureTitleIt: 'Perché i fratelli hanno nomi diversi per età',
    cultureTitleEn: 'Why Chinese distinguishes older vs younger siblings',
    cultureBodyIt:
      'In cinese non esiste una sola parola generica per "fratello" o "sorella": l’ordine di nascita conta nella tradizione familiare. Ecco perché impariamo subito 哥哥 (fratello maggiore) vs 弟弟 (fratello minore), e 姐姐 (sorella maggiore) vs 妹妹 (sorella minore).',
    cultureBodyEn:
      'Birth order matters in Chinese family culture, so siblings are always specified as older or younger: 哥哥/弟弟 (older/younger brother) and 姐姐/妹妹 (older/younger sister).',
    quiz: [
      {
        id: 'l04_q1',
        promptIt: 'Come si dice correttamente "Ho due libri" (classificatore 本 běn)?',
        promptEn: 'How do you correctly say "I have two books" (measure word 本 běn)?',
        options: [
          { zh: '我有二本书。', py: 'Wǒ yǒu èr běn shū.' },
          { zh: '我有两本书。', py: 'Wǒ yǒu liǎng běn shū.' },
          { zh: '我有两书。', py: 'Wǒ yǒu liǎng shū.' },
        ],
        correctIndex: 1,
        explanationIt: 'Davanti al classificatore 本 si usa 两 (liǎng) e il classificatore è obbligatorio.',
        explanationEn: 'Use 两 (liǎng) before the measure word 本, which cannot be omitted.',
      },
      {
        id: 'l04_q2',
        promptIt: 'Scegli la negazione corretta di "Ho un fratello maggiore".',
        promptEn: 'Choose the right negation for "I have an older brother."',
        options: [
          { zh: '我不有哥哥。', py: 'Wǒ bù yǒu gēge.' },
          { zh: '我没有哥哥。', py: 'Wǒ méiyǒu gēge.' },
          { zh: '我不是有哥哥。', py: 'Wǒ bú shì yǒu gēge.' },
        ],
        correctIndex: 1,
        explanationIt: 'Il verbo 有 si nega sempre con 没 → 没有.',
        explanationEn: 'Always negate 有 with 没 → 没有.',
      },
      {
        id: 'l04_q3',
        promptIt: 'Come chiedi l’età a un collega universitario di 22 anni?',
        promptEn: 'How do you ask a 22-year-old university classmate their age?',
        options: [
          { zh: '你今年多大了？', py: 'Nǐ jīnnián duō dà le?' },
          { zh: '你今年几口人？', py: 'Nǐ jīnnián jǐ kǒu rén?' },
          { zh: '你是几岁吗？', py: 'Nǐ shì jǐ suì ma?' },
        ],
        correctIndex: 0,
        explanationIt: 'Per ragazzi e adulti si usa 多大了, mentre 几岁 è riservato ai bambini piccoli.',
        explanationEn: 'Use 多大了 for teens and adults; 几岁 is reserved for young children.',
      },
    ],
  },

  // =========================================================================
  // LEZIONE 5
  // =========================================================================
  {
    id: 'hsk1_l05',
    number: 5,
    moduleId: 'mod2',
    sceneId: 'dumplings_plate',
    titleIt: 'Date, Giorni e Abilità con 会',
    titleEn: 'Dates, Days & Learned Skills with 会',
    subtitleIt: 'Dire date e giorni della settimana nell’ordine cinese e parlare di ciò che sai fare.',
    subtitleEn: 'State dates and weekdays in Chinese order and talk about skills using 会.',
    keyPhrase: {
      zh: '今天十月八号，星期三。我会做饺子！',
      py: 'Jīntiān shíyuè bāhào, xīngqīsān. Wǒ huì zuò jiǎozi!',
      it: 'Oggi è l’8 ottobre, mercoledì. So fare i ravioli!',
      en: 'Today is October 8, Wednesday. I know how to make dumplings!',
    },
    objectivesIt: [
      'Ordinare le date dal grande al piccolo: Anno (年) → Mese (月) → Giorno (日/号) → Giorno settimana (星期)',
      'Usare frasi a predicato nominale (senza 是) per date, giorni ed età',
      'Esprimere abilità apprese con il verbo modale 会 e la sua negazione 不会',
      'Imparare i piatti iconici cinesi (饺子, 面条儿, 中国菜)',
    ],
    objectivesEn: [
      'Order dates from largest to smallest unit: Year → Month → Day → Weekday',
      'Form nominal-predicate sentences (without 是) for dates, weekdays, and age',
      'Express learned skills with modal verb 会 and its negation 不会',
      'Learn essential Chinese food words (饺子, 面条儿, 中国菜)',
    ],
    interactiveLab: 'dates',
    grammarPoints: [
      {
        id: 'l05_g1',
        titleIt: 'Ordine delle date: dal più grande al più piccolo',
        titleEn: 'Chinese Date Order: Big to Small',
        formulaIt: '年 (Anno) → 月 (Mese) → 号/日 (Giorno) → 星期 (Settimana)',
        formulaEn: '年 (Year) → 月 (Month) → 号/日 (Day) → 星期 (Weekday)',
        explanationIt:
          'Al contrario dell’italiano ("mercoledì 8 ottobre"), il cinese parte sempre dall’unità più grande. Nel parlato quotidiano si usa 号 per il giorno del mese, nello scritto 日. Domenica è 星期日 o 星期天 (mai 星期七!).',
        explanationEn:
          'Chinese always moves from largest to smallest time unit. Use 号 in everyday speech and 日 in writing. Sunday is 星期日 or 星期天 (never 星期七!).',
        blocks: [
          { role: 'subject', zh: '今天', py: 'Jīntiān', labelIt: 'Oggi', labelEn: 'Today' },
          { role: 'time', zh: '五月', py: 'wǔyuè', labelIt: 'Mese', labelEn: 'Month' },
          { role: 'time', zh: '十二号', py: 'shí’èr hào', labelIt: 'Giorno', labelEn: 'Day' },
          { role: 'time', zh: '星期五', py: 'xīngqīwǔ', labelIt: 'Giorno sett.', labelEn: 'Weekday' },
        ],
        examples: [
          { zh: '明天几月几号？— 明天九月一号。', py: 'Míngtiān jǐyuè jǐhào? — Míngtiān jiǔyuè yīhào.', it: 'Che data è domani? — Domani è il 1° settembre.', en: 'What date is tomorrow? — September 1st.' },
          { zh: '今天星期天，我休息。', py: 'Jīntiān xīngqītiān, wǒ xiūxi.', it: 'Oggi è domenica, riposo.', en: 'Today is Sunday, I am resting.' },
        ],
      },
      {
        id: 'l05_g2',
        titleIt: 'Verbo modale 会 ("saper fare" un’abilità appresa)',
        titleEn: 'Modal Verb 会 (Learned Ability)',
        formulaIt: 'Soggetto + 会 / 不会 + Verbo + Oggetto',
        formulaEn: 'Subject + 会 / 不会 + Verb + Object',
        explanationIt:
          '会 indica una competenza acquisita con lo studio o la pratica: parlare una lingua, cucinare, scrivere caratteri. La negazione è 不会.',
        explanationEn:
          '会 expresses a skill learned through study or practice, such as speaking a language or cooking. Negate it with 不会.',
        blocks: [
          { role: 'subject', zh: '妈妈', py: 'Māma', labelIt: 'Soggetto', labelEn: 'Subject' },
          { role: 'verb', zh: '会', py: 'huì', labelIt: 'Sa (modale)', labelEn: 'Can (skill)' },
          { role: 'verb', zh: '做', py: 'zuò', labelIt: 'Cucinare', labelEn: 'Cook' },
          { role: 'object', zh: '中国菜', py: 'Zhōngguó cài', labelIt: 'Oggetto', labelEn: 'Object' },
        ],
        examples: [
          { zh: '我会说一点儿汉语。', py: 'Wǒ huì shuō yìdiǎnr Hànyǔ.', it: 'So parlare un po’ di cinese.', en: 'I can speak a little Chinese.' },
          { zh: '我不会写这个汉字。', py: 'Wǒ bú huì xiě zhège Hànzì.', it: 'Non so scrivere questo carattere cinese.', en: "I don't know how to write this Chinese character." },
        ],
      },
    ],
    mistakeAlert: {
      titleIt: 'Domenica NON è 星期七!',
      titleEn: 'Sunday is NEVER 星期七!',
      wrongZh: '今天星期七。',
      wrongPy: 'Jīntiān xīngqīqī.',
      rightZh: '今天星期天 / 星期日。',
      rightPy: 'Jīntiān xīngqītiān / xīngqīrì.',
      whyIt:
        'Da lunedì a sabato si usano i numeri 1–6 (星期一 … 星期六), ma la domenica usa sempre 天 (parlato) o 日 (formale/scritto).',
      whyEn:
        'Monday through Saturday use numbers 1–6 (星期一 to 星期六), while Sunday always uses 天 (spoken) or 日 (written).',
    },
    vocab: [
      { zh: '今天', py: 'jīntiān', it: 'oggi', en: 'today' },
      { zh: '明天', py: 'míngtiān', it: 'domani', en: 'tomorrow' },
      { zh: '月', py: 'yuè', it: 'mese', en: 'month' },
      { zh: '号', py: 'hào', it: 'giorno del mese (parlato)', en: 'day of month (spoken)' },
      { zh: '日', py: 'rì', it: 'giorno del mese (scritto)', en: 'day of month (written)' },
      { zh: '星期', py: 'xīngqī', it: 'settimana', en: 'week' },
      { zh: '休息', py: 'xiūxi', it: 'riposarsi', en: 'to rest' },
      { zh: '会', py: 'huì', it: 'saper fare', en: 'can (learned skill)' },
      { zh: '做饭', py: 'zuòfàn', it: 'cucinare', en: 'to cook' },
      { zh: '饺子', py: 'jiǎozi', it: 'ravioli cinesi', en: 'dumplings' },
      { zh: '面条儿', py: 'miàntiáor', it: 'spaghetti / noodles', en: 'noodles' },
    ],
    dialogueTitleIt: 'Domenica ai fornelli',
    dialogueTitleEn: 'Sunday in the kitchen',
    dialogue: [
      { speaker: 'm', nameZh: '大卫', namePy: 'Dàwèi', zh: '今天星期几？', py: 'Jīntiān xīngqījǐ?', it: 'Che giorno della settimana è oggi?', en: 'What day of the week is today?' },
      { speaker: 'f', nameZh: '安娜', namePy: 'Ānnà', zh: '今天星期六，我休息。你呢？', py: 'Jīntiān xīngqīliù, wǒ xiūxi. Nǐ ne?', it: 'Oggi è sabato, mi riposo. E tu?', en: 'Today is Saturday, I am resting. And you?' },
      { speaker: 'm', nameZh: '大卫', namePy: 'Dàwèi', zh: '我也休息。你会做中国菜吗？', py: 'Wǒ yě xiūxi. Nǐ huì zuò Zhōngguó cài ma?', it: 'Anch’io mi riposo. Sai cucinare cibo cinese?', en: 'Me too. Can you cook Chinese food?' },
      { speaker: 'f', nameZh: '安娜', namePy: 'Ānnà', zh: '我会做饺子，也会做面条儿！', py: 'Wǒ huì zuò jiǎozi, yě huì zuò miàntiáor!', it: 'So fare i ravioli e so fare anche gli spaghetti!', en: 'I can make dumplings, and I can also make noodles!' },
    ],
    cultureTitleIt: 'Ravioli e spaghetti: simboli di festa',
    cultureTitleEn: 'Dumplings & noodles: symbols of celebration',
    cultureBodyIt:
      'In Cina il cibo porta auguri precisi: i 饺子 (ravioli) hanno la forma degli antichi lingotti d’argento e si preparano insieme in famiglia a Capodanno come augurio di prosperità, mentre i 面条儿 (spaghetti lunghi) simboleggiano lunga vita ai compleanni.',
    cultureBodyEn:
      'Traditional dishes carry auspicious meanings: 饺子 (dumplings) resemble ancient silver ingots for prosperity, and long 面条儿 (noodles) symbolize longevity on birthdays.',
    quiz: [
      {
        id: 'l05_q1',
        promptIt: 'Qual è l’ordine corretto in cinese per "giovedì 15 marzo"?',
        promptEn: 'What is the right Chinese order for "Thursday, March 15"?',
        options: [
          { zh: '十五号三月星期四', py: 'Shíwǔ hào sānyuè xīngqīsì' },
          { zh: '三月十五号星期四', py: 'Sānyuè shíwǔ hào xīngqīsì' },
          { zh: '星期四十五号三月', py: 'Xīngqīsì shíwǔ hào sānyuè' },
        ],
        correctIndex: 1,
        explanationIt: 'Si procede sempre dall’unità più grande alla più piccola: Mese (三月) → Giorno (十五号) → Giorno settimana (星期四).',
        explanationEn: 'Always go big to small: Month (三月) → Day (十五号) → Weekday (星期四).',
      },
      {
        id: 'l05_q2',
        promptIt: 'Come dici "Non so parlare cinese" (说汉语)?',
        promptEn: 'How do you say "I cannot speak Chinese" (说汉语)?',
        options: [
          { zh: '我不会说汉语。', py: 'Wǒ bú huì shuō Hànyǔ.' },
          { zh: '我没有说汉语。', py: 'Wǒ méiyǒu shuō Hànyǔ.' },
          { zh: '我不是说汉语。', py: 'Wǒ bú shì shuō Hànyǔ.' },
        ],
        correctIndex: 0,
        explanationIt: 'Per negare un’abilità appresa si usa 不会 + Verbo.',
        explanationEn: 'Negate a learned skill with 不会 + Verb.',
      },
      {
        id: 'l05_q3',
        promptIt: 'Come si dice "domenica" in cinese?',
        promptEn: 'How do you say "Sunday" in Chinese?',
        options: [
          { zh: '星期七', py: 'xīngqīqī' },
          { zh: '星期六', py: 'xīngqīliù' },
          { zh: '星期天', py: 'xīngqītiān' },
        ],
        correctIndex: 2,
        explanationIt: 'Domenica si dice 星期天 (parlato) o 星期日 (formale). 星期七 non esiste.',
        explanationEn: 'Sunday is 星期天 or 星期日; 星期七 does not exist.',
      },
    ],
  },

  // =========================================================================
  // LEZIONE 6
  // =========================================================================
  {
    id: 'hsk1_l06',
    number: 6,
    moduleId: 'mod2',
    sceneId: 'taxi_station',
    titleIt: 'Telefono, Desideri 想 e Verbi in Serie',
    titleEn: 'Phone Numbers, Wishes 想 & Serial Verbs',
    subtitleIt: 'Esprimere desideri, combinare due azioni nella stessa frase e chiedere come spostarsi.',
    subtitleEn: 'Express desires, chain two actions in one sentence, and ask how to get somewhere.',
    keyPhrase: {
      zh: '我想坐出租车去超市买水果。',
      py: 'Wǒ xiǎng zuò chūzūchē qù chāoshì mǎi shuǐguǒ.',
      it: 'Vorrei prendere un taxi per andare al supermercato a comprare la frutta.',
      en: 'I want to take a taxi to the supermarket to buy fruit.',
    },
    objectivesIt: [
      'Usare 想 per esprimere desideri o intenzioni gentili ("vorrei / voglio")',
      'Costruire frasi a verbi in serie per indicare mezzo e scopo senza preposizioni',
      'Chiedere "come?" o "con quale mezzo?" con 怎么 prima del verbo',
      'Dettare i numeri di telefono pronunciando 1 come "yāo"',
    ],
    objectivesEn: [
      'Use 想 to express desires or polite intentions ("would like to")',
      'Build serial-verb sentences showing means and purpose with no prepositions',
      'Ask "how / by what means?" with 怎么 right before the verb',
      'Read phone numbers pronouncing digit 1 as "yāo"',
    ],
    grammarPoints: [
      {
        id: 'l06_g1',
        titleIt: 'Verbi in serie: Mezzo → Destinazione → Scopo',
        titleEn: 'Serial Verb Construction: Means → Destination → Purpose',
        formulaIt: 'Soggetto + (想) + [Mezzo] + 去 Luogo + [Scopo]',
        formulaEn: 'Subject + (想) + [Means] + 去 Place + [Purpose]',
        explanationIt:
          'In cinese due o tre azioni dello stesso soggetto si mettono semplicemente in ordine cronologico, senza "per" o "a": prima sali sul mezzo (坐火车 / 坐出租车), poi vai (去商店), poi compi lo scopo (买东西).',
        explanationEn:
          'Put actions of the same subject in chronological order with no "to/in order to": take transport first (坐火车 / 坐出租车), go to the place (去商店), then do the purpose (买东西).',
        blocks: [
          { role: 'subject', zh: '我', py: 'Wǒ', labelIt: 'Soggetto', labelEn: 'Subject' },
          { role: 'verb', zh: '想', py: 'xiǎng', labelIt: 'Vorrei', labelEn: 'Would like' },
          { role: 'verb', zh: '去超市', py: 'qù chāoshì', labelIt: 'Azione 1 (dove)', labelEn: 'Action 1 (where)' },
          { role: 'object', zh: '买东西', py: 'mǎi dōngxi', labelIt: 'Azione 2 (scopo)', labelEn: 'Action 2 (purpose)' },
        ],
        examples: [
          { zh: '我坐火车去北京。', py: 'Wǒ zuò huǒchē qù Běijīng.', it: 'Vado a Pechino in treno.', en: 'I take the train to Beijing.' },
          { zh: '我想喝一杯茶。', py: 'Wǒ xiǎng hē yì bēi chá.', it: 'Vorrei bere una tazza di tè.', en: 'I would like to drink a cup of tea.' },
        ],
      },
      {
        id: 'l06_g2',
        titleIt: 'Chiedere il modo con 怎么 e i numeri con 多少',
        titleEn: 'Asking "How" with 怎么 & Numbers with 多少',
        formulaIt: 'Soggetto + 怎么 + Verbo? · 手机号是多少?',
        formulaEn: 'Subject + 怎么 + Verb? · 手机号是多少?',
        explanationIt:
          '怎么 prima di un verbo chiede il modo o il mezzo ("come si va?", "come si scrive?"). Per numeri lunghi come il cellulare si usa 多少 (non 几) e si legge cifra per cifra.',
        explanationEn:
          '怎么 before a verb asks "how / by what means?". For phone numbers use 多少 (not 几) and read each digit individually.',
        blocks: [
          { role: 'subject', zh: '我们', py: 'Wǒmen', labelIt: 'Soggetto', labelEn: 'Subject' },
          { role: 'adverb', zh: '怎么', py: 'zěnme', labelIt: 'Come?', labelEn: 'How?' },
          { role: 'verb', zh: '去', py: 'qù', labelIt: 'Andare', labelEn: 'Go' },
          { role: 'place', zh: '电影院', py: 'diànyǐngyuàn', labelIt: 'Destinazione', labelEn: 'Destination' },
        ],
        examples: [
          { zh: '你怎么去公司？— 我坐出租车去。', py: 'Nǐ zěnme qù gōngsī? — Wǒ zuò chūzūchē qù.', it: 'Come vai in azienda? — Ci vado in taxi.', en: 'How do you go to work? — I go by taxi.' },
          { zh: '你的手机号是多少？', py: 'Nǐ de shǒujī hào shì duōshao?', it: 'Qual è il tuo numero di cellulare?', en: 'What is your mobile number?' },
        ],
      },
    ],
    mistakeAlert: {
      titleIt: 'Il mezzo di trasporto va PRIMA di 去!',
      titleEn: 'Transport always comes BEFORE 去!',
      wrongZh: '我去学校坐出租车。',
      wrongPy: 'Wǒ qù xuéxiào zuò chūzūchē.',
      rightZh: '我坐出租车去学校。',
      rightPy: 'Wǒ zuò chūzūchē qù xuéxiào.',
      whyIt:
        'In italiano diciamo "Vado a scuola in taxi", ma in cinese segui la sequenza reale nel tempo: prima prendi il taxi (坐出租车), poi arrivi a scuola (去学校).',
      whyEn:
        'Follow chronological order: first board the taxi (坐出租车), then go to school (去学校).',
    },
    vocab: [
      { zh: '想', py: 'xiǎng', it: 'volere, desiderare', en: 'would like to, want' },
      { zh: '去', py: 'qù', it: 'andare', en: 'to go' },
      { zh: '买', py: 'mǎi', it: 'comprare', en: 'to buy' },
      { zh: '东西', py: 'dōngxi', it: 'cose, oggetti', en: 'thing, stuff' },
      { zh: '超市', py: 'chāoshì', it: 'supermercato', en: 'supermarket' },
      { zh: '怎么', py: 'zěnme', it: 'come', en: 'how' },
      { zh: '坐', py: 'zuò', it: 'prendere (un mezzo), sedersi', en: 'to ride/take (transport), sit' },
      { zh: '出租车', py: 'chūzūchē', it: 'taxi', en: 'taxi' },
      { zh: '手机', py: 'shǒujī', it: 'cellulare', en: 'mobile phone' },
      { zh: '多少', py: 'duōshao', it: 'quanto / qual è (numero)', en: 'how many / what number' },
    ],
    dialogueTitleIt: 'Organizzare la spesa insieme',
    dialogueTitleEn: 'Planning a shopping trip together',
    dialogue: [
      { speaker: 'f', nameZh: '安娜', namePy: 'Ānnà', zh: '下午我想去超市买水果，你去吗？', py: 'Xiàwǔ wǒ xiǎng qù chāoshì mǎi shuǐguǒ, nǐ qù ma?', it: 'Nel pomeriggio vorrei andare al supermercato a comprare frutta, vieni?', en: 'This afternoon I want to go to the supermarket to buy fruit, coming?' },
      { speaker: 'm', nameZh: '李明', namePy: 'Lǐ Míng', zh: '好！我们怎么去？', py: 'Hǎo! Wǒmen zěnme qù?', it: 'Volentieri! Come ci andiamo?', en: 'Sure! How shall we go?' },
      { speaker: 'f', nameZh: '安娜', namePy: 'Ānnà', zh: '我们坐出租车去吧，十分钟能到。', py: 'Wǒmen zuò chūzūchē qù ba, shí fēnzhōng néng dào.', it: 'Andiamoci in taxi, in dieci minuti arriviamo.', en: "Let's go by taxi, we can get there in ten minutes." },
      { speaker: 'm', nameZh: '李明', namePy: 'Lǐ Míng', zh: '好，你的手机号是多少？到了我给你打电话。', py: 'Hǎo, nǐ de shǒujī hào shì duōshao? Dào le wǒ gěi nǐ dǎ diànhuà.', it: 'Perfetto, qual è il tuo cellulare? Quando arrivo ti chiamo.', en: "Great, what's your mobile number? I'll call you when I arrive." },
    ],
    cultureTitleIt: 'Perché l’1 al telefono si legge "yāo"',
    cultureTitleEn: 'Why digit 1 is read "yāo" in phone numbers',
    cultureBodyIt:
      'Al telefono, in radio o nei numeri di stanza d’albergo, "yī" (1) suona molto simile a "qī" (7). Per evitare fraintendimenti i cinesi pronunciano sempre il numero 1 come "yāo": così 138 si legge "yāo sān bā"!',
    cultureBodyEn:
      'Over the phone or for room numbers, "yī" (1) can sound too close to "qī" (7). Native speakers therefore pronounce 1 as "yāo" in serial numbers.',
    quiz: [
      {
        id: 'l06_q1',
        promptIt: 'Quale frase significa correttamente "Vado al cinema in taxi"?',
        promptEn: 'Which sentence correctly says "I go to the cinema by taxi"?',
        options: [
          { zh: '我去电影院坐出租车。', py: 'Wǒ qù diànyǐngyuàn zuò chūzūchē.' },
          { zh: '我坐出租车去电影院。', py: 'Wǒ zuò chūzūchē qù diànyǐngyuàn.' },
          { zh: '我怎么坐出租车电影院。', py: 'Wǒ zěnme zuò chūzūchē diànyǐngyuàn.' },
        ],
        correctIndex: 1,
        explanationIt: 'Il mezzo (坐出租车) precede sempre la direzione (去电影院).',
        explanationEn: 'Means of transport (坐出租车) always comes before destination (去电影院).',
      },
      {
        id: 'l06_q2',
        promptIt: 'Come chiedi "Come si legge questo carattere?"',
        promptEn: 'How do you ask "How do you read this character?"',
        options: [
          { zh: '这个字怎么读？', py: 'Zhège zì zěnme dú?' },
          { zh: '这个字读什么？', py: 'Zhège zì dú shénme?' },
          { zh: '这个字多少读？', py: 'Zhège zì duōshao dú?' },
        ],
        correctIndex: 0,
        explanationIt: '怎么 prima del verbo (怎么读) chiede "in che modo / come".',
        explanationEn: '怎么 right before the verb (怎么读) asks "how".',
      },
      {
        id: 'l06_q3',
        promptIt: 'Nel numero di telefono 139-5102, come si pronuncia di solito la cifra 1?',
        promptEn: 'In phone number 139-5102, how is digit 1 usually pronounced?',
        options: [
          { zh: 'liǎng', it: 'come "due"' },
          { zh: 'yāo', it: 'per non confonderlo con qī (7)' },
          { zh: 'líng', it: 'come lo zero' },
        ],
        correctIndex: 1,
        explanationIt: 'Nei numeri di telefono e stanza, 1 si legge yāo per distinguerlo chiaramente da 7 (qī).',
        explanationEn: 'In phone and room numbers, 1 is spoken as yāo so it never clashes with 7 (qī).',
      },
    ],
  },

  // =========================================================================
  // LEZIONE 7
  // =========================================================================
  {
    id: 'hsk1_l07',
    number: 7,
    moduleId: 'mod3',
    sceneId: 'clock_608',
    titleIt: 'Orari, Proposte 吧 e Posizione del Tempo',
    titleEn: 'Telling Time, Suggestions 吧 & Time Placement',
    subtitleIt: 'Leggere l’orologio, collocare il tempo nella frase e fare proposte gentili con 吧.',
    subtitleEn: 'Tell time fluently, place time expressions accurately, and make suggestions with 吧.',
    keyPhrase: {
      zh: '我晚上六点半下班，七点去饭店吃晚饭吧！',
      py: 'Wǒ wǎnshang liù diǎn bàn xiàbān, qī diǎn qù fàndiàn chī wǎnfàn ba!',
      it: 'Stacco dal lavoro alle 18:30, andiamo a cena al ristorante alle 19:00!',
      en: "I finish work at 6:30 PM—let's go to the restaurant for dinner at 7:00!",
    },
    objectivesIt: [
      'Leggere qualsiasi orario con 点 (ore), 分 (minuti), 半 (mezza) e 零 (minuti 01–09)',
      'Ricordare 两点 per le 2:00 (mai 二点!) e le fasce del giorno (上午/下午/晚上)',
      'Collocare sempre le parole di tempo PRIMA del verbo (mai in fondo alla frase)',
      'Fare proposte amichevoli aggiungendo la particella 吧 a fine frase',
    ],
    objectivesEn: [
      'Tell any time using 点 (hour), 分 (minute), 半 (half), and 零 (01–09 min)',
      'Use 两点 for 2:00 (never 二点!) plus time-of-day words (上午/下午/晚上)',
      'Always place time words BEFORE the verb, never at the end of the sentence',
      'Make friendly suggestions by ending a sentence with 吧',
    ],
    interactiveLab: 'time',
    grammarPoints: [
      {
        id: 'l07_g1',
        titleIt: 'Posizione del Tempo: sempre prima del verbo',
        titleEn: 'Time Expressions: Always Before the Verb',
        formulaIt: 'Soggetto + [Tempo] + Verbo + Oggetto (oppure [Tempo] + Soggetto + Verbo)',
        formulaEn: 'Subject + [Time] + Verb + Object (or [Time] + Subject + Verb)',
        explanationIt:
          'In italiano possiamo dire "Faccio colazione alle otto", mettendo l’orario alla fine. In cinese il tempo sta SEMPRE prima del verbo (subito dopo o subito prima del soggetto), e va dal generale al preciso: 明天上午八点.',
        explanationEn:
          'Time words never sit at the end of a Chinese sentence. Place them right after (or before) the subject, always ordered general → specific: 明天上午八点.',
        blocks: [
          { role: 'subject', zh: '我', py: 'Wǒ', labelIt: 'Soggetto', labelEn: 'Subject' },
          { role: 'time', zh: '早上八点半', py: 'zǎoshang bā diǎn bàn', labelIt: 'Tempo', labelEn: 'Time' },
          { role: 'verb', zh: '去', py: 'qù', labelIt: 'Verbo', labelEn: 'Verb' },
          { role: 'object', zh: '上课', py: 'shàngkè', labelIt: 'Azione', labelEn: 'Activity' },
        ],
        examples: [
          { zh: '现在几点？— 现在两点零五分。', py: 'Xiànzài jǐ diǎn? — Xiànzài liǎng diǎn líng wǔ fēn.', it: 'Che ore sono adesso? — Sono le 2:05.', en: 'What time is it now? — It is 2:05.' },
          { zh: '我中午十二点吃午饭。', py: 'Wǒ zhōngwǔ shí’èr diǎn chī wǔfàn.', it: 'Pranzo alle dodici a mezzogiorno.', en: 'I eat lunch at 12:00 noon.' },
        ],
      },
      {
        id: 'l07_g2',
        titleIt: 'Proposte gentili con 吧',
        titleEn: 'Friendly Suggestions with 吧',
        formulaIt: 'Proposta / Invito + 吧！',
        formulaEn: 'Proposal / Invitation + 吧!',
        explanationIt:
          'Aggiungere 吧 in fondo a una frase trasforma un ordine secco in una proposta cortese ("Dai, facciamo...", "Che ne dici di...").',
        explanationEn:
          'Adding 吧 at the end softens a statement into a warm suggestion ("Let’s...", "How about...").',
        blocks: [
          { role: 'subject', zh: '我们', py: 'Wǒmen', labelIt: 'Noi', labelEn: 'We' },
          { role: 'time', zh: '六点', py: 'liù diǎn', labelIt: 'Orario', labelEn: 'Time' },
          { role: 'verb', zh: '回家', py: 'huíjiā', labelIt: 'Tornare a casa', labelEn: 'Go home' },
          { role: 'particle', zh: '吧', py: 'ba', labelIt: 'Proposta', labelEn: 'Suggestion' },
        ],
        examples: [
          { zh: '我们去饭店喝茶吧！', py: 'Wǒmen qù fàndiàn hē chá ba!', it: 'Andiamo a bere un tè al ristorante!', en: "Let's go drink tea at the restaurant!" },
          { zh: '太晚了，休息吧。', py: 'Tài wǎn le, xiūxi ba.', it: 'È tardi, riposiamoci.', en: "It's late, let's rest." },
        ],
      },
    ],
    mistakeAlert: {
      titleIt: 'Mai mettere l’orario in fondo alla frase!',
      titleEn: 'Never put the time at the end of the sentence!',
      wrongZh: '我下班晚上六点半。',
      wrongPy: 'Wǒ xiàbān wǎnshang liù diǎn bàn.',
      rightZh: '我晚上六点半下班。',
      rightPy: 'Wǒ wǎnshang liù diǎn bàn xiàbān.',
      whyIt:
        'L’ordine cinese mette prima la cornice temporale (晚上六点半) e poi l’azione (下班). E per le 2:00 ricorda: sempre 两点, mai 二点!',
      whyEn:
        'Chinese always sets the time frame (晚上六点半) before the action (下班). And 2:00 is always 两点, never 二点.',
    },
    vocab: [
      { zh: '现在', py: 'xiànzài', it: 'adesso', en: 'now' },
      { zh: '点', py: 'diǎn', it: 'ora (dell’orologio)', en: "o'clock" },
      { zh: '分', py: 'fēn', it: 'minuto', en: 'minute' },
      { zh: '半', py: 'bàn', it: 'e mezza', en: 'half past' },
      { zh: '早上', py: 'zǎoshang', it: 'mattina presto', en: 'early morning' },
      { zh: '上午', py: 'shàngwǔ', it: 'mattina (9–12)', en: 'morning' },
      { zh: '下午', py: 'xiàwǔ', it: 'pomeriggio', en: 'afternoon' },
      { zh: '晚上', py: 'wǎnshang', it: 'sera', en: 'evening' },
      { zh: '上班', py: 'shàngbān', it: 'iniziare il lavoro', en: 'start work' },
      { zh: '下班', py: 'xiàbān', it: 'finire il lavoro', en: 'finish work' },
      { zh: '吧', py: 'ba', it: 'particella per proposte', en: 'suggestion particle' },
    ],
    dialogueTitleIt: 'Appuntamento dopo il lavoro',
    dialogueTitleEn: 'Meeting up after work',
    dialogue: [
      { speaker: 'm', nameZh: '李明', namePy: 'Lǐ Míng', zh: '你今天几点下班？', py: 'Nǐ jīntiān jǐ diǎn xiàbān?', it: 'A che ora stacchi dal lavoro oggi?', en: 'What time do you get off work today?' },
      { speaker: 'f', nameZh: '安娜', namePy: 'Ānnà', zh: '我下午五点半下班。现在几点了？', py: 'Wǒ xiàwǔ wǔ diǎn bàn xiàbān. Xiànzài jǐ diǎn le?', it: 'Stacco alle 17:30. Che ore sono adesso?', en: 'I finish at 5:30 PM. What time is it now?' },
      { speaker: 'm', nameZh: '李明', namePy: 'Lǐ Míng', zh: '现在四点四十五分。我们晚上六点去饭店吃晚饭吧！', py: 'Xiànzài sì diǎn sìshíwǔ fēn. Wǒmen wǎnshang liù diǎn qù fàndiàn chī wǎnfàn ba!', it: 'Sono le 4:45. Andiamo a cenare al ristorante alle sei di sera!', en: "It's 4:45 now. Let's go have dinner at the restaurant at 6:00 PM!" },
      { speaker: 'f', nameZh: '安娜', namePy: 'Ānnà', zh: '好，六点见！', py: 'Hǎo, liù diǎn jiàn!', it: 'Perfetto, ci vediamo alle sei!', en: 'Great, see you at six!' },
    ],
    cultureTitleIt: 'Perché la Cina usa un solo fuso orario',
    cultureTitleEn: 'Why China uses a single time zone',
    cultureBodyIt:
      'Nonostante la Cina sia larga quasi quanto gli Stati Uniti, tutto il Paese segue ufficialmente l’ora di Pechino (北京时间, UTC+8). Quando dici un orario, specificare 早上, 下午 o 晚上 rende subito chiaro il momento della giornata.',
    cultureBodyEn:
      'Despite spanning five geographical time zones, all of China officially runs on Beijing Time (UTC+8). Adding 上午/下午/晚上 keeps the time of day unmistakable.',
    quiz: [
      {
        id: 'l07_q1',
        promptIt: 'Come si legge l’orario 2:05 in cinese?',
        promptEn: 'How do you say 2:05 in Chinese?',
        options: [
          { zh: '二点五分', py: 'èr diǎn wǔ fēn' },
          { zh: '两点零五分', py: 'liǎng diǎn líng wǔ fēn' },
          { zh: '两点半', py: 'liǎng diǎn bàn' },
        ],
        correctIndex: 1,
        explanationIt: 'Per le 2:00 si usa 两点 e davanti ai minuti 01–09 si legge lo zero (零).',
        explanationEn: 'Use 两点 for 2:00 and include 零 before single-digit minutes (01–09).',
      },
      {
        id: 'l07_q2',
        promptIt: 'Scegli la frase con l’ordine temporale corretto.',
        promptEn: 'Choose the sentence with proper time word order.',
        options: [
          { zh: '我吃饭中午十二点。', py: 'Wǒ chīfàn zhōngwǔ shí’èr diǎn.' },
          { zh: '我中午十二点吃饭。', py: 'Wǒ zhōngwǔ shí’èr diǎn chīfàn.' },
          { zh: '中午吃饭我十二点。', py: 'Zhōngwǔ chīfàn wǒ shí’èr diǎn.' },
        ],
        correctIndex: 1,
        explanationIt: 'L’espressione di tempo completa (中午十二点) sta prima del verbo 吃饭.',
        explanationEn: 'The full time expression (中午十二点) sits right before the verb 吃饭.',
      },
      {
        id: 'l07_q3',
        promptIt: 'Quale particella trasforma "我们去书店" in una proposta amichevole ("Andiamo in libreria!")?',
        promptEn: 'Which particle turns "我们去书店" into a friendly suggestion ("Let’s go to the bookstore!")?',
        options: [
          { zh: '吗', py: 'ma' },
          { zh: '的', py: 'de' },
          { zh: '吧', py: 'ba' },
        ],
        correctIndex: 2,
        explanationIt: '吧 in fondo alla frase esprime una proposta o un invito cortese.',
        explanationEn: '吧 at the end of a sentence conveys a friendly suggestion.',
      },
    ],
  },

  // =========================================================================
  // LEZIONE 8
  // =========================================================================
  {
    id: 'hsk1_l08',
    number: 8,
    moduleId: 'mod3',
    sceneId: 'hospital',
    titleIt: 'Luoghi, Posizioni e Possibilità 能',
    titleEn: 'Places, Positions & Possibility 能',
    subtitleIt: 'Dire dove si trova qualcosa, dove svolgi un’azione (在 + Luogo) e usare 能.',
    subtitleEn: 'Describe locations, say where actions happen (在 + Place), and express possibility with 能.',
    keyPhrase: {
      zh: '我爸爸也在医院工作。',
      py: 'Wǒ bàba yě zài yīyuàn gōngzuò.',
      it: 'Anche mio papà lavora in ospedale.',
      en: 'My dad also works at the hospital.',
    },
    objectivesIt: [
      'Usare 在 come verbo ("trovarsi a") e come preposizione prima del verbo ("fare qualcosa a")',
      'Descrivere la posizione di oggetti e animali con 上, 下, 里, 外, 前, 后',
      'Usare il verbo modale 能 per indicare possibilità o permesso',
      'Imparare il classificatore 只 per piccoli animali (一只小猫)',
    ],
    objectivesEn: [
      'Use 在 both as a verb ("to be at") and as a preposition before an action',
      'Describe positions using 上, 下, 里, 外, 前, 后',
      'Use modal verb 能 to express possibility or permission',
      'Use measure word 只 for small animals (一只小猫)',
    ],
    grammarPoints: [
      {
        id: 'l08_g1',
        titleIt: 'La preposizione 在 + Luogo PRIMA del verbo',
        titleEn: 'Preposition 在 + Place BEFORE the Verb',
        formulaIt: 'Soggetto + 在 + Luogo + Verbo (+ Oggetto)',
        formulaEn: 'Subject + 在 + Place + Verb (+ Object)',
        explanationIt:
          'Proprio come il tempo, anche il luogo in cui si svolge un’azione va SEMPRE prima del verbo! "Lavoro in ospedale" in cinese si pensa letteralmente "Io in ospedale lavoro": 我在医院工作.',
        explanationEn:
          'Just like time, the location where an action happens always comes BEFORE the verb: "I at-hospital work" → 我在医院工作.',
        blocks: [
          { role: 'subject', zh: '我爸爸', py: 'Wǒ bàba', labelIt: 'Soggetto', labelEn: 'Subject' },
          { role: 'place', zh: '在医院', py: 'zài yīyuàn', labelIt: 'Luogo', labelEn: 'Location' },
          { role: 'verb', zh: '工作', py: 'gōngzuò', labelIt: 'Verbo', labelEn: 'Verb' },
        ],
        examples: [
          { zh: '小猫在椅子下面。', py: 'Xiǎo māo zài yǐzi xiàmian.', it: 'Il gattino è sotto la sedia.', en: 'The kitten is under the chair.' },
          { zh: '我在学校学习汉语。', py: 'Wǒ zài xuéxiào xuéxí Hànyǔ.', it: 'Studio cinese a scuola.', en: 'I study Chinese at school.' },
        ],
      },
      {
        id: 'l08_g2',
        titleIt: 'Localizzatori (Nome + 里面/上面/前面) e verbo modale 能',
        titleEn: 'Position Words (Noun + 里面/上面) & Modal 能',
        formulaIt: 'Oggetto + 上面/下面/里面/外面 · Soggetto + 能 + Verbo',
        formulaEn: 'Object + 上面/下面/里面/外面 · Subject + 能 + Verb',
        explanationIt:
          'In cinese la posizione si mette DOPO il punto di riferimento: "sul tavolo" è 桌子上 (tavolo + sopra), "dentro la stanza" è 房间里 (stanza + dentro). Il modale 能 indica che una situazione lo permette ("posso venire", "si può sedere qui?").',
        explanationEn:
          'Location words follow the reference noun: "on the table" is 桌子上 (table + top). Modal 能 indicates objective possibility or permission.',
        blocks: [
          { role: 'subject', zh: '书', py: 'Shū', labelIt: 'Oggetto', labelEn: 'Item' },
          { role: 'verb', zh: '在', py: 'zài', labelIt: 'Si trova', labelEn: 'Is at' },
          { role: 'place', zh: '桌子上', py: 'zhuōzi shàng', labelIt: 'Punto rif. + Sopra', labelEn: 'Ref + On' },
        ],
        examples: [
          { zh: '我能坐这儿吗？— 能，请坐！', py: 'Wǒ néng zuò zhèr ma? — Néng, qǐng zuò!', it: 'Posso sedermi qui? — Certo, si accomodi!', en: 'Can I sit here? — Yes, please sit!' },
          { zh: '杯子在电脑边上。', py: 'Bēizi zài diànnǎo biān shàng.', it: 'La tazza è accanto al computer.', en: 'The cup is next to the computer.' },
        ],
      },
    ],
    mistakeAlert: {
      titleIt: 'Mai dire 我工作在医院!',
      titleEn: 'Never say 我工作在医院!',
      wrongZh: '我爸爸工作在医院。',
      wrongPy: 'Wǒ bàba gōngzuò zài yīyuàn.',
      rightZh: '我爸爸在医院工作。',
      rightPy: 'Wǒ bàba zài yīyuàn gōngzuò.',
      whyIt:
        'È uno degli errori più tipici dall’italiano ("lavora in ospedale"). Con verbi di attività come 工作, 学习, 吃饭, 睡觉, il blocco 在 + Luogo va SEMPRE prima del verbo.',
      whyEn:
        'Unlike English "works at the hospital", Chinese places 在 + Location right before activity verbs like 工作, 学习, and 吃饭.',
    },
    vocab: [
      { zh: '在', py: 'zài', it: 'essere a / a, in', en: 'at, in / to be at' },
      { zh: '医院', py: 'yīyuàn', it: 'ospedale', en: 'hospital' },
      { zh: '医生', py: 'yīshēng', it: 'medico', en: 'doctor' },
      { zh: '工作', py: 'gōngzuò', it: 'lavorare, lavoro', en: 'to work, job' },
      { zh: '上', py: 'shàng', it: 'sopra', en: 'on, above' },
      { zh: '下', py: 'xià', it: 'sotto', en: 'under, below' },
      { zh: '里', py: 'lǐ', it: 'dentro', en: 'inside' },
      { zh: '外', py: 'wài', it: 'fuori', en: 'outside' },
      { zh: '前', py: 'qián', it: 'davanti', en: 'front' },
      { zh: '后', py: 'hòu', it: 'dietro', en: 'back' },
      { zh: '桌子', py: 'zhuōzi', it: 'tavolo', en: 'table, desk' },
      { zh: '能', py: 'néng', it: 'potere (possibilità)', en: 'can, may' },
      { zh: '只', py: 'zhī', it: 'classificatore piccoli animali', en: 'measure word for animals' },
    ],
    dialogueTitleIt: 'Dove lavorano i tuoi e dov’è il gatto?',
    dialogueTitleEn: 'Where your parents work & where is the cat?',
    dialogue: [
      { speaker: 'f', nameZh: '小王', namePy: 'Xiǎo Wáng', zh: '你爸爸在哪儿工作？', py: 'Nǐ bàba zài nǎr gōngzuò?', it: 'Dove lavora tuo papà?', en: 'Where does your dad work?' },
      { speaker: 'm', nameZh: '大卫', namePy: 'Dàwèi', zh: '他是医生，在医院工作。你爸爸呢？', py: 'Tā shì yīshēng, zài yīyuàn gōngzuò. Nǐ bàba ne?', it: 'È medico, lavora in ospedale. E il tuo?', en: 'He is a doctor, he works at a hospital. And yours?' },
      { speaker: 'f', nameZh: '小王', namePy: 'Xiǎo Wáng', zh: '我爸爸也在医院工作！对了，你的小猫在哪儿？', py: 'Wǒ bàba yě zài yīyuàn gōngzuò! Duìle, nǐ de xiǎo māo zài nǎr?', it: 'Anche mio papà lavora in ospedale! A proposito, dov’è il tuo gattino?', en: 'My dad works at a hospital too! By the way, where is your kitten?' },
      { speaker: 'm', nameZh: '大卫', namePy: 'Dàwèi', zh: '你看，那只小猫在椅子下边睡觉呢。', py: 'Nǐ kàn, nà zhī xiǎo māo zài yǐzi xiàbian shuìjiào ne.', it: 'Guarda, quel gattino sta dormendo sotto la sedia.', en: 'Look, that kitten is sleeping under the chair.' },
    ],
    cultureTitleIt: 'Affettuoso e informale: "小 + Cognome"',
    cultureTitleEn: 'Warm & friendly: "小 + Surname"',
    cultureBodyIt:
      'Tra colleghi o amici in Cina si usa spesso 小 (xiǎo, "piccolo") davanti al cognome di una persona più giovane o coetanea (es. 小王, 小李) e 老 (lǎo, "esperto/caro") per un amico più grande o un collega di lunga data: è un segno di simpatia e vicinanza!',
    cultureBodyEn:
      'Among colleagues and friends, prefixing a surname with 小 (e.g. 小王) for peers/younger people or 老 (e.g. 老李) for senior friends conveys warmth and closeness.',
    quiz: [
      {
        id: 'l08_q1',
        promptIt: 'Come si dice correttamente "Mia sorella studia all’università (大学)"?',
        promptEn: 'How do you correctly say "My sister studies at university (大学)"?',
        options: [
          { zh: '我姐姐学习在大学。', py: 'Wǒ jiějie xuéxí zài dàxué.' },
          { zh: '我姐姐在大学学习。', py: 'Wǒ jiějie zài dàxué xuéxí.' },
          { zh: '在大学我姐姐是学习。', py: 'Zài dàxué wǒ jiějie shì xuéxí.' },
        ],
        correctIndex: 1,
        explanationIt: 'La formula è Soggetto (我姐姐) + 在 Luogo (在大学) + Verbo (学习).',
        explanationEn: 'Follow Subject (我姐姐) + 在 Place (在大学) + Verb (学习).',
      },
      {
        id: 'l08_q2',
        promptIt: 'Come si dice "dentro la stanza" (房间 fángjiān)?',
        promptEn: 'How do you say "inside the room" (房间 fángjiān)?',
        options: [
          { zh: '里房间', py: 'lǐ fángjiān' },
          { zh: '房间里', py: 'fángjiān lǐ' },
          { zh: '在里房间', py: 'zài lǐ fángjiān' },
        ],
        correctIndex: 1,
        explanationIt: 'I localizzatori (上, 下, 里, 外) vanno sempre DOPO il sostantivo di riferimento: 房间里.',
        explanationEn: 'Position words (上, 下, 里, 外) always follow the reference noun: 房间里.',
      },
      {
        id: 'l08_q3',
        promptIt: 'Quale classificatore si usa per un gattino (小猫)?',
        promptEn: 'Which measure word is used for a kitten (小猫)?',
        options: [
          { zh: '口', py: 'kǒu' },
          { zh: '只', py: 'zhī' },
          { zh: '本', py: 'běn' },
        ],
        correctIndex: 1,
        explanationIt: '只 (zhī) è il classificatore tipico per gatti, cani e piccoli animali: 一只小猫.',
        explanationEn: '只 (zhī) is the standard measure word for cats, dogs, and small animals.',
      },
    ],
  },
];
