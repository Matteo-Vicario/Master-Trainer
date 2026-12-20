import type { GrammarRuleCard } from '../types';

export const HSK3_GRAMMAR_RULES_IT: GrammarRuleCard[] = [
  {
    id: 'h3_gr1',
    title: '1. La struttura 把 (bǎ) — manipolazione dell’oggetto',
    pattern: 'Soggetto + 把 + Oggetto definito + Verbo + Risultato / Luogo / 了',
    summary:
      '把 sposta l’oggetto PRIMA del verbo per evidenziare come viene spostato, cambiato o gestito. Il verbo non può mai restare "nudo": richiede sempre un risultato (完, 干净, 好), un luogo (放在桌子上), 一下 o 了.',
    watchOut:
      'Errore tipico: "我把书看" (verbo nudo!). Devi indicare l’esito: "我把书看完了" (ho finito di leggere il libro). Le negazioni 没/别 e i modali 要/能 vanno PRIMA di 把.',
    examples: [
      {
        zh: '请把空调关了吧，房间太冷了。',
        py: 'Qǐng bǎ kōngtiáo guān le ba, fángjiān tài lěng le.',
        it: 'Per favore spegni il condizionatore, la stanza è troppo fredda.',
      },
      {
        zh: '我把护照放进箱子里了。',
        py: 'Wǒ bǎ hùzhào fàng jìn xiāngzi lǐ le.',
        it: 'Ho messo il passaporto dentro la valigia.',
      },
    ],
  },
  {
    id: 'h3_gr2',
    title: '2. La forma passiva con 被 (bèi)',
    pattern: 'Paziente + 被 + (Agente) + Verbo + Risultato / 了',
    summary:
      '被 introduce la frase passiva (spesso per eventi imprevisti o subiti, ma anche neutri). L’agente che compie l’azione può essere omesso: 被 + Verbo + Risultato.',
    watchOut:
      'Anche con 被 il verbo richiede un complemento o 了 (non "我的手机被偷", ma "我的手机被偷走了"). Modali e negazioni (没/别) precedono 被.',
    examples: [
      {
        zh: '蛋糕被弟弟吃完了。',
        py: 'Dàngāo bèi dìdi chīwán le.',
        it: 'La torta è stata finita da mio fratello minore.',
      },
      {
        zh: '我的雨伞被别人拿错了。',
        py: 'Wǒ de yǔsǎn bèi biérén nácuò le.',
        it: 'Il mio ombrello è stato preso per sbaglio da qualcun altro.',
      },
    ],
  },
  {
    id: 'h3_gr3',
    title: '3. 不但…而且… (búdàn…érqiě…) — "non solo… ma anche…"',
    pattern: 'Soggetto + 不但 + A，而且 + B  |  不但 + Sogg1 + A，而且 + Sogg2 + B',
    summary:
      'Collega due qualità o azioni in crescendo. Se il soggetto è lo stesso, sta PRIMA di 不但; se i soggetti sono due diversi, 不但 apre la frase.',
    watchOut:
      'Posizione del soggetto! Stesso soggetto: "他不但聪明，而且很努力。" Soggetti diversi: "不但我喜欢音乐，而且我妹妹也很喜欢。"',
    examples: [
      {
        zh: '这家宾馆不但干净，而且服务非常热情。',
        py: 'Zhè jiā bīnguǎn búdàn gānjìng, érqiě fúwù fēicháng rèqíng.',
        it: 'Questo hotel non è solo pulito, ma il servizio è anche molto caloroso.',
      },
      {
        zh: '她不但会说英语，而且汉语水平也很高。',
        py: 'Tā búdàn huì shuō Yīngyǔ, érqiě Hànyǔ shuǐpíng yě hěn gāo.',
        it: 'Non solo sa parlare inglese, ma ha anche un livello di cinese molto alto.',
      },
    ],
  },
  {
    id: 'h3_gr4',
    title: '4. 除了…以外 (chúle…yǐwài) — "oltre a" vs "tranne"',
    pattern: '除了 + X + (以外)，… 都 (tranne X)  |  除了 + X + (以外)，… 还 / 也 (oltre a X)',
    summary:
      'La stessa struttura ha due significati opposti che dipendono dall’avverbio nella seconda parte: 都 indica esclusione ("tranne"), mentre 还/也 indica inclusione ("oltre a").',
    watchOut:
      'Guarda sempre la seconda proposizione! "除了他以外，大家都去了" = sono andati tutti TRANNE lui. "除了他以外，我也去了" = OLTRE a lui sono andato anch’io.',
    examples: [
      {
        zh: '除了周末以外，我每天都要上班。',
        py: 'Chúle zhōumò yǐwài, wǒ měitiān dōu yào shàngbān.',
        it: 'Tranne nel weekend, devo andare al lavoro tutti i giorni.',
      },
      {
        zh: '除了打网球以外，他还喜欢爬山。',
        py: 'Chúle dǎ wǎngqiú yǐwài, tā hái xǐhuan páshān.',
        it: 'Oltre a giocare a tennis, gli piace anche fare escursioni in montagna.',
      },
    ],
  },
  {
    id: 'h3_gr5',
    title: '5. 只要…就… vs 只有…才… — condizione sufficiente vs necessaria',
    pattern: '只要 (zhǐyào) + A，就 (jiù) + B  |  只有 (zhǐyǒu) + A，才 (cái) + B',
    summary:
      '只要…就… significa "basta che A, allora B" (condizione sufficiente). 只有…才… significa "solo se A, allora B" (condizione unica e indispensabile).',
    watchOut:
      'Le coppie sono rigide all’esame HSK 3! 只要 va SEMPRE con 就; 只有 va SEMPRE con 才. Non scambiarli mai.',
    examples: [
      {
        zh: '只要坚持每天练习，汉语水平就会提高。',
        py: 'Zhǐyào jiānchí měitiān liànxí, Hànyǔ shuǐpíng jiù huì tígāo.',
        it: 'Basta continuare a esercitarsi ogni giorno e il livello di cinese migliorerà.',
      },
      {
        zh: '只有认真复习，才能考出好成绩。',
        py: 'Zhǐyǒu rènzhēn fùxí, cái néng kǎochū hǎo chéngjì.',
        it: 'Solo ripassando seriamente si possono ottenere buoni voti.',
      },
    ],
  },
  {
    id: 'h3_gr6',
    title: '6. 刚 (gāng) vs 刚才 (gāngcái) — "appena" vs "poco fa"',
    pattern: 'Soggetto + 刚 + Verbo  |  刚才 + Soggetto + Verbo  /  Soggetto + 刚才 + Verbo',
    summary:
      '刚 è un avverbio ("appena", relativo al contesto: può riferirsi anche a giorni fa) e sta solo dopo il soggetto. 刚才 è un nome di tempo ("pochi minuti fa") e può stare sia prima sia dopo il soggetto.',
    watchOut:
      'Non puoi dire "刚我吃饭了" (errato!), né "刚才的" è sostituibile con "刚的". Con la negazione si usa 刚才没…, mai 刚没…',
    examples: [
      {
        zh: '刚才谁给你发邮件了？',
        py: 'Gāngcái shéi gěi nǐ fā yóujiàn le?',
        it: 'Chi ti ha mandato un’email poco fa?',
      },
      {
        zh: '我上个月刚搬家，附近还不太熟。',
        py: 'Wǒ shàng gè yuè gāng bānjiā, fùjìn hái bú tài shú.',
        it: 'Mi sono appena trasferito il mese scorso, non conosco ancora bene i dintorni.',
      },
    ],
  },
  {
    id: 'h3_gr7',
    title: '7. 越…越… (yuè…yuè…) e 越来越 (yuèláiyuè)',
    pattern: '越来越 + Agg/Verbo mentale  |  Sogg + 越 + A + 越 + B',
    summary:
      '越来越 indica un cambiamento progressivo nel tempo ("sempre più"). 越 A 越 B lega due crescite proporzionali ("più A, più B").',
    watchOut:
      'Non aggiungere 很 dopo 越来越 o 越! Si dice "天气越来越凉快" (non 越来越很凉快).',
    examples: [
      {
        zh: '雨越下越大，我们还是坐地铁吧。',
        py: 'Yǔ yuè xià yuè dà, wǒmen háishi zuò dìtiě ba.',
        it: 'Piove sempre più forte, prendiamo la metro.',
      },
      {
        zh: '这座城市的发展越来越快了。',
        py: 'Zhè zuò chéngshì de fāzhǎn yuèláiyuè kuài le.',
        it: 'Lo sviluppo di questa città è sempre più rapido.',
      },
    ],
  },
  {
    id: 'h3_gr8',
    title: '8. 一边…一边… (yìbiān…yìbiān…) — azioni simultanee',
    pattern: 'Soggetto + 一边 + Azione 1，一边 + Azione 2',
    summary:
      'Descrive due azioni svolte contemporaneamente dallo stesso soggetto ("mentre fa A, fa anche B").',
    watchOut:
      'Entrambe devono essere azioni dinamiche dello stesso soggetto (non stati statici). Nel parlato informale 一 può cadere: 边走边聊.',
    examples: [
      {
        zh: '他喜欢一边听音乐，一边做作业。',
        py: 'Tā xǐhuan yìbiān tīng yīnyuè, yìbiān zuò zuòyè.',
        it: 'Gli piace fare i compiti mentre ascolta la musica.',
      },
      {
        zh: '我们一边喝茶，一边聊天儿吧。',
        py: 'Wǒmen yìbiān hē chá, yìbiān liáotiānr ba.',
        it: 'Chiacchieriamo mentre beviamo il tè.',
      },
    ],
  },
  {
    id: 'h3_gr9',
    title: '9. 如果…(的话)，就… (rúguǒ…dehuà, jiù…)',
    pattern: '如果 + Ipotesi + (的话)，Soggetto + 就 + Conseguenza',
    summary:
      'Esprime un periodo ipotetico ("se…, allora…"). La particella 的话 alla fine della condizione rende la frase più colloquiale e scorrevole.',
    watchOut:
      '就 deve sempre seguire il soggetto della seconda proposizione: "如果你明天有空的话，我们就去看比赛。".',
    examples: [
      {
        zh: '如果明天不下雨的话，我们就去爬山。',
        py: 'Rúguǒ míngtiān bú xiàyǔ dehuà, wǒmen jiù qù páshān.',
        it: 'Se domani non piove, andiamo in montagna.',
      },
      {
        zh: '如果有不明白的地方，就随时问老师。',
        py: 'Rúguǒ yǒu bù míngbai de dìfang, jiù suíshí wèn lǎoshī.',
        it: 'Se c’è qualcosa che non capisci, chiedi pure all’insegnante.',
      },
    ],
  },
  {
    id: 'h3_gr10',
    title: '10. Sequenza logica: 先…，然后…，最后…',
    pattern: '先 (xiān, prima) …，然后 (ránhòu, poi) …，最后 (zuìhòu, infine) …',
    summary:
      'Struttura essenziale HSK 3 per narrare istruzioni, ricette, viaggi o programmi della giornata in ordine cronologico chiaro.',
    watchOut:
      '先 è un avverbio (dopo il soggetto: 我先刷牙); 然后 e 最后 possono stare anche prima del soggetto.',
    examples: [
      {
        zh: '我们先去银行换钱，然后去超市买东西，最后回家做饭。',
        py: 'Wǒmen xiān qù yínháng huànqián, ránhòu qù chāoshì mǎi dōngxi, zuìhòu huíjiā zuòfàn.',
        it: 'Prima andiamo in banca a cambiare i soldi, poi al supermercato a fare la spesa e infine torniamo a casa a cucinare.',
      },
    ],
  },
  {
    id: 'h3_gr11',
    title: '11. Polisemia chiave: 还 (huán vs hái) & 长 (zhǎng vs cháng)',
    pattern: '还 huán (restituire) vs hái (ancora)  |  长 zhǎng (crescere / capo) vs cháng (lungo)',
    summary:
      'In HSK 3 molti caratteri già noti assumono una seconda lettura e un nuovo significato: riconoscerli dal contesto evita trappole nell’ascolto e nella lettura.',
    watchOut:
      '还书 = huán shū (restituire un libro), 还有 = hái yǒu (avere ancora). 校长 = xiàozhǎng (preside), 头发长 = tóufa cháng (capelli lunghi).',
    examples: [
      {
        zh: '我明天要去图书馆把这本书还了。',
        py: 'Wǒ míngtiān yào qù túshūguǎn bǎ zhè běn shū huán le.',
        it: 'Domani devo andare in biblioteca a restituire questo libro.',
      },
      {
        zh: '一年没见，孩子长得真高啊！',
        py: 'Yì nián méi jiàn, háizi zhǎng de zhēn gāo a!',
        it: 'Non ci vedevamo da un anno, il bambino è cresciuto tantissimo!',
      },
    ],
  },
  {
    id: 'h3_gr12',
    title: '12. Le tre letture di 得: dé / děi / de',
    pattern: 'dé (ottenere/punteggio)  |  děi (dovere/bisogna)  |  de (complemento di grado/possibilità)',
    summary:
      'Un singolo carattere con tre ruoli grammaticali in HSK 3: 得 dé in 得到/得分 ("ottenere/segnare punti"); 得 děi verbo modale ("dovere"); 得 de particella dopo il verbo.',
    watchOut:
      'La negazione di 得 (děi, "dovere") NON è 不得, bensì 不用 (búyòng, "non c’è bisogno di")!',
    examples: [
      {
        zh: '已经七点半了，我得马上出发了。',
        py: 'Yǐjīng qī diǎn bàn le, wǒ děi mǎshàng chūfā le.',
        it: 'Sono già le sette e mezza, devo partire subito.',
      },
      {
        zh: '这场比赛我们班得了第一名。',
        py: 'Zhè chǎng bǐsài wǒmen bān dé le dì-yī míng.',
        it: 'In questa gara la nostra classe ha ottenuto il primo posto.',
      },
    ],
  },
];

