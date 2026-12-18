import type { HskkTrackKey } from '../types';

export interface HskkPart1Item {
  id: string;
  num: number;
  zh: string;
  py: string;
  it: string;
  en: string;
}

export interface HskkPart2Item {
  id: string;
  num: number;
  questionZh: string;
  questionPy: string;
  questionIt: string;
  questionEn: string;
  /** Keywords that indicate a relevant spoken response in Mandarin */
  expectedKeywords: string[];
  modelAnswers: {
    zh: string;
    py: string;
    it: string;
    en: string;
  }[];
  tipIt: string;
  tipEn: string;
}

export interface HskkPart3Item {
  id: string;
  num: number;
  promptZh: string;
  promptPy: string;
  promptIt: string;
  promptEn: string;
  prepSeconds: number;
  speakSeconds: number;
  outlineIt: string[];
  outlineEn: string[];
  connectors: { zh: string; py: string; it: string; en: string }[];
  expectedKeywords: string[];
  modelAnswerZh: string;
  modelAnswerPy: string;
  modelAnswerIt: string;
  modelAnswerEn: string;
}

export interface HskkExamTrack {
  key: HskkTrackKey;
  titleIt: string;
  titleEn: string;
  subtitleIt: string;
  subtitleEn: string;
  part1: HskkPart1Item[]; // 15 Listen & Repeat
  part2: HskkPart2Item[]; // 10 Listen & Reply
  part3: HskkPart3Item[]; // 2 Open Questions (>= 5 sentences each)
}

