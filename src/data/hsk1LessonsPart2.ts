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
      zh: '我明天上午在学校学习，桌子上有一本词典。',
      py: 'Wǒ míngtiān shàngwǔ zài xuéxiào xuéxí, zhuōzi shàng yǒu yì běn cídiǎn.',
      it: 'Domattina studio a scuola; sul tavolo c’è un dizionario.',
      en: 'Tomorrow morning I will study at school; there is a dictionary on the desk.',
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
          { zh: '他星期天在公园跑步。', py: 'Tā xīngqītiān zài gōngyuán pǎobù.', it: 'La domenica lui corre al parco.', en: 'On Sundays he jogs in the park.' },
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
          { zh: '这是我第一次来北京。', py: 'Zhè shì wǒ dì-yī cì lái Běijīng.', it: 'Questa è la mia prima volta a Pechino.', en: 'This is my first time in Beijing.' },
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
      { zh: '图书馆', py: 'túshūguǎn', it: 'biblioteca', en: 'library' },
      { zh: '书', py: 'shū', it: 'libro', en: 'book' },
      { zh: '本', py: 'běn', it: 'classificatore libri/quaderni', en: 'measure word for books' },
      { zh: '第', py: 'dì', it: 'prefisso ordinale (1°, 2°...)', en: 'ordinal prefix' },
      { zh: '公园', py: 'gōngyuán', it: 'parco', en: 'park' },
      { zh: '看书', py: 'kànshū', it: 'leggere (libri)', en: 'to read books' },
      { zh: '电脑', py: 'diànnǎo', it: 'computer', en: 'computer' },
      { zh: '椅子', py: 'yǐzi', it: 'sedia', en: 'chair' },
    ],
    dialogueTitleIt: 'Programmi per il pomeriggio in biblioteca',
    dialogueTitleEn: 'Afternoon plans at the library',
    dialogue: [
      { speaker: 'm', nameZh: '赵亮', namePy: 'Zhào Liàng', zh: '你明天上午在哪儿学习？', py: 'Nǐ míngtiān shàngwǔ zài nǎr xuéxí?', it: 'Dove studi domattina?', en: 'Where are you studying tomorrow morning?' },
      { speaker: 'f', nameZh: '艾玛', namePy: 'Àimǎ', zh: '我明天上午在学校图书馆看书。', py: 'Wǒ míngtiān shàngwǔ zài xuéxiào túshūguǎn kànshū.', it: 'Domattina leggo nella biblioteca della scuola.', en: 'Tomorrow morning I will read in the school library.' },
      { speaker: 'm', nameZh: '赵亮', namePy: 'Zhào Liàng', zh: '图书馆里有中文词典吗？', py: 'Túshūguǎn lǐ yǒu Zhōngwén cídiǎn ma?', it: 'In biblioteca ci sono dizionari di cinese?', en: 'Are there Chinese dictionaries in the library?' },
      { speaker: 'f', nameZh: '艾玛', namePy: 'Àimǎ', zh: '有，很多！第一层桌子上就有电脑和书。', py: 'Yǒu, hěn duō! Dì-yī céng zhuōzi shàng jiù yǒu diànnǎo hé shū.', it: 'Sì, tantissimi! Al primo piano sui tavoli ci sono computer e libri.', en: 'Yes, lots! On the first floor desks there are computers and books.' },
    ],
    cultureTitleIt: 'Il "piano terra" in Cina è il primo piano (一楼)',
    cultureTitleEn: 'The ground floor in China is the 1st floor (一楼)',
    cultureBodyIt:
      'Attenzione negli ascensori in Cina: quello che in Italia chiamiamo "piano terra" lì è 一楼 / 第一层 (1° piano), mentre il nostro 1° piano corrisponde a 二楼 (2° piano)!',
    cultureBodyEn:
      'Watch out in elevators in China: what Europe calls the ground floor is 一楼 / 第一层 (1st floor), and the next level up is 二楼 (2nd floor).',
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
    subtitleIt: 'Chiedere il prezzo in yuan (块/毛), descrivere con 很/真/太 e chiedere opinioni con 怎么样.',
    subtitleEn: 'Ask prices in RMB (块/毛), use adjectives without 是, and ask opinions with 怎么样.',
    keyPhrase: {
      zh: '这儿的苹果真便宜！一斤六块五。',
      py: 'Zhèr de píngguǒ zhēn piányi! Yì jīn liù kuài wǔ.',
      it: 'Le mele qui sono davvero economiche! 6,50 yuan per mezzo chilo.',
      en: 'The apples here are really cheap! 6.50 yuan per half-kilo.',
    },
    objectivesIt: [
      'Usare gli aggettivi come predicato SENZA il verbo 是 (usando 很, 真, 非常 o 不)',
      'Chiedere e capire i prezzi in RMB: 块/元 (yuan), 毛/角 (decimi), 分 (centesimi)',
      'Usare l’unità di peso cinese 斤 (= 500 grammi)',
      'Chiedere un parere su qualcosa con 怎么样 ("com’è?")',
    ],
    objectivesEn: [
      'Use adjectives directly as predicates WITHOUT 是 (pairing with 很, 真, or 不)',
      'Ask and understand RMB prices: 块/元, 毛/角, 分',
      'Understand the Chinese weight unit 斤 (= 500 grams)',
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
        titleIt: 'Chiedere e leggere i prezzi: 多少钱 e 块/毛',
        titleEn: 'Asking & Reading Prices: 多少钱 & 块/毛',
        formulaIt: 'Oggetto + 多少钱? · Numero + 块 (+ Numero + 毛)',
        formulaEn: 'Item + 多少钱? · Number + 块 (+ Number + 毛)',
        explanationIt:
          'Nel parlato quotidiano "yuan" si dice 块 (kuài) e i decimi 毛 (máo); sui cartellini scritti trovi 元 (yuán) e 角 (jiǎo). Se c’è solo una cifra dopo 块, puoi omettere 毛: 六块五 = 6,50 yuan.',
        explanationEn:
          'In speech use 块 (yuan) and 毛 (tenths); in writing you’ll see 元 and 角. When stating one digit after 块, 毛 is often omitted: 六块五 = ¥6.50.',
        blocks: [
          { role: 'subject', zh: '苹果', py: 'Píngguǒ', labelIt: 'Prodotto', labelEn: 'Item' },
          { role: 'modifier', zh: '一斤', py: 'yì jīn', labelIt: '500g', labelEn: '500g' },
          { role: 'object', zh: '多少钱', py: 'duōshao qián', labelIt: 'Quanto costa?', labelEn: 'How much?' },
        ],
        examples: [
          { zh: '这杯茶十五块钱。', py: 'Zhè bēi chá shíwǔ kuài qián.', it: 'Questa tazza di tè costa 15 yuan.', en: 'This cup of tea costs 15 yuan.' },
          { zh: '苹果两斤十二块。', py: 'Píngguǒ liǎng jīn shí’èr kuài.', it: 'Un chilo (2 jin) di mele costa 12 yuan.', en: 'One kilo (2 jin) of apples is 12 yuan.' },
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
      { zh: '毛', py: 'máo', it: 'decimo di yuan (parlato)', en: '1/10 yuan (spoken)' },
      { zh: '角', py: 'jiǎo', it: 'decimo di yuan (scritto)', en: '1/10 yuan (written)' },
      { zh: '斤', py: 'jīn', it: 'mezzo chilo (500 g)', en: 'half kilogram (500g)' },
      { zh: '真', py: 'zhēn', it: 'davvero', en: 'really, truly' },
      { zh: '怎么样', py: 'zěnmeyàng', it: 'com’è? / che ne dici?', en: 'how is it?' },
    ],
    dialogueTitleIt: 'Al mercato della frutta',
    dialogueTitleEn: 'At the fruit market',
    dialogue: [
      { speaker: 'f', nameZh: '索菲亚', namePy: 'Suǒfēiyà', zh: '你好，请问苹果多少钱一斤？', py: 'Nǐ hǎo, qǐngwèn píngguǒ duōshao qián yì jīn?', it: 'Salve, scusi, quanto costano le mele al mezzo chilo?', en: 'Hello, excuse me, how much are the apples per half-kilo?' },
      { speaker: 'm', nameZh: '老板', namePy: 'Lǎobǎn', zh: '六块五一斤，很甜！', py: 'Liù kuài wǔ yì jīn, hěn tián!', it: 'Sei yuan e mezzo per mezzo chilo, sono dolcissime!', en: '6.50 yuan per jin, very sweet!' },
      { speaker: 'f', nameZh: '索菲亚', namePy: 'Suǒfēiyà', zh: '真便宜！我要两斤。那些香蕉怎么样？', py: 'Zhēn piányi! Wǒ yào liǎng jīn. Nàxiē xiāngjiāo zěnmeyàng?', it: 'Davvero economiche! Ne prendo un chilo (due jin). Come sono quelle banane?', en: 'Really cheap! I’ll take two jin. How are those bananas?' },
      { speaker: 'm', nameZh: '老板', namePy: 'Lǎobǎn', zh: '也很新鲜，五块一斤。一共十八块钱。', py: 'Yě hěn xīnxiān, wǔ kuài yì jīn. Yígòng shíbā kuài qián.', it: 'Freschissime anche loro, 5 yuan al mezzo chilo. In tutto 18 yuan.', en: 'Very fresh too, 5 yuan per jin. 18 yuan altogether.' },
    ],
    cultureTitleIt: 'Al mercato si compra a 斤 (500 g) e si paga col QR',
    cultureTitleEn: 'Market weights in 斤 (500g) & QR payments',
    cultureBodyIt:
      'In Cina frutta, verdura e tè sfuso hanno quasi sempre il prezzo indicato per 斤 (500 grammi), non al chilo! Quindi "两斤" (2 jin) equivale esattamente a 1 chilogrammo. Oggi persino i banchi del mercato espongono un codice QR per pagare in un secondo.',
    cultureBodyEn:
      'Produce in China is priced per 斤 (500g), so 两斤 equals 1 kilogram. Even small street stalls accept instant mobile QR payments.',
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
        promptIt: 'Quanto pesa esattamente "两斤苹果"?',
        promptEn: 'How much does "两斤苹果" weigh?',
        options: [
          { zh: '2 chilogrammi', it: '2000 g' },
          { zh: '1 chilogrammo', it: '2 × 500 g = 1000 g' },
          { zh: 'Mezzo chilo', it: '500 g' },
        ],
        correctIndex: 1,
        explanationIt: '1 斤 equivale a 500 grammi, quindi 两斤 = 1 chilogrammo.',
        explanationEn: 'One 斤 is 500 grams, so 两斤 equals 1 kilogram.',
      },
      {
        id: 'l10_q3',
        promptIt: 'Come chiedi "Com’è questo ristorante?"',
        promptEn: 'How do you ask "How is this restaurant?"',
        options: [
          { zh: '这个饭馆怎么样？', py: 'Zhège fànguǎn zěnmeyàng?' },
          { zh: '这个饭馆几岁？', py: 'Zhège fànguǎn jǐ suì?' },
          { zh: '这个饭馆谁？', py: 'Zhège fànguǎn shéi?' },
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
      zh: '你忙不忙？我在看书呢，下午我要去运动。',
      py: 'Nǐ máng bu máng? Wǒ zài kànshū ne, xiàwǔ wǒ yào qù yùndòng.',
      it: 'Sei occupato? Sto leggendo; nel pomeriggio voglio fare sport.',
      en: 'Are you busy? I am reading right now; this afternoon I am going to exercise.',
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
          { role: 'object', zh: '音乐', py: 'yīnyuè', labelIt: 'Oggetto', labelEn: 'Object' },
          { role: 'particle', zh: '呢', py: 'ne', labelIt: 'Continuità', labelEn: 'Ongoing tone' },
        ],
        examples: [
          { zh: '你在做什么呢？— 我在写作业呢。', py: 'Nǐ zài zuò shénme ne? — Wǒ zài xiě zuòyè ne.', it: 'Che cosa stai facendo? — Sto facendo i compiti.', en: 'What are you doing? — I am doing homework.' },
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
          'Ripetendo il verbo o l’aggettivo con 不 in mezzo (o 没 per 有 → 有没有) ottieni una domanda molto naturale e colloquiale ("Ci vai o no?"). Con 要 esprimi invece una decisione chiara: 我要买票 (Voglio comprare il biglietto).',
        explanationEn:
          'Pairing positive and negative forms (去不去, 有没有) creates a super natural yes/no question—never add 吗 at the end. Use 要 for clear intent or decisions.',
        blocks: [
          { role: 'subject', zh: '你', py: 'Nǐ', labelIt: 'Soggetto', labelEn: 'Subject' },
          { role: 'verb', zh: '去不去', py: 'qù bu qù', labelIt: 'Vai o no?', labelEn: 'Go or not?' },
          { role: 'object', zh: '游泳', py: 'yóuyǒng', labelIt: 'Attività', labelEn: 'Activity' },
        ],
        examples: [
          { zh: '今天你忙不忙？— 不太忙。', py: 'Jīntiān nǐ máng bu máng? — Bú tài máng.', it: 'Sei impegnato oggi? — Non molto.', en: 'Are you busy today? — Not too busy.' },
          { zh: '你明天要不要去打球？', py: 'Nǐ míngtiān yào bu yào qù dǎqiú?', it: 'Domani vuoi andare a giocare a palla?', en: 'Do you want to play ball tomorrow?' },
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
      { zh: '音乐', py: 'yīnyuè', it: 'musica', en: 'music' },
      { zh: '电视', py: 'diànshì', it: 'televisione', en: 'television' },
      { zh: '写', py: 'xiě', it: 'scrivere', en: 'to write' },
      { zh: '作业', py: 'zuòyè', it: 'compiti', en: 'homework' },
    ],
    dialogueTitleIt: 'Una telefonata durante lo studio',
    dialogueTitleEn: 'A quick phone call while studying',
    dialogue: [
      { speaker: 'm', nameZh: '凯文', namePy: 'Kǎiwén', zh: '喂，林娜，你在做什么呢？', py: 'Wéi, Lín Nà, nǐ zài zuò shénme ne?', it: 'Pronto, Lin Na, che stai facendo?', en: 'Hello, Lin Na, what are you doing right now?' },
      { speaker: 'f', nameZh: '林娜', namePy: 'Lín Nà', zh: '我在电脑上写汉语作业呢。你忙不忙？', py: 'Wǒ zài diànnǎo shàng xiě Hànyǔ zuòyè ne. Nǐ máng bu máng?', it: 'Sto scrivendo i compiti di cinese al computer. Sei occupato?', en: 'I am writing Chinese homework on my computer. Are you busy?' },
      { speaker: 'm', nameZh: '凯文', namePy: 'Kǎiwén', zh: '我不忙。下午我要去书店，你去不去？', py: 'Wǒ bù máng. Xiàwǔ wǒ yào qù shūdiàn, nǐ qù bu qù?', it: 'Non sono occupato. Nel pomeriggio vado in libreria, vieni?', en: "I'm not busy. I'm going to the bookstore this afternoon, are you coming?" },
      { speaker: 'f', nameZh: '林娜', namePy: 'Lín Nà', zh: '去！我写完作业就跟你一起去。', py: 'Qù! Wǒ xiěwán zuòyè jiù gēn nǐ yìqǐ qù.', it: 'Sì! Appena finisco i compiti vengo con te.', en: "Yes! As soon as I finish homework I'll go with you." },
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
        promptIt: 'Come dici "Lui sta ascoltando musica adesso"?',
        promptEn: 'How do you say "He is listening to music right now"?',
        options: [
          { zh: '他正在听音乐呢。', py: 'Tā zhèngzài tīng yīnyuè ne.' },
          { zh: '他听正在音乐。', py: 'Tā tīng zhèngzài yīnyuè.' },
          { zh: '他听音乐正在呢。', py: 'Tā tīng yīnyuè zhèngzài ne.' },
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
          'Quando qualcosa cambia rispetto a prima (prima non pioveva, ora piove: 下雨了; prima stavo bene, ora ho il raffreddore: 我感冒了), aggiungi 了 in fondo. Se neghi un fatto passato con 没, TOGLI sempre 了!',
        explanationEn:
          'Use sentence-final 了 whenever a situation changes (下雨了 "it started raining", 我感冒了 "I caught a cold"). When negating past events with 没, always drop 了.',
        blocks: [
          { role: 'time', zh: '昨天', py: 'Zuótiān', labelIt: 'Tempo', labelEn: 'Time' },
          { role: 'verb', zh: '下雪', py: 'xiàxuě', labelIt: 'Fenomeno', labelEn: 'Weather verb' },
          { role: 'particle', zh: '了', py: 'le', labelIt: 'Avvenuto / Cambio', labelEn: 'Change / Happened' },
        ],
        examples: [
          { zh: '外面下雨了，带伞吧。', py: 'Wàimian xiàyǔ le, dài sǎn ba.', it: 'Fuori ha iniziato a piovere, prendi l’ombrello.', en: "It's started raining outside, take an umbrella." },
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
          '太……了 esprime un grado alto o entusiasmo: 太好了 (Fantastico!), 太冷了 (Fa troppo freddo!). Raddoppiare un verbo come 看看 ("dare un’occhiata") o 试试 ("provare un po’") rende l’azione leggera e cortese.',
        explanationEn:
          '太……了 expresses high degree or excitement: 太好了 (Awesome!), 太冷了 (Too cold!). Doubling a verb like 看看 ("have a quick look") makes speech casual and polite.',
        blocks: [
          { role: 'subject', zh: '今天', py: 'Jīntiān', labelIt: 'Oggi', labelEn: 'Today' },
          { role: 'adverb', zh: '太', py: 'tài', labelIt: 'Troppo / Davvero', labelEn: 'Too / So' },
          { role: 'verb', zh: '冷', py: 'lěng', labelIt: 'Aggettivo', labelEn: 'Adjective' },
          { role: 'particle', zh: '了', py: 'le', labelIt: 'Chiusura', labelEn: 'Closer' },
        ],
        examples: [
          { zh: '这件大衣太暖和了！', py: 'Zhè jiàn dàyī tài nuǎnhuo le!', it: 'Questo cappotto è caldissimo!', en: 'This coat is so warm!' },
          { zh: '不舒服就去医院看看吧。', py: 'Bù shūfu jiù qù yīyuàn kànkan ba.', it: 'Se non ti senti bene vai a farti vedere in ospedale.', en: "If you feel unwell, go get checked at the hospital." },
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
      { zh: '身体', py: 'shēntǐ', it: 'corpo, salute', en: 'body, health' },
      { zh: '感冒', py: 'gǎnmào', it: 'avere il raffreddore', en: 'to catch a cold' },
      { zh: '热水', py: 'rèshuǐ', it: 'acqua calda', en: 'hot water' },
      { zh: '看看', py: 'kànkan', it: 'dare un’occhiata / farsi visitare', en: 'have a look / get checked' },
    ],
    dialogueTitleIt: 'Giornata di neve e consigli per la salute',
    dialogueTitleEn: 'Snowy day and health advice',
    dialogue: [
      { speaker: 'f', nameZh: '小美', namePy: 'Xiǎo Měi', zh: '昨天下雪了，今天太冷了！你身体怎么样？', py: 'Zuótiān xiàxuě le, jīntiān tài lěng le! Nǐ shēntǐ zěnmeyàng?', it: 'Ieri ha nevicato, oggi fa troppo freddo! Come stai di salute?', en: "It snowed yesterday, today is so cold! How are you feeling?" },
      { speaker: 'm', nameZh: '马可', namePy: 'Mǎkě', zh: '不太好，我有点儿感冒了。', py: 'Bú tài hǎo, wǒ yǒudiǎnr gǎnmào le.', it: 'Non molto bene, mi è venuto un po’ di raffreddore.', en: 'Not great, I caught a bit of a cold.' },
      { speaker: 'f', nameZh: '小美', namePy: 'Xiǎo Měi', zh: '多喝热水，今天在家好好休息吧！', py: 'Duō hē rèshuǐ, jīntiān zài jiā hǎohāo xiūxi ba!', it: 'Bevi tanta acqua calda e oggi riposati bene a casa!', en: 'Drink lots of hot water and rest well at home today!' },
      { speaker: 'm', nameZh: '马可', namePy: 'Mǎkě', zh: '谢谢你！如果明天还不好，我去医院看看。', py: 'Xièxie nǐ! Rúguǒ míngtiān hái bù hǎo, wǒ qù yīyuàn kànkan.', it: 'Grazie! Se domani non sto ancora meglio, vado a farmi vedere in ospedale.', en: "Thank you! If I'm still not better tomorrow, I'll go get checked at the hospital." },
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
    titleIt: 'Ordinare al Bar e Doppio Oggetto',
    titleEn: 'Ordering Drinks & Double Objects',
    subtitleIt: 'Chiedere il permesso con 可以, usare Verbo + 一下 e ordinare con 给 ("dare a qualcuno qualcosa").',
    subtitleEn: 'Ask permission with 可以, soften requests with Verbo + 一下, and use double objects with 给.',
    keyPhrase: {
      zh: '请问，我可以看一下菜单吗？请给我一杯热茶。',
      py: 'Qǐngwèn, wǒ kěyǐ kàn yíxià càidān ma? Qǐng gěi wǒ yì bēi rèchá.',
      it: 'Scusi, posso dare un’occhiata al menù? Per favore mi dia una tazza di tè caldo.',
      en: 'Excuse me, may I take a look at the menu? Please give me a cup of hot tea.',
    },
    objectivesIt: [
      'Chiedere permesso educatamente con 可以 (e negare un divieto con 不可以 / 不能)',
      'Usare Verbo + 一下 per richieste gentili e veloci (看一下, 问一下, 等一下)',
      'Costruire frasi a doppio oggetto con 给 e 问: Verbo + Persona + Cosa',
      'Ordinare bevande e piatti al bar o al ristorante con naturalezza',
    ],
    objectivesEn: [
      'Ask permission politely with 可以 (and refuse with 不可以 / 不能)',
      'Use Verb + 一下 for polite, brief requests (看一下, 问一下, 等一下)',
      'Build double-object sentences with 给 and 问: Verb + Person + Thing',
      'Order drinks and dishes naturally at a café or restaurant',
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
          { zh: '请等一下，马上就好。', py: 'Qǐng děng yíxià, mǎshàng jiù hǎo.', it: 'Attenda un attimo per favore, è subito pronto.', en: 'Please wait a moment, it will be ready right away.' },
          { zh: '我可以试一下这件衣服吗？', py: 'Wǒ kěyǐ shì yíxià zhè jiàn yīfu ma?', it: 'Posso provare questo capo?', en: 'May I try on this piece of clothing?' },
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
      { zh: '杯', py: 'bēi', it: 'tazza, bicchiere (classificatore)', en: 'cup, glass (measure word)' },
      { zh: '茶', py: 'chá', it: 'tè', en: 'tea' },
      { zh: '咖啡', py: 'kāfēi', it: 'caffè', en: 'coffee' },
      { zh: '水', py: 'shuǐ', it: 'acqua', en: 'water' },
      { zh: '米饭', py: 'mǐfàn', it: 'riso cotto', en: 'cooked rice' },
      { zh: '问', py: 'wèn', it: 'chiedere', en: 'to ask' },
      { zh: '等', py: 'děng', it: 'aspettare', en: 'to wait' },
    ],
    dialogueTitleIt: 'Ordinare in una sala da tè',
    dialogueTitleEn: 'Ordering at a tea house',
    dialogue: [
      { speaker: 'f', nameZh: '服务员', namePy: 'Fúwùyuán', zh: '欢迎光临！请问你们想喝点儿什么？', py: 'Huānyíng guānglín! Qǐngwèn nǐmen xiǎng hē diǎnr shénme?', it: 'Benvenuti! Che cosa desiderate bere?', en: 'Welcome! What would you like to drink?' },
      { speaker: 'm', nameZh: '卢卡', namePy: 'Lúkǎ', zh: '我可以看一下菜单吗？请给我一杯绿茶。', py: 'Wǒ kěyǐ kàn yíxià càidān ma? Qǐng gěi wǒ yì bēi lǜchá.', it: 'Posso dare un’occhiata al menù? Per favore mi porti una tazza di tè verde.', en: 'May I take a look at the menu? Please give me a cup of green tea.' },
      { speaker: 'f', nameZh: '服务员', namePy: 'Fúwùyuán', zh: '好的！还要别的吗？', py: 'Hǎo de! Hái yào biéde ma?', it: 'Perfetto! Desidera altro?', en: 'Sure! Anything else?' },
      { speaker: 'm', nameZh: '卢卡', namePy: 'Lúkǎ', zh: '再给我一杯水吧，谢谢！', py: 'Zài gěi wǒ yì bēi shuǐ ba, xièxie!', it: 'Mi porti anche un bicchiere d’acqua, grazie!', en: 'Also give me a glass of water, thank you!' },
    ],
    cultureTitleIt: 'Il gesto silenzioso del "grazie" per il tè',
    cultureTitleEn: 'The silent finger-tap "thank you" for tea',
    cultureBodyIt:
      'Quando qualcuno in Cina ti versa il tè al ristorante, puoi ringraziarlo senza interrompere la conversazione picchiettando due volte sul tavolo con l’indice e il medio (叩指礼): simboleggia un piccolo inchino di gratitudine!',
    cultureBodyEn:
      'When someone pours tea for you at a Chinese table, tapping two fingers lightly on the table is a classic, graceful gesture meaning "thank you" without interrupting conversation.',
    quiz: [
      {
        id: 'l13_q1',
        promptIt: 'Qual è l’ordine corretto per "Per favore dammi una tazza di caffè"?',
        promptEn: 'What is the right order for "Please give me a cup of coffee"?',
        options: [
          { zh: '请给一杯咖啡我。', py: 'Qǐng gěi yì bēi kāfēi wǒ.' },
          { zh: '请给我一杯咖啡。', py: 'Qǐng gěi wǒ yì bēi kāfēi.' },
          { zh: '请我给一杯咖啡。', py: 'Qǐng wǒ gěi yì bēi kāfēi.' },
        ],
        correctIndex: 1,
        explanationIt: 'Con 给 il doppio oggetto è sempre Persona (我) + Cosa (一杯咖啡).',
        explanationEn: 'With 给, always place Person (我) before Thing (一杯咖啡).',
      },
      {
        id: 'l13_q2',
        promptIt: 'Come dici educatamente "Aspetta un attimo per favore"?',
        promptEn: 'How do you politely say "Please wait a moment"?',
        options: [
          { zh: '请等一下。', py: 'Qǐng děng yíxià.' },
          { zh: '请一下等。', py: 'Qǐng yíxià děng.' },
          { zh: '请等一点。', py: 'Qǐng děng yìdiǎn.' },
        ],
        correctIndex: 0,
        explanationIt: '一下 va sempre subito dopo il verbo: 等一下.',
        explanationEn: '一下 always directly follows the verb: 等一下.',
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
      'Riconoscere i verbi separabili (离合词) come 睡觉, 上课, 吃饭 e inserire parole nel mezzo',
      'Usare l’avverbio 都 ("tutti / entrambi") sempre prima del verbo e capire 都不 vs 不都',
      'Distinguere i pronomi plurali 他们, 她们 e 它们',
    ],
    objectivesEn: [
      'Place aspect particle 了 right AFTER the verb to mark completed actions',
      'Recognize separable verbs (离合词) like 睡觉, 上课, 吃饭 and insert modifiers inside them',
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
        titleIt: 'Verbi separabili (离合词) e l’avverbio 都 ("tutti")',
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
          { role: 'object', zh: '咖啡', py: 'kāfēi', labelIt: 'Oggetto', labelEn: 'Object' },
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
      { zh: '有意思', py: 'yǒuyìsi', it: 'interessante, divertente', en: 'interesting' },
    ],
    dialogueTitleIt: 'Raccontare la serata al cinema',
    dialogueTitleEn: 'Talking about a night at the cinema',
    dialogue: [
      { speaker: 'f', nameZh: '安娜', namePy: 'Ānnà', zh: '昨天晚上你做什么了？', py: 'Zuótiān wǎnshang nǐ zuò shénme le?', it: 'Che hai fatto ieri sera?', en: 'What did you do last night?' },
      { speaker: 'm', nameZh: '王明', namePy: 'Wáng Míng', zh: '我和两个朋友看了一个中国电影。', py: 'Wǒ hé liǎng gè péngyou kàn le yí gè Zhōngguó diànyǐng.', it: 'Con due amici ho visto un film cinese.', en: 'I watched a Chinese movie with two friends.' },
      { speaker: 'f', nameZh: '安娜', namePy: 'Ānnà', zh: '那个电影怎么样？你们都喜欢吗？', py: 'Nàge diànyǐng zěnmeyàng? Nǐmen dōu xǐhuan ma?', it: 'Com’era quel film? È piaciuto a tutti voi?', en: 'How was the movie? Did you all like it?' },
      { speaker: 'm', nameZh: '王明', namePy: 'Wáng Míng', zh: '非常有意思！我们都很喜欢。今天上午我还上了一节汉语课。', py: 'Fēicháng yǒuyìsi! Wǒmen dōu hěn xǐhuan. Jīntiān shàngwǔ wǒ hái shàng le yì jié Hànyǔ kè.', it: 'Interessantissimo! Ci è piaciuto a tutti. Stamattina ho anche fatto una lezione di cinese.', en: 'Super interesting! We all loved it. This morning I also had a Chinese class.' },
    ],
    cultureTitleIt: 'Tre "loro" con la stessa pronuncia: 他们, 她们, 它们',
    cultureTitleEn: 'Three "they" with one pronunciation: 他们, 她们, 它们',
    cultureBodyIt:
      'All’ascolto tāmen suona identico, ma nello scritto il radicale cambia: 他们 (radicale persona 亻) si usa per uomini o gruppi misti, 她们 (radicale donna 女) solo per donne, e 它们 per animali o cose!',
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
          { zh: '汉语上着课', py: 'Hànyǔ shàngzhe kè' },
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
      zh: '我明天坐飞机去北京，大兴机场见！',
      py: 'Wǒ míngtiān zuò fēijī qù Běijīng, Dàxīng jīchǎng jiàn!',
      it: 'Domani prendo l’aereo per Pechino, ci vediamo all’aeroporto di Daxing!',
      en: "Tomorrow I'm flying to Beijing—see you at Daxing Airport!",
    },
    objectivesIt: [
      'Collegare due informazioni sullo stesso soggetto con ……，还 / 也…… ("inoltre / anche")',
      'Esprimere una durata di tempo (es. 九个小时 "nove ore", 三天 "tre giorni")',
      'Usare il vocabolario dei viaggi: 飞机, 机场, 火车站, 接, 住',
      'Comprendere le espressioni tipiche di accoglienza e ospitalità a tavola',
    ],
    objectivesEn: [
      'Link two facts about the same subject with ……，还 / 也…… ("also / in addition")',
      'Express time duration (e.g., 九个小时 "nine hours", 三天 "three days")',
      'Use travel vocabulary: 飞机, 机场, 火车站, 接, 住',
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
          { zh: '他会说英语，还会说汉语。', py: 'Tā huì shuō Yīngyǔ, hái huì shuō Hànyǔ.', it: 'Sa parlare inglese e sa parlare anche cinese.', en: 'He can speak English, and can also speak Chinese.' },
          { zh: '我去了北京，也去了上海。', py: 'Wǒ qù le Běijīng, yě qù le Shànghǎi.', it: 'Sono andato a Pechino e anche a Shanghai.', en: 'I went to Beijing, and also went to Shanghai.' },
        ],
      },
      {
        id: 'l15_g2',
        titleIt: 'Durata del viaggio (小时) e verbi di viaggio (坐, 接, 住)',
        titleEn: 'Travel Duration (小时) & Travel Verbs (坐, 接, 住)',
        formulaIt: '坐飞机要 + Numero + 个小时 · 去机场接 + Persona · 住在 + Luogo',
        formulaEn: '坐飞机要 + Number + 个小时 · 去机场接 + Person · 住在 + Place',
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
          { zh: '明天下午我去机场接你。', py: 'Míngtiān xiàwǔ wǒ qù jīchǎng jiē nǐ.', it: 'Domani pomeriggio vengo a prenderti in aeroporto.', en: "Tomorrow afternoon I'll pick you up at the airport." },
          { zh: '他在北京住三天。', py: 'Tā zài Běijīng zhù sān tiān.', it: 'Alloggia a Pechino per tre giorni.', en: 'He is staying in Beijing for three days.' },
        ],
      },
    ],
    mistakeAlert: {
      titleIt: 'Non collegare due frasi con 和!',
      titleEn: 'Never join two clauses with 和!',
      wrongZh: '我喜欢喝茶和我喜欢喝咖啡。',
      wrongPy: 'Wǒ xǐhuan hē chá hé wǒ xǐhuan hē kāfēi.',
      rightZh: '我喜欢喝茶，也喜欢喝咖啡。',
      rightPy: 'Wǒ xǐhuan hē chá, yě xǐhuan hē kāfēi.',
      whyIt:
        '和 collega SOLO sostantivi (茶和咖啡, 爸爸和妈妈). Per unire due verbi o due frasi usa sempre la virgola con 也 o 还!',
      whyEn:
        '和 connects NOUNS only (茶和咖啡). Always connect two clauses or verb phrases using a comma + 也 or 还.',
    },
    vocab: [
      { zh: '飞机', py: 'fēijī', it: 'aereo', en: 'airplane' },
      { zh: '机场', py: 'jīchǎng', it: 'aeroporto', en: 'airport' },
      { zh: '北京', py: 'Běijīng', it: 'Pechino', en: 'Beijing' },
      { zh: '小时', py: 'xiǎoshí', it: 'ora (durata)', en: 'hour (duration)', tipIt: 'Usa 个: 两个小时', tipEn: 'Use 个: 两个小时' },
      { zh: '接', py: 'jiē', it: 'andare a prendere (qualcuno)', en: 'to pick up (someone)' },
      { zh: '住', py: 'zhù', it: 'abitare, alloggiare', en: 'to live, stay' },
      { zh: '还', py: 'hái', it: 'inoltre, anche', en: 'also, in addition' },
      { zh: '多', py: 'duō', it: 'di più, tanto', en: 'more, many' },
      { zh: '欢迎', py: 'huānyíng', it: 'benvenuto', en: 'welcome' },
      { zh: '火车站', py: 'huǒchēzhàn', it: 'stazione ferroviaria', en: 'train station' },
    ],
    dialogueTitleIt: 'Arrivo a Pechino e accoglienza in aeroporto',
    dialogueTitleEn: 'Arriving in Beijing & airport welcome',
    dialogue: [
      { speaker: 'm', nameZh: '马可', namePy: 'Mǎkě', zh: '我明天坐飞机去北京，要十个小时！', py: 'Wǒ míngtiān zuò fēijī qù Běijīng, yào shí gè xiǎoshí!', it: 'Domani prendo l’aereo per Pechino, ci vogliono dieci ore!', en: "Tomorrow I'm flying to Beijing—it takes ten hours!" },
      { speaker: 'f', nameZh: '陈美', namePy: 'Chén Měi', zh: '欢迎来北京！你几点到？我去大兴机场接你。', py: 'Huānyíng lái Běijīng! Nǐ jǐ diǎn dào? Wǒ qù Dàxīng jīchǎng jiē nǐ.', it: 'Benvenuto a Pechino! A che ora arrivi? Vengo a prenderti all’aeroporto di Daxing.', en: "Welcome to Beijing! What time do you arrive? I'll pick you up at Daxing Airport." },
      { speaker: 'm', nameZh: '马可', namePy: 'Mǎkě', zh: '下午三点到。我住一个星期，想去长城，还想吃北京烤鸭！', py: 'Xiàwǔ sān diǎn dào. Wǒ zhù yí gè xīngqī, xiǎng qù Chángchéng, hái xiǎng chī Běijīng kǎoyā!', it: 'Arrivo alle 15:00. Resto una settimana, voglio visitare la Grande Muraglia e anche mangiare l’anatra alla pechinese!', en: "I arrive at 3 PM. I'm staying a week—I want to visit the Great Wall and also try Peking duck!" },
      { speaker: 'f', nameZh: '陈美', namePy: 'Chén Měi', zh: '太好了！明天大兴机场见，晚上大家多吃点儿！', py: 'Tài hǎo le! Míngtiān Dàxīng jīchǎng jiàn, wǎnshang dàjiā duō chī diǎnr!', it: 'Fantastico! A domani all’aeroporto di Daxing, e la sera mangiamo bene tutti insieme!', en: "Awesome! See you tomorrow at Daxing Airport, and let's feast together in the evening!" },
    ],
    cultureTitleIt: 'L’ospitalità cinese a tavola: "大家多吃点儿!"',
    cultureTitleEn: 'Chinese hospitality at the table: "大家多吃点儿!"',
    cultureBodyIt:
      'Se sei ospite in Cina, sentirai spesso dire "多吃点儿！" ("Mangia ancora un po’!"). È il modo più caloroso con cui i padroni di casa dimostrano affetto, insieme al gesto di venirti a prendere in aeroporto (去机场接你) e servire sempre più piatti del necessario.',
    cultureBodyEn:
      'Hosts in China warmly encourage guests with "多吃点儿!" ("Please eat more!") and show care by picking friends up at the airport (去机场接你) and ordering abundant shared dishes.',
    quiz: [
      {
        id: 'l15_q1',
        promptIt: 'Come colleghi correttamente "Studio cinese e studio anche inglese"?',
        promptEn: 'How do you correctly connect "I study Chinese and also study English"?',
        options: [
          { zh: '我学习汉语和我学习英语。', py: 'Wǒ xuéxí Hànyǔ hé wǒ xuéxí Yīngyǔ.' },
          { zh: '我学习汉语，还学习英语。', py: 'Wǒ xuéxí Hànyǔ, hái xuéxí Yīngyǔ.' },
          { zh: '我和学习汉语，学习英语。', py: 'Wǒ hé xuéxí Hànyǔ, xuéxí Yīngyǔ.' },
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
        promptIt: 'Cosa significa "我去机场接你"?',
        promptEn: 'What does "我去机场接你" mean?',
        options: [
          { zh: 'Vengo a prenderti in aeroporto', it: 'accoglienza' },
          { zh: 'Lavoro in aeroporto con te', it: 'lavoro' },
          { zh: 'Prendo l’aereo insieme a te', it: 'volo' },
        ],
        correctIndex: 0,
        explanationIt: 'Il verbo 接 (jiē) significa "andare a prendere / accogliere qualcuno" in aeroporto o stazione.',
        explanationEn: 'The verb 接 (jiē) means to pick someone up at the airport or station.',
      },
    ],
  },
];