export const HSK3_GRAMMAR_RULES_EN: GrammarRuleCard[] = [
  {
    id: 'h3_gr1',
    title: '1. The 把 (bǎ) Disposal Construction',
    pattern: 'Subject + 把 + Definite Object + Verb + Result / Place / 了',
    summary:
      '把 moves the object BEFORE the verb to highlight how it is moved, changed, or dealt with. The verb cannot stand bare — it needs a result (完, 干净, 好), location, 一下, or 了.',
    watchOut:
      'Avoid bare verbs like "我把书看". Say "我把书看完了". Negation (没/别) and modals (要/能) always go BEFORE 把.',
    examples: [
      {
        zh: '请把空调关了吧，房间太冷了。',
        py: 'Qǐng bǎ kōngtiáo guān le ba, fángjiān tài lěng le.',
        it: 'Please turn off the AC, the room is too cold.',
      },
      {
        zh: '我把护照放进箱子里了。',
        py: 'Wǒ bǎ hùzhào fàng jìn xiāngzi lǐ le.',
        it: 'I put my passport inside the suitcase.',
      },
    ],
  },
  {
    id: 'h3_gr2',
    title: '2. Passive Voice with 被 (bèi)',
    pattern: 'Patient + 被 + (Agent) + Verb + Result / 了',
    summary:
      '被 marks passive sentences, often for unexpected or affected outcomes. The agent can be omitted when unknown or unimportant.',
    watchOut:
      'Just like 把, the verb requires a complement or 了. Negation and modals come BEFORE 被.',
    examples: [
      {
        zh: '蛋糕被弟弟吃完了。',
        py: 'Dàngāo bèi dìdi chīwán le.',
        it: 'The cake was finished by my younger brother.',
      },
      {
        zh: '我的雨伞被别人拿错了。',
        py: 'Wǒ de yǔsǎn bèi biérén nácuò le.',
        it: 'My umbrella was taken by mistake by someone else.',
      },
    ],
  },
  {
    id: 'h3_gr3',
    title: '3. 不但…而且… (Not Only… But Also…)',
    pattern: 'Subject + 不但 + A，而且 + B  |  不但 + Subj1 + A，而且 + Subj2 + B',
    summary:
      'Connects two progressive qualities or actions. With one shared subject, place it before 不但; with two different subjects, start with 不但.',
    watchOut:
      'Mind subject placement! Same subject: "他不但聪明，而且很努力." Different subjects: "不但我喜欢音乐，而且我妹妹也很喜欢."',
    examples: [
      {
        zh: '这家宾馆不但干净，而且服务非常热情。',
        py: 'Zhè jiā bīnguǎn búdàn gānjìng, érqiě fúwù fēicháng rèqíng.',
        it: 'This hotel is not only clean, its service is also very warm.',
      },
    ],
  },
  {
    id: 'h3_gr4',
    title: '4. 除了…以外 (Besides vs Except For)',
    pattern: '除了 + X + (以外)，… 都 (except)  |  除了 + X + (以外)，… 还/也 (besides)',
    summary:
      'Look at the second clause: 都 signals exclusion ("except X"), whereas 还 or 也 signals inclusion ("besides X").',
    watchOut:
      '"除了他以外，大家都去了" = everyone went EXCEPT him. "除了他以外，我也去了" = BESIDES him, I also went.',
    examples: [
      {
        zh: '除了周末以外，我每天都要上班。',
        py: 'Chúle zhōumò yǐwài, wǒ měitiān dōu yào shàngbān.',
        it: 'Except on weekends, I have to work every day.',
      },
    ],
  },
  {
    id: 'h3_gr5',
    title: '5. 只要…就… vs 只有…才…',
    pattern: '只要 + A，就 + B (as long as)  |  只有 + A，才 + B (only if)',
    summary:
      '只要…就… states a sufficient condition ("as long as A, then B"). 只有…才… states a sole necessary condition ("only if A, then B").',
    watchOut:
      'Never mix the pairs: 只要 always pairs with 就; 只有 always pairs with 才.',
    examples: [
      {
        zh: '只要坚持每天练习，汉语水平就会提高。',
        py: 'Zhǐyào jiānchí měitiān liànxí, Hànyǔ shuǐpíng jiù huì tígāo.',
        it: 'As long as you keep practicing daily, your Chinese level will improve.',
      },
      {
        zh: '只有认真复习，才能考出好成绩。',
        py: 'Zhǐyǒu rènzhēn fùxí, cái néng kǎochū hǎo chéngjì.',
        it: 'Only by reviewing seriously can you get good grades.',
      },
    ],
  },
  {
    id: 'h3_gr6',
    title: '6. 刚 (gāng) vs 刚才 (gāngcái)',
    pattern: 'Subject + 刚 + Verb  |  刚才 + Subject + Verb',
    summary:
      '刚 is an adverb ("just", relative to the speaker) placed strictly after the subject. 刚才 is a time noun ("a moment ago") that can stand before or after the subject.',
    watchOut:
      'Never start a sentence with 刚 before the subject! And negation uses 刚才没…, never 刚没…',
    examples: [
      {
        zh: '刚才谁给你发邮件了？',
        py: 'Gāngcái shéi gěi nǐ fā yóujiàn le?',
        it: 'Who emailed you just now?',
      },
    ],
  },
  {
    id: 'h3_gr7',
    title: '7. 越…越… & 越来越 (Progressive Change)',
    pattern: '越来越 + Adj  |  Subject + 越 + A + 越 + B',
    summary:
      '越来越 means "more and more". 越 A 越 B expresses proportional change ("the more A, the more B").',
    watchOut:
      'Never add 很 after 越来越 or 越!',
    examples: [
      {
        zh: '雨越下越大，我们还是坐地铁吧。',
        py: 'Yǔ yuè xià yuè dà, wǒmen háishi zuò dìtiě ba.',
        it: 'The rain is getting heavier and heavier; let’s take the subway.',
      },
    ],
  },
  {
    id: 'h3_gr8',
    title: '8. 一边…一边… (Simultaneous Actions)',
    pattern: 'Subject + 一边 + Action 1，一边 + Action 2',
    summary:
      'Shows two ongoing actions performed at the same time by the same subject.',
    watchOut:
      'Both parts must be active verbs performed by the same subject.',
    examples: [
      {
        zh: '我们一边喝茶，一边聊天儿吧。',
        py: 'Wǒmen yìbiān hē chá, yìbiān liáotiānr ba.',
        it: 'Let’s chat while drinking tea.',
      },
    ],
  },
  {
    id: 'h3_gr9',
    title: '9. 如果…(的话)，就… (Conditionals)',
    pattern: '如果 + Condition + (的话)，Subject + 就 + Result',
    summary:
      'Expresses "if…, then…". Adding 的话 at the end of the condition makes it sound natural and idiomatic.',
    watchOut:
      '就 always goes after the subject of the result clause.',
    examples: [
      {
        zh: '如果明天不下雨的话，我们就去爬山。',
        py: 'Rúguǒ míngtiān bú xiàyǔ dehuà, wǒmen jiù qù páshān.',
        it: 'If it doesn’t rain tomorrow, we’ll go hiking.',
      },
    ],
  },
  {
    id: 'h3_gr10',
    title: '10. Sequence: 先…，然后…，最后…',
    pattern: '先 (first) …，然后 (then) …，最后 (finally) …',
    summary:
      'Structures multi-step narratives, itineraries, and instructions clearly.',
    watchOut:
      '先 is an adverb and must follow the subject; 然后 and 最后 can precede the subject.',
    examples: [
      {
        zh: '我们先去银行换钱，然后去超市买东西，最后回家做饭。',
        py: 'Wǒmen xiān qù yínháng huànqián, ránhòu qù chāoshì mǎi dōngxi, zuìhòu huíjiā zuòfàn.',
        it: 'First we’ll exchange money at the bank, then shop at the supermarket, and finally cook at home.',
      },
    ],
  },
  {
    id: 'h3_gr11',
    title: '11. Key Polyphones: 还 (huán/hái) & 长 (zhǎng/cháng)',
    pattern: '还 huán (return) vs hái (still)  |  长 zhǎng (grow/chief) vs cháng (long)',
    summary:
      'HSK 3 introduces new readings for familiar characters. Context determines both tone and meaning.',
    watchOut:
      '还书 = huán shū (return a book), 还有 = hái yǒu (still have). 校长 = xiàozhǎng (principal), 头发长 = cháng (long hair).',
    examples: [
      {
        zh: '我明天要去图书馆把这本书还了。',
        py: 'Wǒ míngtiān yào qù túshūguǎn bǎ zhè běn shū huán le.',
        it: 'Tomorrow I need to return this book to the library.',
      },
    ],
  },
  {
    id: 'h3_gr12',
    title: '12. The Three Readings of 得: dé / děi / de',
    pattern: 'dé (obtain/score)  |  děi (must)  |  de (degree/potential particle)',
    summary:
      'Recognize 得 by position: verb 得到/得分 (dé), modal before verb 得走 (děi), particle after verb 跑得快 (de).',
    watchOut:
      'The negative of 得 (děi, "must") is 不用 (búyòng, "no need to"), never 不得!',
    examples: [
      {
        zh: '已经七点半了，我得马上出发了。',
        py: 'Yǐjīng qī diǎn bàn le, wǒ děi mǎshàng chūfā le.',
        it: 'It’s already 7:30, I must leave right away.',
      },
    ],
  },
];
