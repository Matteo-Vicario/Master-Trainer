import type {
  ExamImageChoice,
  ExamOption,
  ExamSceneId,
  ListeningDifficulty,
  ListeningGymQuestion,
  SpeechSegment,
} from '../types';
import { GYM_SCENE_META } from './listeningGymHsk1';

const DIFF_LABEL: Record<ListeningDifficulty, { label: string; speed: number }> = {
  easy: { label: 'Palestra Ascolto · Facile', speed: 0.9 },
  medium: { label: 'Palestra Ascolto · Medio', speed: 1.0 },
  hard: { label: 'Palestra Ascolto · Difficile', speed: 1.05 },
};

function sceneChoice(sceneId: ExamSceneId, isCorrect: boolean): ExamImageChoice {
  const m = GYM_SCENE_META[sceneId];
  return {
    sceneId,
    captionZh: m.zh,
    captionPy: m.py,
    captionIt: m.it,
    captionEn: m.en,
    isCorrect,
  };
}

function makeL1(
  id: string,
  difficulty: ListeningDifficulty,
  num: number,
  segments: SpeechSegment[],
  scriptZh: string,
  scriptPinyin: string,
  scriptIt: string,
  scenes: [ExamSceneId, ExamSceneId, ExamSceneId],
  correctIdx: 0 | 1 | 2,
  note: string
): ListeningGymQuestion {
  const choices = scenes.map((s, idx) => sceneChoice(s, idx === correctIdx));
  const options = choices.map((c) => ({
    zh: c.captionZh,
    py: c.captionPy,
    it: c.captionIt,
    en: c.captionEn,
    sceneId: c.sceneId,
  })) as [ExamOption, ExamOption, ExamOption];

  return {
    id,
    level: 'hsk2',
    exam: 'prova1',
    examName: DIFF_LABEL[difficulty].label,
    num,
    section: 'listen',
    subPart: 'L1',
    difficulty,
    recommendedSpeed: DIFF_LABEL[difficulty].speed,
    visualPrompt: { format: 'image_choice', layout: 'grid3', choices },
    segments,
    scriptZh,
    scriptPinyin,
    scriptIt,
    options,
    correctIndex: correctIdx,
    note,
  };
}

function makeL2(
  id: string,
  difficulty: ListeningDifficulty,
  num: number,
  segments: SpeechSegment[],
  scriptZh: string,
  scriptPinyin: string,
  scriptIt: string,
  options: [ExamOption, ExamOption, ExamOption],
  correctIndex: 0 | 1 | 2,
  note: string
): ListeningGymQuestion {
  return {
    id,
    level: 'hsk2',
    exam: 'prova1',
    examName: DIFF_LABEL[difficulty].label,
    num,
    section: 'listen',
    subPart: 'L2',
    difficulty,
    recommendedSpeed: DIFF_LABEL[difficulty].speed,
    segments,
    scriptZh,
    scriptPinyin,
    scriptIt,
    options,
    correctIndex,
    note,
  };
}

function makeL3(
  id: string,
  difficulty: ListeningDifficulty,
  num: number,
  segments: SpeechSegment[],
  scriptZh: string,
  scriptPinyin: string,
  scriptIt: string,
  scenes: [ExamSceneId, ExamSceneId, ExamSceneId, ExamSceneId, ExamSceneId],
  correctSceneIdx: 0 | 1 | 2 | 3 | 4,
  note: string
): ListeningGymQuestion {
  const choices = scenes.map((s, idx) => sceneChoice(s, idx === correctSceneIdx));
  const correctChoice = choices[correctSceneIdx];
  const distractors = choices.filter((_, i) => i !== correctSceneIdx).slice(0, 2);
  const options: [ExamOption, ExamOption, ExamOption] = [
    {
      zh: correctChoice.captionZh,
      py: correctChoice.captionPy,
      it: correctChoice.captionIt,
      en: correctChoice.captionEn,
      sceneId: correctChoice.sceneId,
    },
    {
      zh: distractors[0].captionZh,
      py: distractors[0].captionPy,
      it: distractors[0].captionIt,
      en: distractors[0].captionEn,
      sceneId: distractors[0].sceneId,
    },
    {
      zh: distractors[1].captionZh,
      py: distractors[1].captionPy,
      it: distractors[1].captionIt,
      en: distractors[1].captionEn,
      sceneId: distractors[1].sceneId,
    },
  ];

  return {
    id,
    level: 'hsk2',
    exam: 'prova1',
    examName: DIFF_LABEL[difficulty].label,
    num,
    section: 'listen',
    subPart: 'L3',
    difficulty,
    recommendedSpeed: DIFF_LABEL[difficulty].speed,
    visualPrompt: { format: 'image_choice', layout: 'match5', choices },
    segments,
    scriptZh,
    scriptPinyin,
    scriptIt,
    options,
    correctIndex: 0,
    note,
  };
}

function makeL4(
  id: string,
  difficulty: ListeningDifficulty,
  num: number,
  segments: SpeechSegment[],
  scriptZh: string,
  scriptPinyin: string,
  scriptIt: string,
  questionZh: string,
  questionPy: string,
  options: [ExamOption, ExamOption, ExamOption],
  correctIndex: 0 | 1 | 2,
  note: string
): ListeningGymQuestion {
  return {
    id,
    level: 'hsk2',
    exam: 'prova1',
    examName: DIFF_LABEL[difficulty].label,
    num,
    section: 'listen',
    subPart: 'L4',
    difficulty,
    recommendedSpeed: DIFF_LABEL[difficulty].speed,
    segments,
    scriptZh,
    scriptPinyin,
    scriptIt,
    questionZh,
    questionPy,
    options,
    correctIndex,
    note,
  };
}