export const HSKK_TRACKS: HskkExamTrack[] = [
  // =========================================================================
  // TEST A — 27 OFFICIAL-FORMAT HSKK ELEMENTARY ITEMS
  // =========================================================================
  {
    key: 'test_a',
    titleIt: 'HSKK Base · Simulazione A',
    titleEn: 'HSKK Elementary · Mock Test A',
    subtitleIt: '27 prove ufficiali · Parte I (15) · Parte II (10) · Parte III (2)',
    subtitleEn: '27 official items · Part I (15) · Part II (10) · Part III (2)',
    part1: [
      { id: 'a_p1_1', num: 1, zh: '今天天气很好。', py: 'Jīntiān tiānqì hěn hǎo.', it: 'Oggi il tempo è molto bello.', en: 'The weather is very nice today.' },
      { id: 'a_p1_2', num: 2, zh: '我很喜欢喝中国茶。', py: 'Wǒ hěn xǐhuan hē Zhōngguó chá.', it: 'Mi piace molto bere il tè cinese.', en: 'I really like drinking Chinese tea.' },
      { id: 'a_p1_3', num: 3, zh: '请问，洗手间在哪里？', py: 'Qǐngwèn, xǐshǒujiān zài nǎlǐ?', it: 'Mi scusi, dov’è il bagno?', en: 'Excuse me, where is the restroom?' },
      { id: 'a_p1_4', num: 4, zh: '明天上午九点我们开会。', py: 'Míngtiān shàngwǔ jiǔ diǎn wǒmen kāihuì.', it: 'Domani mattina alle nove abbiamo una riunione.', en: 'Tomorrow morning at nine we have a meeting.' },
      { id: 'a_p1_5', num: 5, zh: '我每天坐地铁去公司上班。', py: 'Wǒ měitiān zuò dìtiě qù gōngsī shàngbān.', it: 'Ogni giorno prendo la metro per andare al lavoro.', en: 'I take the subway to work every day.' },
      { id: 'a_p1_6', num: 6, zh: '这件白色衣服很漂亮，也不贵。', py: 'Zhè jiàn báisè yīfu hěn piàoliang, yě bù guì.', it: 'Questo vestito bianco è molto bello e non costa molto.', en: 'This white garment is very pretty and not expensive.' },
      { id: 'a_p1_7', num: 7, zh: '我弟弟今年十二岁，正在读小学。', py: 'Wǒ dìdi jīnnián shí’èr suì, zhèngzài dú xiǎoxué.', it: 'Mio fratello minore ha dodici anni e frequenta le elementari.', en: 'My younger brother is twelve and is in primary school.' },
      { id: 'a_p1_8', num: 8, zh: '昨天晚上我和朋友一起去看电影了。', py: 'Zuótiān wǎnshang wǒ hé péngyou yīqǐ qù kàn diànyǐng le.', it: 'Ieri sera sono andato al cinema con un amico.', en: 'Yesterday evening I went to see a movie with a friend.' },
      { id: 'a_p1_9', num: 9, zh: '对不起，我刚才没听见你叫我。', py: 'Duìbuqǐ, wǒ gāngcái méi tīngjiàn nǐ jiào wǒ.', it: 'Scusa, poco fa non ti ho sentito chiamarmi.', en: 'Sorry, I didn’t hear you calling me just now.' },
      { id: 'a_p1_10', num: 10, zh: '医生说多喝热水，多休息就好了。', py: 'Yīshēng shuō duō hē rèshuǐ, duō xiūxi jiù hǎo le.', it: 'Il medico ha detto di bere molta acqua calda e riposare.', en: 'The doctor said drinking hot water and resting will make it better.' },
      { id: 'a_p1_11', num: 11, zh: '下个星期六是妈妈的生日，我要买礼物。', py: 'Xià ge xīngqīliù shì māma de shēngrì, wǒ yào mǎi lǐwù.', it: 'Sabato prossimo è il compleanno della mamma, devo comprare un regalo.', en: 'Next Saturday is Mom’s birthday; I need to buy a gift.' },
      { id: 'a_p1_12', num: 12, zh: '因为外面下雪了，所以今天比昨天冷得多。', py: 'Yīnwèi wàimiàn xiàxuě le, suǒyǐ jīntiān bǐ zuótiān lěng deduō.', it: 'Poiché fuori nevica, oggi fa molto più freddo di ieri.', en: 'Because it is snowing outside, today is much colder than yesterday.' },
      { id: 'a_p1_13', num: 13, zh: '我学习汉语已经一年了，现在能看懂小故事。', py: 'Wǒ xuéxí Hànyǔ yǐjīng yī nián le, xiànzài néng kàndǒng xiǎo gùshi.', it: 'Studio cinese ormai da un anno e ora capisco i mini-racconti.', en: 'I have studied Chinese for a year and can now read short stories.' },
      { id: 'a_p1_14', num: 14, zh: '请你帮我看一下这个汉字怎么读，好吗？', py: 'Qǐng nǐ bāng wǒ kàn yīxià zhège Hànzì zěnme dú, hǎo ma?', it: 'Puoi aiutarmi a vedere come si legge questo carattere, per favore?', en: 'Could you help me check how this Chinese character is pronounced?' },
      { id: 'a_p1_15', num: 15, zh: '虽然跑步有点儿累，但是对身体非常有帮助。', py: 'Suīrán pǎobù yǒudiǎnr lèi, dànshì duì shēntǐ fēicháng yǒu bāngzhù.', it: 'Anche se correre stanca un po’, fa davvero bene alla salute.', en: 'Although jogging is a bit tiring, it is very helpful for health.' },
    ],
    part2: [
      {
        id: 'a_p2_1',
        num: 16,
        questionZh: '你早上一般几点起床？',
        questionPy: 'Nǐ zǎoshang yībān jǐ diǎn qǐchuáng?',
        questionIt: 'Di solito a che ora ti alzi la mattina?',
        questionEn: 'What time do you usually get up in the morning?',
        expectedKeywords: ['点', '起床', '早上', '七', '八', '六', '半'],
        modelAnswers: [
          { zh: '我早上一般七点起床。', py: 'Wǒ zǎoshang yībān qī diǎn qǐchuáng.', it: 'Di solito mi alzo alle sette di mattina.', en: 'I usually get up at seven in the morning.' },
          { zh: '我一般七点半起床，周末八点起床。', py: 'Wǒ yībān qī diǎn bàn qǐchuáng, zhōumò bā diǎn qǐchuáng.', it: 'Di solito mi alzo alle 7:30, nel weekend alle 8.', en: 'Usually at 7:30, and at 8 on weekends.' },
        ],
        tipIt: 'Riutilizza la struttura della domanda sostituendo «几点» con l’orario (es. 七点 / 七点半).',
        tipEn: 'Reuse the question frame and swap 几点 with a time (e.g., 七点 / 七点半).',
      },
      {
        id: 'a_p2_2',
        num: 17,
        questionZh: '你最喜欢吃什么水果？',
        questionPy: 'Nǐ zuì xǐhuan chī shénme shuǐguǒ?',
        questionIt: 'Quale frutto preferisci mangiare?',
        questionEn: 'What fruit do you like eating best?',
        expectedKeywords: ['喜欢', '苹果', '西瓜', '水果', '吃'],
        modelAnswers: [
          { zh: '我最喜欢吃苹果，因为苹果很甜。', py: 'Wǒ zuì xǐhuan chī píngguǒ, yīnwèi píngguǒ hěn tián.', it: 'Preferisco mangiare le mele perché sono dolci.', en: 'I like eating apples best because they are sweet.' },
          { zh: '我最喜欢吃西瓜和苹果。', py: 'Wǒ zuì xǐhuan chī xīguā hé píngguǒ.', it: 'Preferisco mangiare anguria e mele.', en: 'I like eating watermelon and apples best.' },
        ],
        tipIt: 'Nomina almeno un frutto HSK 1–2 (苹果, 西瓜) e aggiungi un motivo breve con 因为.',
        tipEn: 'Name an HSK 1–2 fruit (苹果, 西瓜) and add a short reason with 因为.',
      },
      {
        id: 'a_p2_3',
        num: 18,
        questionZh: '你家里有几口人？',
        questionPy: 'Nǐ jiālǐ yǒu jǐ kǒu rén?',
        questionIt: 'Quante persone ci sono nella tua famiglia?',
        questionEn: 'How many people are in your family?',
        expectedKeywords: ['家', '有', '口', '人', '爸爸', '妈妈'],
        modelAnswers: [
          { zh: '我家里有四口人：爸爸、妈妈、姐姐和我。', py: 'Wǒ jiālǐ yǒu sì kǒu rén: bàba, māma, jiějie hé wǒ.', it: 'Nella mia famiglia siamo in quattro: papà, mamma, sorella maggiore e io.', en: 'There are four people in my family: dad, mom, older sister, and me.' },
          { zh: '我家有三口人，爸爸、妈妈和我。', py: 'Wǒ jiā yǒu sān kǒu rén, bàba, māma hé wǒ.', it: 'Siamo in tre: papà, mamma e io.', en: 'There are three of us: dad, mom, and me.' },
        ],
        tipIt: 'Usa «我家有 + numero + 口人» ed elenca 2–3 familiari.',
        tipEn: 'Use "我家有 + number + 口人" and list family members.',
      },
      {
        id: 'a_p2_4',
        num: 19,
        questionZh: '你平时怎么去上班或者去学校？',
        questionPy: 'Nǐ píngshí zěnme qù shàngbān huòzhě qù xuéxiào?',
        questionIt: 'Di solito come vai al lavoro o a scuola?',
        questionEn: 'How do you usually commute to work or school?',
        expectedKeywords: ['坐', '地铁', '公交车', '开车', '走路', '自行车', '去'],
        modelAnswers: [
          { zh: '我平时坐地铁去公司，大概二十分钟。', py: 'Wǒ píngshí zuò dìtiě qù gōngsī, dàgài èrshí fēnzhōng.', it: 'Di solito prendo la metro per andare in azienda, circa venti minuti.', en: 'I usually take the subway to work, about twenty minutes.' },
          { zh: '我每天骑自行车去学校，很方便。', py: 'Wǒ měitiān qí zìxíngchē qù xuéxiào, hěn fāngbiàn.', it: 'Ogni giorno vado a scuola in bicicletta, è comodissimo.', en: 'I ride a bike to school every day, very convenient.' },
        ],
        tipIt: 'Ricorda i verbi di trasporto: 坐地铁 / 坐公交车 / 开车 / 骑自行车 / 走路.',
        tipEn: 'Use transport verbs: 坐地铁 / 坐公交车 / 开车 / 骑自行车 / 走路.',
      },
      {
        id: 'a_p2_5',
        num: 20,
        questionZh: '今天天气怎么样？',
        questionPy: 'Jīntiān tiānqì zěnmeyàng?',
        questionIt: 'Com’è il tempo oggi?',
        questionEn: 'How is the weather today?',
        expectedKeywords: ['今天', '天气', '好', '冷', '热', '下雨', '晴'],
        modelAnswers: [
          { zh: '今天天气很好，不冷也不热。', py: 'Jīntiān tiānqì hěn hǎo, bù lěng yě bù rè.', it: 'Oggi il tempo è bellissimo, né freddo né caldo.', en: 'Today the weather is very nice, neither cold nor hot.' },
          { zh: '今天有点儿冷，下午可能会下雨。', py: 'Jīntiān yǒudiǎnr lěng, xiàwǔ kěnéng huì xiàyǔ.', it: 'Oggi fa un po’ freddo e nel pomeriggio potrebbe piovere.', en: 'Today is a bit cold and it might rain this afternoon.' },
        ],
        tipIt: 'La formula «不冷也不热» è facilissima e sempre elegante all’HSKK.',
        tipEn: 'The phrase "不冷也不热" (neither cold nor hot) works great in HSKK.',
      },
      {
        id: 'a_p2_6',
        num: 21,
        questionZh: '周末你喜欢做什么？',
        questionPy: 'Zhōumò nǐ xǐhuan zuò shénme?',
        questionIt: 'Cosa ti piace fare nel weekend?',
        questionEn: 'What do you like doing on weekends?',
        expectedKeywords: ['周末', '喜欢', '看', '电影', '书', '朋友', '跑步', '运动', '休息'],
        modelAnswers: [
          { zh: '周末我喜欢在家看书，或者和朋友去公园跑步。', py: 'Zhōumò wǒ xǐhuan zài jiā kànshū, huòzhě hé péngyou qù gōngyuán pǎobù.', it: 'Nel weekend mi piace leggere a casa oppure andare a correre al parco con gli amici.', en: 'On weekends I like reading at home or jogging at the park with friends.' },
          { zh: '周末我喜欢看电影和做饭。', py: 'Zhōumò wǒ xǐhuan kàn diànyǐng hé zuòfàn.', it: 'Nel weekend mi piace guardare film e cucinare.', en: 'On weekends I like watching movies and cooking.' },
        ],
        tipIt: 'Cita 2 attività collegandole con «和» o «或者» per una risposta completa.',
        tipEn: 'Mention 2 activities joined with 和 or 或者 for a solid reply.',
      },
      {
        id: 'a_p2_7',
        num: 22,
        questionZh: '你喜欢喝咖啡还是喝茶？为什么？',
        questionPy: 'Nǐ xǐhuan hē kāfēi háishi hē chá? Wèishénme?',
        questionIt: 'Preferisci bere caffè o tè? Perché?',
        questionEn: 'Do you prefer drinking coffee or tea? Why?',
        expectedKeywords: ['喜欢', '咖啡', '茶', '因为', '好喝', '健康'],
        modelAnswers: [
          { zh: '我更喜欢喝茶，因为喝茶对身体很好。', py: 'Wǒ gèng xǐhuan hē chá, yīnwèi hē chá duì shēntǐ hěn hǎo.', it: 'Preferisco il tè, perché fa molto bene alla salute.', en: 'I prefer tea because drinking tea is very good for health.' },
          { zh: '我喜欢喝咖啡，因为早上喝咖啡让我不累。', py: 'Wǒ xǐhuan hē kāfēi, yīnwèi zǎoshang hē kāfēi ràng wǒ bù lèi.', it: 'Mi piace il caffè perché la mattina mi aiuta a non essere stanco.', en: 'I like coffee because having it in the morning keeps me awake.' },
        ],
        tipIt: 'Rispondi sempre a ENTRAMBE le parti: scelta (茶/咖啡) + motivo (因为…).',
        tipEn: 'Always answer BOTH parts: your choice (茶/咖啡) + reason (因为…).',
      },
      {
        id: 'a_p2_8',
        num: 23,
        questionZh: '你觉得学习汉语难不难？',
        questionPy: 'Nǐ juéde xuéxí Hànyǔ nán bù nán?',
        questionIt: 'Secondo te studiare cinese è difficile?',
        questionEn: 'Do you think studying Chinese is difficult?',
        expectedKeywords: ['觉得', '汉语', '难', '不难', '汉字', '发音', '有意思'],
        modelAnswers: [
          { zh: '我觉得汉字有点儿难，但是汉语很有意思。', py: 'Wǒ juéde Hànzì yǒudiǎnr nán, dànshì Hànyǔ hěn yǒuyìsi.', it: 'Penso che i caratteri siano un po’ difficili, ma il cinese è molto interessante.', en: 'I think characters are a bit hard, yet Chinese is very interesting.' },
          { zh: '刚开始觉得很难，现在每天练习就不太难了。', py: 'Gāng kāishǐ juéde hěn nán, xiànzài měitiān liànxí jiù bù tài nán le.', it: 'All’inizio sembrava difficile, ora esercitandomi ogni giorno non è più così difficile.', en: 'At first it felt hard, now with daily practice it isn’t too hard.' },
        ],
        tipIt: 'La coppia «虽然有点儿难，但是很有意思» fa sempre ottima impressione.',
        tipEn: 'The pair "虽然有点儿难，但是很有意思" always scores well.',
      },
      {
        id: 'a_p2_9',
        num: 24,
        questionZh: '你去过中国吗？想去哪个城市？',
        questionPy: 'Nǐ qùguo Zhōngguó ma? Xiǎng qù nǎge chéngshì?',
        questionIt: 'Sei mai stato in Cina? Quale città vorresti visitare?',
        questionEn: 'Have you been to China? Which city would you like to visit?',
        expectedKeywords: ['去过', '没去过', '北京', '上海', '中国', '想去'],
        modelAnswers: [
          { zh: '我还没去过中国，我很想去北京和上海旅游。', py: 'Wǒ hái méi qùguo Zhōngguó, wǒ hěn xiǎng qù Běijīng hé Shànghǎi lǚyóu.', it: 'Non sono ancora stato in Cina, vorrei tanto visitare Pechino e Shanghai.', en: 'I haven’t been to China yet; I really want to travel to Beijing and Shanghai.' },
          { zh: '我去过北京，下次想去上海看看。', py: 'Wǒ qùguo Běijīng, xiàcì xiǎng qù Shànghǎi kànkan.', it: 'Sono stato a Pechino, la prossima volta vorrei vedere Shanghai.', en: 'I have been to Beijing; next time I want to visit Shanghai.' },
        ],
        tipIt: 'Usa «去过» (ci sono stato) oppure «没去过» (non ci sono mai stato) + 北京/上海.',
        tipEn: 'Use 去过 (have been) or 没去过 (haven’t been) + 北京/上海.',
      },
      {
        id: 'a_p2_10',
        num: 25,
        questionZh: '昨天晚上你做了什么？',
        questionPy: 'Zuótiān wǎnshang nǐ zuò le shénme?',
        questionIt: 'Cosa hai fatto ieri sera?',
        questionEn: 'What did you do yesterday evening?',
        expectedKeywords: ['昨天', '晚上', '吃', '看', '学习', '睡觉', '了'],
        modelAnswers: [
          { zh: '昨天晚上我在家做了晚饭，然后学习了半个小时汉语。', py: 'Zuótiān wǎnshang wǒ zài jiā zuò le wǎnfàn, ránhòu xuéxí le bàn ge xiǎoshí Hànyǔ.', it: 'Ieri sera ho preparato la cena a casa e poi ho studiato cinese per mezz’ora.', en: 'Yesterday evening I cooked dinner at home and then studied Chinese for half an hour.' },
          { zh: '昨天晚上我和家人吃了饭，十点半睡觉了。', py: 'Zuótiān wǎnshang wǒ hé jiārén chī le fàn, shí diǎn bàn shuìjiào le.', it: 'Ieri sera ho cenato con la famiglia e alle 10:30 sono andato a dormire.', en: 'Yesterday evening I had dinner with family and went to bed at 10:30.' },
        ],
        tipIt: 'Non dimenticare la particella «了» per azioni concluse nel passato!',
        tipEn: 'Don’t forget 了 for completed past actions!',
      },
    ],
    part3: [
      {
        id: 'a_p3_1',
        num: 26,
        promptZh: '请介绍一下你的好朋友。',
        promptPy: 'Qǐng jièshào yīxià nǐ de hǎo péngyou.',
        promptIt: 'Presenta il tuo migliore amico / la tua migliore amica (almeno 5 frasi).',
        promptEn: 'Please introduce a good friend of yours (at least 5 sentences).',
        prepSeconds: 180,
        speakSeconds: 75,
        outlineIt: [
          '1. Chi è e come si chiama (我有一个好朋友，他/她叫…).',
          '2. Età, lavoro o studio (他今年…岁，是学生/老师/在公司工作).',
          '3. Carattere o aspetto (他很高，也很热情/聪明).',
          '4. Cosa gli/le piace fare (他最喜欢打篮球/看书/旅游).',
          '5. Cosa fate insieme nel weekend (周末我们常常一起吃饭、看电影).',
        ],
        outlineEn: [
          '1. Who they are & their name (我有一个好朋友，他/她叫…).',
          '2. Age, study, or job (今年…岁，在公司工作).',
          '3. Personality or traits (很高，也很热情/聪明).',
          '4. Hobbies (最喜欢运动/看书/旅游).',
          '5. What you do together on weekends (周末我们常常一起…).',
        ],
        connectors: [
          { zh: '首先', py: 'shǒuxiān', it: 'prima di tutto', en: 'first of all' },
          { zh: '而且', py: 'érqiě', it: 'inoltre', en: 'moreover' },
          { zh: '因为…所以…', py: 'yīnwèi… suǒyǐ…', it: 'poiché… quindi…', en: 'because… so…' },
          { zh: '周末我们常常…', py: 'zhōumò wǒmen chángcháng…', it: 'nel weekend spesso…', en: 'on weekends we often…' },
        ],
        expectedKeywords: ['朋友', '叫', '岁', '喜欢', '一起', '周末', '很'],
        modelAnswerZh:
          '我有一个非常好的朋友，他叫李明。他今年二十五岁，现在在一家公司工作。他很高，性格也很快乐，常常帮助别人。他平时最喜欢运动和看电影，特别是踢足球。周末的时候，我们常常一起去公园跑步，或者去饭馆吃中国菜。我很开心有这样的好朋友。',
        modelAnswerPy:
          'Wǒ yǒu yī ge fēicháng hǎo de péngyou, tā jiào Lǐ Míng. Tā jīnnián èrshíwǔ suì, xiànzài zài yī jiā gōngsī gōngzuò. Tā hěn gāo, xìnggé yě hěn kuàilè, chángcháng bāngzhù biérén. Tā píngshí zuì xǐhuan yùndòng hé kàn diànyǐng, tèbié shì tī zúqiú. Zhōumò de shíhou, wǒmen chángcháng yīqǐ qù gōngyuán pǎobù, huòzhě qù fànguǎn chī Zhōngguócài. Wǒ hěn kāixīn yǒu zhèyàng de hǎo péngyou.',
        modelAnswerIt:
          'Ho un ottimo amico che si chiama Li Ming. Ha venticinque anni e lavora in un’azienda. È alto, ha un carattere allegro e aiuta spesso gli altri. Nel tempo libero ama fare sport e guardare film, soprattutto giocare a calcio. Nel weekend andiamo spesso a correre al parco insieme o ceniamo al ristorante cinese. Sono molto felice di avere un amico così.',
        modelAnswerEn:
          'I have a very good friend named Li Ming. He is twenty-five and works at a company. He is tall, cheerful, and often helps others. He loves sports and watching movies, especially playing soccer. On weekends we often jog at the park together or eat Chinese food at a restaurant. I am very happy to have such a good friend.',
      },
      {
        id: 'a_p3_2',
        num: 27,
        promptZh: '你平时喜欢做什么运动？为什么？',
        promptPy: 'Nǐ píngshí xǐhuan zuò shénme yùndòng? Wèishénme?',
        promptIt: 'Quale sport ti piace fare di solito e perché? (almeno 5 frasi).',
        promptEn: 'What sport/exercise do you usually like doing and why? (at least 5 sentences).',
        prepSeconds: 180,
        speakSeconds: 75,
        outlineIt: [
          '1. Lo sport preferito (我平时最喜欢跑步/游泳/打篮球).',
          '2. Quando e quanto spesso (每个星期三次 / 早上七点).',
          '3. Dove e con chi (在公园 / 和朋友一起).',
          '4. Motivo 1: fa bene alla salute (因为运动对身体很好).',
          '5. Motivo 2: riduce la stanchezza e mette buon umore (跑完步我非常开心).',
        ],
        outlineEn: [
          '1. Favorite sport (我平时最喜欢跑步/游泳/打篮球).',
          '2. Frequency & time (每个星期三次 / 早上七点).',
          '3. Where & with whom (在公园 / 和朋友一起).',
          '4. Reason 1: good for health (因为运动对身体很好).',
          '5. Reason 2: boosts mood & energy (运动以后非常开心).',
        ],
        connectors: [
          { zh: '平时', py: 'píngshí', it: 'di solito', en: 'usually' },
          { zh: '每个星期', py: 'měi ge xīngqī', it: 'ogni settimana', en: 'every week' },
          { zh: '虽然…但是…', py: 'suīrán… dànshì…', it: 'anche se… ma…', en: 'although… but…' },
          { zh: '对身体很好', py: 'duì shēntǐ hěn hǎo', it: 'fa bene alla salute', en: 'good for health' },
        ],
        expectedKeywords: ['运动', '喜欢', '跑步', '游泳', '身体', '公园', '因为', '开心'],
        modelAnswerZh:
          '我平时最喜欢的运动是跑步。因为我家离公园很近，所以我每个星期去公园跑三次步。我一般早上七点起床，穿好运动鞋就出门，每次跑半个小时。虽然有时候跑完会有点儿累，但是我觉得跑步对身体非常好。而且在公园跑步的时候可以听音乐，让我一天都很快乐。',
        modelAnswerPy:
          'Wǒ píngshí zuì xǐhuan de yùndòng shì pǎobù. Yīnwèi wǒ jiā lí gōngyuán hěn jìn, suǒyǐ wǒ měi ge xīngqī qù gōngyuán pǎo sāncì bù. Wǒ yībān zǎoshang qī diǎn qǐchuáng, chuān hǎo yùndòngxié jiù chūmén, měicì pǎo bàn ge xiǎoshí. Suīrán yǒushíhou pǎowán huì yǒudiǎnr lèi, dànshì wǒ juéde pǎobù duì shēntǐ fēicháng hǎo. Érqiě zài gōngyuán pǎobù de shíhou kěyǐ tīng yīnyuè, ràng wǒ yītiān dōu hěn kuàilè.',
        modelAnswerIt:
          'Lo sport che preferisco di solito è la corsa. Poiché casa mia è vicina al parco, vado a correre al parco tre volte a settimana. Di solito mi alzo alle sette, metto le scarpe da ginnastica ed esco, correndo per mezz’ora ogni volta. Anche se a volte sono un po’ stanco dopo aver corso, credo che faccia benissimo alla salute. Inoltre correndo al parco posso ascoltare musica e sentirmi felice tutto il giorno.',
        modelAnswerEn:
          'My favorite exercise is usually jogging. Because my home is close to a park, I go jogging there three times a week. I usually get up at seven, put on my sneakers, and run for half an hour each time. Although I feel a bit tired afterward sometimes, I think jogging is great for health. Plus I can listen to music in the park, which keeps me happy all day.',
      },
    ],
  },

  // =========================================================================
  // TEST B — 27 OFFICIAL-FORMAT HSKK ELEMENTARY ITEMS (SECOND FULL TRACK)
  // =========================================================================
  {
    key: 'test_b',
    titleIt: 'HSKK Base · Simulazione B',
    titleEn: 'HSKK Elementary · Mock Test B',
    subtitleIt: '27 prove ufficiali · Nuova traccia su viaggi, studio e vita quotidiana',
    subtitleEn: '27 official items · Second full track on travel, study & daily life',
    part1: [
      { id: 'b_p1_1', num: 1, zh: '请问，你贵姓？', py: 'Qǐngwèn, nǐ guìxìng?', it: 'Mi scusi, qual è il Suo cognome?', en: 'Excuse me, what is your surname?' },
      { id: 'b_p1_2', num: 2, zh: '桌子上有一杯热咖啡。', py: 'Zhuōzi shàng yǒu yī bēi rè kāfēi.', it: 'Sul tavolo c’è una tazza di caffè caldo.', en: 'There is a cup of hot coffee on the table.' },
      { id: 'b_p1_3', num: 3, zh: '我妹妹很喜欢画画儿和唱歌。', py: 'Wǒ mèimei hěn xǐhuan huàhuàr hé chànggē.', it: 'A mia sorella minore piace molto disegnare e cantare.', en: 'My younger sister loves drawing and singing.' },
      { id: 'b_p1_4', num: 4, zh: '现在是下午三点一刻。', py: 'Xiànzài shì xiàwǔ sān diǎn yīkè.', it: 'Adesso sono le tre e un quarto del pomeriggio.', en: 'It is now 3:15 in the afternoon.' },
      { id: 'b_p1_5', num: 5, zh: '火车站离这家酒店非常近。', py: 'Huǒchēzhàn lí zhè jiā jiǔdiàn fēicháng jìn.', it: 'La stazione ferroviaria è vicinissima a questo hotel.', en: 'The train station is very close to this hotel.' },
      { id: 'b_p1_6', num: 6, zh: '爸爸每天早上看报纸，喝牛奶。', py: 'Bàba měitiān zǎoshang kàn bàozhǐ, hē niúnǎi.', it: 'Papà ogni mattina legge il giornale e beve il latte.', en: 'Dad reads the newspaper and drinks milk every morning.' },
      { id: 'b_p1_7', num: 7, zh: '请把门打开，房间里有点儿热。', py: 'Qǐng bǎ mén dǎkāi, fángjiān lǐ yǒudiǎnr rè.', it: 'Per favore apri la porta, in stanza fa un po’ caldo.', en: 'Please open the door; it is a bit warm in the room.' },
      { id: 'b_p1_8', num: 8, zh: '今天的考试题比上次简单一点儿。', py: 'Jīntiān de kǎoshì tí bǐ shàngcì jiǎndān yīdiǎnr.', it: 'Le domande d’esame di oggi sono un po’ più facili dell’ultima volta.', en: 'Today’s exam questions are a bit easier than last time.' },
      { id: 'b_p1_9', num: 9, zh: '别忘了带伞，天气预报说下午下雨。', py: 'Bié wàng le dài sǎn, tiānqì yùbào shuō xiàwǔ xiàyǔ.', it: 'Non dimenticare l’ombrello, le previsioni dicono che pioverà.', en: 'Don’t forget an umbrella; the forecast says rain this afternoon.' },
      { id: 'b_p1_10', num: 10, zh: '我找不到我的手机了，你能帮我打个电话吗？', py: 'Wǒ zhǎo bù dào wǒ de shǒujī le, nǐ néng bāng wǒ dǎ ge diànhuà ma?', it: 'Non trovo il mio telefono, puoi farmi uno squillo?', en: 'I can’t find my phone; could you call it for me?' },
      { id: 'b_p1_11', num: 11, zh: '下个月我打算坐飞机去上海旅游三天。', py: 'Xià ge yuè wǒ dǎsuàn zuò fēijī qù Shànghǎi lǚyóu sān tiān.', it: 'Il mese prossimo penso di andare a Shanghai in aereo per tre giorni.', en: 'Next month I plan to fly to Shanghai for a three-day trip.' },
      { id: 'b_p1_12', num: 12, zh: '这个饭馆的面条不仅便宜，而且非常好吃。', py: 'Zhège fànguǎn de miàntiáo bùjǐn piányi, érqiě fēicháng hǎochī.', it: 'I noodles di questo ristorante non solo sono economici, ma anche buonissimi.', en: 'The noodles at this restaurant are not only affordable, but also delicious.' },
      { id: 'b_p1_13', num: 13, zh: '姐姐送给我一块新手表作为生日礼物。', py: 'Jiějie sònggěi wǒ yī kuài xīn shǒubiǎo zuòwéi shēngrì lǐwù.', it: 'Mia sorella maggiore mi ha regalato un orologio nuovo per il compleanno.', en: 'My older sister gave me a new watch as a birthday gift.' },
      { id: 'b_p1_14', num: 14, zh: '如果每天坚持练习二十分钟，口语一定会进步。', py: 'Rúguǒ měitiān jiānchí liànxí èrshí fēnzhōng, kǒuyǔ yīdìng huì jìnbù.', it: 'Se ti eserciti venti minuti al giorno con costanza, il parlato migliorerà di sicuro.', en: 'If you practice twenty minutes daily, your speaking will definitely improve.' },
      { id: 'b_p1_15', num: 15, zh: '谢谢你送我到机场，到了北京我给你发消息。', py: 'Xièxie nǐ sòng wǒ dào jīchǎng, dào le Běijīng wǒ gěi nǐ fā xiāoxi.', it: 'Grazie per avermi accompagnato in aeroporto, appena arrivo a Pechino ti scrivo.', en: 'Thank you for seeing me to the airport; I will message you once I reach Beijing.' },
    ],
    part2: [
      {
        id: 'b_p2_1',
        num: 16,
        questionZh: '你每天晚上几点睡觉？',
        questionPy: 'Nǐ měitiān wǎnshang jǐ diǎn shuìjiào?',
        questionIt: 'A che ora vai a dormire ogni sera?',
        questionEn: 'What time do you go to sleep every night?',
        expectedKeywords: ['晚上', '点', '睡觉', '十', '十一', '半'],
        modelAnswers: [
          { zh: '我每天晚上十一点睡觉。', py: 'Wǒ měitiān wǎnshang shíyī diǎn shuìjiào.', it: 'Vado a dormire alle undici ogni sera.', en: 'I go to bed at eleven every night.' },
          { zh: '我一般十点半睡觉，有时候十一点。', py: 'Wǒ yībān shí diǎn bàn shuìjiào, yǒushíhou shíyī diǎn.', it: 'Di solito vado a dormire alle 10:30, a volte alle 11.', en: 'Usually at 10:30, sometimes at 11.' },
        ],
        tipIt: 'Specifica l’ora con «点» o «点半» (es. 十点半).',
        tipEn: 'State the hour with 点 or 点半 (e.g. 十点半).',
      },
      {
        id: 'b_p2_2',
        num: 17,
        questionZh: '你喜欢猫还是喜欢狗？为什么？',
        questionPy: 'Nǐ xǐhuan māo háishi xǐhuan gǒu? Wèishénme?',
        questionIt: 'Preferisci i gatti o i cani? Perché?',
        questionEn: 'Do you prefer cats or dogs? Why?',
        expectedKeywords: ['喜欢', '猫', '狗', '因为', '可爱', '安静', '聪明'],
        modelAnswers: [
          { zh: '我喜欢猫，因为小猫很安静，也很可爱。', py: 'Wǒ xǐhuan māo, yīnwèi xiǎomāo hěn ānjìng, yě hěn kě’ài.', it: 'Mi piacciono i gatti perché sono tranquilli e carini.', en: 'I like cats because they are quiet and cute.' },
          { zh: '我喜欢狗，因为小狗很聪明，可以陪我散步。', py: 'Wǒ xǐhuan gǒu, yīnwèi xiǎogǒu hěn cōngming, kěyǐ péi wǒ sànbù.', it: 'Mi piacciono i cani perché sono intelligenti e mi accompagnano a passeggio.', en: 'I like dogs because they are smart and walk with me.' },
        ],
        tipIt: 'Scegli 猫 o 狗 e aggiungi un aggettivo semplice con 因为 (可爱, 聪明, 安静).',
        tipEn: 'Pick 猫 or 狗 and add a simple adjective with 因为 (可爱, 聪明, 安静).',
      },
      {
        id: 'b_p2_3',
        num: 18,
        questionZh: '你最喜欢什么颜色？',
        questionPy: 'Nǐ zuì xǐhuan shénme yánsè?',
        questionIt: 'Qual è il tuo colore preferito?',
        questionEn: 'What is your favorite color?',
        expectedKeywords: ['喜欢', '色', '红', '白', '蓝', '黑', '衣服'],
        modelAnswers: [
          { zh: '我最喜欢白色和蓝色，因为看着很干净。', py: 'Wǒ zuì xǐhuan báisè hé lánsè, yīnwèi kànzhe hěn gānjìng.', it: 'Preferisco il bianco e il blu perché sembrano molto puliti.', en: 'I like white and blue best because they look very clean.' },
          { zh: '我最喜欢红色，很多衣服都是红色的。', py: 'Wǒ zuì xǐhuan hóngsè, hěnduō yīfu dōu shì hóngsè de.', it: 'Preferisco il rosso, molti miei vestiti sono rossi.', en: 'I like red best; many of my clothes are red.' },
        ],
        tipIt: 'Colori HSK 2 utili: 红色, 白色, 黑色, 蓝色.',
        tipEn: 'Useful HSK 2 colors: 红色, 白色, 黑色, 蓝色.',
      },
      {
        id: 'b_p2_4',
        num: 19,
        questionZh: '你会做中国菜吗？最喜欢吃什么菜？',
        questionPy: 'Nǐ huì zuò Zhōngguócài ma? Zuì xǐhuan chī shénme cài?',
        questionIt: 'Sai cucinare cibo cinese? Quale piatto ti piace di più?',
        questionEn: 'Can you cook Chinese food? What dish do you like best?',
        expectedKeywords: ['会', '不会', '喜欢', '吃', '饺子', '面条', '米饭', '中国菜'],
        modelAnswers: [
          { zh: '我会做一点儿中国菜，我最喜欢吃饺子和面条。', py: 'Wǒ huì zuò yīdiǎnr Zhōngguócài, wǒ zuì xǐhuan chī jiǎozi hé miàntiáo.', it: 'So cucinare un po’ di cibo cinese; preferisco ravioli e noodles.', en: 'I can cook a little Chinese food; my favorites are dumplings and noodles.' },
          { zh: '我不太会做，但是我非常喜欢吃饺子。', py: 'Wǒ bù tài huì zuò, dànshì wǒ fēicháng xǐhuan chī jiǎozi.', it: 'Non so cucinare molto bene, ma adoro mangiare i ravioli.', en: 'I am not great at cooking, but I love eating dumplings.' },
        ],
        tipIt: 'Rispondi prima con 会/不会 e poi nomina un piatto (饺子, 面条, 炒饭).',
        tipEn: 'First reply with 会/不会, then name a dish (饺子, 面条, 炒饭).',
      },
      {
        id: 'b_p2_5',
        num: 20,
        questionZh: '你一年中最喜欢哪个季节？',
        questionPy: 'Nǐ yīnián zhōng zuì xǐhuan nǎge jìjié?',
        questionIt: 'Quale stagione dell’anno preferisci?',
        questionEn: 'Which season of the year do you like best?',
        expectedKeywords: ['喜欢', '春', '夏', '秋', '冬', '天气', '不冷', '不热'],
        modelAnswers: [
          { zh: '我最喜欢春天，因为天气不冷也不热。', py: 'Wǒ zuì xǐhuan chūntiān, yīnwèi tiānqì bù lěng yě bù rè.', it: 'Preferisco la primavera perché il clima non è né freddo né caldo.', en: 'I like spring best because the weather is neither cold nor hot.' },
          { zh: '我喜欢秋天，天气很舒服，适合旅游。', py: 'Wǒ xǐhuan qiūtiān, tiānqì hěn shūfu, shìhé lǚyóu.', it: 'Mi piace l’autunno, fa bel tempo ed è perfetto per viaggiare.', en: 'I like autumn; the weather is comfortable and great for travel.' },
        ],
        tipIt: 'Le 4 stagioni: 春天 (primavera), 夏天 (estate), 秋天 (autunno), 冬天 (inverno).',
        tipEn: 'Four seasons: 春天 (spring), 夏天 (summer), 秋天 (autumn), 冬天 (winter).',
      },
      {
        id: 'b_p2_6',
        num: 21,
        questionZh: '你用手机一般做什么？',
        questionPy: 'Nǐ yòng shǒujī yībān zuò shénme?',
        questionIt: 'Cosa fai di solito col cellulare?',
        questionEn: 'What do you usually do on your mobile phone?',
        expectedKeywords: ['手机', '打电话', '学习', '看', '听', '音乐', '买东西'],
        modelAnswers: [
          { zh: '我用手机给朋友打电话、听音乐，还学习汉语。', py: 'Wǒ yòng shǒujī gěi péngyou dǎ diànhuà, tīng yīnyuè, hái xuéxí Hànyǔ.', it: 'Uso il telefono per chiamare amici, ascoltare musica e studiare cinese.', en: 'I use my phone to call friends, listen to music, and study Chinese.' },
          { zh: '我一般用手机看新闻和买东西，很方便。', py: 'Wǒ yībān yòng shǒujī kàn xīnwén hé mǎi dōngxi, hěn fāngbiàn.', it: 'Di solito lo uso per leggere notizie e fare acquisti, è molto comodo.', en: 'I usually use it to read news and shop—very convenient.' },
        ],
        tipIt: 'Elenca 2–3 usi concreti con «用手机…、…，还…».',
        tipEn: 'List 2–3 concrete uses with "用手机…、…，还…".',
      },
      {
        id: 'b_p2_7',
        num: 22,
        questionZh: '你喜欢坐火车旅游还是坐飞机旅游？',
        questionPy: 'Nǐ xǐhuan zuò huǒchē lǚyóu háishi zuò fēijī lǚyóu?',
        questionIt: 'Preferisci viaggiare in treno o in aereo?',
        questionEn: 'Do you prefer traveling by train or by plane?',
        expectedKeywords: ['火车', '飞机', '快', '便宜', '方便', '旅游'],
        modelAnswers: [
          { zh: '去远的地方我喜欢坐飞机，因为飞机比火车快得多。', py: 'Qù yuǎn de dìfang wǒ xǐhuan zuò fēijī, yīnwèi fēijī bǐ huǒchē kuài deduō.', it: 'Per posti lontani preferisco l’aereo perché è molto più veloce del treno.', en: 'For far places I prefer flying because planes are much faster than trains.' },
          { zh: '我喜欢坐火车，因为火车比较便宜，也很舒服。', py: 'Wǒ xǐhuan zuò huǒchē, yīnwèi huǒchē bǐjiào piányi, yě hěn shūfu.', it: 'Preferisco il treno perché è più economico e molto comodo.', en: 'I like trains because they are more affordable and comfortable.' },
        ],
        tipIt: 'Perfetta occasione per usare il comparativo «比» (A 比 B 快 / 便宜)!',
        tipEn: 'Great chance to use a 比 comparison (A 比 B 快 / 便宜)!',
      },
      {
        id: 'b_p2_8',
        num: 23,
        questionZh: '你每天学习多长时间汉语？',
        questionPy: 'Nǐ měitiān xuéxí duō cháng shíjiān Hànyǔ?',
        questionIt: 'Quanto tempo studi cinese ogni giorno?',
        questionEn: 'How long do you study Chinese every day?',
        expectedKeywords: ['每天', '学习', '分钟', '小时', '半', '汉语'],
        modelAnswers: [
          { zh: '我每天晚上学习三十分钟汉语。', py: 'Wǒ měitiān wǎnshang xuéxí sānshí fēnzhōng Hànyǔ.', it: 'Ogni sera studio cinese per trenta minuti.', en: 'I study Chinese for thirty minutes every evening.' },
          { zh: '我每天大概学习一个小时，听听录音、写写汉字。', py: 'Wǒ měitiān dàgài xuéxí yī ge xiǎoshí, tīngting lùyīn, xiěxie Hànzì.', it: 'Studio circa un’ora al giorno, ascoltando audio e scrivendo caratteri.', en: 'I study about an hour a day, listening to audio and writing characters.' },
        ],
        tipIt: 'Ricorda la posizione della durata: 学习 + durata + 汉语 (es. 学习半个小时汉语).',
        tipEn: 'Put duration before the object: 学习 + duration + 汉语.',
      },
      {
        id: 'b_p2_9',
        num: 24,
        questionZh: '你家里离商店或者超市近吗？',
        questionPy: 'Nǐ jiālǐ lí shāngdiàn huòzhě chāoshì jìn ma?',
        questionIt: 'Casa tua è vicina a un negozio o a un supermercato?',
        questionEn: 'Is your home close to a shop or supermarket?',
        expectedKeywords: ['近', '远', '分钟', '走路', '方便', '超市', '商店'],
        modelAnswers: [
          { zh: '很近，走路五分钟就到了，买水果很方便。', py: 'Hěn jìn, zǒulù wǔ fēnzhōng jiù dào le, mǎi shuǐguǒ hěn fāngbiàn.', it: 'Molto vicina: cinque minuti a piedi ed è comodissimo comprare frutta.', en: 'Very close—a five-minute walk, very handy for buying fruit.' },
          { zh: '不太近，开车大概要十分钟。', py: 'Bù tài jìn, kāichē dàgài yào shí fēnzhōng.', it: 'Non vicinissima, in auto ci vogliono circa dieci minuti.', en: 'Not too close; it takes about ten minutes by car.' },
        ],
        tipIt: 'Aggiungi il tempo a piedi («走路五分钟就到了») per rendere la risposta naturale.',
        tipEn: 'Add walking time ("走路五分钟就到了") to sound natural.',
      },
      {
        id: 'b_p2_10',
        num: 25,
        questionZh: '今年你的生日打算怎么过？',
        questionPy: 'Jīnnián nǐ de shēngrì dǎsuàn zěnme guò?',
        questionIt: 'Come pensi di festeggiare il tuo compleanno quest’anno?',
        questionEn: 'How do you plan to celebrate your birthday this year?',
        expectedKeywords: ['生日', '打算', '朋友', '家人', '吃饭', '蛋糕', '一起'],
        modelAnswers: [
          { zh: '今年生日我打算请朋友来家里吃饭，一起吃生日蛋糕。', py: 'Jīnnián shēngrì wǒ dǎsuàn qǐng péngyou lái jiālǐ chīfàn, yīqǐ chī shēngrì dàngāo.', it: 'Quest’anno penso di invitare amici a cena a casa e mangiare la torta insieme.', en: 'This year I plan to invite friends over for dinner and birthday cake.' },
          { zh: '我打算和家人一起去饭馆吃晚饭。', py: 'Wǒ dǎsuàn hé jiārén yīqǐ qù fànguǎn chī wǎnfàn.', it: 'Penso di andare a cena al ristorante con la mia famiglia.', en: 'I plan to have dinner at a restaurant with my family.' },
        ],
        tipIt: 'Usa «我打算…» (ho intenzione di…) + compagnia + attività.',
        tipEn: 'Use "我打算…" (I plan to…) + company + activity.',
      },
    ],
    part3: [
      {
        id: 'b_p3_1',
        num: 26,
        promptZh: '请你讲一讲你为什么学习汉语，平时是怎么学习的。',
        promptPy: 'Qǐng nǐ jiǎng yī jiǎng nǐ wèishénme xuéxí Hànyǔ, píngshí shì zěnme xuéxí de.',
        promptIt: 'Racconta perché studi cinese e come ti eserciti di solito (almeno 5 frasi).',
        promptEn: 'Talk about why you study Chinese and how you usually practice (at least 5 sentences).',
        prepSeconds: 180,
        speakSeconds: 75,
        outlineIt: [
          '1. Da quanto studi cinese (我学习汉语已经…个月/年了).',
          '2. Perché hai iniziato (因为我喜欢中国文化和中国菜 / 为了工作).',
          '3. Routine quotidiana (每天练习二十分钟，背生词、听录音).',
          '4. Cosa trovi facile o difficile (汉字有点儿难，但越来越清楚).',
          '5. Il tuo obiettivo (希望通过考试，以后去中国旅游).',
        ],
        outlineEn: [
          '1. How long you have studied (我学习汉语已经…个月/年了).',
          '2. Why you started (喜欢中国文化 / 为了工作).',
          '3. Daily routine (每天练习二十分钟，听录音、读故事).',
          '4. Challenges & progress (汉字有点儿难，但越来越清楚).',
          '5. Goal (希望通过考试，去中国旅游).',
        ],
        connectors: [
          { zh: '因为', py: 'yīnwèi', it: 'perché', en: 'because' },
          { zh: '每天', py: 'měitiān', it: 'ogni giorno', en: 'every day' },
          { zh: '越来越', py: 'yuèláiyuè', it: 'sempre più', en: 'more and more' },
          { zh: '希望', py: 'xīwàng', it: 'spero di', en: 'hope to' },
        ],
        expectedKeywords: ['汉语', '学习', '因为', '每天', '练习', '汉字', '中国', '希望'],
        modelAnswerZh:
          '我学习汉语已经一年了。我学汉语是因为我非常喜欢中国文化，也很爱吃中国菜。平时我每天晚上用手机练习二十分钟，先复习生词，再听听力，然后大声读小故事。刚开始我觉得声调和汉字有点儿难，但是现在越来越习惯了。我希望今年能顺利通过考试，以后去北京和上海旅游。',
        modelAnswerPy:
          'Wǒ xuéxí Hànyǔ yǐjīng yī nián le. Wǒ xué Hànyǔ shì yīnwèi wǒ fēicháng xǐhuan Zhōngguó wénhuà, yě hěn ài chī Zhōngguócài. Píngshí wǒ měitiān wǎnshang yòng shǒujī liànxí èrshí fēnzhōng, xiān fùxí shēngcí, zài tīng tīnglì, ránhòu dàshēng dú xiǎo gùshi. Gāng kāishǐ wǒ juéde shēngdiào hé Hànzì yǒudiǎnr nán, dànshì xiànzài yuèláiyuè xíguàn le. Wǒ xīwàng jīnnián néng shùnlì tōngguò kǎoshì, yǐhòu qù Běijīng hé Shànghǎi lǚyóu.',
        modelAnswerIt:
          'Studio cinese da un anno. Lo studio perché amo molto la cultura cinese e adoro il cibo cinese. Ogni sera mi esercito venti minuti col telefono: prima ripasso i vocaboli, poi faccio ascolto e leggo storie ad alta voce. All’inizio toni e caratteri sembravano difficili, ma ora ci sono sempre più abituato. Spero di superare l’esame quest’anno e poi viaggiare a Pechino e Shanghai.',
        modelAnswerEn:
          'I have studied Chinese for a year. I learn it because I love Chinese culture and Chinese food. Every evening I practice twenty minutes on my phone: reviewing vocabulary, doing listening drills, and reading short stories aloud. At first tones and characters felt hard, but now I am getting more used to them. I hope to pass the exam this year and visit Beijing and Shanghai later.',
      },
      {
        id: 'b_p3_2',
        num: 27,
        promptZh: '请你介绍一下你平时的一天是怎么过的。',
        promptPy: 'Qǐng nǐ jièshào yīxià nǐ píngshí de yītiān shì zěnme guò de.',
        promptIt: 'Descrivi com’è una tua giornata tipo dalla mattina alla sera (almeno 5 frasi).',
        promptEn: 'Describe what a typical day looks like for you from morning to evening (at least 5 sentences).',
        prepSeconds: 180,
        speakSeconds: 75,
        outlineIt: [
          '1. Mattina: sveglia e colazione (早上七点起床，喝咖啡/茶).',
          '2. Spostamento e mattina (八点坐地铁去上班/学校).',
          '3. Mezzogiorno: pranzo (中午十二点和同事/同学吃午饭).',
          '4. Pomeriggio: fine lavoro/studio e sport (下午五点半回家，去跑步).',
          '5. Sera: cena, studio cinese e sonno (晚上吃饭、学汉语，十点半睡觉).',
        ],
        outlineEn: [
          '1. Morning wake-up & breakfast (早上七点起床，喝茶/咖啡).',
          '2. Commute & morning (八点坐地铁去公司/学校).',
          '3. Noon lunch (中午十二点和同事/同学吃午饭).',
          '4. Afternoon & exercise (下午五点半回家，运动).',
          '5. Evening dinner, study & sleep (晚上吃饭、学汉语，十点半睡觉).',
        ],
        connectors: [
          { zh: '早上', py: 'zǎoshang', it: 'la mattina', en: 'in the morning' },
          { zh: '中午', py: 'zhōngwǔ', it: 'a mezzogiorno', en: 'at noon' },
          { zh: '下午', py: 'xiàwǔ', it: 'nel pomeriggio', en: 'in the afternoon' },
          { zh: '晚上', py: 'wǎnshang', it: 'la sera', en: 'in the evening' },
        ],
        expectedKeywords: ['早上', '起床', '中午', '吃', '下午', '回家', '晚上', '睡觉'],
        modelAnswerZh:
          '我平时的一天很有规律。早上七点我起床，先喝一杯热茶，再吃早饭。八点我坐地铁去公司上班，路上大概二十分钟。中午十二点我和同事一起吃午饭，休息一会儿。下午五点半下班以后，我常常回家做晚饭，或者去公园走一走。晚上我学习半个小时汉语，看看书，十点半就睡觉了。',
        modelAnswerPy:
          'Wǒ píngshí de yītiān hěn yǒu guīlǜ. Zǎoshang qī diǎn wǒ qǐchuáng, xiān hē yī bēi rèchá, zài chī zǎofàn. Bā diǎn wǒ zuò dìtiě qù gōngsī shàngbān, lùshang dàgài èrshí fēnzhōng. Zhōngwǔ shí’èr diǎn wǒ hé tóngshì yīqǐ chī wǔfàn, xiūxi yīhuìr. Xiàwǔ wǔ diǎn bàn xiàbān yǐhòu, wǒ chángcháng huíjiā zuò wǎnfàn, huòzhě qù gōngyuán zǒu yī zǒu. Wǎnshang wǒ xuéxí bàn ge xiǎoshí Hànyǔ, kànkan shū, shí diǎn bàn jiù shuìjiào le.',
        modelAnswerIt:
          'La mia giornata tipo è molto regolare. La mattina mi alzo alle sette, bevo un tè caldo e faccio colazione. Alle otto prendo la metro per andare al lavoro, circa venti minuti di tragitto. A mezzogiorno pranzo con i colleghi e riposo un po’. Alle cinque e mezza, finito il lavoro, torno a casa a preparare la cena o faccio una passeggiata al parco. La sera studio cinese per mezz’ora, leggo un po’ e alle dieci e mezza vado a dormire.',
        modelAnswerEn:
          'My typical day is very regular. I get up at seven in the morning, drink hot tea, and eat breakfast. At eight I take the subway to work, about twenty minutes on the way. At noon I have lunch with colleagues and rest briefly. After finishing work at 5:30, I usually go home to cook dinner or take a walk in the park. In the evening I study Chinese for half an hour, read a bit, and go to sleep at 10:30.',
      },
    ],
  },
];

export function getHskkTrack(key: HskkTrackKey): HskkExamTrack {
  return HSKK_TRACKS.find((t) => t.key === key) || HSKK_TRACKS[0];
}
