import type { LessonUnit } from '../types';

export const HSK2_LESSONS_PART1: LessonUnit[] = [
  // LESSON 1: COMPARISONS WITH 比 & 没有
  {
    id: 'hsk2_l01',
    number: 1,
    moduleId: 'hsk2_mod1',
    sceneId: 'tall_son_dad',
    titleIt: 'Fare Confronti: 比 e 没有',
    titleEn: 'Making Comparisons: 比 and 没有',
    subtitleIt: 'Come dire “più alto di”, “meno caro di” e quantificare la differenza.',
    subtitleEn: 'How to say “taller than”, “not as expensive as”, and specify exact differences.',
    keyPhrase: {
      zh: '哥哥比我高一点儿。',
      py: 'Gēge bǐ wǒ gāo yìdiǎnr.',
      it: 'Mio fratello maggiore è un po’ più alto di me.',
      en: 'My older brother is a little taller than me.',
    },
    objectivesIt: [
      'Costruire il comparativo di maggioranza con A + 比 + B + Aggettivo',
      'Aggiungere grado della differenza (一点儿, 得多, 多了) dopo l’aggettivo',
      'Usare A + 没有 + B + Aggettivo per dire “A non è … quanto B”',
      'Evitare di inserire 很 dentro una frase con 比',
    ],
    objectivesEn: [
      'Build comparatives using A + 比 + B + Adjective',
      'Add degree markers (一点儿, 得多, 多了) after the adjective',
      'Use A + 没有 + B + Adjective for “A is not as … as B”',
      'Avoid placing 很 inside a 比 comparison',
    ],
    grammarPoints: [
      {
        id: 'hsk2_l01_g1',
        titleIt: 'La formula del confronto con 比',
        titleEn: 'The 比 Comparative Formula',
        formulaIt: 'A + 比 + B + Aggettivo (+ 一点儿 / 多了)',
        formulaEn: 'A + 比 + B + Adjective (+ 一点儿 / 多了)',
        explanationIt:
          'In cinese non esiste la parola “più” prima dell’aggettivo. Metti semplicemente 比 tra i due termini di paragone: l’aggettivo resta nudo, oppure è seguito dalla misura della differenza (一点儿 = un po’, 多了 = molto).',
        explanationEn:
          'Chinese has no word for “more” before the adjective. Place 比 between A and B; the adjective stands alone or takes a difference marker after it (一点儿 = a bit, 多了 = much more).',
        blocks: [
          { role: 'subject', zh: '今天', py: 'jīntiān', labelIt: 'Termine A', labelEn: 'Item A' },
          { role: 'particle', zh: '比', py: 'bǐ', labelIt: 'Confronto', labelEn: 'Than' },
          { role: 'object', zh: '昨天', py: 'zuótiān', labelIt: 'Termine B', labelEn: 'Item B' },
          { role: 'verb', zh: '热', py: 'rè', labelIt: 'Aggettivo', labelEn: 'Adjective' },
          { role: 'modifier', zh: '多了', py: 'duō le', labelIt: 'Differenza', labelEn: 'Degree' },
        ],
        examples: [
          {
            zh: '今天比昨天热多了。',
            py: 'Jīntiān bǐ zuótiān rè duō le.',
            it: 'Oggi fa molto più caldo di ieri.',
            en: 'Today is much hotter than yesterday.',
          },
          {
            zh: '西瓜比苹果贵两块钱。',
            py: 'Xīguā bǐ píngguǒ guì liǎng kuài qián.',
            it: 'L’anguria costa due yuan in più delle mele.',
            en: 'Watermelon is two yuan more expensive than apples.',
          },
        ],
      },
      {
        id: 'hsk2_l01_g2',
        titleIt: 'Confronto negativo con 没有',
        titleEn: 'Negative Comparisons with 没有',
        formulaIt: 'A + 没有 + B + (那么) + Aggettivo',
        formulaEn: 'A + 没有 + B + (那么) + Adjective',
        explanationIt:
          'Per dire “A non è alto/veloce/caldo quanto B”, usa 没有 al posto di 比. È la forma più naturale in HSK 2 per attenuare un paragone.',
        explanationEn:
          'To say “A is not as … as B”, replace 比 with 没有. This is the most natural negative comparison in HSK 2.',
        blocks: [
          { role: 'subject', zh: '我', py: 'wǒ', labelIt: 'Termine A', labelEn: 'Item A' },
          { role: 'adverb', zh: '没有', py: 'méiyǒu', labelIt: 'Non quanto', labelEn: 'Not as' },
          { role: 'object', zh: '哥哥', py: 'gēge', labelIt: 'Termine B', labelEn: 'Item B' },
          { role: 'verb', zh: '高', py: 'gāo', labelIt: 'Aggettivo', labelEn: 'Adjective' },
        ],
        examples: [
          {
            zh: '北京没有上海那么暖和。',
            py: 'Běijīng méiyǒu Shànghǎi nàme nuǎnhuo.',
            it: 'Pechino non è calda quanto Shanghai.',
            en: 'Beijing is not as warm as Shanghai.',
          },
        ],
      },
    ],
    mistakeAlert: {
      titleIt: 'Mai usare 很 con 比!',
      titleEn: 'Never use 很 with 比!',
      wrongZh: '哥哥比我很高。',
      wrongPy: 'Gēge bǐ wǒ hěn gāo.',
      rightZh: '哥哥比我高多了。',
      rightPy: 'Gēge bǐ wǒ gāo duō le.',
      whyIt:
        'In italiano diciamo “molto più alto”, ma in cinese 很 è vietato con 比. Usa 多了 oppure 得多 subito dopo l’aggettivo.',
      whyEn:
        'Never place 很 before the adjective in a 比 sentence. Put 多了 or 得多 after the adjective to express “much more”.',
    },
    vocab: [
      { zh: '比', py: 'bǐ', it: 'rispetto a (comparativo)', en: 'than (comparison)' },
      { zh: '高', py: 'gāo', it: 'alto', en: 'tall, high' },
      { zh: '贵', py: 'guì', it: 'costoso', en: 'expensive' },
      { zh: '便宜', py: 'piányi', it: 'economico', en: 'cheap, inexpensive' },
      { zh: '西瓜', py: 'xīguā', it: 'anguria', en: 'watermelon' },
      { zh: '更', py: 'gèng', it: 'ancora più', en: 'even more' },
      { zh: '最', py: 'zuì', it: 'il più (superlativo)', en: 'the most' },
      { zh: '一点儿', py: 'yìdiǎnr', it: 'un pochino', en: 'a little bit' },
    ],
    dialogueTitleIt: 'Al mercato della frutta',
    dialogueTitleEn: 'At the Fruit Market',
    dialogue: [
      {
        speaker: 'f',
        nameZh: '小美',
        namePy: 'Xiǎoměi',
        zh: '今天的西瓜比昨天便宜一点儿吗？',
        py: 'Jīntiān de xīguā bǐ zuótiān piányi yìdiǎnr ma?',
        it: 'Le angurie oggi sono un po’ più economiche di ieri?',
        en: 'Are today’s watermelons a little cheaper than yesterday’s?',
      },
      {
        speaker: 'm',
        nameZh: '老板',
        namePy: 'Lǎobǎn',
        zh: '对，今天比昨天便宜两块钱，而且更甜。',
        py: 'Duì, jīntiān bǐ zuótiān piányi liǎng kuài qián, érqiě gèng tián.',
        it: 'Sì, oggi costano due yuan meno di ieri, e sono ancora più dolci.',
        en: 'Yes, today they are two yuan cheaper than yesterday, and even sweeter.',
      },
      {
        speaker: 'f',
        nameZh: '小美',
        namePy: 'Xiǎoměi',
        zh: '那个大的没有这个红，我要这个吧。',
        py: 'Nàge dà de méiyǒu zhège hóng, wǒ yào zhège ba.',
        it: 'Quella grande non è rossa quanto questa, prendo questa.',
        en: 'That big one is not as red as this one, I’ll take this one.',
      },
    ],
    cultureTitleIt: 'Scegliere l’anguria in Cina',
    cultureTitleEn: 'Picking a Watermelon in China',
    cultureBodyIt:
      'Nei mercati cinesi è normalissimo bussare leggermente sull’anguria con le nocche prima di comprarla: un suono pieno e profondo indica che è matura e dolce!',
    cultureBodyEn:
      'In Chinese markets, tapping a watermelon with your knuckles is a classic ritual: a deep, hollow sound signals it is ripe and sweet.',
    quiz: [
      {
        id: 'hsk2_l01_q1',
        promptIt: 'Quale frase traduce correttamente “Oggi fa molto più freddo di ieri”?',
        promptEn: 'Which sentence correctly translates “Today is much colder than yesterday”?',
        options: [
          { zh: '今天比昨天很冷。', py: 'Jīntiān bǐ zuótiān hěn lěng.' },
          { zh: '今天比昨天冷多了。', py: 'Jīntiān bǐ zuótiān lěng duō le.' },
          { zh: '今天冷比昨天。', py: 'Jīntiān lěng bǐ zuótiān.' },
        ],
        correctIndex: 1,
        explanationIt: 'Con 比 non si usa 很: per dire “molto più” si aggiunge 多了 dopo l’aggettivo.',
        explanationEn: 'Never use 很 with 比; add 多了 after the adjective for “much more”.',
      },
      {
        id: 'hsk2_l01_q2',
        promptIt: 'Come si dice “Io non sono alto quanto mio fratello maggiore”?',
        promptEn: 'How do you say “I am not as tall as my older brother”?',
        options: [
          { zh: '我没有哥哥高。', py: 'Wǒ méiyǒu gēge gāo.' },
          { zh: '我比哥哥没有高。', py: 'Wǒ bǐ gēge méiyǒu gāo.' },
          { zh: '我不高哥哥。', py: 'Wǒ bù gāo gēge.' },
        ],
        correctIndex: 0,
        explanationIt: 'La struttura del comparativo negativo è A + 没有 + B + Aggettivo.',
        explanationEn: 'Negative comparisons follow A + 没有 + B + Adjective.',
      },
      {
        id: 'hsk2_l01_q3',
        promptIt: 'Dove va la quantità esatta della differenza (es. 两岁, 2 anni)?',
        promptEn: 'Where does the exact difference amount (e.g., 两岁, 2 years) go?',
        options: [
          { zh: 'Prima di 比', py: '', it: 'Prima di 比', en: 'Before 比' },
          { zh: 'Subito dopo l’aggettivo', py: '', it: 'Subito dopo l’aggettivo', en: 'Right after the adjective' },
          { zh: 'All’inizio della frase', py: '', it: 'All’inizio della frase', en: 'At the start of the sentence' },
        ],
        correctIndex: 1,
        explanationIt: 'Si dice 他比我大两岁 (Lui ha 2 anni più di me): la differenza segue sempre l’aggettivo.',
        explanationEn: 'Say 他比我大两岁: the exact difference always comes after the adjective.',
      },
    ],
  },

  // LESSON 2: PAST EXPERIENCES WITH 过
  {
    id: 'hsk2_l02',
    number: 2,
    moduleId: 'hsk2_mod1',
    sceneId: 'shanghai_travel',
    titleIt: 'Esperienze di Vita: la Particella 过',
    titleEn: 'Life Experiences: The Particle 过',
    subtitleIt: 'Raccontare luoghi visitati, cibi provati e cose mai fatte prima.',
    subtitleEn: 'Talking about places you have visited, foods tried, and things never done.',
    keyPhrase: {
      zh: '我去过上海，但是没去过北京。',
      py: 'Wǒ qù guo Shànghǎi, dànshì méi qù guo Běijīng.',
      it: 'Sono stato a Shanghai, ma non sono mai stato a Pechino.',
      en: 'I have been to Shanghai, but I have never been to Beijing.',
    },
    objectivesIt: [
      'Usare Verbo + 过 per esprimere un’esperienza vissuta almeno una volta',
      'Negare un’esperienza con 没(有) + Verbo + 过 (tenendo 过!)',
      'Fare domande con …过…吗? oppure …过…没有?',
      'Distinguere 过 (esperienza nella vita) da 了 (azione appena completata)',
    ],
    objectivesEn: [
      'Use Verb + 过 for past life experiences',
      'Negate experiences with 没(有) + Verb + 过 (keeping 过!)',
      'Ask experience questions with …过…吗? or …过…没有?',
      'Contrast 过 (life experience) with 了 (completed action)',
    ],
    grammarPoints: [
      {
        id: 'hsk2_l02_g1',
        titleIt: 'Verbo + 过 (essere mai stato / aver mai fatto)',
        titleEn: 'Verb + 过 (Have Ever Done)',
        formulaIt: 'Soggetto + Verbo + 过 + Oggetto',
        formulaEn: 'Subject + Verb + 过 + Object',
        explanationIt:
          '过 (tono neutro guo) si incolla subito dopo il verbo per dire che hai avuto quell’esperienza nel passato, e che quell’esperienza è ormai conclusa.',
        explanationEn:
          '过 attaches directly after the verb to indicate you have had that experience at least once in the past.',
        blocks: [
          { role: 'subject', zh: '我', py: 'wǒ', labelIt: 'Soggetto', labelEn: 'Subject' },
          { role: 'verb', zh: '吃', py: 'chī', labelIt: 'Verbo', labelEn: 'Verb' },
          { role: 'particle', zh: '过', py: 'guo', labelIt: 'Esperienza', labelEn: 'Experience' },
          { role: 'object', zh: '北京烤鸭', py: 'Běijīng kǎoyā', labelIt: 'Oggetto', labelEn: 'Object' },
        ],
        examples: [
          {
            zh: '我看过这个电影，非常有意思。',
            py: 'Wǒ kàn guo zhège diànyǐng, fēicháng yǒuyìsi.',
            it: 'Ho già visto questo film, è molto interessante.',
            en: 'I have seen this movie; it is very interesting.',
          },
          {
            zh: '你去过中国吗？',
            py: 'Nǐ qù guo Zhōngguó ma?',
            it: 'Sei mai stato in Cina?',
            en: 'Have you ever been to China?',
          },
        ],
      },
      {
        id: 'hsk2_l02_g2',
        titleIt: 'Negazione: 没 + Verbo + 过',
        titleEn: 'Negation: 没 + Verb + 过',
        formulaIt: 'Soggetto + 没(有) + Verbo + 过 + Oggetto',
        formulaEn: 'Subject + 没(有) + Verb + 过 + Object',
        explanationIt:
          'A differenza di 了 (che sparisce nella negazione con 没), la particella 过 resta SEMPRE anche quando neghi!',
        explanationEn:
          'Unlike 了 (which disappears with 没), 过 ALWAYS stays in the negative sentence.',
        blocks: [
          { role: 'subject', zh: '他', py: 'tā', labelIt: 'Soggetto', labelEn: 'Subject' },
          { role: 'adverb', zh: '没', py: 'méi', labelIt: 'Negazione', labelEn: 'Negation' },
          { role: 'verb', zh: '学', py: 'xué', labelIt: 'Verbo', labelEn: 'Verb' },
          { role: 'particle', zh: '过', py: 'guo', labelIt: 'Resta!', labelEn: 'Stays!' },
          { role: 'object', zh: '游泳', py: 'yóuyǒng', labelIt: 'Oggetto', labelEn: 'Object' },
        ],
        examples: [
          {
            zh: '我没吃过这个菜，我们点一个吧。',
            py: 'Wǒ méi chī guo zhège cài, wǒmen diǎn yígè ba.',
            it: 'Non ho mai mangiato questo piatto, ordiniamone uno.',
            en: 'I have never eaten this dish; let’s order one.',
          },
        ],
      },
    ],
    mistakeAlert: {
      titleIt: 'Non cancellare 过 con 没 e non usare 不!',
      titleEn: 'Do not drop 过 with 没, and never use 不!',
      wrongZh: '我不去过上海。',
      wrongPy: 'Wǒ bú qù guo Shànghǎi.',
      rightZh: '我没去过上海。',
      rightPy: 'Wǒ méi qù guo Shànghǎi.',
      whyIt:
        'Le esperienze passate si negano sempre con 没(有), mai con 不, e 过 rimane attaccato al verbo.',
      whyEn:
        'Past experiences always negate with 没(有), never 不, and 过 remains right after the verb.',
    },
    vocab: [
      { zh: '过', py: 'guo', it: 'particella di esperienza passata', en: 'past experience particle' },
      { zh: '旅游', py: 'lǚyóu', it: 'viaggiare per turismo', en: 'to travel' },
      { zh: '但是', py: 'dànshì', it: 'ma, però', en: 'but, however' },
      { zh: '非常', py: 'fēicháng', it: 'estremamente, moltissimo', en: 'extremely, very' },
      { zh: '意思', py: 'yìsi', it: 'significato, interesse', en: 'meaning, interest' },
      { zh: '游泳', py: 'yóuyǒng', it: 'nuotare', en: 'to swim' },
      { zh: '地方', py: 'dìfang', it: 'luogo, posto', en: 'place' },
      { zh: '照片', py: 'zhàopiàn', it: 'fotografia', en: 'photograph' },
    ],
    dialogueTitleIt: 'Racconti di viaggio',
    dialogueTitleEn: 'Travel Stories',
    dialogue: [
      {
        speaker: 'm',
        nameZh: '大卫',
        namePy: 'Dàwèi',
        zh: '你去过上海旅游吗？',
        py: 'Nǐ qù guo Shànghǎi lǚyóu ma?',
        it: 'Sei mai stata a Shanghai in viaggio?',
        en: 'Have you ever traveled to Shanghai?',
      },
      {
        speaker: 'f',
        nameZh: '林娜',
        namePy: 'Línnà',
        zh: '去过两次，那儿非常漂亮。你呢？',
        py: 'Qù guo liǎng cì, nàr fēicháng piàoliang. Nǐ ne?',
        it: 'Ci sono stata due volte, è bellissima. E tu?',
        en: 'I have been there twice; it’s super pretty. And you?',
      },
      {
        speaker: 'm',
        nameZh: '大卫',
        namePy: 'Dàwèi',
        zh: '我没去过，但是看过很多上海的照片。',
        py: 'Wǒ méi qù guo, dànshì kàn guo hěn duō Shànghǎi de zhàopiàn.',
        it: 'Non ci sono mai stato, ma ho visto tante foto di Shanghai.',
        en: 'I have never been there, but I’ve seen many photos of Shanghai.',
      },
    ],
    cultureTitleIt: 'Le 4 grandi città cinesi',
    cultureTitleEn: 'China’s Big Four Cities',
    cultureBodyIt:
      'In Cina l’acronimo 北上广深 (Běi-Shàng-Guǎng-Shēn) indica le quattro metropoli principali: Pechino, Shanghai, Guangzhou e Shenzhen — compaiono spesso nei dialoghi HSK 2!',
    cultureBodyEn:
      'The Chinese shorthand 北上广深 refers to Beijing, Shanghai, Guangzhou, and Shenzhen—four cities that appear constantly in HSK 2 dialogues.',
    quiz: [
      {
        id: 'hsk2_l02_q1',
        promptIt: 'Come si nega “Ho visto quel film” (我看过那个电影)?',
        promptEn: 'How do you negate “I have seen that movie” (我看过那个电影)?',
        options: [
          { zh: '我不看过那个电影。', py: 'Wǒ bú kàn guo nàge diànyǐng.' },
          { zh: '我没看过那个电影。', py: 'Wǒ méi kàn guo nàge diànyǐng.' },
          { zh: '我没看那个电影过。', py: 'Wǒ méi kàn nàge diànyǐng guo.' },
        ],
        correctIndex: 1,
        explanationIt: 'Usa 没 prima del verbo e lascia 过 subito dopo il verbo: 没看过.',
        explanationEn: 'Use 没 before the verb and keep 过 immediately after it: 没看过.',
      },
      {
        id: 'hsk2_l02_q2',
        promptIt: 'Cosa significa 我去过北京?',
        promptEn: 'What does 我去过北京 mean?',
        options: [
          { zh: 'Sto andando a Pechino adesso', py: '', it: 'Sto andando a Pechino adesso', en: 'I am going to Beijing now' },
          { zh: 'Sono stato a Pechino (e sono già tornato)', py: '', it: 'Sono stato a Pechino (e sono già tornato)', en: 'I have been to Beijing (and returned)' },
          { zh: 'Voglio andare a Pechino', py: '', it: 'Voglio andare a Pechino', en: 'I want to go to Beijing' },
        ],
        correctIndex: 1,
        explanationIt: '过 indica un’esperienza passata conclusa: ci sei stato almeno una volta.',
        explanationEn: '过 expresses a completed past experience.',
      },
      {
        id: 'hsk2_l02_q3',
        promptIt: 'Completa: 你___中国菜吗？ (Hai mai mangiato cibo cinese?)',
        promptEn: 'Fill in: 你___中国菜吗？ (Have you ever eaten Chinese food?)',
        options: [
          { zh: '吃过', py: 'chī guo' },
          { zh: '过吃', py: 'guo chī' },
          { zh: '正在吃', py: 'zhèngzài chī' },
        ],
        correctIndex: 0,
        explanationIt: 'La particella 过 segue sempre direttamente il verbo: 吃过.',
        explanationEn: '过 always follows directly after the verb: 吃过.',
      },
    ],
  },

  // LESSON 3: FREQUENCY & EVERY (次, 常常, 每…都)
  {
    id: 'hsk2_l03',
    number: 3,
    moduleId: 'hsk2_mod1',
    sceneId: 'morning_jog',
    titleIt: 'Abitudini e Frequenza: 每…都 e 次',
    titleEn: 'Habits & Frequency: 每…都 and 次',
    subtitleIt: 'Parlare della routine quotidiana, del numero di volte e degli sport.',
    subtitleEn: 'Talking about daily routines, number of times, and exercise habits.',
    keyPhrase: {
      zh: '我每天早上都去公园跑步。',
      py: 'Wǒ měitiān zǎoshang dōu qù gōngyuán pǎobù.',
      it: 'Ogni mattina vado a correre al parco.',
      en: 'Every morning I go jogging in the park.',
    },
    objectivesIt: [
      'Usare la coppia obbligatoria 每 + … + 都 (“ogni …”)',
      'Contare le azioni con il classificatore verbale 次 (una volta, due volte)',
      'Posizionare l’oggetto pronome (他/我) prima di 次 e l’oggetto comune dopo 次',
      'Usare avverbi di frequenza come 常常, 每天, 有时候',
    ],
    objectivesEn: [
      'Use the mandatory pair 每 + … + 都 (“every …”)',
      'Count occurrences using the verbal measure word 次',
      'Place pronoun objects before 次 and noun objects after 次',
      'Use frequency adverbs like 常常, 每天, and 有时候',
    ],
    grammarPoints: [
      {
        id: 'hsk2_l03_g1',
        titleIt: 'La coppia inseparabile 每…都',
        titleEn: 'The Inseparable Pair 每…都',
        formulaIt: '每 + (Class.) + Nome/Tempo + 都 + Verbo',
        formulaEn: '每 + (Measure) + Noun/Time + 都 + Verb',
        explanationIt:
          'In cinese, quando usi 每 (ogni: 每天 ogni giorno, 每个星期 ogni settimana), devi quasi sempre mettere 都 (tutti/sempre) prima del verbo.',
        explanationEn:
          'Whenever you use 每 (every: 每天, 每个星期), pair it with 都 right before the verb.',
        blocks: [
          { role: 'subject', zh: '他', py: 'tā', labelIt: 'Soggetto', labelEn: 'Subject' },
          { role: 'time', zh: '每个星期', py: 'měi gè xīngqī', labelIt: 'Ogni…', labelEn: 'Every…' },
          { role: 'adverb', zh: '都', py: 'dōu', labelIt: 'Rinforzo', labelEn: 'All/Always' },
          { role: 'verb', zh: '打', py: 'dǎ', labelIt: 'Verbo', labelEn: 'Verb' },
          { role: 'object', zh: '两次篮球', py: 'liǎng cì lánqiú', labelIt: 'Quante volte', labelEn: 'Frequency' },
        ],
        examples: [
          {
            zh: '我每天都喝一杯咖啡。',
            py: 'Wǒ měitiān dōu hē yì bēi kāfēi.',
            it: 'Ogni giorno bevo una tazza di caffè.',
            en: 'I drink a cup of coffee every day.',
          },
          {
            zh: '每个学生都喜欢张老师。',
            py: 'Měi gè xuésheng dōu xǐhuan Zhāng lǎoshī.',
            it: 'Ogni studente ama il professor Zhang.',
            en: 'Every student likes Teacher Zhang.',
          },
        ],
      },
      {
        id: 'hsk2_l03_g2',
        titleIt: 'Contare le volte con 次 (cì)',
        titleEn: 'Counting Times with 次 (cì)',
        formulaIt: 'Verbo + (过/了) + Numero + 次 + Oggetto',
        formulaEn: 'Verb + (过/了) + Number + 次 + Object',
        explanationIt:
          '次 significa “volta”. Con i nomi comuni sta tra verbo e oggetto (去过三次中国). Ma se l’oggetto è una persona/pronome (他), il pronome viene PRIMA (找过他两次).',
        explanationEn:
          '次 means “time/occurrence”. It goes before regular nouns (去过三次中国), but AFTER pronouns (找过他两次).',
        blocks: [
          { role: 'subject', zh: '我', py: 'wǒ', labelIt: 'Soggetto', labelEn: 'Subject' },
          { role: 'verb', zh: '去过', py: 'qù guo', labelIt: 'Verbo', labelEn: 'Verb' },
          { role: 'modifier', zh: '三次', py: 'sān cì', labelIt: '3 volte', labelEn: '3 times' },
          { role: 'object', zh: '北京', py: 'Běijīng', labelIt: 'Luogo', labelEn: 'Place' },
        ],
        examples: [
          {
            zh: '我昨天找过他两次。',
            py: 'Wǒ zuótiān zhǎo guo tā liǎng cì.',
            it: 'Ieri l’ho cercato due volte.',
            en: 'I looked for him twice yesterday.',
          },
        ],
      },
    ],
    mistakeAlert: {
      titleIt: 'Due volte si dice 两次, non 二次!',
      titleEn: 'Twice is 两次, not 二次!',
      wrongZh: '我去过二次上海。',
      wrongPy: 'Wǒ qù guo èr cì Shànghǎi.',
      rightZh: '我去过两次上海。',
      rightPy: 'Wǒ qù guo liǎng cì Shànghǎi.',
      whyIt:
        'Davanti a qualsiasi classificatore (incluso 次, 个, 年) il numero 2 si dice sempre 两 (liǎng), mai 二.',
      whyEn:
        'Before any measure word (including 次), use 两 (liǎng), never 二.',
    },
    vocab: [
      { zh: '每', py: 'měi', it: 'ogni', en: 'every, each' },
      { zh: '次', py: 'cì', it: 'volta (classificatore)', en: 'time, occurrence' },
      { zh: '跑步', py: 'pǎobù', it: 'correre, fare jogging', en: 'to jog, to run' },
      { zh: '运动', py: 'yùndòng', it: 'fare sport, esercizio', en: 'sport, exercise' },
      { zh: '身体', py: 'shēntǐ', it: 'corpo, salute', en: 'body, health' },
      { zh: '早上', py: 'zǎoshang', it: 'mattina presto', en: 'early morning' },
      { zh: '篮球', py: 'lánqiú', it: 'basket', en: 'basketball' },
      { zh: '公园', py: 'gōngyuán', it: 'parco', en: 'park' },
    ],
    dialogueTitleIt: 'La routine sportiva',
    dialogueTitleEn: 'Workout Routine',
    dialogue: [
      {
        speaker: 'f',
        nameZh: '小丽',
        namePy: 'Xiǎolì',
        zh: '你每天早上都去公园跑步吗？',
        py: 'Nǐ měitiān zǎoshang dōu qù gōngyuán pǎobù ma?',
        it: 'Vai a correre al parco ogni mattina?',
        en: 'Do you go jogging in the park every morning?',
      },
      {
        speaker: 'm',
        nameZh: '王明',
        namePy: 'Wáng Míng',
        zh: '对，我每个星期跑五次，对身体很好。',
        py: 'Duì, wǒ měi gè xīngqī pǎo wǔ cì, duì shēntǐ hěn hǎo.',
        it: 'Sì, corro cinque volte a settimana, fa molto bene alla salute.',
        en: 'Yes, I run five times a week; it’s great for health.',
      },
      {
        speaker: 'f',
        nameZh: '小丽',
        namePy: 'Xiǎolì',
        zh: '太好了！明天早上我也跟你一起去。',
        py: 'Tài hǎo le! Míngtiān zǎoshang wǒ yě gēn nǐ yìqǐ qù.',
        it: 'Fantastico! Domattina vengo anch’io con te.',
        en: 'Awesome! Tomorrow morning I’ll come with you too.',
      },
    ],
    cultureTitleIt: 'I parchi cinesi all’alba',
    cultureTitleEn: 'Chinese Parks at Dawn',
    cultureBodyIt:
      'In Cina i parchi si riempiono già alle 6:00 del mattino di persone di ogni età che praticano Taiji, corrono, giocano a volano (踢毽子) o ballano in gruppo.',
    cultureBodyEn:
      'Chinese parks come alive as early as 6:00 AM with locals practicing Taiji, jogging, playing shuttlecock, and dancing in groups.',
    quiz: [
      {
        id: 'hsk2_l03_q1',
        promptIt: 'Quale parola manca in: 我每天___学汉语？',
        promptEn: 'Which word is missing in: 我每天___学汉语？',
        options: [
          { zh: '都', py: 'dōu' },
          { zh: '比', py: 'bǐ' },
          { zh: '吗', py: 'ma' },
        ],
        correctIndex: 0,
        explanationIt: '每 (ogni) fa sempre coppia con 都 prima del verbo: 每天都.',
        explanationEn: '每 (every) pairs with 都 before the verb: 每天都.',
      },
      {
        id: 'hsk2_l03_q2',
        promptIt: 'Qual è l’ordine corretto con il pronome 他 (“l’ho chiamato 3 volte”)?',
        promptEn: 'What is the right order with pronoun 他 (“called him 3 times”)?',
        options: [
          { zh: '找了三次他', py: 'zhǎo le sān cì tā' },
          { zh: '找了他三次', py: 'zhǎo le tā sān cì' },
          { zh: '三次找了他', py: 'sān cì zhǎo le tā' },
        ],
        correctIndex: 1,
        explanationIt: 'I pronomi personali (我, 你, 他) vengono sempre prima di Numero + 次.',
        explanationEn: 'Personal pronouns always come before Number + 次.',
      },
      {
        id: 'hsk2_l03_q3',
        promptIt: 'Come si dice “due volte”?',
        promptEn: 'How do you say “twice”?',
        options: [
          { zh: '二次', py: 'èr cì' },
          { zh: '两次', py: 'liǎng cì' },
          { zh: '二个', py: 'èr gè' },
        ],
        correctIndex: 1,
        explanationIt: 'Davanti al classificatore 次 si usa sempre 两: 两次.',
        explanationEn: 'Always use 两 before the measure word 次: 两次.',
      },
    ],
  },

  // LESSON 4: 就 vs 才 (EARLY VS LATE)
  {
    id: 'hsk2_l04',
    number: 4,
    moduleId: 'hsk2_mod2',
    sceneId: 'clock_920',
    titleIt: 'Presto vs Tardi: 就 e 才',
    titleEn: 'Early vs Late: 就 and 才',
    subtitleIt: 'Esprimere la tua percezione del tempo: “già così presto” contro “solo così tardi”.',
    subtitleEn: 'Expressing subjective timing: “already so early” versus “not until so late”.',
    keyPhrase: {
      zh: '我七点就起床了，他九点才起床。',
      py: 'Wǒ qī diǎn jiù qǐchuáng le, tā jiǔ diǎn cái qǐchuáng.',
      it: 'Mi sono alzato già alle 7, lui invece solo alle 9.',
      en: 'I got up as early as 7, while he didn’t get up until 9.',
    },
    objectivesIt: [
      'Usare Tempo + 就 + Verbo + 了 quando un’azione avviene presto o velocemente',
      'Usare Tempo + 才 + Verbo (SENZA 了 finale!) quando avviene tardi o lentamente',
      'Riconoscere subito la sfumatura emotiva nei dialoghi d’ascolto HSK 2',
    ],
    objectivesEn: [
      'Use Time + 就 + Verb + 了 for actions happening early or quickly',
      'Use Time + 才 + Verb (NO final 了!) for actions happening late or slowly',
      'Spot the emotional nuance immediately in HSK 2 listening dialogues',
    ],
    grammarPoints: [
      {
        id: 'hsk2_l04_g1',
        titleIt: '就 = presto, subito, facilmente',
        titleEn: '就 = Early, Quickly, Easily',
        formulaIt: 'Soggetto + Tempo + 就 + Verbo + 了',
        formulaEn: 'Subject + Time + 就 + Verb + 了',
        explanationIt:
          'Metti 就 subito prima del verbo per sottolineare che secondo te è successo presto o in poco tempo. Di solito alla fine della frase appare 了.',
        explanationEn:
          'Place 就 right before the verb to emphasize the action happened earlier or faster than expected. Usually ends with 了.',
        blocks: [
          { role: 'subject', zh: '我们', py: 'wǒmen', labelIt: 'Soggetto', labelEn: 'Subject' },
          { role: 'time', zh: '十分钟', py: 'shí fēnzhōng', labelIt: 'Poco tempo', labelEn: 'Short time' },
          { role: 'adverb', zh: '就', py: 'jiù', labelIt: 'Già/Subito', labelEn: 'Already' },
          { role: 'verb', zh: '到了', py: 'dào le', labelIt: 'Verbo+了', labelEn: 'Verb+了' },
        ],
        examples: [
          {
            zh: '他八点就到公司了。',
            py: 'Tā bā diǎn jiù dào gōngsī le.',
            it: 'È arrivato in ufficio già alle otto.',
            en: 'He arrived at the office as early as eight.',
          },
        ],
      },
      {
        id: 'hsk2_l04_g2',
        titleIt: '才 = solo allora, tardi, con fatica',
        titleEn: '才 = Not Until, Late, Slowly',
        formulaIt: 'Soggetto + Tempo + 才 + Verbo (senza 了!)',
        formulaEn: 'Subject + Time + 才 + Verb (no final 了!)',
        explanationIt:
          '才 esprime l’opposto: “solo alle…”, “ci ha messo ben…”. Ricorda la regola d’oro HSK 2: le frasi con 才 NON prendono 了 alla fine.',
        explanationEn:
          '才 signals the action happened later or took longer than expected. Golden HSK 2 rule: sentences with 才 do NOT take a final 了.',
        blocks: [
          { role: 'subject', zh: '他', py: 'tā', labelIt: 'Soggetto', labelEn: 'Subject' },
          { role: 'time', zh: '晚上十点', py: 'wǎnshang shí diǎn', labelIt: 'Tardi', labelEn: 'Late' },
          { role: 'adverb', zh: '才', py: 'cái', labelIt: 'Solo allora', labelEn: 'Not until' },
          { role: 'verb', zh: '回家', py: 'huíjiā', labelIt: 'Verbo (no 了)', labelEn: 'Verb (no 了)' },
        ],
        examples: [
          {
            zh: '我等了一个小时，车才来。',
            py: 'Wǒ děng le yígè xiǎoshí, chē cái lái.',
            it: 'Ho aspettato un’ora intera prima che arrivasse l’autobus.',
            en: 'I waited a whole hour before the bus finally arrived.',
          },
        ],
      },
    ],
    mistakeAlert: {
      titleIt: 'Non mettere 了 finale dopo 才!',
      titleEn: 'Do not put final 了 with 才!',
      wrongZh: '他十点才起床了。',
      wrongPy: 'Tā shí diǎn cái qǐchuáng le.',
      rightZh: '他十点才起床。',
      rightPy: 'Tā shí diǎn cái qǐchuáng.',
      whyIt:
        'Anche se l’azione è al passato, 才 blocca la particella 了 finale. Con 就 invece 了 ci va quasi sempre!',
      whyEn:
        'Even for past events, 才 blocks the sentence-final 了. With 就, final 了 is normally used.',
    },
    vocab: [
      { zh: '就', py: 'jiù', it: 'già, subito (presto)', en: 'already, right away (early)' },
      { zh: '才', py: 'cái', it: 'solo allora (tardi)', en: 'not until, only then (late)' },
      { zh: '起床', py: 'qǐchuáng', it: 'alzarsi dal letto', en: 'to get up' },
      { zh: '上班', py: 'shàngbān', it: 'andare al lavoro', en: 'to go to work' },
      { zh: '公司', py: 'gōngsī', it: 'azienda, ufficio', en: 'company, office' },
      { zh: '等', py: 'děng', it: 'aspettare', en: 'to wait' },
      { zh: '早', py: 'zǎo', it: 'presto', en: 'early' },
      { zh: '晚', py: 'wǎn', it: 'tardi', en: 'late' },
    ],
    dialogueTitleIt: 'Ritardo in ufficio',
    dialogueTitleEn: 'Late to the Office',
    dialogue: [
      {
        speaker: 'f',
        nameZh: '张经理',
        namePy: 'Zhāng jīnglǐ',
        zh: '小王，今天怎么九点半才到公司？',
        py: 'Xiǎo Wáng, jīntiān zěnme jiǔ diǎn bàn cái dào gōngsī?',
        it: 'Xiao Wang, come mai oggi arrivi in ufficio solo alle 9:30?',
        en: 'Xiao Wang, why did you only get to the office at 9:30 today?',
      },
      {
        speaker: 'm',
        nameZh: '小王',
        namePy: 'Xiǎo Wáng',
        zh: '对不起！我七点半就出门了，但是路上车太多。',
        py: 'Duìbuqǐ! Wǒ qī diǎn bàn jiù chūmén le, dànshì lùshang chē tài duō.',
        it: 'Mi scusi! Sono uscito di casa già alle 7:30, ma c’era troppo traffico.',
        en: 'Sorry! I left home as early as 7:30, but there was too much traffic.',
      },
    ],
    cultureTitleIt: 'L’ora di punta nelle metropoli',
    cultureTitleEn: 'Rush Hour in Chinese Cities',
    cultureBodyIt:
      'In Cina l’ora di punta si chiama 高峰期 (gāofēngqī). Nelle grandi città la metropolitana (地铁) è spesso molto più rapida dell’auto o del taxi.',
    cultureBodyEn:
      'Rush hour is called 高峰期 (gāofēngqī). In major Chinese cities, the subway (地铁) is far faster than driving or taxis.',
    quiz: [
      {
        id: 'hsk2_l04_q1',
        promptIt: 'Scegli la frase corretta per “È tornato a casa solo a mezzanotte (tardi)”:',
        promptEn: 'Choose the right sentence for “He didn’t get home until midnight (late)”:',
        options: [
          { zh: '他十二点才回家。', py: 'Tā shí’èr diǎn cái huíjiā.' },
          { zh: '他十二点才回家了。', py: 'Tā shí’èr diǎn cái huíjiā le.' },
          { zh: '他十二点就回家。', py: 'Tā shí’èr diǎn jiù huíjiā.' },
        ],
        correctIndex: 0,
        explanationIt: 'Per un orario percepito come tardi si usa 才 senza 了 finale.',
        explanationEn: 'Use 才 without a final 了 for a late time.',
      },
      {
        id: 'hsk2_l04_q2',
        promptIt: 'Completa: 电影八点开始，他七点半___到了。',
        promptEn: 'Fill in: 电影八点开始，他七点半___到了。',
        options: [
          { zh: '才', py: 'cái' },
          { zh: '就', py: 'jiù' },
          { zh: '没', py: 'méi' },
        ],
        correctIndex: 1,
        explanationIt: 'Arrivare alle 7:30 per un film alle 8:00 è presto → usa 就 (+ 了).',
        explanationEn: 'Arriving at 7:30 for an 8:00 movie is early → use 就 (+ 了).',
      },
      {
        id: 'hsk2_l04_q3',
        promptIt: 'Quale delle due parole trasmette sorpresa perché qualcosa ha impiegato POCO tempo?',
        promptEn: 'Which word conveys that something took LESS time than expected?',
        options: [
          { zh: '就', py: 'jiù' },
          { zh: '才', py: 'cái' },
          { zh: '还', py: 'hái' },
        ],
        correctIndex: 0,
        explanationIt: '就 = presto / in poco tempo; 才 = tardi / ci è voluto molto.',
        explanationEn: '就 = early / quickly; 才 = late / slowly.',
      },
    ],
  },

  // LESSON 5: IMMINENT & COMPLETED (快要…了 & 已经…了)
  {
    id: 'hsk2_l05',
    number: 5,
    moduleId: 'hsk2_mod2',
    sceneId: 'airplane',
    titleIt: 'Sta per Succedere & Già Fatto: 快要…了 e 已经…了',
    titleEn: 'About to Happen & Already Done: 快要…了 and 已经…了',
    subtitleIt: 'Gestire scadenze, partenze e cambi di situazione in tempo reale.',
    subtitleEn: 'Managing departures, deadlines, and changes of state smoothly.',
    keyPhrase: {
      zh: '飞机快要起飞了，我们已经到机场了。',
      py: 'Fēijī kuàiyào qǐfēi le, wǒmen yǐjīng dào jīchǎng le.',
      it: 'L’aereo sta per decollare, noi siamo già arrivati in aeroporto.',
      en: 'The plane is about to take off; we have already reached the airport.',
    },
    objectivesIt: [
      'Esprimere il futuro imminente con 快要 / 快 / 要 + … + 了',
      'Sapere quando usare 要…了 (con orario preciso) invece di 快要…了',
      'Usare 已经 + … + 了 per dire “già”',
    ],
    objectivesEn: [
      'Express imminent events with 快要 / 快 / 要 + … + 了',
      'Use 要…了 (not 快要…了) when a specific time is stated',
      'Use 已经 + … + 了 to say “already”',
    ],
    grammarPoints: [
      {
        id: 'hsk2_l05_g1',
        titleIt: 'Il futuro imminente: 快要…了',
        titleEn: 'Imminent Future: 快要…了',
        formulaIt: 'Soggetto + (快)要 + Verbo/Aggettivo + 了',
        formulaEn: 'Subject + (快)要 + Verb/Adjective + 了',
        explanationIt:
          'Quando un evento sta per accadere a momenti (“sta per piovere”, “stiamo per partire”), usa 快要…了 oppure semplicemente 快…了. Se però citi un tempo preciso (es. 下个月 il mese prossimo), usa solo 要…了!',
        explanationEn:
          'Use 快要…了 or 快…了 for something about to happen soon. When you include a specific time word (like 下个月), use 就/要…了 without 快.',
        blocks: [
          { role: 'subject', zh: '火车', py: 'huǒchē', labelIt: 'Soggetto', labelEn: 'Subject' },
          { role: 'adverb', zh: '快要', py: 'kuàiyào', labelIt: 'Sta per', labelEn: 'About to' },
          { role: 'verb', zh: '开', py: 'kāi', labelIt: 'Verbo', labelEn: 'Verb' },
          { role: 'particle', zh: '了', py: 'le', labelIt: 'Chiusura', labelEn: 'Closure' },
        ],
        examples: [
          {
            zh: '天快要下雨了，快回家吧。',
            py: 'Tiān kuàiyào xiàyǔ le, kuài huíjiā ba.',
            it: 'Sta per piovere, torniamo subito a casa.',
            en: 'It’s about to rain; let’s hurry home.',
          },
          {
            zh: '下个月我要去北京工作了。',
            py: 'Xià gè yuè wǒ yào qù Běijīng gōngzuò le.',
            it: 'Il mese prossimo andrò a lavorare a Pechino.',
            en: 'Next month I’m going to Beijing to work.',
          },
        ],
      },
      {
        id: 'hsk2_l05_g2',
        titleIt: 'Già avvenuto: 已经…了',
        titleEn: 'Already Happened: 已经…了',
        formulaIt: 'Soggetto + 已经 + Verbo/Aggettivo + 了',
        formulaEn: 'Subject + 已经 + Verb/Adjective + 了',
        explanationIt:
          '已经 significa “già” e lavora sempre in coppia con 了 alla fine della frase.',
        explanationEn:
          '已经 means “already” and almost always pairs with sentence-final 了.',
        blocks: [
          { role: 'subject', zh: '现在', py: 'xiànzài', labelIt: 'Tempo', labelEn: 'Time' },
          { role: 'adverb', zh: '已经', py: 'yǐjīng', labelIt: 'Già', labelEn: 'Already' },
          { role: 'object', zh: '十一点', py: 'shíyī diǎn', labelIt: 'Ora', labelEn: 'Hour' },
          { role: 'particle', zh: '了', py: 'le', labelIt: 'Cambio', labelEn: 'Change' },
        ],
        examples: [
          {
            zh: '我已经买好飞机票了。',
            py: 'Wǒ yǐjīng mǎi hǎo fēijīpiào le.',
            it: 'Ho già comprato il biglietto aereo.',
            en: 'I have already bought the plane ticket.',
          },
        ],
      },
    ],
    mistakeAlert: {
      titleIt: 'Niente 快要 se c’è una data precisa!',
      titleEn: 'No 快要 when a specific date is given!',
      wrongZh: '明天我快要考试了。',
      wrongPy: 'Míngtiān wǒ kuàiyào kǎoshì le.',
      rightZh: '明天我要考试了。',
      rightPy: 'Míngtiān wǒ yào kǎoshì le.',
      whyIt:
        '快 già indica “tra pochissimo”: se specifichi 明天 o 下个星期, togli 快 e usa 就要…了 oppure 要…了.',
      whyEn:
        'Because 快 already means “very soon”, drop 快 when a specific time word like 明天 is present; use 就要…了 or 要…了.',
    },
    vocab: [
      { zh: '快要', py: 'kuàiyào', it: 'stare per (a momenti)', en: 'about to' },
      { zh: '已经', py: 'yǐjīng', it: 'già', en: 'already' },
      { zh: '机场', py: 'jīchǎng', it: 'aeroporto', en: 'airport' },
      { zh: '票', py: 'piào', it: 'biglietto', en: 'ticket' },
      { zh: '准备', py: 'zhǔnbèi', it: 'preparare, avere intenzione', en: 'to prepare, to plan' },
      { zh: '考试', py: 'kǎoshì', it: 'esame, fare un esame', en: 'exam, to take a test' },
      { zh: '开始', py: 'kāishǐ', it: 'iniziare', en: 'to begin' },
      { zh: '时间', py: 'shíjiān', it: 'tempo', en: 'time' },
    ],
    dialogueTitleIt: 'Corsa verso l’aeroporto',
    dialogueTitleEn: 'Rushing to the Airport',
    dialogue: [
      {
        speaker: 'f',
        nameZh: '妈妈',
        namePy: 'Māma',
        zh: '已经两点了，你怎么还没出发？',
        py: 'Yǐjīng liǎng diǎn le, nǐ zěnme hái méi chūfā?',
        it: 'Sono già le due, come mai non sei ancora partito?',
        en: 'It’s already two o’clock; why haven’t you left yet?',
      },
      {
        speaker: 'm',
        nameZh: '儿子',
        namePy: 'Érzi',
        zh: '别着急，出租车快要到了，我票已经准备好了。',
        py: 'Bié zháojí, chūzūchē kuàiyào dào le, wǒ piào yǐjīng zhǔnbèi hǎo le.',
        it: 'Non preoccuparti, il taxi sta per arrivare e ho già pronti i biglietti.',
        en: 'Don’t worry, the taxi is about to arrive, and my ticket is already ready.',
      },
    ],
    cultureTitleIt: 'I treni ad alta velocità (高铁)',
    cultureTitleEn: 'High-Speed Trains (高铁)',
    cultureBodyIt:
      'In Cina la rete ad alta velocità 高铁 (gāotiě) collega quasi tutte le città a 300–350 km/h: per tratte come Pechino–Shanghai molti preferiscono il treno all’aereo!',
    cultureBodyEn:
      'China’s high-speed rail network (高铁, gāotiě) runs at 300–350 km/h, making trains often faster door-to-door than flights between major cities.',
    quiz: [
      {
        id: 'hsk2_l05_q1',
        promptIt: 'Come si dice “La lezione sta per iniziare”?',
        promptEn: 'How do you say “Class is about to start”?',
        options: [
          { zh: '课快要开始了。', py: 'Kè kuàiyào kāishǐ le.' },
          { zh: '课已经开始了。', py: 'Kè yǐjīng kāishǐ le.' },
          { zh: '课开始快要。', py: 'Kè kāishǐ kuàiyào.' },
        ],
        correctIndex: 0,
        explanationIt: '快要 + Verbo + 了 esprime un evento imminente.',
        explanationEn: '快要 + Verb + 了 expresses an imminent event.',
      },
      {
        id: 'hsk2_l05_q2',
        promptIt: 'Quale frase è corretta con una data precisa (下个月)?',
        promptEn: 'Which sentence is correct with a specific time (下个月)?',
        options: [
          { zh: '下个月我快要回意大利了。', py: 'Xià gè yuè wǒ kuàiyào huí Yìdàlì le.' },
          { zh: '下个月我要回意大利了。', py: 'Xià gè yuè wǒ yào huí Yìdàlì le.' },
          { zh: '下个月我回快要意大利。', py: 'Xià gè yuè wǒ huí kuàiyào Yìdàlì.' },
        ],
        correctIndex: 1,
        explanationIt: 'Quando è presente un tempo preciso, usa 要…了 (oppure 就要…了), non 快要…了.',
        explanationEn: 'When a specific time word is stated, use 要…了 (or 就要…了), not 快要…了.',
      },
      {
        id: 'hsk2_l05_q3',
        promptIt: 'Cosa significa 我已经吃过饭了?',
        promptEn: 'What does 我已经吃过饭了 mean?',
        options: [
          { zh: 'Sto per mangiare', py: '', it: 'Sto per mangiare', en: 'I am about to eat' },
          { zh: 'Ho già mangiato', py: '', it: 'Ho già mangiato', en: 'I have already eaten' },
          { zh: 'Non voglio mangiare', py: '', it: 'Non voglio mangiare', en: 'I do not want to eat' },
        ],
        correctIndex: 1,
        explanationIt: '已经…了 significa “già”.',
        explanationEn: '已经…了 means “already”.',
      },
    ],
  },

  // LESSON 6: TIME DURATION (学了两年汉语)
  {
    id: 'hsk2_l06',
    number: 6,
    moduleId: 'hsk2_mod2',
    sceneId: 'speaking_chinese',
    titleIt: 'Durata delle Azioni: “Per quanto tempo?”',
    titleEn: 'Action Duration: “For How Long?”',
    subtitleIt: 'Dire da quanto studi cinese, quanto hai dormito e quanto dura un viaggio.',
    subtitleEn: 'Saying how long you have studied Chinese, slept, or traveled.',
    keyPhrase: {
      zh: '我学了两年汉语了。',
      py: 'Wǒ xué le liǎng nián Hànyǔ le.',
      it: 'Studio cinese da due anni (e continuo ancora).',
      en: 'I have been studying Chinese for two years (and still am).',
    },
    objectivesIt: [
      'Mettere la durata DOPO il verbo (mai prima come l’orario!)',
      'Capire la differenza tra 1 了 (azione finita) e 2 了 (azione ancora in corso)',
      'Ripetere il verbo quando l’oggetto viene prima (学汉语学了两年)',
    ],
    objectivesEn: [
      'Place duration AFTER the verb (unlike point-in-time expressions)',
      'Distinguish single 了 (finished) vs double 了 (still ongoing)',
      'Use verb reduplication when placing the object first (学汉语学了两年)',
    ],
    grammarPoints: [
      {
        id: 'hsk2_l06_g1',
        titleIt: 'Punto nel tempo vs Durata',
        titleEn: 'Point in Time vs Duration',
        formulaIt: 'Soggetto + Verbo + 了 + Durata + (的) + Oggetto',
        formulaEn: 'Subject + Verb + 了 + Duration + (的) + Object',
        explanationIt:
          '“Quando?” (明天, 八点) va PRIMA del verbo. “Per quanto tempo?” (两个小时, 三年) va SEMPRE DOPO il verbo!',
        explanationEn:
          '“When?” (明天, 八点) goes BEFORE the verb. “How long?” (两个小时, 三年) ALWAYS goes AFTER the verb.',
        blocks: [
          { role: 'subject', zh: '我', py: 'wǒ', labelIt: 'Soggetto', labelEn: 'Subject' },
          { role: 'verb', zh: '睡了', py: 'shuì le', labelIt: 'Verbo+了', labelEn: 'Verb+了' },
          { role: 'time', zh: '八个小时', py: 'bā gè xiǎoshí', labelIt: 'Durata', labelEn: 'Duration' },
          { role: 'object', zh: '觉', py: 'jiào', labelIt: 'Oggetto', labelEn: 'Object' },
        ],
        examples: [
          {
            zh: '坐飞机去北京要三个小时。',
            py: 'Zuò fēijī qù Běijīng yào sān gè xiǎoshí.',
            it: 'Andare a Pechino in aereo richiede tre ore.',
            en: 'Flying to Beijing takes three hours.',
          },
          {
            zh: '他住在北京已经五年了。',
            py: 'Tā zhù zài Běijīng yǐjīng wǔ nián le.',
            it: 'Vive a Pechino già da cinque anni.',
            en: 'He has lived in Beijing for five years already.',
          },
        ],
      },
      {
        id: 'hsk2_l06_g2',
        titleIt: 'Il doppio 了 (azione ancora in corso)',
        titleEn: 'Double 了 (Ongoing Up to Now)',
        formulaIt: 'Verbo + 了 + Durata + Oggetto + 了',
        formulaEn: 'Verb + 了 + Duration + Object + 了',
        explanationIt:
          'Con un solo 了 (我学了两年汉语) significa “ho studiato per due anni (poi ho smesso)”. Aggiungendo un secondo 了 alla fine (我学了两年汉语了) significa “studio da due anni e continuo ancora oggi!”.',
        explanationEn:
          'One 了 means the action ended; adding a second 了 at the end means the action is still continuing now.',
        blocks: [
          { role: 'subject', zh: '她', py: 'tā', labelIt: 'Soggetto', labelEn: 'Subject' },
          { role: 'verb', zh: '工作了', py: 'gōngzuò le', labelIt: 'Verbo+了', labelEn: 'Verb+了' },
          { role: 'time', zh: '三年', py: 'sān nián', labelIt: 'Durata', labelEn: 'Duration' },
          { role: 'particle', zh: '了', py: 'le', labelIt: 'Ancora!', labelEn: 'Still!' },
        ],
        examples: [
          {
            zh: '我等了二十分钟了，他怎么还没来？',
            py: 'Wǒ děng le èrshí fēnzhōng le, tā zěnme hái méi lái?',
            it: 'Aspetto già da venti minuti, come mai non è ancora arrivato?',
            en: 'I’ve been waiting for twenty minutes already; why isn’t he here yet?',
          },
        ],
      },
    ],
    mistakeAlert: {
      titleIt: 'Non mettere la durata prima del verbo!',
      titleEn: 'Never place duration before the verb!',
      wrongZh: '我两年学汉语。',
      wrongPy: 'Wǒ liǎng nián xué Hànyǔ.',
      rightZh: '我学了两年汉语。',
      rightPy: 'Wǒ xué le liǎng nián Hànyǔ.',
      whyIt:
        'Solo l’orario o la data (“ieri”, “alle 8”) precede il verbo. La durata (“2 anni”, “30 minuti”) sta sempre dopo il verbo.',
      whyEn:
        'Only points in time precede the verb. Duration phrases always follow the verb.',
    },
    vocab: [
      { zh: '小时', py: 'xiǎoshí', it: 'ora (durata)', en: 'hour (duration)' },
      { zh: '分钟', py: 'fēnzhōng', it: 'minuto (durata)', en: 'minute (duration)' },
      { zh: '半', py: 'bàn', it: 'mezzo, metà', en: 'half' },
      { zh: '休息', py: 'xiūxi', it: 'riposare', en: 'to rest' },
      { zh: '长', py: 'cháng', it: 'lungo', en: 'long' },
      { zh: '短', py: 'duǎn', it: 'corto, breve', en: 'short' },
      { zh: '唱歌', py: 'chànggē', it: 'cantare', en: 'to sing' },
      { zh: '跳舞', py: 'tiàowǔ', it: 'ballare', en: 'to dance' },
    ],
    dialogueTitleIt: 'Da quanto studi cinese?',
    dialogueTitleEn: 'How Long Have You Studied Chinese?',
    dialogue: [
      {
        speaker: 'f',
        nameZh: '李老师',
        namePy: 'Lǐ lǎoshī',
        zh: '马可，你的汉语说得真不错！学了多长时间了？',
        py: 'Mǎkě, nǐ de Hànyǔ shuō de zhēn búcuò! Xué le duō cháng shíjiān le?',
        it: 'Marco, parli davvero bene cinese! Da quanto tempo lo studi?',
        en: 'Marco, your Chinese is really good! How long have you been studying?',
      },
      {
        speaker: 'm',
        nameZh: '马可',
        namePy: 'Mǎkě',
        zh: '我学了一年半了，每天复习三十分钟。',
        py: 'Wǒ xué le yì nián bàn le, měitiān fùxí sānshí fēnzhōng.',
        it: 'Lo studio da un anno e mezzo, ripasso trenta minuti ogni giorno.',
        en: 'I’ve been studying for a year and a half; I review thirty minutes daily.',
      },
    ],
    cultureTitleIt: '一点 vs 一个小时',
    cultureTitleEn: '一点 vs 一个小时',
    cultureBodyIt:
      'Attenzione a non confondere 点 (ora sull’orologio: 一点 = l’una) con 小时 (durata: 一个小时 = un’ora intera). È uno dei trabocchetti preferiti dell’ascolto HSK 2!',
    cultureBodyEn:
      'Never mix up 点 (clock time: 一点 = 1:00) with 小时 (duration: 一个小时 = one hour). This is a classic HSK 2 listening trap!',
    quiz: [
      {
        id: 'hsk2_l06_q1',
        promptIt: 'Quale frase significa “Ho dormito 8 ore”?',
        promptEn: 'Which sentence means “I slept for 8 hours”?',
        options: [
          { zh: '我八个小时睡觉了。', py: 'Wǒ bā gè xiǎoshí shuìjiào le.' },
          { zh: '我睡了八个小时觉。', py: 'Wǒ shuì le bā gè xiǎoshí jiào.' },
          { zh: '我睡觉了八点。', py: 'Wǒ shuìjiào le bā diǎn.' },
        ],
        correctIndex: 1,
        explanationIt: '睡觉 è separabile: la durata (八个小时) si inserisce tra 睡了 e 觉.',
        explanationEn: '睡觉 is separable: insert duration between 睡了 and 觉.',
      },
      {
        id: 'hsk2_l06_q2',
        promptIt: 'Cosa indica il secondo 了 in 我等了半个小时了?',
        promptEn: 'What does the second 了 signal in 我等了半个小时了?',
        options: [
          { zh: 'Sto ancora aspettando adesso', py: '', it: 'Sto ancora aspettando adesso', en: 'I am still waiting right now' },
          { zh: 'Non ho mai aspettato', py: '', it: 'Non ho mai aspettato', en: 'I never waited' },
          { zh: 'Aspetterò domani', py: '', it: 'Aspetterò domani', en: 'I will wait tomorrow' },
        ],
        correctIndex: 0,
        explanationIt: 'Il doppio 了 (Verbo + 了 + Durata + 了) indica un’azione tuttora in corso.',
        explanationEn: 'Double 了 means the action is still continuing up to the present.',
      },
      {
        id: 'hsk2_l06_q3',
        promptIt: 'Come si dice “un’ora e mezza” (durata)?',
        promptEn: 'How do you say “one and a half hours” (duration)?',
        options: [
          { zh: '一点半', py: 'yì diǎn bàn' },
          { zh: '一个半小时', py: 'yígè bàn xiǎoshí' },
          { zh: '半个小时一', py: 'bàn gè xiǎoshí yī' },
        ],
        correctIndex: 1,
        explanationIt: '一点半 è l’1:30 sull’orologio; 一个半小时 è la durata di 1 ora e 30 minuti.',
        explanationEn: '一点半 is 1:30 on the clock; 一个半小时 is a duration of 1.5 hours.',
      },
    ],
  },

  // LESSON 7: RESULT COMPLEMENTS (完, 懂, 到, 见, 好)
  {
    id: 'hsk2_l07',
    number: 7,
    moduleId: 'hsk2_mod3',
    sceneId: 'classroom_exam',
    titleIt: 'Complemento di Risultato: 完, 懂, 到, 好',
    titleEn: 'Result Complements: 完, 懂, 到, 好',
    subtitleIt: 'Distinguere tra “guardare” e “vedere”, “ascoltare” e “capire”, “fare” e “finire”.',
    subtitleEn: 'Distinguishing “look” vs “see”, “listen” vs “understand”, and “do” vs “finish”.',
    keyPhrase: {
      zh: '今天的作业我已经写完了。',
      py: 'Jīntiān de zuòyè wǒ yǐjīng xiě wán le.',
      it: 'Ho già finito di scrivere i compiti di oggi.',
      en: 'I have already finished writing today’s homework.',
    },
    objectivesIt: [
      'Unire Verbo + Risultato (看完, 听懂, 找到, 看见, 准备好)',
      'Capire perché 看 significa solo “guardare”, mentre 看见 significa “riuscire a vedere”',
      'Negare il risultato con 没(有) + Verbo + Risultato (没听懂 = non ho capito)',
    ],
    objectivesEn: [
      'Combine Verb + Result (看完, 听懂, 找到, 看见, 准备好)',
      'See why 看 is “to look” while 看见 is “to see / spot”',
      'Negate results with 没(有) + Verb + Result (没听懂 = didn’t understand)',
    ],
    grammarPoints: [
      {
        id: 'hsk2_l07_g1',
        titleIt: 'Azione + Esito in una sola coppia',
        titleEn: 'Action + Outcome in One Pair',
        formulaIt: 'Verbo d’azione + Risultato (完 / 懂 / 到 / 见 / 好 / 错)',
        formulaEn: 'Action Verb + Result (完 / 懂 / 到 / 见 / 好 / 错)',
        explanationIt:
          'In cinese il verbo da solo indica solo lo sforzo (找 = cercare, 听 = ascoltare). Per dire che hai ottenuto il risultato, incolli un secondo carattere subito dopo: 找到 (trovare), 听懂 (capire ascoltando), 写完 (finire di scrivere), 做错 (sbagliare).',
        explanationEn:
          'A Chinese verb alone often just describes the attempt (找 = look for). Attach a result word directly after to show the outcome: 找到 (find), 听懂 (understand by listening), 写完 (finish writing).',
        blocks: [
          { role: 'subject', zh: '我', py: 'wǒ', labelIt: 'Soggetto', labelEn: 'Subject' },
          { role: 'verb', zh: '听', py: 'tīng', labelIt: 'Azione', labelEn: 'Action' },
          { role: 'modifier', zh: '懂', py: 'dǒng', labelIt: 'Risultato', labelEn: 'Result' },
          { role: 'particle', zh: '了', py: 'le', labelIt: 'Compiuto', labelEn: 'Done' },
        ],
        examples: [
          {
            zh: '你找到手机了吗？',
            py: 'Nǐ zhǎo dào shǒujī le ma?',
            it: 'Hai trovato il telefono?',
            en: 'Did you find your phone?',
          },
          {
            zh: '晚饭已经做好了，快来吃吧！',
            py: 'Wǎnfàn yǐjīng zuò hǎo le, kuài lái chī ba!',
            it: 'La cena è già pronta, vieni subito a mangiare!',
            en: 'Dinner is already ready; come eat!',
          },
        ],
      },
      {
        id: 'hsk2_l07_g2',
        titleIt: 'Negazione del risultato: 没 + Verbo + Risultato',
        titleEn: 'Negating Results: 没 + Verb + Result',
        formulaIt: 'Soggetto + 没(有) + Verbo + Risultato',
        formulaEn: 'Subject + 没(有) + Verb + Result',
        explanationIt:
          'Per dire “ho cercato ma non ho trovato” o “ho ascoltato ma non ho capito”, metti 没 prima del verbo: 没找到, 没听懂, 没写完.',
        explanationEn:
          'Put 没 before the verb to say the result was not achieved: 没找到 (didn’t find), 没听懂 (didn’t understand).',
        blocks: [
          { role: 'subject', zh: '对不起，我', py: 'duìbuqǐ, wǒ', labelIt: 'Soggetto', labelEn: 'Subject' },
          { role: 'adverb', zh: '没', py: 'méi', labelIt: 'Negazione', labelEn: 'Negation' },
          { role: 'verb', zh: '听懂', py: 'tīng dǒng', labelIt: 'Azione+Esito', labelEn: 'Verb+Result' },
        ],
        examples: [
          {
            zh: '这本书我还没看完。',
            py: 'Zhè běn shū wǒ hái méi kàn wán.',
            it: 'Non ho ancora finito di leggere questo libro.',
            en: 'I haven’t finished reading this book yet.',
          },
        ],
      },
    ],
    mistakeAlert: {
      titleIt: 'Non separare il verbo dal risultato con 了!',
      titleEn: 'Never split Verb and Result with 了!',
      wrongZh: '我写了完作业。',
      wrongPy: 'Wǒ xiě le wán zuòyè.',
      rightZh: '我写完了作业。',
      rightPy: 'Wǒ xiě wán le zuòyè.',
      whyIt:
        'Verbo e risultato sono fusi insieme come un’unica parola: 了 va SEMPRE dopo il risultato (写完了, 看懂了, 找到了).',
      whyEn:
        'Verb and result are glued together: 了 always comes AFTER the result (写完了, 找到了).',
    },
    vocab: [
      { zh: '完', py: 'wán', it: 'finire, completare', en: 'to finish' },
      { zh: '懂', py: 'dǒng', it: 'capire, comprendere', en: 'to understand' },
      { zh: '找', py: 'zhǎo', it: 'cercare', en: 'to look for' },
      { zh: '错', py: 'cuò', it: 'sbagliato, errore', en: 'wrong, mistake' },
      { zh: '问题', py: 'wèntí', it: 'domanda, problema', en: 'question, problem' },
      { zh: '作业', py: 'zuòyè', it: 'compiti', en: 'homework' },
      { zh: '手机', py: 'shǒujī', it: 'cellulare', en: 'mobile phone' },
      { zh: '答案', py: 'dá’àn', it: 'risposta, soluzione', en: 'answer' },
    ],
    dialogueTitleIt: 'Dopo la lezione',
    dialogueTitleEn: 'After Class',
    dialogue: [
      {
        speaker: 'f',
        nameZh: '小美',
        namePy: 'Xiǎoměi',
        zh: '刚才老师说的话，你听懂了吗？',
        py: 'Gāngcái lǎoshī shuō de huà, nǐ tīng dǒng le ma?',
        it: 'Hai capito quello che ha appena detto l’insegnante?',
        en: 'Did you understand what the teacher just said?',
      },
      {
        speaker: 'm',
        nameZh: '大卫',
        namePy: 'Dàwèi',
        zh: '前面听懂了，最后一个问题没听懂。',
        py: 'Qiánmiàn tīng dǒng le, zuìhòu yígè wèntí méi tīng dǒng.',
        it: 'La prima parte l’ho capita, ma l’ultima domanda non l’ho capita.',
        en: 'I understood the first part, but I didn’t understand the last question.',
      },
      {
        speaker: 'f',
        nameZh: '小美',
        namePy: 'Xiǎoměi',
        zh: '没关系，写完作业我们一起问老师吧。',
        py: 'Méi guānxi, xiě wán zuòyè wǒmen yìqǐ wèn lǎoshī ba.',
        it: 'Nessun problema, finiti i compiti chiediamolo insieme al prof.',
        en: 'No problem; once we finish homework let’s ask the teacher together.',
      },
    ],
    cultureTitleIt: 'Il potere di 好 come risultato',
    cultureTitleEn: 'The Power of 好 as a Result',
    cultureBodyIt:
      'Attaccato a un verbo, 好 non significa “buono”, ma “pronto e ben fatto”: 做好 (cucinato/pronto), 准备好 (preparato), 买好 (già acquistato e sistemato).',
    cultureBodyEn:
      'Attached to a verb, 好 means “done properly and ready”: 做好 (cooked/ready), 准备好 (prepared), 买好 (all bought).',
    quiz: [
      {
        id: 'hsk2_l07_q1',
        promptIt: 'Come si dice “Ho cercato la chiave ma non l’ho trovata”?',
        promptEn: 'How do you say “I looked for it but didn’t find it”?',
        options: [
          { zh: '我找了，但是没找到。', py: 'Wǒ zhǎo le, dànshì méi zhǎo dào.' },
          { zh: '我找到了，但是没找。', py: 'Wǒ zhǎo dào le, dànshì méi zhǎo.' },
          { zh: '我找了到，但是不找。', py: 'Wǒ zhǎo le dào, dànshì bù zhǎo.' },
        ],
        correctIndex: 0,
        explanationIt: '找 = cercare (azione), 找到 = trovare (risultato), 没找到 = non aver trovato.',
        explanationEn: '找 = look for, 找到 = find, 没找到 = did not find.',
      },
      {
        id: 'hsk2_l07_q2',
        promptIt: 'Dove si mette 了 nella frase con 看完?',
        promptEn: 'Where does 了 go with 看完?',
        options: [
          { zh: '看了完', py: 'kàn le wán' },
          { zh: '看完了', py: 'kàn wán le' },
          { zh: '了看完', py: 'le kàn wán' },
        ],
        correctIndex: 1,
        explanationIt: '了 segue sempre l’intero blocco Verbo+Risultato: 看完了.',
        explanationEn: '了 always follows the entire Verb+Result pair: 看完了.',
      },
      {
        id: 'hsk2_l07_q3',
        promptIt: 'Cosa significa 写错了?',
        promptEn: 'What does 写错了 mean?',
        options: [
          { zh: 'Finito di scrivere', py: '', it: 'Finito di scrivere', en: 'Finished writing' },
          { zh: 'Scritto sbagliato / commesso un errore scrivendo', py: '', it: 'Scritto sbagliato', en: 'Wrote it wrong' },
          { zh: 'Capito leggendo', py: '', it: 'Capito leggendo', en: 'Understood by reading' },
        ],
        correctIndex: 1,
        explanationIt: '错 come risultato indica che l’azione è stata eseguita in modo errato.',
        explanationEn: '错 as a result complement means the action was done incorrectly.',
      },
    ],
  },

  // LESSON 8: DEGREE COMPLEMENT WITH 得 (说得很好)
  {
    id: 'hsk2_l08',
    number: 8,
    moduleId: 'hsk2_mod3',
    sceneId: 'writing_desk',
    titleIt: 'Descrivere “Come” si Fa un’Azione: 得',
    titleEn: 'Describing “How” You Do Something: 得',
    subtitleIt: 'Complimentarsi e valutare azioni: parlare bene, scrivere veloce, correre piano.',
    subtitleEn: 'Evaluating actions: speaking well, writing fast, running slowly.',
    keyPhrase: {
      zh: '她说汉语说得非常流利。',
      py: 'Tā shuō Hànyǔ shuō de fēicháng liúlì.',
      it: 'Parla cinese in modo molto fluente.',
      en: 'She speaks Chinese very fluently.',
    },
    objectivesIt: [
      'Usare Verbo + 得 + Avverbio + Aggettivo (跑得很快, 写得很好)',
      'Ripetere il verbo quando c’è un oggetto (说汉语说得很好) oppure spostare l’oggetto davanti',
      'Distinguere le tre “de”: 的 (possesso), 得 (grado dopo il verbo), 地 (modo prima del verbo)',
    ],
    objectivesEn: [
      'Use Verb + 得 + Adverb + Adjective (跑得很快, 写得很好)',
      'Repeat the verb when there is an object (说汉语说得很好) or front the object',
      'Distinguish 的, 得, and 地 cleanly',
    ],
    grammarPoints: [
      {
        id: 'hsk2_l08_g1',
        titleIt: 'Verbo + 得 + Grado',
        titleEn: 'Verb + 得 + Degree',
        formulaIt: 'Soggetto + Verbo + 得 + 很/非常/太 + Aggettivo',
        formulaEn: 'Subject + Verb + 得 + 很/非常/太 + Adjective',
        explanationIt:
          'Per dire “corre veloce”, “dorme bene”, “scrive bene”, incolla 得 (tono neutro de) dopo il verbo e poi aggiungi il giudizio (很快, 很好, 不错).',
        explanationEn:
          'To describe how an action is performed, attach 得 right after the verb followed by an adverb + adjective (很快, 很好).',
        blocks: [
          { role: 'subject', zh: '哥哥', py: 'gēge', labelIt: 'Soggetto', labelEn: 'Subject' },
          { role: 'verb', zh: '跑', py: 'pǎo', labelIt: 'Verbo', labelEn: 'Verb' },
          { role: 'particle', zh: '得', py: 'de', labelIt: 'Grado', labelEn: 'Degree' },
          { role: 'adverb', zh: '很', py: 'hěn', labelIt: 'Avverbio', labelEn: 'Adverb' },
          { role: 'modifier', zh: '快', py: 'kuài', labelIt: 'Come', labelEn: 'How' },
        ],
        examples: [
          {
            zh: '她唱歌儿唱得很好听。',
            py: 'Tā chànggēr chàng de hěn hǎotīng.',
            it: 'Canta davvero bene (piacevole da ascoltare).',
            en: 'She sings very pleasantly.',
          },
          {
            zh: '他今天来得很早。',
            py: 'Tā jīntiān lái de hěn zǎo.',
            it: 'Oggi è arrivato molto presto.',
            en: 'He arrived very early today.',
          },
        ],
      },
      {
        id: 'hsk2_l08_g2',
        titleIt: 'Quando il verbo ha un oggetto',
        titleEn: 'When the Verb Has an Object',
        formulaIt: 'Soggetto + (Verbo) + Oggetto + Verbo + 得 + …',
        formulaEn: 'Subject + (Verb) + Object + Verb + 得 + …',
        explanationIt:
          '得 vuole stare SEMPRE a contatto diretto col verbo! Quindi non puoi dire 说汉语得很好: o ripeti il verbo (说汉语说得很好) oppure metti l’oggetto all’inizio (他的汉语说得很好).',
        explanationEn:
          '得 must touch the verb directly! Either repeat the verb (说汉语说得很好) or move the object to the topic position (他的汉语说得很好).',
        blocks: [
          { role: 'subject', zh: '你', py: 'nǐ', labelIt: 'Soggetto', labelEn: 'Subject' },
          { role: 'object', zh: '汉字', py: 'Hànzì', labelIt: 'Oggetto', labelEn: 'Object' },
          { role: 'verb', zh: '写', py: 'xiě', labelIt: 'Verbo', labelEn: 'Verb' },
          { role: 'particle', zh: '得', py: 'de', labelIt: 'Grado', labelEn: 'Degree' },
          { role: 'modifier', zh: '真漂亮', py: 'zhēn piàoliang', labelIt: 'Giudizio', labelEn: 'Evaluation' },
        ],
        examples: [
          {
            zh: '妈妈做饭做得非常好吃。',
            py: 'Māma zuòfàn zuò de fēicháng hǎochī.',
            it: 'La mamma cucina benissimo.',
            en: 'Mom cooks super delicious food.',
          },
        ],
      },
    ],
    mistakeAlert: {
      titleIt: 'Mai inserire l’oggetto tra il verbo e 得!',
      titleEn: 'Never put the object between the verb and 得!',
      wrongZh: '他说汉语得很好。',
      wrongPy: 'Tā shuō Hànyǔ de hěn hǎo.',
      rightZh: '他说汉语说得很好。',
      rightPy: 'Tā shuō Hànyǔ shuō de hěn hǎo.',
      whyIt:
        '得 deve toccare il verbo! Ripeti 说 (说汉语说得很好) oppure sposta 汉语 davanti (他汉语说得很好).',
      whyEn:
        '得 must attach directly to the verb: repeat 说 or front the object 汉语.',
    },
    vocab: [
      { zh: '得', py: 'de', it: 'particella di grado dopo il verbo', en: 'degree complement particle' },
      { zh: '快', py: 'kuài', it: 'veloce', en: 'fast, quick' },
      { zh: '慢', py: 'màn', it: 'lento', en: 'slow' },
      { zh: '不错', py: 'búcuò', it: 'niente male, molto buono', en: 'pretty good' },
      { zh: '清楚', py: 'qīngchu', it: 'chiaro, nitido', en: 'clear' },
      { zh: '认真', py: 'rènzhēn', it: 'serio, diligente', en: 'serious, earnest' },
      { zh: '汉字', py: 'Hànzì', it: 'carattere cinese', en: 'Chinese character' },
      { zh: '做饭', py: 'zuòfàn', it: 'cucinare', en: 'to cook' },
    ],
    dialogueTitleIt: 'Complimenti sulla calligrafia',
    dialogueTitleEn: 'Compliments on Handwriting',
    dialogue: [
      {
        speaker: 'f',
        nameZh: '小美',
        namePy: 'Xiǎoměi',
        zh: '哇，你的汉字写得真漂亮！',
        py: 'Wa, nǐ de Hànzì xiě de zhēn piàoliang!',
        it: 'Wow, scrivi i caratteri cinesi davvero benissimo!',
        en: 'Wow, you write Chinese characters so beautifully!',
      },
      {
        speaker: 'm',
        nameZh: '马可',
        namePy: 'Mǎkě',
        zh: '哪里哪里，我写得很慢，还在练习呢。',
        py: 'Nǎli nǎli, wǒ xiě de hěn màn, hái zài liànxí ne.',
        it: 'Ma figurati, scrivo ancora molto piano, mi sto ancora allenando.',
        en: 'Not at all; I write very slowly and am still practicing.',
      },
    ],
    cultureTitleIt: 'Rispondere ai complimenti: 哪里哪里',
    cultureTitleEn: 'Responding to Compliments: 哪里哪里',
    cultureBodyIt:
      'In Cina la modestia è apprezzata: quando qualcuno ti fa un complimento (“ parli benissimo cinese!”), puoi rispondere con 哪里哪里 (ma figurati!) o 谢谢，我还差得远呢 (grazie, ho ancora molta strada da fare).',
    cultureBodyEn:
      'Modesty is valued in China: replying 哪里哪里 (“not at all!”) to a compliment sounds polite and natural.',
    quiz: [
      {
        id: 'hsk2_l08_q1',
        promptIt: 'Quale frase è grammaticalmente corretta?',
        promptEn: 'Which sentence is grammatically correct?',
        options: [
          { zh: '她做饭得很好吃。', py: 'Tā zuòfàn de hěn hǎochī.' },
          { zh: '她做饭做得很好吃。', py: 'Tā zuòfàn zuò de hěn hǎochī.' },
          { zh: '她做得饭很好吃。', py: 'Tā zuò de fàn hěn hǎochī.' },
        ],
        correctIndex: 1,
        explanationIt: 'Con il verbo-oggetto 做饭 si ripete 做 prima di 得: 做饭做得很好吃.',
        explanationEn: 'Repeat 做 before 得 with the verb-object phrase 做饭: 做饭做得很好吃.',
      },
      {
        id: 'hsk2_l08_q2',
        promptIt: 'Come si nega “Corre molto veloce” (他跑得很快)?',
        promptEn: 'How do you negate “He runs very fast” (他跑得很快)?',
        options: [
          { zh: '他不跑得快。', py: 'Tā bù pǎo de kuài.' },
          { zh: '他跑得不快。', py: 'Tā pǎo de bú kuài.' },
          { zh: '他没跑得快。', py: 'Tā méi pǎo de kuài.' },
        ],
        correctIndex: 1,
        explanationIt: 'La negazione con 得 va SEMPRE sull’aggettivo dopo 得: 跑得不快.',
        explanationEn: 'Negate the adjective AFTER 得: 跑得不快.',
      },
      {
        id: 'hsk2_l08_q3',
        promptIt: 'Quale “de” si usa dopo il verbo per esprimere il grado?',
        promptEn: 'Which “de” goes after a verb for degree?',
        options: [
          { zh: '的', py: 'de' },
          { zh: '得', py: 'de' },
          { zh: '地', py: 'de' },
        ],
        correctIndex: 1,
        explanationIt: '得 si usa dopo il verbo (说得很好); 的 prima dei nomi (我的书).',
        explanationEn: '得 follows verbs (说得很好); 的 precedes nouns (我的书).',
      },
    ],
  },
];
