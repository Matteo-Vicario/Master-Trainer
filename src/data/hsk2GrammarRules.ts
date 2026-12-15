import type { GrammarRuleCard } from '../types';

export const HSK2_GRAMMAR_RULES_IT: GrammarRuleCard[] = [
  {
    id: 'h2_gr1',
    title: '1. Comparativi con 比 (bǐ) e negazione 没有 (méiyǒu)',
    pattern: 'A + 比 (bǐ) + B + Aggettivo  |  A + 没有 (méiyǒu) + B + Aggettivo',
    summary:
      'Per dire che A è più [aggettivo] di B si usa A 比 B + Aggettivo. Per precisare la differenza si aggiunge un grado DOPO l’aggettivo (一点儿, 得多, 很多) — mai 很 davanti all’aggettivo!',
    watchOut:
      'Errore classico: "他比我很高". Con 比 non si usa 很! Si dice "他比我高" oppure "他比我高得多" (molto più alto).',
    examples: [
      {
        zh: '今天比昨天暖和一点儿。',
        py: 'Jīntiān bǐ zuótiān nuǎnhuo yìdiǎnr.',
        it: 'Oggi fa un po’ più caldo di ieri.',
      },
      {
        zh: '西瓜没有苹果贵。',
        py: 'Xīguā méiyǒu píngguǒ guì.',
        it: 'L’anguria non è cara quanto le mele.',
      },
    ],
  },
  {
    id: 'h2_gr2',
    title: '2. Esperienza passata 过 (guo) vs Stato continuo 着 (zhe)',
    pattern: 'Verbo + 过 (guo, già provato)  |  Verbo + 着 (zhe, stato in corso)',
    summary:
      '过 (guo) dopo il verbo indica un’esperienza vissuta almeno una volta nella vita (si nega con 没 + Verbo + 过). 着 (zhe) indica uno stato che permane nel tempo (porta aperta, vestiti indossati).',
    watchOut:
      'A differenza di 了 (che sparisce con 没), 过 resta sempre anche nella forma negativa: "我没去过北京".',
    examples: [
      {
        zh: '我去过两次上海，但没去过西安。',
        py: 'Wǒ qù guo liǎng cì Shànghǎi, dàn méi qù guo Xī’ān.',
        it: 'Sono stato due volte a Shanghai, ma non sono mai stato a Xi’an.',
      },
      {
        zh: '门开着呢，请进吧。',
        py: 'Mén kāi zhe ne, qǐng jìn ba.',
        it: 'La porta è aperta, prego entra pure.',
      },
    ],
  },
  {
    id: 'h2_gr3',
    title: '3. Complemento di grado con 得 (de)',
    pattern: 'Verbo + 得 (de) + 很 / 非常 / 不 + Aggettivo',
    summary:
      'Per descrivere COME viene svolta un’azione (bene, velocemente, tardi), si collega il verbo all’aggettivo tramite 得 (de). Se il verbo ha un oggetto, si ripete il verbo prima di 得.',
    watchOut:
      'Non dire "他说汉语很好": bisogna ripetere il verbo o anticipare l’oggetto → "他说汉语说得很好" o "他汉语说得很好".',
    examples: [
      {
        zh: '姐姐跑得非常快。',
        py: 'Jiějie pǎo de fēicháng kuài.',
        it: 'Mia sorella maggiore corre velocissimo.',
      },
      {
        zh: '你汉字写得真漂亮！',
        py: 'Nǐ Hànzì xiě de zhēn piàoliang!',
        it: 'Scrivi davvero bene i caratteri cinesi!',
      },
    ],
  },
  {
    id: 'h2_gr4',
    title: '4. Azione in corso con 正在…呢 (zhèngzài…ne)',
    pattern: 'Soggetto + 正在 (zhèngzài) / 在 + Verbo + Oggetto + 呢 (ne)',
    summary:
      '正在 (zhèngzài) esprime un’azione che sta accadendo esattamente in questo momento ("sto proprio..."). Spesso si chiude la frase con la particella 呢 (ne).',
    watchOut:
      'La negazione di 正在 è 没在 (méi zài), mai 不正在.',
    examples: [
      {
        zh: '妈妈正在厨房准备晚饭呢。',
        py: 'Māma zhèngzài chúfáng zhǔnbèi wǎnfàn ne.',
        it: 'La mamma sta preparando la cena in cucina proprio ora.',
      },
      {
        zh: '别说话，弟弟正在考试呢。',
        py: 'Bié shuōhuà, dìdi zhèngzài kǎoshì ne.',
        it: 'Non parlare, il fratellino sta facendo l’esame.',
      },
    ],
  },
  {
    id: 'h2_gr5',
    title: '5. Causa ed effetto: 因为…所以… (yīnwèi…suǒyǐ…)',
    pattern: '因为 (yīnwèi, poiché) + Causa ， 所以 (suǒyǐ, quindi) + Effetto',
    summary:
      'In cinese la coppia 因为…所以… si usa spessissimo insieme nella stessa frase per collegare in modo cristallino la causa e la conseguenza.',
    watchOut:
      'In italiano "perché… quindi…" è ridondante, ma in mandarino HSK 2 usarli in coppia è naturalissimo e molto frequente nelle domande di lettura!',
    examples: [
      {
        zh: '因为生病了，所以我今天没去上班。',
        py: 'Yīnwèi shēngbìng le, suǒyǐ wǒ jīntiān méi qù shàngbān.',
        it: 'Poiché mi sono ammalato, oggi non sono andato al lavoro.',
      },
      {
        zh: '因为外边下雪了，所以路很滑。',
        py: 'Yīnwèi wàibian xiàxuě le, suǒyǐ lù hěn huá.',
        it: 'Siccome fuori ha nevicato, la strada è molto scivolosa.',
      },
    ],
  },
  {
    id: 'h2_gr6',
    title: '6. Concessiva: 虽然…但是… (suīrán…dànshì…)',
    pattern: '虽然 (suīrán, sebbene) + Frase 1 ， 但是 (dànshì, ma) + Frase 2',
    summary:
      'Usata per introdurre un contrasto ("sebbene…, tuttavia…"). Come 因为…所以…, in cinese i due connettori compaiono quasi sempre entrambi.',
    watchOut:
      'Nelle prove di ascolto HSK 2 la risposta corretta si trova quasi sempre nella seconda parte, subito dopo 但是 (dànshì)!',
    examples: [
      {
        zh: '虽然这家饭馆不大，但是菜很好吃。',
        py: 'Suīrán zhè jiā fànguǎn bú dà, dànshì cài hěn hǎochī.',
        it: 'Anche se questo ristorante non è grande, il cibo è buonissimo.',
      },
      {
        zh: '虽然很累，但是他还是坚持跑步。',
        py: 'Suīrán hěn lèi, dànshì tā háishi jiānchí pǎobù.',
        it: 'Nonostante sia stanco, continua comunque a correre.',
      },
    ],
  },
  {
    id: 'h2_gr7',
    title: '7. 就 (jiù, presto/subito) vs 才 (cái, tardi/solo allora)',
    pattern: 'Tempo + 就 (jiù) + Verbo + 了  |  Tempo + 才 (cái) + Verbo (senza 了)',
    summary:
      '就 (jiù) indica che qualcosa accade prima del previsto o molto velocemente; 才 (cái) indica che accade più tardi del previsto o con fatica.',
    watchOut:
      'Trappola d’esame: con 才 riferito a un’azione passata ritardata normalmente NON si mette 了 alla fine della frase ("他九点才来").',
    examples: [
      {
        zh: '我早上六点就起床了。',
        py: 'Wǒ zǎoshang liù diǎn jiù qǐchuáng le.',
        it: 'Stamattina mi sono alzato già alle sei (presto!).',
      },
      {
        zh: '电影八点开始，他八点半才到。',
        py: 'Diànyǐng bā diǎn kāishǐ, tā bā diǎn bàn cái dào.',
        it: 'Il film iniziava alle otto, lui è arrivato solo alle otto e mezza (tardi!).',
      },
    ],
  },
  {
    id: 'h2_gr8',
    title: '8. Distanza con 离 (lí) e direzione con 往 (wǎng)',
    pattern: 'Luogo A + 离 (lí) + Luogo B + 很近 / 很远  |  往 (wǎng) + Direzione + Verbo',
    summary:
      '离 (lí) misura la distanza tra due luoghi o tra due momenti nel tempo. 往 (wǎng) indica la direzione verso cui ci si muove (avanti, sinistra, destra).',
    watchOut:
      'Attenzione all’ordine: non si dice "远离", ma "我家离公司很远" (Casa mia dista molto dall’azienda).',
    examples: [
      {
        zh: '学校离地铁站很近，走五分钟就到。',
        py: 'Xuéxiào lí dìtiězhàn hěn jìn, zǒu wǔ fēnzhōng jiù dào.',
        it: 'La scuola è molto vicina alla metro, si arriva in cinque minuti a piedi.',
      },
      {
        zh: '往前走两百米，再往右拐。',
        py: 'Wǎng qián zǒu liǎngbǎi mǐ, zài wǎng yòu guǎi.',
        it: 'Vai dritto per duecento metri, poi gira a destra.',
      },
    ],
  },
];

