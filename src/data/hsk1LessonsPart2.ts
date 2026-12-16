import type { LessonUnit } from '../types';

/**
 * Original HSK 1 guided lessons (Lessons 9–15), completing the 15-unit
 * foundation Mandarin curriculum with visual grammar blocks, dialogues,
 * Italian mistake alerts, cultural tips, and mini-quizzes.
 */
export const HSK1_LESSONS_PART2: LessonUnit[] = [
  // =========================================================================
  // LEZIONE 9
  // =========================================================================
  {
    id: 'hsk1_l09',
    number: 9,
    moduleId: 'mod3',
    sceneId: 'library_reading',
    titleIt: 'Esistenza, Ordine Tempo-Luogo e Ordinali',
    titleEn: 'Existence, Time-Place Order & Ordinals',
    subtitleIt: 'Padroneggiare la formula d’oro S+Tempo+Luogo+Verbo, dire "c’è" con 有 e usare 第.',
    subtitleEn: 'Master the golden S+Time+Place+Verb order, say "there is" with 有, and form ordinals with 第.',
    keyPhrase: {
      zh: '我明天上午在学校学习，桌子上有一本汉语书。',
      py: 'Wǒ míngtiān shàngwǔ zài xuéxiào xuéxí, zhuōzi shàng yǒu yì běn Hànyǔ shū.',
      it: 'Domattina studio a scuola; sul tavolo c’è un libro di cinese.',
      en: 'Tomorrow morning I will study at school; there is a Chinese book on the desk.',
    },
    objectivesIt: [
      'Applicare la formula d’oro della frase cinese: Soggetto + Tempo + 在 Luogo + Verbo',
      'Usare le frasi esistenziali [Luogo + 有 + Oggetto] per dire "c’è / ci sono"',
      'Formare i numeri ordinali (1°, 2°, 3°...) con il prefisso 第',
      'Ricordare che nella negazione di esistenza (没有) non si mette il numero 一',
    ],
    objectivesEn: [
      'Apply the golden sentence order: Subject + Time + 在 Place + Verb',
      'Build existential sentences [Place + 有 + Object] for "there is / there are"',
      'Form ordinal numbers (1st, 2nd, 3rd...) using the prefix 第',
      'Omit the numeral 一 in negative existence sentences (没有)',
    ],
    grammarPoints: [
      {
        id: 'l09_g1',
        titleIt: 'La Formula d’Oro: Soggetto + Tempo + 在 Luogo + Verbo',
        titleEn: 'The Golden Formula: Subject + Time + 在 Place + Verb',
        formulaIt: 'Soggetto + Tempo + 在 Luogo + Verbo + Oggetto',
        formulaEn: 'Subject + Time + 在 Place + Verb + Object',
        explanationIt:
          'Quando nella stessa frase ci sono sia il tempo sia il luogo, il cinese segue un ordine fisso e semplicissimo: prima il TEMPO, poi il LUOGO, e infine l’AZIONE. Imparata questa formula, costruirai correttamente il 90% delle frasi HSK 1 e 2!',
        explanationEn:
          'When both time and location appear together, Chinese always places TIME first, then LOCATION, and finally the VERB. Mastering this single order unlocks almost all HSK sentences.',
        blocks: [
          { role: 'subject', zh: '我', py: 'Wǒ', labelIt: 'Soggetto', labelEn: 'Subject' },
          { role: 'time', zh: '明天上午', py: 'míngtiān shàngwǔ', labelIt: 'Tempo', labelEn: 'Time' },
          { role: 'place', zh: '在学校', py: 'zài xuéxiào', labelIt: 'Luogo', labelEn: 'Place' },
          { role: 'verb', zh: '学习', py: 'xuéxí', labelIt: 'Verbo', labelEn: 'Verb' },
        ],
        examples: [
          { zh: '我晚上在家看书。', py: 'Wǒ wǎnshang zài jiā kànshū.', it: 'La sera leggo a casa.', en: 'In the evening I read at home.' },
          { zh: '他星期天在学校读书。', py: 'Tā xīngqītiān zài xuéxiào dúshū.', it: 'La domenica lui studia a scuola.', en: 'On Sundays he studies at school.' },
        ],
      },
      {
        id: 'l09_g2',
        titleIt: 'Frasi esistenziali (Luogo + 有) e ordinali con 第',
        titleEn: 'Existential Sentences (Place + 有) & Ordinals with 第',
        formulaIt: 'Luogo + 有 + Oggetto · 第 + Numero (+ Classificatore + Nome)',
        formulaEn: 'Place + 有 + Object · 第 + Number (+ Measure Word + Noun)',
        explanationIt:
          'Per dire "sul tavolo c’è una tazza", inizia dal luogo: 桌子上有一个杯子. Nella negazione togli il numero: 桌子上没有杯子. Per trasformare un numero in ordinale aggiungi 第 davanti: 第一 (primo), 第二本书 (il secondo libro).',
        explanationEn:
          'Start with the location for "there is": 桌子上有一个杯子. Drop the number when negating: 桌子上没有杯子. Prefix 第 to form ordinals: 第一 (first), 第二本书 (the second book).',
        blocks: [
          { role: 'place', zh: '椅子上', py: 'Yǐzi shàng', labelIt: 'Luogo', labelEn: 'Place' },
          { role: 'verb', zh: '有', py: 'yǒu', labelIt: 'C’è', labelEn: 'There is' },
          { role: 'object', zh: '两本书', py: 'liǎng běn shū', labelIt: 'Oggetto', labelEn: 'Object' },
        ],
        examples: [
          { zh: '房间里没有电脑。', py: 'Fángjiān lǐ méiyǒu diànnǎo.', it: 'Nella stanza non c’è il computer.', en: 'There is no computer in the room.' },
          { zh: '这是我的第一本汉语书。', py: 'Zhè shì wǒ de dì-yī běn Hànyǔ shū.', it: 'Questo è il mio primo libro di cinese.', en: 'This is my first Chinese book.' },
        ],
      },
    ],
    mistakeAlert: {
      titleIt: 'Non invertire Luogo e Tempo!',
      titleEn: 'Do not swap Place and Time!',
      wrongZh: '我在学校明天上午学习。',
      wrongPy: 'Wǒ zài xuéxiào míngtiān shàngwǔ xuéxí.',
      rightZh: '我明天上午在学校学习。',
      rightPy: 'Wǒ míngtiān shàngwǔ zài xuéxiào xuéxí.',
      whyIt:
        'Ricorda la sequenza "Chi → Quando → Dove → Cosa fa": il tempo (明天上午) viene sempre prima del luogo (在学校).',
      whyEn:
        'Remember "Who → When → Where → Action": time (明天上午) always precedes location (在学校).',
    },
    vocab: [
      { zh: '学校', py: 'xuéxiào', it: 'scuola', en: 'school' },
      { zh: '学习', py: 'xuéxí', it: 'studiare', en: 'to study' },
      { zh: '书店', py: 'shūdiàn', it: 'libreria', en: 'bookstore' },
      { zh: '书', py: 'shū', it: 'libro', en: 'book' },
      { zh: '本', py: 'běn', it: 'classificatore libri/quaderni', en: 'measure word for books' },
      { zh: '第', py: 'dì', it: 'prefisso ordinale (1°, 2°...)', en: 'ordinal prefix' },
      { zh: '电影院', py: 'diànyǐngyuàn', it: 'cinema', en: 'cinema' },
      { zh: '读书', py: 'dúshū', it: 'leggere, studiare', en: 'to read books, study' },
      { zh: '电脑', py: 'diànnǎo', it: 'computer', en: 'computer' },
      { zh: '椅子', py: 'yǐzi', it: 'sedia', en: 'chair' },
    ],
    dialogueTitleIt: 'Programmi per la mattina in libreria',
    dialogueTitleEn: 'Morning plans at the bookstore',
    dialogue: [
      { speaker: 'm', nameZh: '李明', namePy: 'Lǐ Míng', zh: '你明天上午在哪儿学习？', py: 'Nǐ míngtiān shàngwǔ zài nǎr xuéxí?', it: 'Dove studi domattina?', en: 'Where are you studying tomorrow morning?' },
      { speaker: 'f', nameZh: '安娜', namePy: 'Ānnà', zh: '我明天上午在学校书店读书。', py: 'Wǒ míngtiān shàngwǔ zài xuéxiào shūdiàn dúshū.', it: 'Domattina studio nella libreria della scuola.', en: 'Tomorrow morning I will read at the school bookstore.' },
      { speaker: 'm', nameZh: '李明', namePy: 'Lǐ Míng', zh: '书店里有中文书吗？', py: 'Shūdiàn lǐ yǒu Zhōngwén shū ma?', it: 'In libreria ci sono libri di cinese?', en: 'Are there Chinese books in the bookstore?' },
      { speaker: 'f', nameZh: '安娜', namePy: 'Ānnà', zh: '有，很多！大桌子上还有电脑和汉语书。', py: 'Yǒu, hěn duō! Dà zhuōzi shàng hái yǒu diànnǎo hé Hànyǔ shū.', it: 'Sì, tantissimi! Sul tavolo grande ci sono anche computer e libri di cinese.', en: 'Yes, lots! On the big table there are also computers and Chinese books.' },
    ],
    cultureTitleIt: 'Le librerie cinesi (书店) come luoghi di studio',
    cultureTitleEn: 'Chinese bookstores (书店) as study spaces',
    cultureBodyIt:
      'In molte città cinesi le grandi librerie (书店) sono veri spazi di lettura dove studenti e lettori possono sedersi ai tavoli per ore a leggere (读书) o studiare al computer con una tazza di tè caldo!',
    cultureBodyEn:
      'Across China, modern bookstores (书店) double as cozy reading lounges where students spend hours reading (读书) and studying at big wooden tables.',
    quiz: [
      {
        id: 'l09_q1',
        promptIt: 'Quale frase segue la Formula d’Oro (Soggetto + Tempo + Luogo + Verbo)?',
        promptEn: 'Which sentence follows the Golden Formula (Subject + Time + Place + Verb)?',
        options: [
          { zh: '我在家晚上看电影。', py: 'Wǒ zài jiā wǎnshang kàn diànyǐng.' },
          { zh: '我晚上在家看电影。', py: 'Wǒ wǎnshang zài jiā kàn diànyǐng.' },
          { zh: '我看电影晚上在家。', py: 'Wǒ kàn diànyǐng wǎnshang zài jiā.' },
        ],
        correctIndex: 1,
        explanationIt: 'Soggetto (我) + Tempo (晚上) + Luogo (在家) + Verbo (看电影).',
        explanationEn: 'Subject (我) + Time (晚上) + Place (在家) + Verb (看电影).',
      },
      {
        id: 'l09_q2',
        promptIt: 'Come dici "Sulla sedia non c’è nessun gatto"?',
        promptEn: 'How do you say "There is no cat on the chair"?',
        options: [
          { zh: '椅子上没有猫。', py: 'Yǐzi shàng méiyǒu māo.' },
          { zh: '椅子上没有一只猫。', py: 'Yǐzi shàng méiyǒu yì zhī māo.' },
          { zh: '椅子上不有猫。', py: 'Yǐzi shàng bù yǒu māo.' },
        ],
        correctIndex: 0,
        explanationIt: 'Nella frase esistenziale negativa con 没有 non si mette il numero 一.',
        explanationEn: 'Negative existential sentences with 没有 omit the numeral 一.',
      },
      {
        id: 'l09_q3',
        promptIt: 'Come si dice "la terza lezione" (课 kè)?',
        promptEn: 'How do you say "the third lesson" (课 kè)?',
        options: [
          { zh: '三第课', py: 'sān dì kè' },
          { zh: '第三课', py: 'dì-sān kè' },
          { zh: '课第三', py: 'kè dì-sān' },
        ],
        correctIndex: 1,
        explanationIt: 'Il prefisso ordinale 第 precede sempre il numero: 第三课.',
        explanationEn: 'The ordinal prefix 第 always goes before the number: 第三课.',
      },
    ],
  },

  // =========================================================================
  // LEZIONE 10
  // =========================================================================
  {
    id: 'hsk1_l10',
    number: 10,
    moduleId: 'mod4',
    sceneId: 'fruit_basket',
    titleIt: 'Prezzi, Shopping e Aggettivi senza 是',
    titleEn: 'Prices, Shopping & Adjectives Without 是',
    subtitleIt: 'Chiedere il prezzo in yuan (块/元), descrivere con 很/真/太 e chiedere opinioni con 怎么样.',
    subtitleEn: 'Ask prices in RMB (块/元), use adjectives without 是, and ask opinions with 怎么样.',
    keyPhrase: {
      zh: '这儿的苹果真便宜！三个苹果十块钱。',
      py: 'Zhèr de píngguǒ zhēn piányi! Sān gè píngguǒ shí kuài qián.',
      it: 'Le mele qui sono davvero economiche! Tre mele costano dieci yuan.',
      en: 'The apples here are really cheap! Three apples cost ten yuan.',
    },
    objectivesIt: [
      'Usare gli aggettivi come predicato SENZA il verbo 是 (usando 很, 真, 非常 o 不)',
      'Chiedere e capire i prezzi in RMB: 块 (parlato) e 元 (scritto)',
      'Usare i dimostrativi plurali 这些 ("questi") e 那些 ("quelli") al negozio',
      'Chiedere un parere su qualcosa con 怎么样 ("com’è?")',
    ],
    objectivesEn: [
      'Use adjectives directly as predicates WITHOUT 是 (pairing with 很, 真, or 不)',
      'Ask and understand RMB prices: 块 (spoken) and 元 (written)',
      'Use plural demonstratives 这些 ("these") and 那些 ("those") while shopping',
      'Ask for an opinion using 怎么样 ("how is it?")',
    ],
    interactiveLab: 'prices',
    grammarPoints: [
      {
        id: 'l10_g1',
        titleIt: 'Aggettivi senza 是: il ruolo segreto di 很',
        titleEn: 'Adjectives Without 是: The Secret Role of 很',
        formulaIt: 'Soggetto + 很 / 真 / 非常 / 不 + Aggettivo',
        formulaEn: 'Subject + 很 / 真 / 非常 / 不 + Adjective',
        explanationIt:
          'In cinese gli aggettivi funzionano già da verbo ("essere buono", "essere grande"): NON si usa mai 是! Nelle frasi affermative si mette 很 prima dell’aggettivo per bilanciare la frase (spesso vale solo come ponte, non "molto" forte).',
        explanationEn:
          'Chinese adjectives act as predicates on their own—never put 是 in front of them! In affirmative statements, 很 links subject and adjective smoothly without always sounding emphatic.',
        blocks: [
          { role: 'subject', zh: '这个苹果', py: 'Zhège píngguǒ', labelIt: 'Soggetto', labelEn: 'Subject' },
          { role: 'adverb', zh: '很', py: 'hěn', labelIt: 'Avv. ponte', labelEn: 'Linker adv.' },
          { role: 'verb', zh: '好吃', py: 'hǎochī', labelIt: 'Aggettivo', labelEn: 'Adjective' },
        ],
        examples: [
          { zh: '这件衣服很漂亮，也不贵。', py: 'Zhè jiàn yīfu hěn piàoliang, yě bú guì.', it: 'Questo vestito è bello e nemmeno caro.', en: "This outfit is pretty, and it's not expensive either." },
          { zh: '今天天气怎么样？— 很好！', py: 'Jīntiān tiānqì zěnmeyàng? — Hěn hǎo!', it: 'Com’è il tempo oggi? — Molto bello!', en: "How's the weather today? — Very nice!" },
        ],
      },
      {
        id: 'l10_g2',
        titleIt: 'Chiedere e leggere i prezzi: 多少钱 e 块 / 元',
        titleEn: 'Asking & Reading Prices: 多少钱 & 块 / 元',
        formulaIt: 'Oggetto + 多少钱? · Numero + 块(钱) / 元',
        formulaEn: 'Item + 多少钱? · Number + 块(钱) / 元',
        explanationIt:
          'Nel parlato quotidiano "yuan" si dice 块 (kuài), spesso seguito da 钱 (十五块钱); sui cartellini scritti e sugli scontrini trovi invece 元 (yuán): 十五元.',
        explanationEn:
          'In everyday speech use 块 (kuài), often with 钱 (十五块钱); on price tags and receipts you will see 元 (yuán): 十五元.',
        blocks: [
          { role: 'subject', zh: '苹果', py: 'Píngguǒ', labelIt: 'Prodotto', labelEn: 'Item' },
          { role: 'modifier', zh: '三个', py: 'sān gè', labelIt: 'Quantità', labelEn: 'Quantity' },
          { role: 'object', zh: '多少钱', py: 'duōshao qián', labelIt: 'Quanto costa?', labelEn: 'How much?' },
        ],
        examples: [
          { zh: '这杯茶十五块钱。', py: 'Zhè bēi chá shíwǔ kuài qián.', it: 'Questa tazza di tè costa 15 yuan.', en: 'This cup of tea costs 15 yuan.' },
          { zh: '两个面包十二元。', py: 'Liǎng gè miànbāo shí’èr yuán.', it: 'Due panini costano 12 yuan.', en: 'Two loaves of bread cost 12 yuan.' },
        ],
      },
    ],
    mistakeAlert: {
      titleIt: 'L’errore n°1 degli italiani: 是 davanti agli aggettivi!',
      titleEn: 'Top beginner mistake: putting 是 before adjectives!',
      wrongZh: '这儿的苹果是很便宜。',
      wrongPy: 'Zhèr de píngguǒ shì hěn piányi.',
      rightZh: '这儿的苹果很便宜。',
      rightPy: 'Zhèr de píngguǒ hěn piányi.',
      whyIt:
        'In italiano diciamo "è economico / sono felice", quindi viene spontaneo inserire 是. In cinese toglilo sempre: 我很高兴, 苹果很便宜, 今天很热.',
      whyEn:
        'Unlike English "is cheap / am happy", drop 是 completely before adjectives: 我很高兴, 苹果很便宜.',
    },
    vocab: [
      { zh: '苹果', py: 'píngguǒ', it: 'mela', en: 'apple' },
      { zh: '水果', py: 'shuǐguǒ', it: 'frutta', en: 'fruit' },
      { zh: '便宜', py: 'piányi', it: 'economico', en: 'cheap, inexpensive' },
      { zh: '贵', py: 'guì', it: 'caro, costoso', en: 'expensive' },
      { zh: '钱', py: 'qián', it: 'denaro, soldi', en: 'money' },
      { zh: '块', py: 'kuài', it: 'yuan (parlato)', en: 'yuan (spoken)' },
      { zh: '元', py: 'yuán', it: 'yuan (scritto)', en: 'yuan (written)' },
      { zh: '商店', py: 'shāngdiàn', it: 'negozio', en: 'shop, store' },
      { zh: '卖', py: 'mài', it: 'vendere', en: 'to sell' },
      { zh: '面包', py: 'miànbāo', it: 'pane', en: 'bread' },
      { zh: '真', py: 'zhēn', it: 'davvero', en: 'really, truly' },
      { zh: '怎么样', py: 'zěnmeyàng', it: 'com’è? / che ne dici?', en: 'how is it?' },
    ],
    dialogueTitleIt: 'Al negozio di frutta e pane',
    dialogueTitleEn: 'At the fruit and bread shop',
    dialogue: [
      { speaker: 'f', nameZh: '安娜', namePy: 'Ānnà', zh: '你好，请问苹果多少钱一个？', py: 'Nǐ hǎo, qǐngwèn píngguǒ duōshao qián yí gè?', it: 'Salve, scusi, quanto costa una mela?', en: 'Hello, excuse me, how much is one apple?' },
      { speaker: 'm', nameZh: '张先生', namePy: 'Zhāng xiānsheng', zh: '三块钱一个，很好吃！', py: 'Sān kuài qián yí gè, hěn hǎochī!', it: 'Tre yuan l’una, sono buonissime!', en: 'Three yuan each, very delicious!' },
      { speaker: 'f', nameZh: '安娜', namePy: 'Ānnà', zh: '真便宜！我要三个苹果。那些面包怎么样？', py: 'Zhēn piányi! Wǒ yào sān gè píngguǒ. Nàxiē miànbāo zěnmeyàng?', it: 'Davvero economiche! Prendo tre mele. Come sono quei panini?', en: 'Really cheap! I’ll take three apples. How are those breads?' },
      { speaker: 'm', nameZh: '张先生', namePy: 'Zhāng xiānsheng', zh: '也很好吃，五个面包二十元。', py: 'Yě hěn hǎochī, wǔ gè miànbāo èrshí yuán.', it: 'Buonissimi anche quelli, cinque panini costano 20 yuan.', en: 'Very tasty too, five loaves are 20 yuan.' },
    ],
    cultureTitleIt: 'Pagamenti rapidi col cellulare (手机) e prezzi 块 / 元',
    cultureTitleEn: 'Mobile QR payments (手机) & 块 vs 元',
    cultureBodyIt:
      'In Cina oggi quasi tutti pagano con lo smartphone (手机), anche nei piccoli negozi (商店) e al supermercato (超市). Ricorda: sui cartellini vedrai scritto 元, ma il negoziante ti dirà quasi sempre 块!',
    cultureBodyEn:
      'Almost every shop (商店) and supermarket (超市) in China uses instant phone (手机) QR payments. You will read 元 on tags and hear 块 out loud!',
    quiz: [
      {
        id: 'l10_q1',
        promptIt: 'Quale frase è grammaticalmente corretta per dire "Questo computer è molto caro"?',
        promptEn: 'Which sentence correctly says "This computer is very expensive"?',
        options: [
          { zh: '这个电脑是很贵。', py: 'Zhège diànnǎo shì hěn guì.' },
          { zh: '这个电脑很贵。', py: 'Zhège diànnǎo hěn guì.' },
          { zh: '这个电脑有很贵。', py: 'Zhège diànnǎo yǒu hěn guì.' },
        ],
        correctIndex: 1,
        explanationIt: 'Con gli aggettivi (贵) non si usa mai 是: si usa direttamente 很贵.',
        explanationEn: 'Never insert 是 before adjectives like 贵—use 很贵 directly.',
      },
      {
        id: 'l10_q2',
        promptIt: 'Qual è la differenza tra 块 (kuài) e 元 (yuán)?',
        promptEn: 'What is the difference between 块 (kuài) and 元 (yuán)?',
        options: [
          { zh: '块 si usa nel parlato, 元 nello scritto e sui cartellini', it: 'stesso valore (1 RMB)' },
          { zh: '元 vale dieci volte 块', it: 'valore diverso' },
          { zh: '块 si usa solo per i libri', it: 'classificatore' },
        ],
        correctIndex: 0,
        explanationIt: '块 e 元 valgono entrambi 1 RMB: 块 è colloquiale nel parlato, 元 è formale/scritto.',
        explanationEn: 'Both equal 1 RMB: 块 is spoken everyday Chinese, while 元 is written/formal.',
      },
      {
        id: 'l10_q3',
        promptIt: 'Come chiedi "Com’è questo ristorante?"',
        promptEn: 'How do you ask "How is this restaurant?"',
        options: [
          { zh: '这个饭店怎么样？', py: 'Zhège fàndiàn zěnmeyàng?' },
          { zh: '这个饭店几岁？', py: 'Zhège fàndiàn jǐ suì?' },
          { zh: '这个饭店谁？', py: 'Zhège fàndiàn shéi?' },
        ],
        correctIndex: 0,
        explanationIt: '怎么样 in fondo alla frase chiede un’opinione o valutazione.',
        explanationEn: '怎么样 at the end asks for an opinion or assessment.',
      },
    ],
  },

  // =========================================================================
  // LEZIONE 11
  // =========================================================================
  {
    id: 'hsk1_l11',
    number: 11,
    moduleId: 'mod4',
    sceneId: 'student_computer',
    titleIt: 'Azioni in Corso, Domande A-non-A e 要',
    titleEn: 'Ongoing Actions, A-not-A Questions & 要',
    subtitleIt: 'Dire cosa stai facendo in questo istante, fare domande dirette V不V ed esprimere volontà con 要.',
    subtitleEn: 'Describe actions happening right now, form A-not-A questions, and express intent with 要.',
    keyPhrase: {
      zh: '你忙不忙？我在看书呢，下午我要去书店买书。',
      py: 'Nǐ máng bu máng? Wǒ zài kànshū ne, xiàwǔ wǒ yào qù shūdiàn mǎi shū.',
      it: 'Sei occupato? Sto leggendo; nel pomeriggio voglio andare in libreria a comprare libri.',
      en: 'Are you busy? I am reading right now; this afternoon I am going to the bookstore to buy books.',
    },
    objectivesIt: [
      'Esprimere un’azione in corso con 在 / 正在 + Verbo (+ 呢) e negarla con 没(在)',
      'Formulare domande affermativo-negative (A-non-A): 去不去, 忙不忙, 有没有',
      'Usare il verbo modale 要 per volontà decisa o programmi imminenti ("voglio / sto per")',
      'Distinguere 想 (desiderio morbido) da 要 (decisione o ordinazione)',
    ],
    objectivesEn: [
      'Express ongoing actions with 在 / 正在 + Verb (+ 呢) and negate with 没(在)',
      'Ask A-not-A questions: 去不去, 忙不忙, 有没有',
      'Use modal verb 要 for firm intent or upcoming plans',
      'Contrast 想 (gentle wish) vs 要 (decided intention / ordering)',
    ],
    grammarPoints: [
      {
        id: 'l11_g1',
        titleIt: 'Azioni in corso: 在 / 正在 + Verbo + 呢',
        titleEn: 'Ongoing Actions: 在 / 正在 + Verb + 呢',
        formulaIt: 'Soggetto + (正)在 + Verbo + Oggetto (+ 呢)',
        formulaEn: 'Subject + (正)在 + Verb + Object (+ 呢)',
        explanationIt:
          'Per dire "sto facendo qualcosa adesso", metti 在 (o 正在 per enfatizzare "proprio ora") davanti al verbo, e puoi aggiungere 呢 in fondo. Per negare un’azione in corso usa 没(在), mai 不在!',
        explanationEn:
          'Put 在 (or 正在 for "right now") before the verb, optionally ending with 呢. Negate an ongoing action with 没(在) (never 不在).',
        blocks: [
          { role: 'subject', zh: '她', py: 'Tā', labelIt: 'Soggetto', labelEn: 'Subject' },
          { role: 'adverb', zh: '正在', py: 'zhèngzài', labelIt: 'Sta...', labelEn: 'In progress' },
          { role: 'verb', zh: '听', py: 'tīng', labelIt: 'Verbo', labelEn: 'Verb' },
          { role: 'object', zh: '歌', py: 'gē', labelIt: 'Oggetto', labelEn: 'Object' },
          { role: 'particle', zh: '呢', py: 'ne', labelIt: 'Continuità', labelEn: 'Ongoing tone' },
        ],
        examples: [
          { zh: '你在做什么呢？— 我在写汉字呢。', py: 'Nǐ zài zuò shénme ne? — Wǒ zài xiě Hànzì ne.', it: 'Che cosa stai facendo? — Sto scrivendo caratteri cinesi.', en: 'What are you doing? — I am writing Chinese characters.' },
          { zh: '他没看电视，他在学习呢。', py: 'Tā méi kàn diànshì, tā zài xuéxí ne.', it: 'Non sta guardando la TV, sta studiando.', en: "He isn't watching TV, he is studying." },
        ],
      },
      {
        id: 'l11_g2',
        titleIt: 'Domande A-non-A (去不去 / 忙不忙) e modale 要',
        titleEn: 'A-not-A Questions (去不去 / 忙不忙) & Modal 要',
        formulaIt: 'Soggetto + Verbo/Agg + 不/没 + Verbo/Agg? (senza 吗!)',
        formulaEn: 'Subject + Verb/Adj + 不/没 + Verb/Adj? (no 吗!)',
        explanationIt:
          'Ripetendo il verbo o l’aggettivo con 不 in mezzo (o 没 per 有 → 有没有) ottieni una domanda molto naturale e colloquiale ("Ci vai o no?"). Con 要 esprimi invece una decisione chiara: 我要买书 (Voglio comprare un libro).',
        explanationEn:
          'Pairing positive and negative forms (去不去, 有没有) creates a super natural yes/no question—never add 吗 at the end. Use 要 for clear intent or decisions.',
        blocks: [
          { role: 'subject', zh: '你', py: 'Nǐ', labelIt: 'Soggetto', labelEn: 'Subject' },
          { role: 'verb', zh: '去不去', py: 'qù bu qù', labelIt: 'Vai o no?', labelEn: 'Go or not?' },
          { role: 'object', zh: '书店', py: 'shūdiàn', labelIt: 'Luogo', labelEn: 'Place' },
        ],
        examples: [
          { zh: '今天你忙不忙？— 不太忙。', py: 'Jīntiān nǐ máng bu máng? — Bú tài máng.', it: 'Sei impegnato oggi? — Non molto.', en: 'Are you busy today? — Not too busy.' },
          { zh: '你明天要不要去电影院？', py: 'Nǐ míngtiān yào bu yào qù diànyǐngyuàn?', it: 'Domani vuoi andare al cinema?', en: 'Do you want to go to the cinema tomorrow?' },
        ],
      },
    ],
    mistakeAlert: {
      titleIt: 'Mai aggiungere 吗 a una domanda A-non-A!',
      titleEn: 'Never add 吗 to an A-not-A question!',
      wrongZh: '你去不去电影院吗？',
      wrongPy: 'Nǐ qù bu qù diànyǐngyuàn ma?',
      rightZh: '你去不去电影院？',
      rightPy: 'Nǐ qù bu qù diànyǐngyuàn?',
      whyIt:
        '去不去 contiene già la scelta Sì/No ("vai o non vai?"): aggiungere 吗 è ridondante e scorretto. Scegli O "你去电影院吗？" O "你去不去电影院？".',
      whyEn:
        '去不去 already builds the yes/no choice into the verb. Use either 吗 OR A-not-A, never both together.',
    },
    vocab: [
      { zh: '正在', py: 'zhèngzài', it: 'stare (proprio ora)', en: 'right now (in progress)' },
      { zh: '读', py: 'dú', it: 'leggere ad alta voce, frequentare', en: 'to read aloud, attend school' },
      { zh: '大学', py: 'dàxué', it: 'università', en: 'university' },
      { zh: '忙', py: 'máng', it: 'occupato, impegnato', en: 'busy' },
      { zh: '要', py: 'yào', it: 'volere, avere intenzione di', en: 'to want, be going to' },
      { zh: '听', py: 'tīng', it: 'ascoltare', en: 'to listen' },
      { zh: '歌', py: 'gē', it: 'canzone', en: 'song' },
      { zh: '电视', py: 'diànshì', it: 'televisione', en: 'television' },
      { zh: '写', py: 'xiě', it: 'scrivere', en: 'to write' },
      { zh: '汉字', py: 'Hànzì', it: 'carattere cinese', en: 'Chinese character' },
    ],
    dialogueTitleIt: 'Una telefonata durante lo studio',
    dialogueTitleEn: 'A quick phone call while studying',
    dialogue: [
      { speaker: 'm', nameZh: '大卫', namePy: 'Dàwèi', zh: '喂，安娜，你在做什么呢？', py: 'Wéi, Ānnà, nǐ zài zuò shénme ne?', it: 'Pronto, Anna, che stai facendo?', en: 'Hello, Anna, what are you doing right now?' },
      { speaker: 'f', nameZh: '安娜', namePy: 'Ānnà', zh: '我在电脑上看中文书呢。你忙不忙？', py: 'Wǒ zài diànnǎo shàng kàn Zhōngwén shū ne. Nǐ máng bu máng?', it: 'Sto leggendo un libro di cinese al computer. Sei occupato?', en: 'I am reading a Chinese book on my computer. Are you busy?' },
      { speaker: 'm', nameZh: '大卫', namePy: 'Dàwèi', zh: '我不忙。下午我要去书店，你去不去？', py: 'Wǒ bù máng. Xiàwǔ wǒ yào qù shūdiàn, nǐ qù bu qù?', it: 'Non sono occupato. Nel pomeriggio vado in libreria, vieni?', en: "I'm not busy. I'm going to the bookstore this afternoon, are you coming?" },
      { speaker: 'f', nameZh: '安娜', namePy: 'Ānnà', zh: '去！我下午两点和你去书店！', py: 'Qù! Wǒ xiàwǔ liǎng diǎn hé nǐ qù shūdiàn!', it: 'Sì! Alle due del pomeriggio vengo con te in libreria!', en: "Yes! I'll go with you to the bookstore at 2 PM!" },
    ],
    cultureTitleIt: 'Al telefono si risponde sempre "喂 (wéi)!"',
    cultureTitleEn: 'Answering the phone with "喂 (wéi)!"',
    cultureBodyIt:
      'In Cina quando squilla il telefono si risponde "喂" (wéi, secondo tono ascendente), esattamente come il nostro "Pronto?". Usalo solo al telefono, mai di persona per chiamare qualcuno (sarebbe brusco!).',
    cultureBodyEn:
      'On the phone, Chinese speakers greet with "喂" (wéi, rising tone)—just like "Hello?" on a call. Avoid using it face-to-face as it sounds abrupt.',
    quiz: [
      {
        id: 'l11_q1',
        promptIt: 'Come dici "Lui sta ascoltando una canzone adesso"?',
        promptEn: 'How do you say "He is listening to a song right now"?',
        options: [
          { zh: '他正在听歌呢。', py: 'Tā zhèngzài tīng gē ne.' },
          { zh: '他听正在歌。', py: 'Tā tīng zhèngzài gē.' },
          { zh: '他听歌正在呢。', py: 'Tā tīng gē zhèngzài ne.' },
        ],
        correctIndex: 0,
        explanationIt: '正在 va sempre prima del verbo (听) e 呢 alla fine della frase.',
        explanationEn: '正在 always comes before the verb (听), with 呢 at the end.',
      },
      {
        id: 'l11_q2',
        promptIt: 'Scegli la domanda A-non-A corretta per "Hai tempo?" (有时间).',
        promptEn: 'Choose the right A-not-A question for "Do you have time?" (有时间).',
        options: [
          { zh: '你有不有时间？', py: 'Nǐ yǒu bu yǒu shíjiān?' },
          { zh: '你有没有时间？', py: 'Nǐ yǒu méiyǒu shíjiān?' },
          { zh: '你有没有时间吗？', py: 'Nǐ yǒu méiyǒu shíjiān ma?' },
        ],
        correctIndex: 1,
        explanationIt: 'Poiché 有 si nega con 没, la sua forma A-non-A è 有没有 (e mai con 吗).',
        explanationEn: 'Since 有 negates with 没, its A-not-A form is 有没有 (and never with 吗).',
      },
      {
        id: 'l11_q3',
        promptIt: 'Come rispondi "No, non sto guardando la TV"?',
        promptEn: 'How do you reply "No, I am not watching TV"?',
        options: [
          { zh: '我没看电视。', py: 'Wǒ méi kàn diànshì.' },
          { zh: '我不在看电视吗。', py: 'Wǒ bú zài kàn diànshì ma.' },
          { zh: '我不是看电视呢。', py: 'Wǒ bú shì kàn diànshì ne.' },
        ],
        correctIndex: 0,
        explanationIt: 'Le azioni in corso si negano con 没 (o 没在), senza 呢.',
        explanationEn: 'Negate ongoing actions with 没 (or 没在), without 呢.',
      },
    ],
  },

  // =========================================================================
  // LEZIONE 12
  // =========================================================================
  {
    id: 'hsk1_l12',
    number: 12,
    moduleId: 'mod4',
    sceneId: 'snowfall',
    titleIt: 'Meteo, Salute e Cambiamento 了',
    titleEn: 'Weather, Health & Change-of-State 了',
    subtitleIt: 'Parlare del tempo e di come ti senti usando 了 finale di cambiamento e 太……了.',
    subtitleEn: 'Talk about weather and health using sentence-final 了 for change and 太……了.',
    keyPhrase: {
      zh: '昨天下雪了，今天太冷了！',
      py: 'Zuótiān xiàxuě le, jīntiān tài lěng le!',
      it: 'Ieri ha nevicato, oggi fa davvero troppo freddo!',
      en: "It snowed yesterday, and today it's way too cold!",
    },
    objectivesIt: [
      'Usare la particella finale 了 per indicare un cambiamento di stato o un fatto nuovo',
      'Formare frasi atmosferiche senza soggetto (下雨了, 下雪了)',
      'Esclamare con la cornice 太 + Aggettivo + 了 (es. 太冷了, 太好了)',
      'Amorbidire il tono con il raddoppiamento del verbo (看看, 休息休息)',
    ],
    objectivesEn: [
      'Use sentence-final 了 to mark a change of state or new situation',
      'Form subjectless weather sentences (下雨了, 下雪了)',
      'Exclaim with the frame 太 + Adjective + 了 (e.g., 太冷了, 太好了)',
      'Soften verbs with reduplication (看看, 休息休息)',
    ],
    grammarPoints: [
      {
        id: 'l12_g1',
        titleIt: 'Particella finale 了 (cambiamento di stato) e frasi meteo',
        titleEn: 'Sentence-Final 了 (Change of State) & Weather',
        formulaIt: '(Tempo) + Situazione nuova + 了 · Negazione: 没 + Verbo (senza 了!)',
        formulaEn: '(Time) + New situation + 了 · Negation: 没 + Verb (no 了!)',
        explanationIt:
          'Quando qualcosa cambia rispetto a prima (prima non pioveva, ora piove: 下雨了; prima stavo bene, ora mi sono ammalato: 我生病了), aggiungi 了 in fondo. Se neghi un fatto passato con 没, TOGLI sempre 了!',
        explanationEn:
          'Use sentence-final 了 whenever a situation changes (下雨了 "it started raining", 我生病了 "I got sick"). When negating past events with 没, always drop 了.',
        blocks: [
          { role: 'time', zh: '昨天', py: 'Zuótiān', labelIt: 'Tempo', labelEn: 'Time' },
          { role: 'verb', zh: '下雪', py: 'xiàxuě', labelIt: 'Fenomeno', labelEn: 'Weather verb' },
          { role: 'particle', zh: '了', py: 'le', labelIt: 'Avvenuto / Cambio', labelEn: 'Change / Happened' },
        ],
        examples: [
          { zh: '外边下雨了，我们在家休息吧。', py: 'Wàibian xiàyǔ le, wǒmen zài jiā xiūxi ba.', it: 'Fuori ha iniziato a piovere, riposiamo a casa.', en: "It's started raining outside, let's rest at home." },
          { zh: '昨天没下雨，今天下雨了。', py: 'Zuótiān méi xiàyǔ, jīntiān xiàyǔ le.', it: 'Ieri non ha piovuto, oggi sì.', en: "It didn't rain yesterday, it rained today." },
        ],
      },
      {
        id: 'l12_g2',
        titleIt: 'Esclamazione 太……了 e raddoppiamento 看看',
        titleEn: 'Exclamation 太……了 & Verb Reduplication 看看',
        formulaIt: '太 + Aggettivo + 了! · Verbo + Verbo (看看)',
        formulaEn: '太 + Adjective + 了! · Verb + Verb (看看)',
        explanationIt:
          '太……了 esprime un grado alto o entusiasmo: 太好了 (Fantastico!), 太冷了 (Fa troppo freddo!). Raddoppiare un verbo come 看看 ("dare un’occhiata") o 听听 ("ascoltare un po’") rende l’azione leggera e cortese.',
        explanationEn:
          '太……了 expresses high degree or excitement: 太好了 (Awesome!), 太冷了 (Too cold!). Doubling a verb like 看看 ("have a quick look") makes speech casual and polite.',
        blocks: [
          { role: 'subject', zh: '今天', py: 'Jīntiān', labelIt: 'Oggi', labelEn: 'Today' },
          { role: 'adverb', zh: '太', py: 'tài', labelIt: 'Troppo / Davvero', labelEn: 'Too / So' },
          { role: 'verb', zh: '冷', py: 'lěng', labelIt: 'Aggettivo', labelEn: 'Adjective' },
          { role: 'particle', zh: '了', py: 'le', labelIt: 'Chiusura', labelEn: 'Closer' },
        ],
        examples: [
          { zh: '这件衣服太好看了！', py: 'Zhè jiàn yīfu tài hǎokàn le!', it: 'Questo vestito è bellissimo!', en: 'This outfit is so pretty!' },
          { zh: '你生病了，去医院看看吧。', py: 'Nǐ shēngbìng le, qù yīyuàn kànkan ba.', it: 'Ti sei ammalato, vai a farti vedere in ospedale.', en: "You're sick, go get checked at the hospital." },
        ],
      },
    ],
    mistakeAlert: {
      titleIt: 'Con 没 non mettere mai 了 alla fine!',
      titleEn: 'Never keep 了 when negating with 没!',
      wrongZh: '昨天没下雪了。',
      wrongPy: 'Zuótiān méi xiàxuě le.',
      rightZh: '昨天没下雪。',
      rightPy: 'Zuótiān méi xiàxuě.',
      whyIt:
        'Se un evento passato NON è avvenuto (没), non c’è alcun completamento da segnare con 了. Ricorda la coppia pulita: 下雪了 (ha nevicato) ↔ 没下雪 (non ha nevicato).',
      whyEn:
        'If a past action did not happen (没), remove 了: 下雪了 (it snowed) ↔ 没下雪 (it did not snow).',
    },
    vocab: [
      { zh: '昨天', py: 'zuótiān', it: 'ieri', en: 'yesterday' },
      { zh: '天气', py: 'tiānqì', it: 'tempo atmosferico', en: 'weather' },
      { zh: '下雨', py: 'xiàyǔ', it: 'piovere', en: 'to rain' },
      { zh: '下雪', py: 'xiàxuě', it: 'nevicare', en: 'to snow' },
      { zh: '冷', py: 'lěng', it: 'freddo', en: 'cold' },
      { zh: '热', py: 'rè', it: 'caldo', en: 'hot' },
      { zh: '太……了', py: 'tài ... le', it: 'troppo / davvero...', en: 'too / so ...' },
      { zh: '生病', py: 'shēngbìng', it: 'ammalarsi', en: 'to get sick' },
      { zh: '看病', py: 'kànbìng', it: 'andare dal medico', en: 'to see a doctor' },
      { zh: '热水', py: 'rèshuǐ', it: 'acqua calda', en: 'hot water' },
      { zh: '看看', py: 'kànkan', it: 'dare un’occhiata / farsi visitare', en: 'have a look / get checked' },
    ],
    dialogueTitleIt: 'Giornata di neve e consigli per la salute',
    dialogueTitleEn: 'Snowy day and health advice',
    dialogue: [
      { speaker: 'f', nameZh: '安娜', namePy: 'Ānnà', zh: '昨天下雪了，今天太冷了！你怎么了？', py: 'Zuótiān xiàxuě le, jīntiān tài lěng le! Nǐ zěnme le?', it: 'Ieri ha nevicato, oggi fa troppo freddo! Che cos’hai?', en: "It snowed yesterday, today is so cold! What's wrong?" },
      { speaker: 'm', nameZh: '大卫', namePy: 'Dàwèi', zh: '我有点儿生病了，很冷。', py: 'Wǒ yǒudiǎnr shēngbìng le, hěn lěng.', it: 'Mi sono un po’ ammalato, ho molto freddo.', en: 'I got a bit sick, I feel very cold.' },
      { speaker: 'f', nameZh: '安娜', namePy: 'Ānnà', zh: '多喝热水，今天在家好好休息吧！', py: 'Duō hē rèshuǐ, jīntiān zài jiā hǎohāo xiūxi ba!', it: 'Bevi tanta acqua calda e oggi riposati bene a casa!', en: 'Drink lots of hot water and rest well at home today!' },
      { speaker: 'm', nameZh: '大卫', namePy: 'Dàwèi', zh: '谢谢你！明天还不好，我去医院看病。', py: 'Xièxie nǐ! Míngtiān hái bù hǎo, wǒ qù yīyuàn kànbìng.', it: 'Grazie! Se domani non sto ancora bene, vado dal medico in ospedale.', en: "Thank you! If I'm still not better tomorrow, I'll go see a doctor at the hospital." },
    ],
    cultureTitleIt: 'La filosofia del 多喝热水 ("Bevi acqua calda")',
    cultureTitleEn: 'The culture of 多喝热水 ("Drink hot water")',
    cultureBodyIt:
      'In Cina bere acqua calda o tiepida è il rimedio affettuoso numero uno per qualsiasi piccolo malessere (raffreddore, stanchezza, mal di pancia). Nei treni, negli aeroporti e nei ristoranti troverai sempre acqua calda gratuita!',
    cultureBodyEn:
      'Drinking warm or hot water is China’s universal caring remedy for colds, fatigue, and chilly days—free hot-water dispensers are everywhere in stations and restaurants.',
    quiz: [
      {
        id: 'l12_q1',
        promptIt: 'Come si nega correttamente "昨天下雨了" (Ieri ha piovuto)?',
        promptEn: 'How do you correctly negate "昨天下雨了" (It rained yesterday)?',
        options: [
          { zh: '昨天没下雨。', py: 'Zuótiān méi xiàyǔ.' },
          { zh: '昨天没下雨了。', py: 'Zuótiān méi xiàyǔ le.' },
          { zh: '昨天不下雨了。', py: 'Zuótiān bú xiàyǔ le.' },
        ],
        correctIndex: 0,
        explanationIt: 'Quando si nega un evento passato con 没, la particella 了 si elimina.',
        explanationEn: 'When negating a past event with 没, remove 了.',
      },
      {
        id: 'l12_q2',
        promptIt: 'Completa l’esclamazione "Oggi fa davvero troppo caldo!" → 今天___热___！',
        promptEn: 'Complete "Today is way too hot!" → 今天___热___！',
        options: [
          { zh: '很 …… 吗', py: 'hěn ... ma' },
          { zh: '太 …… 了', py: 'tài ... le' },
          { zh: '都 …… 呢', py: 'dōu ... ne' },
        ],
        correctIndex: 1,
        explanationIt: 'La struttura esclamativa è sempre 太 + Aggettivo + 了.',
        explanationEn: 'The exclamative frame is always 太 + Adjective + 了.',
      },
      {
        id: 'l12_q3',
        promptIt: 'Che sfumatura dà raddoppiare il verbo in "我去医院看看"?',
        promptEn: 'What nuance does doubling the verb add in "我去医院看看"?',
        options: [
          { zh: 'Indica un’azione molto lunga', it: 'ore intere' },
          { zh: 'Rende il tono più leggero e naturale ("fare un salto / farsi vedere")', it: 'tono morbido' },
          { zh: 'Trasforma la frase in una domanda', it: 'interrogativa' },
        ],
        correctIndex: 1,
        explanationIt: 'Il raddoppiamento (看看) rende l’azione breve, informale e meno pesante.',
        explanationEn: 'Reduplication (看看) makes the action sound brief, casual, and softer.',
      },
    ],
  },

  // =========================================================================
  // LEZIONE 13
  // =========================================================================
  {
    id: 'hsk1_l13',
    number: 13,
    moduleId: 'mod5',
    sceneId: 'tea_cup',
    titleIt: 'Ordinare al Ristorante e Doppio Oggetto',
    titleEn: 'Ordering at a Restaurant & Double Objects',
    subtitleIt: 'Chiedere il permesso con 可以, usare Verbo + 一下 e ordinare con 给 ("dare a qualcuno qualcosa").',
    subtitleEn: 'Ask permission with 可以, soften requests with Verb + 一下, and use double objects with 给.',
    keyPhrase: {
      zh: '请问，我可以坐这儿吗？请给我一杯热茶。',
      py: 'Qǐngwèn, wǒ kěyǐ zuò zhèr ma? Qǐng gěi wǒ yì bēi rèchá.',
      it: 'Scusi, posso sedermi qui? Per favore mi dia una tazza di tè caldo.',
      en: 'Excuse me, may I sit here? Please give me a cup of hot tea.',
    },
    objectivesIt: [
      'Chiedere permesso educatamente con 可以 (e negare un divieto con 不可以 / 不能)',
      'Usare Verbo + 一下 per richieste gentili e veloci (看一下, 问一下, 休息一下)',
      'Costruire frasi a doppio oggetto con 给 e 问: Verbo + Persona + Cosa',
      'Ordinare bevande e piatti al ristorante con naturalezza',
    ],
    objectivesEn: [
      'Ask permission politely with 可以 (and refuse with 不可以 / 不能)',
      'Use Verb + 一下 for polite, brief requests (看一下, 问一下, 休息一下)',
      'Build double-object sentences with 给 and 问: Verb + Person + Thing',
      'Order drinks and dishes naturally at a restaurant',
    ],
    grammarPoints: [
      {
        id: 'l13_g1',
        titleIt: 'Doppio oggetto con 给 e 问 (Persona + Cosa)',
        titleEn: 'Double Object with 给 & 问 (Person + Thing)',
        formulaIt: '(请) + 给 / 问 + Persona + Oggetto',
        formulaEn: '(请) + 给 / 问 + Person + Object',
        explanationIt:
          'Verbi come 给 ("dare") e 问 ("chiedere") reggono direttamente due oggetti senza preposizioni: prima la PERSONA che riceve, poi la COSA data o chiesta.',
        explanationEn:
          'Verbs like 给 ("give") and 问 ("ask") take two objects back-to-back with no preposition: PERSON first, then THING.',
        blocks: [
          { role: 'adverb', zh: '请', py: 'Qǐng', labelIt: 'Per favore', labelEn: 'Please' },
          { role: 'verb', zh: '给', py: 'gěi', labelIt: 'Dare', labelEn: 'Give' },
          { role: 'object', zh: '我', py: 'wǒ', labelIt: 'Persona', labelEn: 'Person' },
          { role: 'object', zh: '一杯茶', py: 'yì bēi chá', labelIt: 'Cosa', labelEn: 'Thing' },
        ],
        examples: [
          { zh: '老师给了我们两本书。', py: 'Lǎoshī gěi le wǒmen liǎng běn shū.', it: 'L’insegnante ci ha dato due libri.', en: 'The teacher gave us two books.' },
          { zh: '我想问你一个问题。', py: 'Wǒ xiǎng wèn nǐ yí gè wèntí.', it: 'Vorrei farti una domanda.', en: 'I would like to ask you a question.' },
        ],
      },
      {
        id: 'l13_g2',
        titleIt: 'Permesso con 可以 e formula cortese Verbo + 一下',
        titleEn: 'Permission with 可以 & Polite Verb + 一下',
        formulaIt: '我可以 + Verbo (+ 一下) + Oggetto + 吗?',
        formulaEn: '我可以 + Verb (+ 一下) + Object + 吗?',
        explanationIt:
          '可以 chiede permesso ("posso fare...?") in modo educato. Aggiungere 一下 dopo il verbo ("un attimo / un po’") rende la richiesta molto più gentile, come il nostro "posso dare un’occhiata?".',
        explanationEn:
          '可以 asks polite permission ("may I...?"). Adding 一下 after the verb ("briefly / a bit") makes any request sound warm and courteous.',
        blocks: [
          { role: 'subject', zh: '我', py: 'Wǒ', labelIt: 'Io', labelEn: 'I' },
          { role: 'verb', zh: '可以', py: 'kěyǐ', labelIt: 'Posso?', labelEn: 'May I' },
          { role: 'verb', zh: '看', py: 'kàn', labelIt: 'Guardare', labelEn: 'Look' },
          { role: 'modifier', zh: '一下', py: 'yíxià', labelIt: 'Un attimo', labelEn: 'Briefly' },
          { role: 'object', zh: '吗', py: 'ma', labelIt: '?', labelEn: '?' },
        ],
        examples: [
          { zh: '请休息一下，喝一杯热茶吧。', py: 'Qǐng xiūxi yíxià, hē yì bēi rèchá ba.', it: 'Riposati un attimo per favore, bevi una tazza di tè caldo.', en: 'Please rest a moment and have a cup of hot tea.' },
          { zh: '我可以看一下这件衣服吗？', py: 'Wǒ kěyǐ kàn yíxià zhè jiàn yīfu ma?', it: 'Posso dare un’occhiata a questo capo?', en: 'May I take a look at this piece of clothing?' },
        ],
      },
    ],
    mistakeAlert: {
      titleIt: 'Prima la PERSONA, poi la COSA dopo 给!',
      titleEn: 'Always put PERSON before THING after 给!',
      wrongZh: '请给一杯茶我。',
      wrongPy: 'Qǐng gěi yì bēi chá wǒ.',
      rightZh: '请给我一杯茶。',
      rightPy: 'Qǐng gěi wǒ yì bēi chá.',
      whyIt:
        'Non ricalcare l’italiano "dare una tazza di tè a me": dopo 给 metti sempre subito il destinatario (我), seguito dall’oggetto (一杯茶).',
      whyEn:
        'After 给, the recipient (我) must immediately precede the item (一杯茶).',
    },
    vocab: [
      { zh: '可以', py: 'kěyǐ', it: 'potere (permesso)', en: 'may, can' },
      { zh: '给', py: 'gěi', it: 'dare', en: 'to give' },
      { zh: '一下', py: 'yíxià', it: 'un attimo, un po’', en: 'a bit, briefly' },
      { zh: '杯子', py: 'bēizi', it: 'tazza, bicchiere', en: 'cup, glass' },
      { zh: '茶', py: 'chá', it: 'tè', en: 'tea' },
      { zh: '牛奶', py: 'niúnǎi', it: 'latte', en: 'milk' },
      { zh: '水', py: 'shuǐ', it: 'acqua', en: 'water' },
      { zh: '米饭', py: 'mǐfàn', it: 'riso cotto', en: 'cooked rice' },
      { zh: '问', py: 'wèn', it: 'chiedere', en: 'to ask' },
      { zh: '菜', py: 'cài', it: 'piatto, verdura', en: 'dish, vegetable' },
    ],
    dialogueTitleIt: 'Ordinare in una sala da tè',
    dialogueTitleEn: 'Ordering at a tea house',
    dialogue: [
      { speaker: 'f', nameZh: '王女士', namePy: 'Wáng nǚshì', zh: '你好，请坐！请问你们想喝点儿什么？', py: 'Nǐ hǎo, qǐng zuò! Qǐngwèn nǐmen xiǎng hē diǎnr shénme?', it: 'Salve, accomodatevi! Che cosa desiderate bere?', en: 'Hello, please sit! What would you like to drink?' },
      { speaker: 'm', nameZh: '大卫', namePy: 'Dàwèi', zh: '我可以坐这儿吗？请给我一杯热茶。', py: 'Wǒ kěyǐ zuò zhèr ma? Qǐng gěi wǒ yì bēi rèchá.', it: 'Posso sedermi qui? Per favore mi porti una tazza di tè caldo.', en: 'May I sit here? Please give me a cup of hot tea.' },
      { speaker: 'f', nameZh: '王女士', namePy: 'Wáng nǚshì', zh: '好的！还想要吃点儿什么吗？', py: 'Hǎo de! Hái xiǎng yào chī diǎnr shénme ma?', it: 'Perfetto! Desiderate anche qualcosa da mangiare?', en: 'Sure! Would you also like something to eat?' },
      { speaker: 'm', nameZh: '大卫', namePy: 'Dàwèi', zh: '再给我一杯牛奶和两个包子吧，谢谢！', py: 'Zài gěi wǒ yì bēi niúnǎi hé liǎng gè bāozi ba, xièxie!', it: 'Mi porti anche un bicchiere di latte e due baozi, grazie!', en: 'Also give me a glass of milk and two steamed buns, thank you!' },
    ],
    cultureTitleIt: 'Il gesto silenzioso del "grazie" per il tè',
    cultureTitleEn: 'The silent finger-tap "thank you" for tea',
    cultureBodyIt:
      'Quando qualcuno in Cina ti versa il tè al ristorante, puoi ringraziarlo senza interrompere la conversazione picchiettando due volte sul tavolo con l’indice e il medio: simboleggia un piccolo inchino di gratitudine!',
    cultureBodyEn:
      'When someone pours tea for you at a Chinese table, tapping two fingers lightly on the table is a classic, graceful gesture meaning "thank you" without interrupting conversation.',
    quiz: [
      {
        id: 'l13_q1',
        promptIt: 'Qual è l’ordine corretto per "Per favore dammi un bicchiere di latte"?',
        promptEn: 'What is the right order for "Please give me a glass of milk"?',
        options: [
          { zh: '请给一杯牛奶我。', py: 'Qǐng gěi yì bēi niúnǎi wǒ.' },
          { zh: '请给我一杯牛奶。', py: 'Qǐng gěi wǒ yì bēi niúnǎi.' },
          { zh: '请我给一杯牛奶。', py: 'Qǐng wǒ gěi yì bēi niúnǎi.' },
        ],
        correctIndex: 1,
        explanationIt: 'Con 给 il doppio oggetto è sempre Persona (我) + Cosa (一杯牛奶).',
        explanationEn: 'With 给, always place Person (我) before Thing (一杯牛奶).',
      },
      {
        id: 'l13_q2',
        promptIt: 'Come dici educatamente "Riposati un attimo per favore"?',
        promptEn: 'How do you politely say "Please rest a moment"?',
        options: [
          { zh: '请休息一下。', py: 'Qǐng xiūxi yíxià.' },
          { zh: '请一下休息。', py: 'Qǐng yíxià xiūxi.' },
          { zh: '请休息一点。', py: 'Qǐng xiūxi yìdiǎn.' },
        ],
        correctIndex: 0,
        explanationIt: '一下 va sempre subito dopo il verbo: 休息一下.',
        explanationEn: '一下 always directly follows the verb: 休息一下.',
      },
      {
        id: 'l13_q3',
        promptIt: 'Come chiedi "Posso farti una domanda?"',
        promptEn: 'How do you ask "May I ask you a question?"',
        options: [
          { zh: '我可以问你一个问题吗？', py: 'Wǒ kěyǐ wèn nǐ yí gè wèntí ma?' },
          { zh: '我可以一个问题问你吗？', py: 'Wǒ kěyǐ yí gè wèntí wèn nǐ ma?' },
          { zh: '我问可以你问题吗？', py: 'Wǒ wèn kěyǐ nǐ wèntí ma?' },
        ],
        correctIndex: 0,
        explanationIt: '可以 precede il verbo 问, seguito da Persona (你) + Oggetto (一个问题).',
        explanationEn: '可以 precedes the verb 问, followed by Person (你) + Object (一个问题).',
      },
    ],
  },

  // =========================================================================
  // LEZIONE 14
  // =========================================================================
  {
    id: 'hsk1_l14',
    number: 14,
    moduleId: 'mod5',
    sceneId: 'cinema_screen',
    titleIt: 'Azioni Completate 了, Verbi Separabili e 都',
    titleEn: 'Completed Actions 了, Separable Verbs & 都',
    subtitleIt: 'Usare Verbo + 了 per azioni concluse, capire verbi come 睡觉/上课 e l’avverbio 都 ("tutti").',
    subtitleEn: 'Mark completed actions with Verb + 了, split separable verbs, and use 都 ("all / both").',
    keyPhrase: {
      zh: '昨天我看了一个电影，我们都很喜欢！',
      py: 'Zuótiān wǒ kàn le yí gè diànyǐng, wǒmen dōu hěn xǐhuan!',
      it: 'Ieri ho visto un film e ci è piaciuto molto a tutti!',
      en: 'Yesterday I watched a movie, and we all liked it a lot!',
    },
    objectivesIt: [
      'Usare la particella aspettuale 了 subito DOPO il verbo per indicare un’azione completata',
      'Riconoscere i verbi separabili come 睡觉, 上课, 吃饭 e inserire parole nel mezzo',
      'Usare l’avverbio 都 ("tutti / entrambi") sempre prima del verbo e capire 都不 vs 不都',
      'Distinguere i pronomi plurali 他们, 她们 e 它们',
    ],
    objectivesEn: [
      'Place aspect particle 了 right AFTER the verb to mark completed actions',
      'Recognize separable verbs like 睡觉, 上课, 吃饭 and insert modifiers inside them',
      'Place adverb 都 ("all / both") before the verb and distinguish 都不 vs 不都',
      'Distinguish plural pronouns 他们, 她们, and 它们',
    ],
    grammarPoints: [
      {
        id: 'l14_g1',
        titleIt: 'Azione completata: Verbo + 了 + Quantità/Oggetto',
        titleEn: 'Completed Action: Verb + 了 + Quantity/Object',
        formulaIt: 'Soggetto + Verbo + 了 + [Numero + Classificatore] + Oggetto',
        formulaEn: 'Subject + Verb + 了 + [Number + Measure Word] + Object',
        explanationIt:
          'Quando racconti un’azione già completata con un oggetto specificato (un film, tre libri, due tazze), metti 了 subito dopo il verbo: 买了一本书, 看了一个电影. Se neghi al passato usa 没 e togli 了!',
        explanationEn:
          'To report a completed action with a quantified object, place 了 directly after the verb: 买了一本书, 看了一个电影. Negate with 没 and drop 了.',
        blocks: [
          { role: 'subject', zh: '我', py: 'Wǒ', labelIt: 'Soggetto', labelEn: 'Subject' },
          { role: 'verb', zh: '看', py: 'kàn', labelIt: 'Verbo', labelEn: 'Verb' },
          { role: 'particle', zh: '了', py: 'le', labelIt: 'Completato', labelEn: 'Completed' },
          { role: 'object', zh: '一个电影', py: 'yí gè diànyǐng', labelIt: 'Oggetto quantificato', labelEn: 'Quantified object' },
        ],
        examples: [
          { zh: '她买了两件衣服。', py: 'Tā mǎi le liǎng jiàn yīfu.', it: 'Lei ha comprato due vestiti.', en: 'She bought two pieces of clothing.' },
          { zh: '昨天我没看电影，我在家睡了一觉。', py: 'Zuótiān wǒ méi kàn diànyǐng, wǒ zài jiā shuì le yí jiào.', it: 'Ieri non ho visto film, ho fatto una bella dormita a casa.', en: "Yesterday I didn't watch a movie, I took a good sleep at home." },
        ],
      },
      {
        id: 'l14_g2',
        titleIt: 'Verbi separabili e l’avverbio 都 ("tutti")',
        titleEn: 'Separable Verbs & Adverb 都 ("all / both")',
        formulaIt: '上中文课 / 下了班 · Soggetto plurale + 都 + (不/没) + Verbo',
        formulaEn: '上中文课 / 下了班 · Plural Subject + 都 + (不/没) + Verb',
        explanationIt:
          'Verbi come 上课 ("fare lezione") o 睡觉 ("dormire") sono composti da Verbo + Oggetto interno: per specificare cosa, si aprono in mezzo! Es. 上汉语课 (fare lezione di cinese), 吃中国饭. L’avverbio 都 ("tutti") va sempre PRIMA del verbo: 我们都是学生.',
        explanationEn:
          'Verbs like 上课 and 睡觉 are Verb + Object compounds that split to hold modifiers: 上汉语课 (have Chinese class). Adverb 都 ("all/both") always goes before the verb.',
        blocks: [
          { role: 'subject', zh: '我们', py: 'Wǒmen', labelIt: 'Soggetto plurale', labelEn: 'Plural subject' },
          { role: 'adverb', zh: '都', py: 'dōu', labelIt: 'Tutti', labelEn: 'All' },
          { role: 'adverb', zh: '不', py: 'bù', labelIt: 'Negazione', labelEn: 'Not' },
          { role: 'verb', zh: '喝', py: 'hē', labelIt: 'Verbo', labelEn: 'Verb' },
          { role: 'object', zh: '牛奶', py: 'niúnǎi', labelIt: 'Oggetto', labelEn: 'Object' },
        ],
        examples: [
          { zh: '上午我们上了汉语课。', py: 'Shàngwǔ wǒmen shàng le Hànyǔ kè.', it: 'Stamattina abbiamo fatto lezione di cinese.', en: 'This morning we had Chinese class.' },
          { zh: '他们都很喜欢这个电影。', py: 'Tāmen dōu hěn xǐhuan zhège diànyǐng.', it: 'A tutti loro piace molto questo film.', en: 'They all like this movie very much.' },
        ],
      },
    ],
    mistakeAlert: {
      titleIt: 'Non mettere 都 prima del soggetto e non incollare oggetti dopo 睡觉!',
      titleEn: 'Keep 都 after the subject, and split separable verbs properly!',
      wrongZh: '都我们喜欢看电影。',
      wrongPy: 'Dōu wǒmen xǐhuan kàn diànyǐng.',
      rightZh: '我们都喜欢看电影。',
      rightPy: 'Wǒmen dōu xǐhuan kàn diànyǐng.',
      whyIt:
        'Come 也, anche 都 è un avverbio: non traduce mai "tutti noi" all’inizio della frase, ma sta sempre dopo il soggetto plurale (我们都). Inoltre "nessuno di noi va" è 我们都不去 (都 prima di 不!).',
      whyEn:
        'Like 也, 都 is strictly an adverb placed after the plural subject (我们都). And "none of us" is 都 + 不 (我们都不去).',
    },
    vocab: [
      { zh: '电影', py: 'diànyǐng', it: 'film', en: 'movie' },
      { zh: '喜欢', py: 'xǐhuan', it: 'piacere, amare', en: 'to like' },
      { zh: '都', py: 'dōu', it: 'tutti, entrambi', en: 'all, both' },
      { zh: '上课', py: 'shàngkè', it: 'fare lezione', en: 'to attend class', tipIt: 'Verbo separabile: 上中文课', tipEn: 'Separable verb: 上中文课' },
      { zh: '睡觉', py: 'shuìjiào', it: 'dormire', en: 'to sleep', tipIt: 'Verbo separabile: 睡了一觉', tipEn: 'Separable verb: 睡了一觉' },
      { zh: '衣服', py: 'yīfu', it: 'vestiti', en: 'clothes' },
      { zh: '件', py: 'jiàn', it: 'classificatore capi d’abbigliamento', en: 'measure word for clothes' },
      { zh: '他们', py: 'tāmen', it: 'loro (uomini o misto)', en: 'they (male or mixed)' },
      { zh: '她们', py: 'tāmen', it: 'loro (solo donne)', en: 'they (female only)' },
      { zh: '朋友', py: 'péngyou', it: 'amico', en: 'friend' },
      { zh: '好看', py: 'hǎokàn', it: 'bello, avvincente (film, libro)', en: 'good-looking, interesting (movie/book)' },
    ],
    dialogueTitleIt: 'Raccontare la serata al cinema',
    dialogueTitleEn: 'Talking about a night at the cinema',
    dialogue: [
      { speaker: 'f', nameZh: '安娜', namePy: 'Ānnà', zh: '昨天晚上你做什么了？', py: 'Zuótiān wǎnshang nǐ zuò shénme le?', it: 'Che hai fatto ieri sera?', en: 'What did you do last night?' },
      { speaker: 'm', nameZh: '王明', namePy: 'Wáng Míng', zh: '我和两个朋友看了一个中国电影。', py: 'Wǒ hé liǎng gè péngyou kàn le yí gè Zhōngguó diànyǐng.', it: 'Con due amici ho visto un film cinese.', en: 'I watched a Chinese movie with two friends.' },
      { speaker: 'f', nameZh: '安娜', namePy: 'Ānnà', zh: '那个电影怎么样？你们都喜欢吗？', py: 'Nàge diànyǐng zěnmeyàng? Nǐmen dōu xǐhuan ma?', it: 'Com’era quel film? È piaciuto a tutti voi?', en: 'How was the movie? Did you all like it?' },
      { speaker: 'm', nameZh: '王明', namePy: 'Wáng Míng', zh: '非常好看！我们都很喜欢。今天上午我还上了两个小时汉语课。', py: 'Fēicháng hǎokàn! Wǒmen dōu hěn xǐhuan. Jīntiān shàngwǔ wǒ hái shàng le liǎng gè xiǎoshí Hànyǔ kè.', it: 'Bellissimo! Ci è piaciuto a tutti. Stamattina ho anche fatto due ore di lezione di cinese.', en: 'Super good! We all loved it. This morning I also had two hours of Chinese class.' },
    ],
    cultureTitleIt: 'Tre "loro" con la stessa pronuncia: 他们, 她们, 它们',
    cultureTitleEn: 'Three "they" with one pronunciation: 他们, 她们, 它们',
    cultureBodyIt:
      'All’ascolto tāmen suona identico, ma nello scritto il radicale cambia: 他们 (radicale persona) si usa per uomini o gruppi misti, 她们 (radicale donna 女) solo per donne, e 它们 per animali o cose!',
    cultureBodyEn:
      'All three sound identical ("tāmen"), but differ in writing: 他们 for men/mixed groups, 她们 for women only, and 它们 for animals or objects.',
    quiz: [
      {
        id: 'l14_q1',
        promptIt: 'Dove va collocato 了 per dire "Ho comprato tre libri"?',
        promptEn: 'Where does 了 go in "I bought three books"?',
        options: [
          { zh: '我买了三本书。', py: 'Wǒ mǎi le sān běn shū.' },
          { zh: '我了买三本书。', py: 'Wǒ le mǎi sān běn shū.' },
          { zh: '我买三本了书。', py: 'Wǒ mǎi sān běn le shū.' },
        ],
        correctIndex: 0,
        explanationIt: 'La particella aspettuale 了 va subito dopo il verbo 买 → 买了三本书.',
        explanationEn: 'Aspect particle 了 sits directly after the verb 买 → 买了三本书.',
      },
      {
        id: 'l14_q2',
        promptIt: 'Come si dice "Nessuno di noi beve tè" (tutti non bevono tè)?',
        promptEn: 'How do you say "None of us drink tea"?',
        options: [
          { zh: '都我们不喝茶。', py: 'Dōu wǒmen bù hē chá.' },
          { zh: '我们都不喝茶。', py: 'Wǒmen dōu bù hē chá.' },
          { zh: '我们不都喝茶。', py: 'Wǒmen bù dōu hē chá.' },
        ],
        correctIndex: 1,
        explanationIt: '都 + 不 significa negazione totale ("tutti non..." = nessuno), mentre 不都 significa "non tutti".',
        explanationEn: '都 + 不 means total negation ("none"), whereas 不都 means "not all".',
      },
      {
        id: 'l14_q3',
        promptIt: 'Come si apre correttamente il verbo separabile 上课 per dire "fare lezione di cinese"?',
        promptEn: 'How do you properly split 上课 to say "have Chinese class"?',
        options: [
          { zh: '上课汉语', py: 'shàngkè Hànyǔ' },
          { zh: '上汉语课', py: 'shàng Hànyǔ kè' },
          { zh: '汉语上课', py: 'Hànyǔ shàngkè' },
        ],
        correctIndex: 1,
        explanationIt: 'Essendo 上 (verbo) + 课 (oggetto), la materia 汉语 si inserisce esattamente in mezzo: 上汉语课.',
        explanationEn: 'Since 上 is the verb and 课 is the object, insert 汉语 right between them: 上汉语课.',
      },
    ],
  },

  // =========================================================================
  // LEZIONE 15
  // =========================================================================
  {
    id: 'hsk1_l15',
    number: 15,
    moduleId: 'mod5',
    sceneId: 'airport_gate',
    titleIt: 'Viaggi, Ospitalità e Frasi Coordinate',
    titleEn: 'Travel, Hospitality & Coordinated Sentences',
    subtitleIt: 'Collegare idee con ……，还/也……, parlare di voli, durata del viaggio e ospitalità cinese.',
    subtitleEn: 'Connect ideas with ……，还/也……, talk about flights and travel duration, and master Chinese hospitality.',
    keyPhrase: {
      zh: '我明天坐飞机去北京，下午三点到！',
      py: 'Wǒ míngtiān zuò fēijī qù Běijīng, xiàwǔ sān diǎn dào!',
      it: 'Domani prendo l’aereo per Pechino, arrivo alle tre del pomeriggio!',
      en: "Tomorrow I'm flying to Beijing—I arrive at 3:00 PM!",
    },
    objectivesIt: [
      'Collegare due informazioni sullo stesso soggetto con ……，还 / 也…… ("inoltre / anche")',
      'Esprimere una durata di tempo (es. 九个小时 "nove ore", 三天 "tre giorni")',
      'Usare il vocabolario dei viaggi: 飞机, 火车, 到, 住, 饭店',
      'Comprendere le espressioni tipiche di accoglienza e ospitalità a tavola',
    ],
    objectivesEn: [
      'Link two facts about the same subject with ……，还 / 也…… ("also / in addition")',
      'Express time duration (e.g., 九个小时 "nine hours", 三天 "three days")',
      'Use travel vocabulary: 飞机, 火车, 到, 住, 饭店',
      'Understand warm Chinese hospitality expressions at the dining table',
    ],
    grammarPoints: [
      {
        id: 'l15_g1',
        titleIt: 'Frasi coordinate con ……，还 / 也…… ("e inoltre")',
        titleEn: 'Coordinated Sentences with ……，还 / 也……',
        formulaIt: 'Soggetto + Azione 1，还 / 也 + Azione 2',
        formulaEn: 'Subject + Action 1, 还 / 也 + Action 2',
        explanationIt:
          'In cinese non si usa 和 ("e") per collegare due frasi intere! Per aggiungere una seconda azione o qualità sullo stesso soggetto usa la virgola seguita da 还 ("inoltre / in più") o 也 ("anche") prima del secondo verbo.',
        explanationEn:
          'Never use 和 ("and") to join two full clauses! Instead use a comma followed by 还 ("in addition") or 也 ("also") right before the second verb.',
        blocks: [
          { role: 'subject', zh: '我', py: 'Wǒ', labelIt: 'Soggetto', labelEn: 'Subject' },
          { role: 'verb', zh: '买了水果', py: 'mǎi le shuǐguǒ', labelIt: 'Azione 1', labelEn: 'Clause 1' },
          { role: 'adverb', zh: '还', py: 'hái', labelIt: 'Inoltre', labelEn: 'Also / Plus' },
          { role: 'verb', zh: '买了茶', py: 'mǎi le chá', labelIt: 'Azione 2', labelEn: 'Clause 2' },
        ],
        examples: [
          { zh: '他会说中文，还会写汉字。', py: 'Tā huì shuō Zhōngwén, hái huì xiě Hànzì.', it: 'Sa parlare cinese e sa anche scrivere i caratteri.', en: 'He can speak Chinese, and can also write characters.' },
          { zh: '我去了北京，也去了上海。', py: 'Wǒ qù le Běijīng, yě qù le Shànghǎi.', it: 'Sono andato a Pechino e anche a Shanghai.', en: 'I went to Beijing, and also went to Shanghai.' },
        ],
      },
      {
        id: 'l15_g2',
        titleIt: 'Durata del viaggio (小时) e verbi di viaggio (坐, 到, 住)',
        titleEn: 'Travel Duration (小时) & Travel Verbs (坐, 到, 住)',
        formulaIt: '坐飞机要 + Numero + 个小时 · 几点到 + Luogo · 在 + Luogo + 住',
        formulaEn: '坐飞机要 + Number + 个小时 · 几点到 + Place · 在 + Place + 住',
        explanationIt:
          'Per la durata in ore si usa 小时 con il classificatore 个: 两个小时 (2 ore), 九个小时 (9 ore). Nota la differenza: 两点 sono le 2:00 sull’orologio, 两个小时 sono 2 ore di durata!',
        explanationEn:
          'Hours of duration use 个小时: 两个小时 (two hours). Contrast clock time 两点 (2:00) with duration 两个小时 (two hours)!',
        blocks: [
          { role: 'subject', zh: '坐飞机', py: 'Zuò fēijī', labelIt: 'Viaggio', labelEn: 'Flying' },
          { role: 'verb', zh: '要', py: 'yào', labelIt: 'Richiede', labelEn: 'Takes' },
          { role: 'time', zh: '十个小时', py: 'shí gè xiǎoshí', labelIt: 'Durata', labelEn: 'Duration' },
        ],
        examples: [
          { zh: '明天下午三点我到北京。', py: 'Míngtiān xiàwǔ sān diǎn wǒ dào Běijīng.', it: 'Domani alle tre del pomeriggio arrivo a Pechino.', en: 'Tomorrow at 3 PM I arrive in Beijing.' },
          { zh: '他在北京住三天。', py: 'Tā zài Běijīng zhù sān tiān.', it: 'Alloggia a Pechino per tre giorni.', en: 'He is staying in Beijing for three days.' },
        ],
      },
    ],
    mistakeAlert: {
      titleIt: 'Non collegare due frasi con 和!',
      titleEn: 'Never join two clauses with 和!',
      wrongZh: '我喜欢喝茶和我喜欢喝牛奶。',
      wrongPy: 'Wǒ xǐhuan hē chá hé wǒ xǐhuan hē niúnǎi.',
      rightZh: '我喜欢喝茶，也喜欢喝牛奶。',
      rightPy: 'Wǒ xǐhuan hē chá, yě xǐhuan hē niúnǎi.',
      whyIt:
        '和 collega SOLO sostantivi (茶和牛奶, 爸爸和妈妈). Per unire due verbi o due frasi usa sempre la virgola con 也 o 还!',
      whyEn:
        '和 connects NOUNS only (茶和牛奶). Always connect two clauses or verb phrases using a comma + 也 or 还.',
    },
    vocab: [
      { zh: '飞机', py: 'fēijī', it: 'aereo', en: 'airplane' },
      { zh: '火车', py: 'huǒchē', it: 'treno', en: 'train' },
      { zh: '北京', py: 'Běijīng', it: 'Pechino', en: 'Beijing' },
      { zh: '小时', py: 'xiǎoshí', it: 'ora (durata)', en: 'hour (duration)', tipIt: 'Usa 个: 两个小时', tipEn: 'Use 个: 两个小时' },
      { zh: '到', py: 'dào', it: 'arrivare', en: 'to arrive' },
      { zh: '住', py: 'zhù', it: 'abitare, alloggiare', en: 'to live, stay' },
      { zh: '还', py: 'hái', it: 'inoltre, anche', en: 'also, in addition' },
      { zh: '多', py: 'duō', it: 'di più, tanto', en: 'more, many' },
      { zh: '好玩儿', py: 'hǎowánr', it: 'divertente', en: 'fun, amusing' },
      { zh: '饭店', py: 'fàndiàn', it: 'hotel, ristorante', en: 'hotel, restaurant' },
    ],
    dialogueTitleIt: 'Arrivo a Pechino e cena insieme',
    dialogueTitleEn: 'Arriving in Beijing & dinner together',
    dialogue: [
      { speaker: 'm', nameZh: '大卫', namePy: 'Dàwèi', zh: '我明天坐飞机去北京，要十个小时！', py: 'Wǒ míngtiān zuò fēijī qù Běijīng, yào shí gè xiǎoshí!', it: 'Domani prendo l’aereo per Pechino, ci vogliono dieci ore!', en: "Tomorrow I'm flying to Beijing—it takes ten hours!" },
      { speaker: 'f', nameZh: '安娜', namePy: 'Ānnà', zh: '太好了！你明天几点到北京？我去饭店找你。', py: 'Tài hǎo le! Nǐ míngtiān jǐ diǎn dào Běijīng? Wǒ qù fàndiàn zhǎo nǐ.', it: 'Fantastico! A che ora arrivi domani a Pechino? Vengo a cercarti in hotel.', en: "Awesome! What time do you arrive in Beijing tomorrow? I'll come meet you at the hotel." },
      { speaker: 'm', nameZh: '大卫', namePy: 'Dàwèi', zh: '下午三点到。我住一个星期，想喝中国茶，还想吃北京的饺子！', py: 'Xiàwǔ sān diǎn dào. Wǒ zhù yí gè xīngqī, xiǎng hē Zhōngguó chá, hái xiǎng chī Běijīng de jiǎozi!', it: 'Arrivo alle 15:00. Resto una settimana, voglio bere tè cinese e anche mangiare i ravioli di Pechino!', en: "I arrive at 3 PM. I'm staying a week—I want to drink Chinese tea and also eat Beijing dumplings!" },
      { speaker: 'f', nameZh: '安娜', namePy: 'Ānnà', zh: '太好了！明天饭店见，晚上大家多吃点儿！', py: 'Tài hǎo le! Míngtiān fàndiàn jiàn, wǎnshang dàjiā duō chī diǎnr!', it: 'Fantastico! A domani in hotel, e la sera mangiamo bene tutti insieme!', en: "Awesome! See you tomorrow at the hotel, and let's feast together in the evening!" },
    ],
    cultureTitleIt: 'L’ospitalità cinese a tavola: "大家多吃点儿!"',
    cultureTitleEn: 'Chinese hospitality at the table: "大家多吃点儿!"',
    cultureBodyIt:
      'Se sei ospite in Cina, sentirai spesso dire "多吃点儿！" ("Mangia ancora un po’!"). È il modo più caloroso con cui i padroni di casa dimostrano affetto, insieme al gesto di venirti a trovare in hotel (去饭店找你) e servire sempre più piatti del necessario.',
    cultureBodyEn:
      'Hosts in China warmly encourage guests with "多吃点儿!" ("Please eat more!") and show care by meeting friends at their hotel (去饭店找你) and ordering abundant shared dishes.',
    quiz: [
      {
        id: 'l15_q1',
        promptIt: 'Come colleghi correttamente "Studio cinese e studio anche a scrivere caratteri"?',
        promptEn: 'How do you correctly connect "I study Chinese and also study writing characters"?',
        options: [
          { zh: '我学习汉语和我学习写汉字。', py: 'Wǒ xuéxí Hànyǔ hé wǒ xuéxí xiě Hànzì.' },
          { zh: '我学习汉语，还学习写汉字。', py: 'Wǒ xuéxí Hànyǔ, hái xuéxí xiě Hànzì.' },
          { zh: '我和学习汉语，学习写汉字。', py: 'Wǒ hé xuéxí Hànyǔ, xuéxí xiě Hànzì.' },
        ],
        correctIndex: 1,
        explanationIt: 'Per collegare due frasi con verbi si usa la virgola + 还/也, mai 和.',
        explanationEn: 'Join two verb clauses with a comma + 还/也, never 和.',
      },
      {
        id: 'l15_q2',
        promptIt: 'Quale espressione indica una durata di "due ore" (non le 2:00 sull’orologio)?',
        promptEn: 'Which expression means a duration of "two hours" (not 2:00 o’clock)?',
        options: [
          { zh: '两点', py: 'liǎng diǎn' },
          { zh: '两个小时', py: 'liǎng gè xiǎoshí' },
          { zh: '二小时', py: 'èr xiǎoshí' },
        ],
        correctIndex: 1,
        explanationIt: 'Per la durata si usa 两 + 个 + 小时 → 两个小时; 两点 invece indica l’ora sull’orologio.',
        explanationEn: 'Duration uses 两 + 个 + 小时 (两个小时), whereas 两点 is 2:00 on a clock.',
      },
      {
        id: 'l15_q3',
        promptIt: 'Cosa significa "我明天坐火车去上海"?',
        promptEn: 'What does "我明天坐火车去上海" mean?',
        options: [
          { zh: 'Domani prendo il treno per Shanghai', it: 'viaggio in treno' },
          { zh: 'Domani lavoro a Shanghai', it: 'lavoro' },
          { zh: 'Domani prendo l’aereo per Shanghai', it: 'volo' },
        ],
        correctIndex: 0,
        explanationIt: '坐火车 significa "prendere il treno" e precede sempre la destinazione 去上海.',
        explanationEn: '坐火车 means "to take the train" and comes right before the destination 去上海.',
      },
    ],
  },
];