export const HSK2_LISTENING_GYM: ListeningGymQuestion[] = [
  // =========================================================================
  // HSK 2 — FACILE (20 esercizi: Q1-5 L1, Q6-10 L2, Q11-15 L3, Q16-20 L4)
  // =========================================================================
  makeL1(
    'lg2_e01',
    'easy',
    1,
    [{ role: 'm', text: '我每天早上六点起床去公园跑步。' }],
    '我每天早上六点起床去公园跑步。',
    'Wǒ měitiān zǎoshang liù diǎn qǐchuáng qù gōngyuán pǎobù.',
    'Ogni mattina mi alzo alle sei e vado a correre al parco.',
    ['morning_jog', 'swimming_pool', 'soccer_play'],
    0,
    '跑步 (pǎobù) = correre; 起床 (qǐchuáng) = alzarsi dal letto.'
  ),
  makeL1(
    'lg2_e02',
    'easy',
    2,
    [{ role: 'f', text: '他正在看今天的报纸呢。' }],
    '他正在看今天的报纸呢。',
    'Tā zhèngzài kàn jīntiān de bàozhǐ ne.',
    'Lui sta leggendo il giornale di oggi.',
    ['thick_dictionary', 'reading_newspaper', 'laptop_night'],
    1,
    '正在…呢 indica un’azione in corso; 报纸 (bàozhǐ) = giornale.'
  ),
  makeL1(
    'lg2_e03',
    'easy',
    3,
    [{ role: 'm', text: '我准备下个月去上海旅游。' }],
    '我准备下个月去上海旅游。',
    'Wǒ zhǔnbèi xià ge yuè qù Shànghǎi lǚyóu.',
    'Ho intenzione di andare in viaggio a Shanghai il mese prossimo.',
    ['office_files', 'moving_house', 'shanghai_travel'],
    2,
    '准备 (zhǔnbèi) = prepararsi / avere intenzione; 旅游 (lǚyóu) = viaggiare.'
  ),
  makeL1(
    'lg2_e04',
    'easy',
    4,
    [{ role: 'f', text: '桌子上放着一块新手表。' }],
    '桌子上放着一块新手表。',
    'Zhuōzi shàng fàngzhe yí kuài xīn shǒubiǎo.',
    'Sul tavolo c’è un orologio da polso nuovo.',
    ['wristwatch', 'smartphone', 'keys_chair'],
    0,
    '手表 (shǒubiǎo) = orologio da polso (classificatore 块 kuài).'
  ),
  makeL1(
    'lg2_e05',
    'easy',
    5,
    [{ role: 'm', text: '周末我喜欢和同学一起踢足球。' }],
    '周末我喜欢和同学一起踢足球。',
    'Zhōumò wǒ xǐhuan hé tóngxué yìqǐ tī zúqiú.',
    'Nel fine settimana mi piace giocare a calcio con i compagni di classe.',
    ['painting_easel', 'soccer_play', 'bicycle'],
    1,
    '踢足球 (tī zúqiú) = giocare a calcio.'
  ),

  // Easy L2 (Q6-10)
  makeL2(
    'lg2_e06',
    'easy',
    6,
    [{ role: 'f', text: '今天比昨天暖和多了，真舒服！' }],
    '今天比昨天暖和多了，真舒服！',
    'Jīntiān bǐ zuótiān nuǎnhuo duō le, zhēn shūfu!',
    'Oggi fa molto più caldo di ieri, si sta davvero bene!',
    [
      { zh: '今天比昨天暖和', py: 'Jīntiān bǐ zuótiān nuǎnhuo', it: 'Oggi è più mite di ieri' },
      { zh: '昨天比今天热', py: 'Zuótiān bǐ jīntiān rè', it: 'Ieri faceva più caldo di oggi' },
      { zh: '今天下雪了', py: 'Jīntiān xià xuě le', it: 'Oggi nevica' },
    ],
    0,
    'Struttura comparativa A 比 B + aggettivo: 今天比昨天暖和 (oggi più mite di ieri).'
  ),
  makeL2(
    'lg2_e07',
    'easy',
    7,
    [{ role: 'm', text: '我家离公司很近，走路十分钟就到了。' }],
    '我家离公司很近，走路十分钟就到了。',
    'Wǒ jiā lí gōngsī hěn jìn, zǒulù shí fēnzhōng jiù dào le.',
    'Casa mia è molto vicina all’azienda, a piedi ci si arriva in 10 minuti.',
    [
      { zh: '他坐飞机上班', py: 'Tā zuò fēijī shàngbān', it: 'Va al lavoro in aereo' },
      { zh: '他家离公司很近', py: 'Tā jiā lí gōngsī hěn jìn', it: 'Casa sua è vicina al lavoro' },
      { zh: '他每天走一小时', py: 'Tā měitiān zǒu yì xiǎoshí', it: 'Cammina un’ora al giorno' },
    ],
    1,
    'A 离 B 很近 (A è vicino a B).'
  ),
  makeL2(
    'lg2_e08',
    'easy',
    8,
    [{ role: 'f', text: '我已经吃过早饭了，现在不饿。' }],
    '我已经吃过早饭了，现在不饿。',
    'Wǒ yǐjīng chīguo zǎofàn le, xiànzài bú è.',
    'Ho già fatto colazione, adesso non ho fame.',
    [
      { zh: '她现在很饿', py: 'Tā xiànzài hěn è', it: 'Adesso ha molta fame' },
      { zh: '她还没起床', py: 'Tā hái méi qǐchuáng', it: 'Non si è ancora alzata' },
      { zh: '她吃过早饭了', py: 'Tā chīguo zǎofàn le', it: 'Ha già fatto colazione' },
    ],
    2,
    '已经 (yǐjīng, già) + 吃过早饭了 (ha fatto colazione).'
  ),
  makeL2(
    'lg2_e09',
    'easy',
    9,
    [{ role: 'm', text: '谢谢你的帮助，没有你我肯定做不完。' }],
    '谢谢你的帮助，没有你我肯定做不完。',
    'Xièxie nǐ de bāngzhù, méiyǒu nǐ wǒ kěndìng zuò bu wán.',
    'Grazie per il tuo aiuto, senza di te non ce l’avrei sicuramente fatta a finire.',
    [
      { zh: '他在感谢对方帮忙', py: 'Tā zài gǎnxiè duìfāng bāngmáng', it: 'Sta ringraziando per l’aiuto' },
      { zh: '他在问路', py: 'Tā zài wèn lù', it: 'Sta chiedendo indicazioni' },
      { zh: '他想买东西', py: 'Tā xiǎng mǎi dōngxi', it: 'Vuole fare acquisti' },
    ],
    0,
    '帮助 (bāngzhù) = aiuto; 做不完 (zuò bu wán) = non riuscire a finire.'
  ),
  makeL2(
    'lg2_e10',
    'easy',
    10,
    [{ role: 'f', text: '这道题太难了，我做了半天还是错了。' }],
    '这道题太难了，我做了半天还是错了。',
    'Zhè dào tí tài nán le, wǒ zuò le bàntiān háishi cuò le.',
    'Questo esercizio è troppo difficile, ci ho provato a lungo ma l’ho comunque sbagliato.',
    [
      { zh: '题很简单', py: 'tí hěn jiǎndān', it: 'L’esercizio è semplicissimo' },
      { zh: '她做错了这道题', py: 'tā zuò cuò le zhè dào tí', it: 'Ha sbagliato questo esercizio' },
      { zh: '她还没开始做', py: 'tā hái méi kāishǐ zuò', it: 'Non ha ancora iniziato' },
    ],
    1,
    '错 (cuò) = sbagliato; 题 (tí) = domanda / esercizio.'
  ),

  // Easy L3 (Q11-15)
  makeL3(
    'lg2_e11',
    'easy',
    11,
    [
      { role: 'm', text: '服务员，请问洗手间在哪儿？' },
      { role: 'f', text: '一直往前走，左边就是。' },
    ],
    '男：服务员，请问洗手间在哪儿？\n女：一直往前走，左边就是。',
    'Nán: Fúwùyuán, qǐngwèn xǐshǒujiān zài nǎr? / Nǚ: Yìzhí wǎng qián zǒu, zuǒbiān jiù shì.',
    'U: Cameriera, scusi dov’è il bagno? / D: Sempre dritto, è sulla sinistra.',
    ['waitress_tray', 'doctor_patient', 'bank_left', 'hotel_room', 'classroom_exam'],
    0,
    '服务员 (fúwùyuán) = cameriere/a o addetto/a al servizio.'
  ),
  makeL3(
    'lg2_e12',
    'easy',
    12,
    [
      { role: 'f', text: '你弟弟比你高还是比你矮？' },
      { role: 'm', text: '他才十五岁，可是已经比爸爸还高了！' },
    ],
    '女：你弟弟比你高还是比你矮？\n男：他才十五岁，可是已经比爸爸还高了！',
    'Nǚ: Nǐ dìdi bǐ nǐ gāo háishi bǐ nǐ ǎi? / Nán: Tā cái shíwǔ suì, kěshì yǐjīng bǐ bàba hái gāo le!',
    'D: Tuo fratello minore è più alto o più basso di te? / U: Ha solo 15 anni, ma è già più alto di papà!',
    ['father_daughter', 'tall_son_dad', 'sister_brother', 'family_photo', 'polite_bow'],
    1,
    '比爸爸还高 = persino più alto del papà.'
  ),
  makeL3(
    'lg2_e13',
    'easy',
    13,
    [
      { role: 'm', text: '我们怎么去火车站比较快？' },
      { role: 'f', text: '坐地铁吧，不会堵车，二十分钟就到。' },
    ],
    '男：我们怎么去火车站比较快？\n女：坐地铁吧，不会堵车，二十分钟就到。',
    'Nán: Wǒmen zěnme qù huǒchēzhàn bǐjiào kuài? / Nǚ: Zuò dìtiě ba, bú huì dǔchē, èrshí fēnzhōng jiù dào.',
    'U: Qual è il modo più veloce per andare in stazione? / D: Prendiamo la metro, non c’è traffico, in 20 minuti arriviamo.',
    ['city_bus', 'taxi_station', 'subway_home', 'bicycle', 'cruise_ship'],
    2,
    '坐地铁 (zuò dìtiě) = prendere la metropolitana.'
  ),
  makeL3(
    'lg2_e14',
    'easy',
    14,
    [
      { role: 'f', text: '夏天天气这么热，你最喜欢什么运动？' },
      { role: 'm', text: '我最喜欢去游泳池游泳，又凉快又锻炼身体。' },
    ],
    '女：夏天天气这么热，你最喜欢什么运动？\n男：我最喜欢去游泳池游泳，又凉快又锻炼身体。',
    'Nǚ: Xiàtiān tiānqì zhème rè, nǐ zuì xǐhuan shénme yùndòng? / Nán: Wǒ zuì xǐhuan qù yóuyǒngchí yóuyǒng, yòu liángkuai yòu duànliàn shēntǐ.',
    'D: D’estate fa così caldo, che sport preferisci? / U: Preferisco andare a nuotare in piscina, è fresco e fa bene.',
    ['morning_jog', 'soccer_play', 'beach_sea', 'swimming_pool', 'park_walk'],
    3,
    '游泳 (yóuyǒng) = nuotare; 游泳池 = piscina.'
  ),
  makeL3(
    'lg2_e15',
    'easy',
    15,
    [
      { role: 'm', text: '你觉得这个宾馆的房间怎么样？' },
      { role: 'f', text: '很干净，也很安静，离机场还不远。' },
    ],
    '男：你觉得这个宾馆的房间怎么样？\n女：很干净，也很安静，离机场还不远。',
    'Nán: Nǐ juéde zhège bīnguǎn de fángjiān zěnmeyàng? / Nǚ: Hěn gānjìng, yě hěn ānjìng, lí jīchǎng hái bù yuǎn.',
    'U: Come ti sembra la camera di questo hotel? / D: Molto pulita, silenziosa e non lontana dall’aeroporto.',
    ['classroom_light', 'office_files', 'moving_house', 'airport_gate', 'hotel_room'],
    4,
    '宾馆的房间 (bīnguǎn de fángjiān) = camera d’hotel.'
  ),

  // Easy L4 (Q16-20)
  makeL4(
    'lg2_e16',
    'easy',
    16,
    [
      { role: 'f', text: '你觉得这件白色的衬衫怎么样？' },
      { role: 'm', text: '颜色很好看，就是有点儿贵，我们再去别的店看看吧。' },
      { role: 'n', text: '男的为什么不想买这件衬衫？' },
    ],
    '女：你觉得这件白色的衬衫怎么样？\n男：颜色很好看，就是有点儿贵，我们再去别的店看看吧。\n问：男的为什么不想买这件衬衫？',
    'Nǚ: Nǐ juéde zhè jiàn báisè de chènshān zěnmeyàng? / Nán: Yánsè hěn hǎokàn, jiùshì yǒudiǎnr guì, wǒmen zài qù bié de diàn kànkan ba. / Wèn: Nán de wèishénme bù xiǎng mǎi zhè jiàn chènshān?',
    'D: Che te ne pare di questa camicia bianca? / U: Il colore è bello, solo che è un po’ cara, andiamo a vedere in un altro negozio. / Domanda: Perché l’uomo non vuole comprarla?',
    '男的为什么不想买这件衬衫？',
    'Nán de wèishénme bù xiǎng mǎi zhè jiàn chènshān?',
    [
      { zh: '有点儿贵', py: 'yǒudiǎnr guì', it: 'È un po’ cara' },
      { zh: '颜色不好看', py: 'yánsè bù hǎokàn', it: 'Il colore non è bello' },
      { zh: '太大了', py: 'tài dà le', it: 'È troppo grande' },
    ],
    0,
    '有点儿贵 (yǒudiǎnr guì) = un po’ costosa.'
  ),
  makeL4(
    'lg2_e17',
    'easy',
    17,
    [
      { role: 'm', text: '你来中国多长时间了？' },
      { role: 'f', text: '我在这里学习汉语已经两年半了，明年准备毕业。' },
      { role: 'n', text: '女的来中国多长时间了？' },
    ],
    '男：你来中国多长时间了？\n女：我在这里学习汉语已经两年半了，明年准备毕业。\n问：女的来中国多长时间了？',
    'Nán: Nǐ lái Zhōngguó duō cháng shíjiān le? / Nǚ: Wǒ zài zhèlǐ xuéxí Hànyǔ yǐjīng liǎng nián bàn le, míngnián zhǔnbèi bìyè. / Wèn: Nǚ de lái Zhōngguó duō cháng shíjiān le?',
    'U: Da quanto tempo sei in Cina? / D: Studio cinese qui già da due anni e mezzo, l’anno prossimo mi laureo. / Domanda: Da quanto tempo è in Cina la donna?',
    '女的来中国多长时间了？',
    'Nǚ de lái Zhōngguó duō cháng shíjiān le?',
    [
      { zh: '一年半', py: 'yì nián bàn', it: 'Un anno e mezzo' },
      { zh: '两年半', py: 'liǎng nián bàn', it: 'Due anni e mezzo' },
      { zh: '三年', py: 'sān nián', it: 'Tre anni' },
    ],
    1,
    '两年半 (liǎng nián bàn) = due anni e mezzo.'
  ),
  makeL4(
    'lg2_e18',
    'easy',
    18,
    [
      { role: 'f', text: '明天早上我要去机场接朋友，你可以送我吗？' },
      { role: 'm', text: '没问题，我们七点出发怎么样？' },
      { role: 'n', text: '女的明天去机场做什么？' },
    ],
    '女：明天早上我要去机场接朋友，你可以送我吗？\n男：没问题，我们七点出发怎么样？\n问：女的明天去机场做什么？',
    'Nǚ: Míngtiān zǎoshang wǒ yào qù jīchǎng jiē péngyou, nǐ kěyǐ sòng wǒ ma? / Nán: Méi wèntí, wǒmen qī diǎn chūfā zěnmeyàng? / Wèn: Nǚ de míngtiān qù jīchǎng zuò shénme?',
    'D: Domani mattina devo andare in aeroporto a prendere un amico, puoi accompagnarmi? / U: Nessun problema, partiamo alle 7? / Domanda: Cosa va a fare la donna in aeroporto?',
    '女的明天去机场做什么？',
    'Nǚ de míngtiān qù jīchǎng zuò shénme?',
    [
      { zh: '买机票', py: 'mǎi jīpiào', it: 'Comprare un biglietto aereo' },
      { zh: '去旅游', py: 'qù lǚyóu', it: 'Partire in viaggio' },
      { zh: '接朋友', py: 'jiē péngyou', it: 'Andare a prendere un amico' },
    ],
    2,
    '接朋友 (jiē péngyou) = andare a prendere / accogliere un amico.'
  ),
  makeL4(
    'lg2_e19',
    'easy',
    19,
    [
      { role: 'm', text: '你今天脸色不太好，是不是生病了？' },
      { role: 'f', text: '嗯，昨天淋雨感冒了，吃了药好多了。' },
      { role: 'n', text: '女的怎么了？' },
    ],
    '男：你今天脸色不太好，是不是生病了？\n女：嗯，昨天淋雨感冒了，吃了药好多了。\n问：女的怎么了？',
    'Nán: Nǐ jīntiān liǎnsè bú tài hǎo, shì bu shì shēngbìng le? / Nǚ: Ń, zuótiān línyǔ gǎnmào le, chī le yào hǎo duō le. / Wèn: Nǚ de zěnme le?',
    'U: Oggi non hai una bella cera, sei malata? / D: Sì, ieri ho preso la pioggia e ho il raffreddore, ho preso la medicina e va molto meglio. / Domanda: Cos’ha la donna?',
    '女的怎么了？',
    'Nǚ de zěnme le?',
    [
      { zh: '生病感冒了', py: 'shēngbìng gǎnmào le', it: 'Ha preso il raffreddore' },
      { zh: '工作太忙了', py: 'gōngzuò tài máng le', it: 'È troppo impegnata al lavoro' },
      { zh: '手机丢了', py: 'shǒujī diū le', it: 'Ha perso il telefono' },
    ],
    0,
    '生病 (ammalarsi), 感冒 (raffreddore), 吃药 (prendere medicine).'
  ),
  makeL4(
    'lg2_e20',
    'easy',
    20,
    [
      { role: 'f', text: '请问，这附近有银行吗？' },
      { role: 'm', text: '有，往前走两百米，在商店的左边。' },
      { role: 'n', text: '银行在哪儿？' },
    ],
    '女：请问，这附近有银行吗？\n男：有，往前走两百米，在商店的左边。\n问：银行在哪儿？',
    'Nǚ: Qǐngwèn, zhè fùjìn yǒu yínháng ma? / Nán: Yǒu, wǎng qián zǒu liǎngbǎi mǐ, zài shāngdiàn de zuǒbiān. / Wèn: Yínháng zài nǎr?',
    'D: Scusi, c’è una banca qui vicino? / U: Sì, vada dritto per 200 metri, è a sinistra del negozio. / Domanda: Dov’è la banca?',
    '银行在哪儿？',
    'Yínháng zài nǎr?',
    [
      { zh: '商店右边', py: 'shāngdiàn yòubiān', it: 'A destra del negozio' },
      { zh: '商店左边', py: 'shāngdiàn zuǒbiān', it: 'A sinistra del negozio' },
      { zh: '学校旁边', py: 'xuéxiào pángbiān', it: 'Accanto alla scuola' },
    ],
    1,
    '在商店的左边 = a sinistra del negozio (attenzione: 左边 sinistra ≠ 右边 destra).'
  ),

  // =========================================================================
  // HSK 2 — MEDIO (20 esercizi: Q1-5 L1, Q6-10 L2, Q11-15 L3, Q16-20 L4)
  // =========================================================================
  makeL1(
    'lg2_m01',
    'medium',
    1,
    [{ role: 'f', text: '因为昨天晚上加班到十二点，所以我现在累极了。' }],
    '因为昨天晚上加班到十二点，所以我现在累极了。',
    'Yīnwèi zuótiān wǎnshang jiābān dào shí’èr diǎn, suǒyǐ wǒ xiànzài lèi jí le.',
    'Siccome ieri sera ho fatto gli straordinari fino a mezzanotte, adesso sono esausta.',
    ['tired_clock12', 'morning_jog', 'clock_608'],
    0,
    '因为…所以 (poiché… quindi); 十二点 (mezzanotte) + 累 (stanco).'
  ),
  makeL1(
    'lg2_m02',
    'medium',
    2,
    [{ role: 'm', text: '我们已经把东西都装好了，明天上午准备搬家。' }],
    '我们已经把东西都装好了，明天上午准备搬家。',
    'Wǒmen yǐjīng bǎ dōngxi dōu zhuānghǎo le, míngtiān shàngwǔ zhǔnbèi bānjiā.',
    'Abbiamo già impacchettato tutte le cose, domani mattina traslochiamo.',
    ['hotel_room', 'moving_house', 'clothes_shop'],
    1,
    '搬家 (bānjiā) = traslocare.'
  ),
  makeL1(
    'lg2_m03',
    'medium',
    3,
    [{ role: 'f', text: '请您先在这张表上写一下您的名字和电话号码。' }],
    '请您先在这张表上写一下您的名字和电话号码。',
    'Qǐng nín xiān zài zhè zhāng biǎo shàng xiě yíxià nín de míngzi hé diànhuà hàomǎ.',
    'Per favore scriva prima il Suo nome e numero di telefono su questo modulo.',
    ['reading_newspaper', 'painting_easel', 'reception_form'],
    2,
    '在表上写名字和电话号码 = compilare un modulo alla reception.'
  ),
  makeL1(
    'lg2_m04',
    'medium',
    4,
    [{ role: 'm', text: '这本汉语词典虽然很厚，但是查生词特别方便。' }],
    '这本汉语词典虽然很厚，但是查生词特别方便。',
    'Zhè běn Hànyǔ cídiǎn suīrán hěn hòu, dànshì chá shēngcí tèbié fāngbiàn.',
    'Anche se questo dizionario di cinese è molto spesso, cercare le parole nuove è comodissimo.',
    ['thick_dictionary', 'two_books', 'laptop_night'],
    0,
    '虽然…但是 (sebbene… tuttavia); 词典 (cídiǎn) = dizionario.'
  ),
  makeL1(
    'lg2_m05',
    'medium',
    5,
    [{ role: 'f', text: '冬天要来了，我想去商场买一件暖和的大衣。' }],
    '冬天要来了，我想去商场买一件暖和的大衣。',
    'Dōngtiān yào lái le, wǒ xiǎng qù shāngchǎng mǎi yí jiàn nuǎnhuo de dàyī.',
    'L’inverno sta arrivando, voglio andare al centro commerciale a comprare un cappotto caldo.',
    ['sunglasses_sun', 'overcoat', 'wristwatch'],
    1,
    '大衣 (dàyī) = cappotto pesante da inverno.'
  ),

  // Medium L2 (Q6-10)
  makeL2(
    'lg2_m06',
    'medium',
    6,
    [{ role: 'm', text: '虽然他学汉语才半年，但是说得非常流利。' }],
    '虽然他学汉语才半年，但是说得非常流利。',
    'Suīrán tā xué Hànyǔ cái bàn nián, dànshì shuō de fēicháng liúlì.',
    'Sebbene studi cinese solo da sei mesi, lo parla molto fluentemente.',
    [
      { zh: '他汉语说得很好', py: 'Tā Hànyǔ shuō de hěn hǎo', it: 'Parla molto bene cinese' },
      { zh: '他学了五年汉语', py: 'Tā xué le wǔ nián Hànyǔ', it: 'Studia cinese da cinque anni' },
      { zh: '他不会说汉语', py: 'Tā bú huì shuō Hànyǔ', it: 'Non sa parlare cinese' },
    ],
    0,
    'Con 虽然…但是 l’enfasi cade sempre sulla seconda parte (说得非常流利 = molto fluente).'
  ),
  makeL2(
    'lg2_m07',
    'medium',
    7,
    [{ role: 'f', text: '电影八点开始，我七点四十就到电影院门口等你了。' }],
    '电影八点开始，我七点四十就到电影院门口等你了。',
    'Diànyǐng bā diǎn kāishǐ, wǒ qī diǎn sìshí jiù dào diànyǐngyuàn ménkǒu děng nǐ le.',
    'Il film inizia alle otto, già alle 7:40 ero davanti al cinema ad aspettarti.',
    [
      { zh: '她迟到了二十分钟', py: 'Tā chídào le èrshí fēnzhōng', it: 'È arrivata con 20 minuti di ritardo' },
      { zh: '她早到了二十分钟', py: 'Tā zǎodào le èrshí fēnzhōng', it: 'È arrivata con 20 minuti di anticipo' },
      { zh: '电影七点四十开始', py: 'Diànyǐng qī diǎn sìshí kāishǐ', it: 'Il film inizia alle 7:40' },
    ],
    1,
    'La particella 就 prima del verbo segnala che l’azione è avvenuta presto (20 minuti prima delle 8:00).'
  ),
  makeL2(
    'lg2_m08',
    'medium',
    8,
    [{ role: 'm', text: '老师让大家把明天的作业写完以后再回家。' }],
    '老师让大家把明天的作业写完以后再回家。',
    'Lǎoshī ràng dàjiā bǎ míngtiān de zuòyè xiěwán yǐhòu zài huí jiā.',
    'L’insegnante chiede a tutti di finire i compiti per domani prima di tornare a casa.',
    [
      { zh: '明天没有作业', py: 'Míngtiān méiyǒu zuòyè', it: 'Domani non ci sono compiti' },
      { zh: '现在就可以回家', py: 'Xiànzài jiù kěyǐ huí jiā', it: 'Si può tornare a casa subito' },
      { zh: '先写完作业再回家', py: 'Xiān xiěwán zuòyè zài huí jiā', it: 'Prima finire i compiti, poi a casa' },
    ],
    2,
    '…以后再… = solo dopo aver fatto X, fare Y.'
  ),
  makeL2(
    'lg2_m09',
    'medium',
    9,
    [{ role: 'f', text: '不好意思，我把你的名字记错了，你姓王，不姓张。' }],
    '不好意思，我把你的名字记错了，你姓王，不姓张。',
    'Bù hǎoyìsi, wǒ bǎ nǐ de míngzi jìcuò le, nǐ xìng Wáng, bú xìng Zhāng.',
    'Scusami, ho ricordato male il tuo cognome: fai Wang, non Zhang.',
    [
      { zh: '对方姓王', py: 'Duìfāng xìng Wáng', it: 'L’altra persona fa di cognome Wang' },
      { zh: '对方姓张', py: 'Duìfāng xìng Zhāng', it: 'L’altra persona fa di cognome Zhang' },
      { zh: '她不认识对方', py: 'Tā bú rènshi duìfāng', it: 'Non conosce la persona' },
    ],
    0,
    '你姓王，不姓张 = il cognome reale è Wang.'
  ),
  makeL2(
    'lg2_m10',
    'medium',
    10,
    [{ role: 'm', text: '这家饭馆的饺子不仅便宜，而且特别好吃。' }],
    '这家饭馆的饺子不仅便宜，而且特别好吃。',
    'Zhè jiā fànguǎn de jiǎozi bùjǐn piányi, érqiě tèbié hǎochī.',
    'I ravioli di questo ristorante non solo sono economici, ma anche deliziosi.',
    [
      { zh: '饺子很贵', py: 'Jiǎozi hěn guì', it: 'I ravioli sono cari' },
      { zh: '饺子又便宜又好吃', py: 'Jiǎozi yòu piányi yòu hǎochī', it: 'I ravioli sono economici e buoni' },
      { zh: '这家店不卖饺子', py: 'Zhè jiā diàn bú mài jiǎozi', it: 'Questo locale non vende ravioli' },
    ],
    1,
    '不仅…而且… = non solo… ma anche… (equivalente a 又…又…).'
  ),

  // Medium L3 (Q11-15)
  makeL3(
    'lg2_m11',
    'medium',
    11,
    [
      { role: 'f', text: '喂，请问王经理在办公室吗？' },
      { role: 'm', text: '他正在接一个重要电话，请您稍等两分钟。' },
    ],
    '女：喂，请问王经理在办公室吗？\n男：他正在接一个重要电话，请您稍等两分钟。',
    'Nǚ: Wèi, qǐngwèn Wáng jīnglǐ zài bàngōngshì ma? / Nán: Tā zhèngzài jiē yí ge zhòngyào diànhuà, qǐng nín shāoděng liǎng fēnzhōng.',
    'D: Pronto, il direttore Wang è in ufficio? / U: Sta rispondendo a una telefonata importante, attenda due minuti.',
    ['office_phone_call', 'lecture_hall', 'restaurant_table', 'airport_gate', 'hospital'],
    0,
    '在办公室接电话 = al telefono in ufficio.'
  ),
  makeL3(
    'lg2_m12',
    'medium',
    12,
    [
      { role: 'm', text: '你看，前面怎么有这么多人在看地图？' },
      { role: 'f', text: '他们可能是第一次来这里旅游，正在找去博物馆的路呢。' },
    ],
    '男：你看，前面怎么有这么多人在看地图？\n女：他们可能是第一次来这里旅游，正在找去博物馆的路呢。',
    'Nán: Nǐ kàn, qiánmiàn zěnme yǒu zhème duō rén zài kàn dìtú? / Nǚ: Tāmen kěnéng shì dì-yī cì lái zhèlǐ lǚyóu, zhèngzài zhǎo qù bówùguǎn de lù ne.',
    'U: Guarda, come mai c’è tanta gente che guarda la mappa lì davanti? / D: Forse vengono qui per la prima volta e cercano la strada.',
    ['wide_road', 'map_directions', 'city_bus', 'train_station', 'bank_left'],
    1,
    '看地图找路 = consultare la mappa per trovare la strada.'
  ),
  makeL3(
    'lg2_m13',
    'medium',
    13,
    [
      { role: 'f', text: '今天晚上的讲座怎么样？听懂了吗？' },
      { role: 'm', text: '老师讲得很清楚，教室里坐满了学生。' },
    ],
    '女：今天晚上的讲座怎么样？听懂了吗？\n男：老师讲得很清楚，教室里坐满了学生。',
    'Nǚ: Jīntiān wǎnshang de jiǎngzuò zěnmeyàng? Tīngdǒng le ma? / Nán: Lǎoshī jiǎng de hěn qīngchu, jiàoshì lǐ zuòmǎn le xuésheng.',
    'D: Com’è stata la conferenza di stasera? Hai capito tutto? / U: Il professore ha spiegato benissimo, l’aula era piena di studenti.',
    ['cinema_screen', 'library_reading', 'lecture_hall', 'writing_desk', 'office_files'],
    2,
    '老师讲课 + 坐满学生 = lezione/conferenza in aula magna.'
  ),
  makeL3(
    'lg2_m14',
    'medium',
    14,
    [
      { role: 'm', text: '你假期打算去爬山还是去海边？' },
      { role: 'f', text: '我更想去海边晒晒太阳，听听海浪的声音。' },
    ],
    '男：你假期打算去爬山还是去海边？\n女：我更想去海边晒晒太阳，听听海浪的声音。',
    'Nán: Nǐ jiàqī dǎsuàn qù páshān háishi qù hǎibiān? / Nǚ: Wǒ gèng xiǎng qù hǎibiān shàishai tàiyáng, tīngting hǎilàng de shēngyīn.',
    'U: In vacanza pensi di andare in montagna o al mare? / D: Preferisco andare al mare a prendere il sole.',
    ['park_walk', 'cold_winter', 'swimming_pool', 'beach_sea', 'shanghai_travel'],
    3,
    '更想去海边 = preferisce andare al mare.'
  ),
  makeL3(
    'lg2_m15',
    'medium',
    15,
    [
      { role: 'f', text: '你怎么这么晚还在用电脑？明天还要早起呢。' },
      { role: 'm', text: '明天的报告还差最后两页，写完我就去睡。' },
    ],
    '女：你怎么这么晚还在用电脑？明天还要早起呢。\n男：明天的报告还差最后两页，写完我就去睡。',
    'Nǚ: Nǐ zěnme zhème wǎn hái zài yòng diànnǎo? Míngtiān hái yào zǎoqǐ ne. / Nán: Míngtiān de bàogào hái chà zuìhòu liǎng yè, xiěwán wǒ jiù qù shuì.',
    'D: Come mai usi ancora il computer così tardi? Domani devi alzarti presto. / U: Mancano solo due pagine alla relazione di domani, poi dormo.',
    ['sleeping_bed', 'reading_newspaper', 'classroom_exam', 'smartphone', 'laptop_night'],
    4,
    '这么晚还在用电脑 = lavorare al portatile di notte.'
  ),

  // Medium L4 (Q16-20)
  makeL4(
    'lg2_m16',
    'medium',
    16,
    [
      { role: 'f', text: '请问，从这里坐公共汽车到火车站要多久？' },
      { role: 'm', text: '平时三十分钟，不过现在下班时间堵车，大概要五十多分钟。' },
      { role: 'n', text: '现在坐公共汽车去火车站大概要多长时间？' },
    ],
    '女：请问，从这里坐公共汽车到火车站要多久？\n男：平时三十分钟，不过现在下班时间堵车，大概要五十多分钟。\n问：现在坐公共汽车去火车站大概要多长时间？',
    'Nǚ: Qǐngwèn, cóng zhèlǐ zuò gōnggòng qìchē dào huǒchēzhàn yào duōjiǔ? / Nán: Píngshí sānshí fēnzhōng, búguò xiànzài xiàbān shíjiān dǔchē, dàgài yào wǔshí duō fēnzhōng. / Wèn: Xiànzài zuò gōnggòng qìchē qù huǒchēzhàn dàgài yào duō cháng shíjiān?',
    'D: Scusi, quanto ci vuole in autobus da qui alla stazione? / U: Di solito 30 minuti, ma ora all’ora di punta c’è traffico, ci vorranno oltre 50 minuti. / Domanda: Quanto ci vuole ADESSO?',
    '现在坐公共汽车去火车站大概要多长时间？',
    'Xiànzài zuò gōnggòng qìchē qù huǒchēzhàn dàgài yào duō cháng shíjiān?',
    [
      { zh: '五十多分钟', py: 'wǔshí duō fēnzhōng', it: 'Oltre 50 minuti' },
      { zh: '三十分钟', py: 'sānshí fēnzhōng', it: '30 minuti' },
      { zh: '十五分钟', py: 'shíwǔ fēnzhōng', it: '15 minuti' },
    ],
    0,
    'Attenzione a 不过 (tuttavia): 30 minuti è il tempo abituale (平时), adesso (现在) servono oltre 50 minuti.'
  ),
  makeL4(
    'lg2_m17',
    'medium',
    17,
    [
      { role: 'm', text: '你觉得小王怎么样？我想介绍他来我们公司工作。' },
      { role: 'f', text: '他非常认真，英文也好，就是有时候太紧张了。' },
      { role: 'n', text: '女的觉得小王怎么样？' },
    ],
    '男：你觉得小王怎么样？我想介绍他来我们公司工作。\n女：他非常认真，英文也好，就是有时候太紧张了。\n问：女的觉得小王怎么样？',
    'Nán: Nǐ juéde Xiǎo Wáng zěnmeyàng? Wǒ xiǎng jièshào tā lái wǒmen gōngsī gōngzuò. / Nǚ: Tā fēicháng rènzhēn, Yīngwén yě hǎo, jiùshì yǒushíhou tài jǐnzhāng le. / Wèn: Nǚ de juéde Xiǎo Wáng zěnmeyàng?',
    'U: Cosa pensi di Xiao Wang? Vorrei presentarlo per lavorare nella nostra azienda. / D: È molto serio e bravo in inglese, solo che a volte è troppo nervoso. / Domanda: Cosa pensa la donna di Xiao Wang?',
    '女的觉得小王怎么样？',
    'Nǚ de juéde Xiǎo Wáng zěnmeyàng?',
    [
      { zh: '英文不太好', py: 'Yīngwén bú tài hǎo', it: 'Il suo inglese non è granché' },
      { zh: '工作认真，但有时紧张', py: 'gōngzuò rènzhēn, dàn yǒushí jǐnzhāng', it: 'Serio, ma a volte nervoso' },
      { zh: '不想来这家公司', py: 'bù xiǎng lái zhè jiā gōngsī', it: 'Non vuole venire in azienda' },
    ],
    1,
    '认真 (coscienzioso/serio) + 就是有时候太紧张 (ma a volte troppo nervoso).'
  ),
  makeL4(
    'lg2_m18',
    'medium',
    18,
    [
      { role: 'f', text: '我把钥匙忘在家里了，今天回不去怎么办？' },
      { role: 'm', text: '别着急，我这儿有你家的一把备用钥匙，下班后给你送过去。' },
      { role: 'n', text: '男的打算怎么帮女的？' },
    ],
    '女：我把钥匙忘在家里了，今天回不去怎么办？\n男：别着急，我这儿有你家的一把备用钥匙，下班后给你送过去。\n问：男的打算怎么帮女的？',
    'Nǚ: Wǒ bǎ yàoshi wàng zài jiālǐ le, jīntiān huí bu qù zěnme bàn? / Nán: Bié zháojí, wǒ zhèr yǒu nǐ jiā de yì bǎ bèiyòng yàoshi, xiàbān hòu gěi nǐ sòng guòqù. / Wèn: Nán de dǎsuàn zěnme bāng nǚ de?',
    'D: Ho dimenticato le chiavi in casa, come faccio oggi a rientrare? / U: Non ti preoccupare, ho una chiave di riserva di casa tua, te la porto dopo il lavoro. / Domanda: Come pensa di aiutarla l’uomo?',
    '男的打算怎么帮女的？',
    'Nán de dǎsuàn zěnme bāng nǚ de?',
    [
      { zh: '请她吃晚饭', py: 'qǐng tā chī wǎnfàn', it: 'Invitarla a cena' },
      { zh: '帮她找新房子', py: 'bāng tā zhǎo xīn fángzi', it: 'Aiutarla a cercare casa' },
      { zh: '下班后给她送钥匙', py: 'xiàbān hòu gěi tā sòng yàoshi', it: 'Portarle le chiavi dopo il lavoro' },
    ],
    2,
    '送过去 (sòng guòqù) = portare là; 钥匙 (yàoshi) = chiavi.'
  ),
  makeL4(
    'lg2_m19',
    'medium',
    19,
    [
      { role: 'm', text: '你不是说星期六要去爬山吗？怎么在家看电视？' },
      { role: 'f', text: '本来打算去的，可是早上起来发现腿还有点儿疼，就没去。' },
      { role: 'n', text: '女的为什么没去爬山？' },
    ],
    '男：你不是说星期六要去爬山吗？怎么在家看电视？\n女：本来打算去的，可是早上起来发现腿还有点儿疼，就没去。\n问：女的为什么没去爬山？',
    'Nán: Nǐ bú shì shuō xīngqīliù yào qù páshān ma? Zěnme zài jiā kàn diànshì? / Nǚ: Běnlái dǎsuàn qù de, kěshì zǎoshang qǐlái fāxiàn tuǐ hái yǒudiǎnr téng, jiù méi qù. / Wèn: Nǚ de wèishénme méi qù páshān?',
    'U: Non avevi detto che sabato andavi in montagna? Come mai guardi la TV a casa? / D: Volevo andarci, ma alzandomi stamattina avevo ancora male alla gamba, così non sono andata. / Domanda: Perché non è andata in montagna?',
    '女的为什么没去爬山？',
    'Nǚ de wèishénme méi qù páshān?',
    [
      { zh: '她的腿有点儿疼', py: 'tā de tuǐ yǒudiǎnr téng', it: 'Le faceva male la gamba' },
      { zh: '外面下大雨了', py: 'wàimiàn xià dàyǔ le', it: 'Fuori pioveva forte' },
      { zh: '朋友临时没来', py: 'péngyou línshí méi lái', it: 'L’amico non è venuto' },
    ],
    0,
    '腿有点儿疼 (tuǐ yǒudiǎnr téng) = le faceva un po’ male la gamba.'
  ),
  makeL4(
    'lg2_m20',
    'medium',
    20,
    [
      { role: 'f', text: '这次考试的成绩出来了，你考得怎么样？' },
      { role: 'm', text: '听力满分，阅读错了两道题，一共九十六分，比上次高了八分。' },
      { role: 'n', text: '男的上次考了多少分？' },
    ],
    '女：这次考试的成绩出来了，你考得怎么样？\n男：听力满分，阅读错了两道题，一共九十六分，比上次高了八分。\n问：男的上次考了多少分？',
    'Nǚ: Zhè cì kǎoshì de chéngjì chūlái le, nǐ kǎo de zěnmeyàng? / Nán: Tīnglì mǎnfēn, yuèdú cuò le liǎng dào tí, yígòng jiǔshíliù fēn, bǐ shàng cì gāo le bā fēn. / Wèn: Nán de shàng cì kǎo le duōshao fēn?',
    'D: Sono usciti i voti dell’esame, com’è andata? / U: Ascolto punteggio pieno, in lettura ho sbagliato due domande, 96 punti in totale, 8 punti in più della volta scorsa. / Domanda: Quanto aveva preso la volta scorsa?',
    '男的上次考了多少分？',
    'Nán de shàng cì kǎo le duōshao fēn?',
    [
      { zh: '九十六分', py: 'jiǔshíliù fēn', it: '96 punti' },
      { zh: '八十八分', py: 'bāshíbā fēn', it: '88 punti' },
      { zh: '九十八分', py: 'jiǔshíbā fēn', it: '98 punti' },
    ],
    1,
    'Calcolo HSK 2 tipico: 96 − 8 = 88 punti (八十八分) presi la volta precedente!'
  ),

  // =========================================================================
  // HSK 2 — DIFFICILE (20 esercizi: sfumature, negazioni doppie, inferenze)
  // =========================================================================
  makeL1(
    'lg2_h01',
    'hard',
    1,
    [{ role: 'f', text: '早饭我平时喝牛奶吃鸡蛋，但是今天早上冰箱里没牛奶了，我就下了一碗面条，喝了杯白水。' }],
    '早饭我平时喝牛奶吃鸡蛋，但是今天早上冰箱里没牛奶了，我就下了一碗面条，喝了杯白水。',
    'Zǎofàn wǒ píngshí hē niúnǎi chī jīdàn, dànshì jīntiān zǎoshang bīngxiāng lǐ méi niúnǎi le, wǒ jiù xià le yì wǎn miàntiáo, hē le bēi báishuǐ.',
    'Di solito a colazione bevo latte e mangio uova, ma stamattina non c’era latte in frigo, così mi sono fatta una ciotola di noodles e un bicchiere d’acqua.',
    ['eggs_milk', 'noodles_water', 'steamed_buns'],
    1,
    'Distingui l’abitudine (平时喝牛奶吃鸡蛋) da ciò che ha realmente mangiato stamattina (面条和水).'
  ),
  makeL1(
    'lg2_h02',
    'hard',
    2,
    [{ role: 'm', text: '本来我们想坐飞机去青岛，可是机票太贵了，后来决定坐船，既便宜又能看海景。' }],
    '本来我们想坐飞机去青岛，可是机票太贵了，后来决定坐船，既便宜又能看海景。',
    'Běnlái wǒmen xiǎng zuò fēijī qù Qīngdǎo, kěshì jīpiào tài guì le, hòulái juédìng zuò chuán, jì piányi yòu néng kàn hǎijǐng.',
    'All’inizio volevamo prendere l’aereo per Qingdao, ma i biglietti erano troppo cari; alla fine abbiamo deciso di andare in nave, è economica e si vede il mare.',
    ['airplane', 'train_station', 'cruise_ship'],
    2,
    '本来想…可是…后来决定 = cambio di piano: scartano l’aereo e scelgono 坐船 (nave).'
  ),
  makeL1(
    'lg2_h03',
    'hard',
    3,
    [{ role: 'f', text: '我买的两个杯子不是不一样的颜色，是一模一样的两个，一个给我用，一个给我姐姐用。' }],
    '我买的两个杯子不是不一样的颜色，是一模一样的两个，一个给我用，一个给我姐姐用。',
    'Wǒ mǎi de liǎng ge bēizi bú shì bù yíyàng de yánsè, shì yìmú-yíyàng de liǎng ge, yí ge gěi wǒ yòng, yí ge gěi wǒ jiějie yòng.',
    'Le due tazze che ho comprato non sono di colori diversi: sono due tazze identiche, una per me e una per mia sorella.',
    ['two_matching_cups', 'single_cup', 'phone_two_cups'],
    0,
    'Doppia negazione 不是不一样的 (= uguali) + 一模一样 = due tazze uguali.'
  ),
  makeL1(
    'lg2_h04',
    'hard',
    4,
    [{ role: 'm', text: '医生让我这几天别去公司上班了，也别运动，必须在床上好好休息。' }],
    '医生让我这几天别去公司上班了，也别运动，必须在床上好好休息。',
    'Yīshēng ràng wǒ zhè jǐ tiān bié qù gōngsī shàngbān le, yě bié yùndòng, bìxū zài chuáng shàng hǎohāo xiūxi.',
    'Il medico mi ha detto di non andare al lavoro né fare sport per questi giorni, devo riposare bene a letto.',
    ['office_files', 'sick_bed', 'morning_jog'],
    1,
    '别去上班 e 别运动 sono divieti; l’azione richiesta è 在床上休息 (riposare a letto malato).'
  ),
  makeL1(
    'lg2_h05',
    'hard',
    5,
    [{ role: 'f', text: '手表上现在是九点十分，不过我的表慢了十分钟，实际上已经九点二十了！' }],
    '手表上现在是九点十分，不过我的表慢了十分钟，实际上已经九点二十了！',
    'Shǒubiǎo shàng xiànzài shì jiǔ diǎn shí fēn, búguò wǒ de biǎo màn le shí fēnzhōng, shíjìshàng yǐjīng jiǔ diǎn èrshí le!',
    'L’orologio segna le 9:10, ma è indietro di 10 minuti: in realtà sono già le 9:20!',
    ['clock_608', 'tired_clock12', 'clock_920'],
    2,
    '慢了十分钟 (indietro di 10 min): 9:10 + 10 min = 9:20 (九点二十分).'
  ),

  // Hard L2 (Q6-10)
  makeL2(
    'lg2_h06',
    'hard',
    6,
    [{ role: 'm', text: '我不是不想去参加他的生日晚会，只是那天晚上我得去机场接我父母。' }],
    '我不是不想去参加他的生日晚会，只是那天晚上我得去机场接我父母。',
    'Wǒ bú shì bù xiǎng qù cānjiā tā de shēngrì wǎnhuì, zhǐshì nà tiān wǎnshang wǒ děi qù jīchǎng jiē wǒ fùmǔ.',
    'Non è che non voglia andare alla sua festa di compleanno, è solo che quella sera devo andare in aeroporto a prendere i miei genitori.',
    [
      { zh: '他那天去不了晚会', py: 'Tā nà tiān qù bu liǎo wǎnhuì', it: 'Quella sera non potrà andare alla festa' },
      { zh: '他不喜欢参加晚会', py: 'Tā bù xǐhuan cānjiā wǎnhuì', it: 'Non gli piacciono le feste' },
      { zh: '他父母也会去晚会', py: 'Tā fùmǔ yě huì qù wǎnhuì', it: 'Anche i genitori vanno alla festa' },
    ],
    0,
    '不是不想…只是…得… = vorrebbe andare ma ha un impegno inevitabile, quindi non potrà partecipare.'
  ),
  makeL2(
    'lg2_h07',
    'hard',
    7,
    [{ role: 'f', text: '小李比我早来公司两年，可他对这台新电脑还没有我熟悉呢。' }],
    '小李比我早来公司两年，可他对这台新电脑还没有我熟悉呢。',
    'Xiǎo Lǐ bǐ wǒ zǎo lái gōngsī liǎng nián, kě tā duì zhè tái xīn diànnǎo hái méiyǒu wǒ shúxi ne.',
    'Xiao Li è arrivato in azienda due anni prima di me, ma ha meno dimestichezza di me con questo nuovo computer.',
    [
      { zh: '小李更熟悉新电脑', py: 'Xiǎo Lǐ gèng shúxi xīn diànnǎo', it: 'Xiao Li conosce meglio il computer' },
      { zh: '说话人更熟悉新电脑', py: 'Shuōhuàrén gèng shúxi xīn diànnǎo', it: 'Chi parla conosce meglio il computer' },
      { zh: '说话人先来公司', py: 'Shuōhuàrén xiān lái gōngsī', it: 'Chi parla è arrivato prima in azienda' },
    ],
    1,
    'A 没有 B + agg. significa "A non è quanto B": Xiao Li è meno pratico di chi parla con il nuovo PC.'
  ),
  makeL2(
    'lg2_h08',
    'hard',
    8,
    [{ role: 'm', text: '原价三百块的鞋子今天打八折，不过会员卡不能再减钱了。' }],
    '原价三百块的鞋子今天打八折，不过会员卡不能再减钱了。',
    'Yuánjià sānbǎi kuài de xiézi jīntiān dǎ bā zhé, búguò huìyuánkǎ bù néng zài jiǎn qián le.',
    'Le scarpe dal prezzo originale di 300 yuan oggi hanno il 20% di sconto (paghi l’80%), ma la tessera soci non dà ulteriore sconto.',
    [
      { zh: '三百块', py: 'sānbǎi kuài', it: '300 yuan' },
      { zh: '八十块', py: 'bāshí kuài', it: '80 yuan' },
      { zh: '二百四十块', py: 'èrbǎi sìshí kuài', it: '240 yuan' },
    ],
    2,
    'In cinese 打八折 = pagare l’80% (sconto 20%): 300 × 0,8 = 240 yuan (二百四十块)!'
  ),
  makeL2(
    'lg2_h09',
    'hard',
    9,
    [{ role: 'f', text: '你别怪他了，他也是第一次办这种活动，难免会出一点儿小错。' }],
    '你别怪他了，他也是第一次办这种活动，难免会出一点儿小错。',
    'Nǐ bié guài tā le, tā yě shì dì-yī cì bàn zhè zhǒng huódòng, nánmiǎn huì chū yìdiǎnr xiǎo cuò.',
    'Non dargli la colpa, è anche la prima volta che organizza un evento del genere, è inevitabile fare qualche piccolo errore.',
    [
      { zh: '劝对方理解他', py: 'quàn duìfāng lǐjiě tā', it: 'Invita l’altro a essere comprensivo' },
      { zh: '觉得他很不认真', py: 'juéde tā hěn bú rènzhēn', it: 'Pensa che lui sia poco serio' },
      { zh: '活动非常完美没出错', py: 'huódòng fēicháng wánměi méi chūcuò', it: 'L’evento non ha avuto errori' },
    ],
    0,
    '别怪他 (non biasimarlo) indica che sta difendendo la persona invitando alla comprensione.'
  ),
  makeL2(
    'lg2_h10',
    'hard',
    10,
    [{ role: 'm', text: '会议从上午九点半改到下午两点了，地点还在三楼会议室，没有变化。' }],
    '会议从上午九点半改到下午两点了，地点还在三楼会议室，没有变化。',
    'Huìyì cóng shàngwǔ jiǔ diǎn bàn gǎi dào xiàwǔ liǎng diǎn le, dìdiǎn hái zài sānlóu huìyìshì, méiyǒu biànhuà.',
    'La riunione è stata spostata dalle 9:30 del mattino alle 14:00 del pomeriggio; il luogo resta la sala al terzo piano, invariato.',
    [
      { zh: '时间没变，地点变了', py: 'shíjiān méi biàn, dìdiǎn biàn le', it: 'Orario invariato, luogo cambiato' },
      { zh: '时间变了，地点没变', py: 'shíjiān biàn le, dìdiǎn méi biàn', it: 'Orario cambiato, luogo invariato' },
      { zh: '会议取消了', py: 'huìyì qǔxiāo le', it: 'La riunione è annullata' },
    ],
    1,
    '从…改到… (spostata dalle 9:30 alle 14:00) + 地点没有变化 (luogo invariato).'
  ),

  // Hard L3 (Q11-15)
  makeL3(
    'lg2_h11',
    'hard',
    11,
    [
      { role: 'f', text: '你刚才不是说想去吃面条吗？怎么走到火锅店门口了？' },
      { role: 'm', text: '天太冷了，大家一致觉得还是吃热乎乎的火锅更舒服！' },
    ],
    '女：你刚才不是说想去吃面条吗？怎么走到火锅店门口了？\n男：天太冷了，大家一致觉得还是吃热乎乎的火锅更舒服！',
    'Nǚ: Nǐ gāngcái bú shì shuō xiǎng qù chī miàntiáo ma? Zěnme zǒudào huǒguōdiàn ménkǒu le? / Nán: Tiān tài lěng le, dàjiā yízhì juéde háishi chī rèhūhū de huǒguō gèng shūfu!',
    'D: Poco fa non avevi detto che volevi mangiare noodles? Perché siamo davanti al ristorante di hotpot? / U: Fa troppo freddo, tutti pensano che sia meglio un hotpot fumante!',
    ['noodles_water', 'dumplings_plate', 'hotpot_dinner', 'steamed_buns', 'rice_veggies'],
    2,
    '还是吃火锅更舒服 = la scelta finale di gruppo è 火锅 (hotpot), non i noodles.'
  ),
  makeL3(
    'lg2_h12',
    'hard',
    12,
    [
      { role: 'm', text: '小张，你女儿的画画比赛得了第一名，真厉害！' },
      { role: 'f', text: '谢谢！她每天放学回家，写完作业就自己支起画架练习。' },
    ],
    '男：小张，你女儿的画画比赛得了第一名，真厉害！\n女：谢谢！她每天放学回家，写完作业就自己支起画架练习。',
    'Nán: Xiǎo Zhāng, nǐ nǚ’ér de huàhuà bǐsài dé le dì-yī míng, zhēn lìhai! / Nǚ: Xièxie! Tā měitiān fàngxué huí jiā, xiěwán zuòyè jiù zìjǐ zhīqǐ huàjià liànxí.',
    'U: Xiao Zhang, tua figlia ha vinto il primo premio alla gara di pittura, bravissima! / D: Grazie! Ogni giorno dopo i compiti apre il cavalletto e si esercita.',
    ['writing_desk', 'classroom_exam', 'library_reading', 'painting_easel', 'headphones_music'],
    3,
    '画画比赛 (gara di pittura) + 画架 (cavalletto) = dipingere.'
  ),
  makeL3(
    'lg2_h13',
    'hard',
    13,
    [
      { role: 'f', text: '你不是说手机和两本书都在桌上吗？我只看见手机和两个杯子。' },
      { role: 'm', text: '哦，对不起，书刚才被我放回书架上去了。' },
    ],
    '女：你不是说手机和两本书都在桌上吗？我只看见手机和两个杯子。\n男：哦，对不起，书刚才被我放回书架上去了。',
    'Nǚ: Nǐ bú shì shuō shǒujī hé liǎng běn shū dōu zài zhuō shàng ma? Wǒ zhǐ kànjiàn shǒujī hé liǎng ge bēizi. / Nán: Ò, duìbuqǐ, shū gāngcái bèi wǒ fànghuí shūjià shàng qù le.',
    'D: Non avevi detto che sul tavolo c’erano il telefono e due libri? Io vedo solo il telefono e due tazze. / U: Ah scusa, i libri li ho rimessi sullo scaffale poco fa.',
    ['coffee_two_books', 'two_books', 'two_matching_cups', 'smartphone', 'phone_two_cups'],
    4,
    'I libri sono stati rimossi: sul tavolo ci sono 手机和两个杯子 (telefono e due tazze).'
  ),
  makeL3(
    'lg2_h14',
    'hard',
    14,
    [
      { role: 'm', text: '请问，你们这里有没有靠窗的座位？我们四个人。' },
      { role: 'f', text: '实在不好意思，靠窗的都坐满了，里面这张圆桌可以吗？' },
    ],
    '男：请问，你们这里有没有靠窗的座位？我们四个人。\n女：实在不好意思，靠窗的都坐满了，里面这张圆桌可以吗？',
    'Nán: Qǐngwèn, nǐmen zhèlǐ yǒu méiyǒu kàochuāng de zuòwèi? Wǒmen sì ge rén. / Nǚ: Shízài bù hǎoyìsi, kàochuāng de dōu zuòmǎn le, lǐmiàn zhè zhāng yuánzhuō kěyǐ ma?',
    'U: Scusi, avete un tavolo vicino alla finestra? Siamo in quattro. / D: Mi dispiace tanto, quelli vicino alla finestra sono pieni, va bene questo tavolo rotondo all’interno?',
    ['restaurant_table', 'hotel_room', 'classroom_light', 'supermarket', 'cinema_screen'],
    0,
    'Dialogo ambientato al ristorante (靠窗的座位, 四个人, 圆桌).'
  ),
  makeL3(
    'lg2_h15',
    'hard',
    15,
    [
      { role: 'f', text: '快看手机，登机口从八号改到十二号了！' },
      { role: 'm', text: '幸好你看了一眼，我们赶紧走过去吧，还有二十分钟就开始登机了。' },
    ],
    '女：快看手机，登机口从八号改到十二号了！\n男：幸好你看了一眼，我们赶紧走过去吧，还有二十分钟就开始登机了。',
    'Nǚ: Kuài kàn shǒujī, dēngjīkǒu cóng bā hào gǎi dào shí’èr hào le! / Nán: Xìnghǎo nǐ kàn le yì yǎn, wǒmen gǎnjǐn zǒu guòqù ba, hái yǒu èrshí fēnzhōng jiù kāishǐ dēngjī le.',
    'D: Guarda subito il telefono, il gate è cambiato dall’8 al 12! / U: Meno male che hai controllato, sbrighiamoci ad andare là, tra 20 minuti inizia l’imbarco.',
    ['train_station', 'airport_gate', 'subway_home', 'city_bus', 'taxi_station'],
    1,
    '登机口 (dēngjīkǒu) = gate d’imbarco in aeroporto.'
  ),

  // Hard L4 (Q16-20)
  makeL4(
    'lg2_h16',
    'hard',
    16,
    [
      { role: 'f', text: '我们买晚上七点那场电影的票吧？' },
      { role: 'm', text: '七点的只剩第一排了，看久了脖子疼。不如买七点四十的，中间还有好位子。' },
      { role: 'f', text: '行，那就七点四十的吧，我们还可以先去喝杯咖啡。' },
      { role: 'n', text: '他们最后决定看几点的电影？' },
    ],
    '女：我们买晚上七点那场电影的票吧？\n男：七点的只剩第一排了，看久了脖子疼。不如买七点四十的，中间还有好位子。\n女：行，那就七点四十的吧，我们还可以先去喝杯咖啡。\n问：他们最后决定看几点的电影？',
    'Nǚ: Wǒmen mǎi wǎnshang qī diǎn nà chǎng diànyǐng de piào ba? / Nán: Qī diǎn de zhǐ shèng dì-yī pái le, kàn jiǔ le bózi téng. Bùrú mǎi qī diǎn sìshí de, zhōngjiān hái yǒu hǎo wèizi. / Nǚ: Xíng, nà jiù qī diǎn sìshí de ba, wǒmen hái kěyǐ xiān qù hē bēi kāfēi. / Wèn: Tāmen zuìhòu juédìng kàn jǐ diǎn de diànyǐng?',
    'D: Compriamo i biglietti per lo spettacolo delle 19? / U: Per le 19 resta solo la prima fila, fa male al collo. Meglio quello delle 19:40, ci sono bei posti al centro. / D: Ok, 19:40, così prima prendiamo un caffè. / Domanda: Quale spettacolo scelgono alla fine?',
    '他们最后决定看几点的电影？',
    'Tāmen zuìhòu juédìng kàn jǐ diǎn de diànyǐng?',
    [
      { zh: '晚上七点', py: 'wǎnshang qī diǎn', it: 'Alle 19:00' },
      { zh: '晚上七点四十', py: 'wǎnshang qī diǎn sìshí', it: 'Alle 19:40' },
      { zh: '晚上八点四十', py: 'wǎnshang bā diǎn sìshí', it: 'Alle 20:40' },
    ],
    1,
    '不如… (sarebbe meglio…) introduce l’alternativa accettata con 行，那就七点四十的吧.'
  ),
  makeL4(
    'lg2_h17',
    'hard',
    17,
    [
      { role: 'm', text: '听说你搬到市中心去了，房租一定很贵吧？' },
      { role: 'f', text: '房租确实比以前贵了五百块，不过每天上班省了一个小时的地铁时间，我觉得很值。' },
      { role: 'n', text: '女的为什么觉得搬家很值得？' },
    ],
    '男：听说你搬到市中心去了，房租一定很贵吧？\n女：房租确实比以前贵了五百块，不过每天上班省了一个小时的地铁时间，我觉得很值。\n问：女的为什么觉得搬家很值得？',
    'Nán: Tīngshuō nǐ bān dào shìzhōngxīn qù le, fángzū yídìng hěn guì ba? / Nǚ: Fángzū quèshí bǐ yǐqián guì le wǔbǎi kuài, búguò měitiān shàngbān shěng le yí ge xiǎoshí de dìtiě shíjiān, wǒ juéde hěn zhí. / Wèn: Nǚ de wèishénme juéde bānjiā hěn zhíde?',
    'U: Ho sentito che ti sei trasferita in centro, l’affitto sarà carissimo! / D: È vero che costa 500 yuan in più, ma ogni giorno risparmio un’ora di metro per andare al lavoro, ne vale la pena. / Domanda: Perché pensa che ne valga la pena?',
    '女的为什么觉得搬家很值得？',
    'Nǚ de wèishénme juéde bānjiā hěn zhíde?',
    [
      { zh: '上班路上省了很多时间', py: 'shàngbān lùshang shěng le hěn duō shíjiān', it: 'Risparmia molto tempo per andare al lavoro' },
      { zh: '新房子房租更便宜', py: 'xīn fángzi fángzū gèng piányi', it: 'Il nuovo affitto è più economico' },
      { zh: '公司帮她付房租', py: 'gōngsī bāng tā fù fángzū', it: 'L’azienda le paga l’affitto' },
    ],
    0,
    '省了一个小时的地铁时间 = risparmia un’ora di tragitto in metro ogni giorno.'
  ),
  makeL4(
    'lg2_h18',
    'hard',
    18,
    [
      { role: 'f', text: '刘老师，这篇课文里的生词我背了好几遍，可是第二天还是会忘。' },
      { role: 'm', text: '光死记硬背不行，你要把新词放进句子里多说多用，这样才记得牢。' },
      { role: 'n', text: '刘老师建议女的怎么记生词？' },
    ],
    '女：刘老师，这篇课文里的生词我背了好几遍，可是第二天还是会忘。\n男：光死记硬背不行，你要把新词放进句子里多说多用，这样才记得牢。\n问：刘老师建议女的怎么记生词？',
    'Nǚ: Liú lǎoshī, zhè piān kèwén lǐ de shēngcí wǒ bèi le hǎojǐ biàn, kěshì dì-èr tiān háishi huì wàng. / Nán: Guāng sǐjì-yìngbèi bù xíng, nǐ yào bǎ xīncí fàngjìn jùzi lǐ duō shuō duō yòng, zhèyàng cái jì de láo. / Wèn: Liú lǎoshī jiànyì nǚ de zěnme jì shēngcí?',
    'D: Prof. Liu, ho ripassato le parole nuove tante volte ma il giorno dopo le dimentico. / U: Memorizzarle a pappagallo non basta, devi inserirle in frasi e usarle parlando. / Domanda: Cosa consiglia il prof. Liu?',
    '刘老师建议女的怎么记生词？',
    'Liú lǎoshī jiànyì nǚ de zěnme jì shēngcí?',
    [
      { zh: '每天多抄写十遍', py: 'měitiān duō chāoxiě shí biàn', it: 'Ricopiarle dieci volte al giorno' },
      { zh: '只听录音不看书', py: 'zhǐ tīng lùyīn bú kàn shū', it: 'Ascoltare solo audio senza leggere' },
      { zh: '放在句子里多说多用', py: 'fàng zài jùzi lǐ duō shuō duō yòng', it: 'Usarle dentro frasi parlando' },
    ],
    2,
    '把新词放进句子里多说多用 = mettere le parole nuove in frasi e usarle attivamente.'
  ),
  makeL4(
    'lg2_h19',
    'hard',
    19,
    [
      { role: 'm', text: '喂，快递到了，请问您在家吗？' },
      { role: 'f', text: '我现在在公司开会呢，麻烦您先帮我放在楼下超市，我晚上六点下班去拿。' },
      { role: 'n', text: '女的让快递员把东西放哪儿？' },
    ],
    '男：喂，快递到了，请问您在家吗？\n女：我现在在公司开会呢，麻烦您先帮我放在楼下超市，我晚上六点下班去拿。\n问：女的让快递员把东西放哪儿？',
    'Nán: Wèi, kuàidì dào le, qǐngwèn nín zài jiā ma? / Nǚ: Wǒ xiànzài zài gōngsī kāihuì ne, máfan nín xiān bāng wǒ fàng zài lóuxià chāoshì, wǒ wǎnshang liù diǎn xiàbān qù ná. / Wèn: Nǚ de ràng kuàidìyuán bǎ dōngxi fàng nǎr?',
    'U: Pronto, è arrivato il corriere, è in casa? / D: Ora sono in riunione in azienda, potrebbe lasciarlo al supermercato sotto casa? Lo ritiro alle 18 dopo il lavoro. / Domanda: Dove chiede di lasciare il pacco?',
    '女的让快递员把东西放哪儿？',
    'Nǚ de ràng kuàidìyuán bǎ dōngxi fàng nǎr?',
    [
      { zh: '楼下超市', py: 'lóuxià chāoshì', it: 'Al supermercato sotto casa' },
      { zh: '公司门口', py: 'gōngsī ménkǒu', it: 'All’ingresso dell’azienda' },
      { zh: '家里桌上', py: 'jiālǐ zhuō shàng', it: 'Sul tavolo di casa' },
    ],
    0,
    '放在楼下超市 = lasciarlo al supermercato al piano terra / sotto casa.'
  ),
  makeL4(
    'lg2_h20',
    'hard',
    20,
    [
      { role: 'f', text: '老王，这周日我们老同学聚会，一共来了几个人？' },
      { role: 'm', text: '本来报名的有十二个，后来小张出国出差，小李临时生病，所以最后只来了十个。' },
      { role: 'n', text: '聚会最后来了多少个同学？' },
    ],
    '女：老王，这周日我们老同学聚会，一共来了几个人？\n男：本来报名的有十二个，后来小张出国出差，小李临时生病，所以最后只来了十个。\n问：聚会最后来了多少个同学？',
    'Nǚ: Lǎo Wáng, zhè zhōurì wǒmen lǎo tóngxué jùhuì, yígòng lái le jǐ ge rén? / Nán: Běnlái bàomíng de yǒu shí’èr ge, hòulái Xiǎo Zhāng chūguó chūchāi, Xiǎo Lǐ línshí shēngbìng, suǒyǐ zuìhòu zhǐ lái le shí ge. / Wèn: Jùhuì zuìhòu lái le duōshao ge tóngxué?',
    'D: Lao Wang, alla rimpatriata di domenica quanti eravamo in tutto? / U: Si erano iscritti in 12, ma Xiao Zhang era all’estero per lavoro e Xiao Li si è ammalato, quindi alla fine siamo venuti solo in 10. / Domanda: Quanti ex compagni sono venuti alla fine?',
    '聚会最后来了多少个同学？',
    'Jùhuì zuìhòu lái le duōshao ge tóngxué?',
    [
      { zh: '十二个', py: 'shí’èr ge', it: '12 persone' },
      { zh: '十个', py: 'shí ge', it: '10 persone' },
      { zh: '八个', py: 'bā ge', it: '8 persone' },
    ],
    1,
    '12 iscritti − 2 assenti (Xiao Zhang e Xiao Li) = 10 presenti (十个).'
  ),
];