export const HSK2_GRAMMAR_RULES_EN: GrammarRuleCard[] = [
  {
    id: 'h2_gr1',
    title: '1. Comparisons with 比 (bǐ) & Negation 没有 (méiyǒu)',
    pattern: 'A + 比 (bǐ) + B + Adjective  |  A + 没有 (méiyǒu) + B + Adjective',
    summary:
      'To say A is more [adj] than B, use A 比 B + Adjective. Add a degree modifier AFTER the adjective (一点儿, 得多, 很多)—never put 很 before the adjective!',
    watchOut:
      'Classic mistake: "他比我很高". Drop 很 with 比! Say "他比我高" or "他比我高得多" (much taller).',
    examples: [
      {
        zh: '今天比昨天暖和一点儿。',
        py: 'Jīntiān bǐ zuótiān nuǎnhuo yìdiǎnr.',
        it: 'Today is a bit warmer than yesterday.',
      },
      {
        zh: '西瓜没有苹果贵。',
        py: 'Xīguā méiyǒu píngguǒ guì.',
        it: 'Watermelon is not as expensive as apples.',
      },
    ],
  },
  {
    id: 'h2_gr2',
    title: '2. Past Experience 过 (guo) vs Ongoing State 着 (zhe)',
    pattern: 'Verb + 过 (guo, ever done)  |  Verb + 着 (zhe, continuous state)',
    summary:
      '过 (guo) after a verb marks a past life experience (negated with 没 + Verb + 过). 着 (zhe) describes an ongoing static state (door standing open, wearing clothes).',
    watchOut:
      'Unlike 了 (which is dropped after 没), 过 ALWAYS stays in the negative: "我没去过北京".',
    examples: [
      {
        zh: '我去过两次上海，但没去过西安。',
        py: 'Wǒ qù guo liǎng cì Shànghǎi, dàn méi qù guo Xī’ān.',
        it: 'I have been to Shanghai twice, but I have never been to Xi’an.',
      },
      {
        zh: '门开着呢，请进吧。',
        py: 'Mén kāi zhe ne, qǐng jìn ba.',
        it: 'The door is open, please come on in.',
      },
    ],
  },
  {
    id: 'h2_gr3',
    title: '3. Degree Complement with 得 (de)',
    pattern: 'Verb + 得 (de) + 很 / 非常 / 不 + Adjective',
    summary:
      'To describe HOW an action is performed (well, fast, late), connect the verb to the adjective with 得 (de). If the verb has an object, repeat the verb or front the object.',
    watchOut:
      'Never say "他说汉语很好": repeat the verb or front the object → "他说汉语说得很好" or "他汉语说得很好".',
    examples: [
      {
        zh: '姐姐跑得非常快。',
        py: 'Jiějie pǎo de fēicháng kuài.',
        it: 'My older sister runs very fast.',
      },
      {
        zh: '你汉字写得真漂亮！',
        py: 'Nǐ Hànzì xiě de zhēn piàoliang!',
        it: 'You write Chinese characters so nicely!',
      },
    ],
  },
  {
    id: 'h2_gr4',
    title: '4. Action in Progress: 正在…呢 (zhèngzài…ne)',
    pattern: 'Subject + 正在 (zhèngzài) / 在 + Verb + Object + 呢 (ne)',
    summary:
      '正在 (zhèngzài) signals an action happening right at this exact moment ("currently doing..."), often paired with final particle 呢 (ne).',
    watchOut:
      'Negate ongoing actions with 没在 (méi zài), never 不正在.',
    examples: [
      {
        zh: '妈妈正在厨房准备晚饭呢。',
        py: 'Māma zhèngzài chúfáng zhǔnbèi wǎnfàn ne.',
        it: 'Mom is preparing dinner in the kitchen right now.',
      },
      {
        zh: '别说话，弟弟正在考试呢。',
        py: 'Bié shuōhuà, dìdi zhèngzài kǎoshì ne.',
        it: 'Don’t talk, little brother is taking an exam.',
      },
    ],
  },
  {
    id: 'h2_gr5',
    title: '5. Cause & Effect: 因为…所以… (yīnwèi…suǒyǐ…)',
    pattern: '因为 (yīnwèi, because) + Cause ， 所以 (suǒyǐ, therefore) + Effect',
    summary:
      'In Mandarin, 因为…所以… are routinely used together in the same sentence to clearly frame cause and consequence.',
    watchOut:
      'While "because… therefore…" is redundant in English, pairing both is completely natural and heavily tested in HSK 2 Reading!',
    examples: [
      {
        zh: '因为生病了，所以我今天没去上班。',
        py: 'Yīnwèi shēngbìng le, suǒyǐ wǒ jīntiān méi qù shàngbān.',
        it: 'Because I got sick, I didn’t go to work today.',
      },
      {
        zh: '因为外边下雪了，所以路很滑。',
        py: 'Yīnwèi wàibian xiàxuě le, suǒyǐ lù hěn huá.',
        it: 'Because it snowed outside, the road is very slippery.',
      },
    ],
  },
  {
    id: 'h2_gr6',
    title: '6. Contrast: 虽然…但是… (suīrán…dànshì…)',
    pattern: '虽然 (suīrán, although) + Clause 1 ， 但是 (dànshì, but) + Clause 2',
    summary:
      'Introduces a contrast ("although…, yet…"). Just like 因为…所以…, both conjunctions typically appear together.',
    watchOut:
      'HSK 2 Listening tip: the speaker’s real conclusion almost always comes right after 但是 (dànshì)!',
    examples: [
      {
        zh: '虽然这家饭馆不大，但是菜很好吃。',
        py: 'Suīrán zhè jiā fànguǎn bú dà, dànshì cài hěn hǎochī.',
        it: 'Although this restaurant is small, the food is delicious.',
      },
      {
        zh: '虽然很累，但是他还是坚持跑步。',
        py: 'Suīrán hěn lèi, dànshì tā háishi jiānchí pǎobù.',
        it: 'Even though he is tired, he still keeps jogging.',
      },
    ],
  },
  {
    id: 'h2_gr7',
    title: '7. 就 (jiù, early/quickly) vs 才 (cái, late/only then)',
    pattern: 'Time + 就 (jiù) + Verb + 了  |  Time + 才 (cái) + Verb (no 了)',
    summary:
      '就 (jiù) shows an event happened earlier or faster than expected; 才 (cái) emphasizes it happened later or took longer than expected.',
    watchOut:
      'Exam trap: sentences with 才 expressing a late past action usually do NOT take 了 at the end ("他九点才来").',
    examples: [
      {
        zh: '我早上六点就起床了。',
        py: 'Wǒ zǎoshang liù diǎn jiù qǐchuáng le.',
        it: 'I got up as early as 6 AM.',
      },
      {
        zh: '电影八点开始，他八点半才到。',
        py: 'Diànyǐng bā diǎn kāishǐ, tā bā diǎn bàn cái dào.',
        it: 'The movie started at 8:00, and he didn’t arrive until 8:30.',
      },
    ],
  },
  {
    id: 'h2_gr8',
    title: '8. Distance with 离 (lí) & Direction with 往 (wǎng)',
    pattern: 'Place A + 离 (lí) + Place B + 很近 / 很远  |  往 (wǎng) + Direction + Verb',
    summary:
      '离 (lí) expresses distance between two places or points in time. 往 (wǎng) indicates the direction of movement (forward, left, right).',
    watchOut:
      'Watch word order: place A + 离 + place B + adjective → "我家离公司很远" (My home is far from the office).',
    examples: [
      {
        zh: '学校离地铁站很近，走五分钟就到。',
        py: 'Xuéxiào lí dìtiězhàn hěn jìn, zǒu wǔ fēnzhōng jiù dào.',
        it: 'The school is very close to the subway station—a 5-minute walk.',
      },
      {
        zh: '往前走两百米，再往右拐。',
        py: 'Wǎng qián zǒu liǎngbǎi mǐ, zài wǎng yòu guǎi.',
        it: 'Walk straight ahead for 200 meters, then turn right.',
      },
    ],
  },
];
