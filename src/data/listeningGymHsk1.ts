import type {
  ExamImageChoice,
  ExamOption,
  ExamSceneId,
  ListeningDifficulty,
  ListeningGymQuestion,
  SpeechSegment,
} from '../types';

type SceneMeta = {
  zh: string;
  py: string;
  it: string;
  en: string;
};

/**
 * Shared captions for visual scenes used across Listening Gym L1 (grid3) & L3 (match5).
 * Every key is strictly validated against ExamSceneId in src/types.ts.
 */
export const GYM_SCENE_META: Record<ExamSceneId, SceneMeta> = {
  milk_drink: { zh: '喝牛奶', py: 'hē niúnǎi', it: 'Bere latte', en: 'Drinking milk' },
  cooking_dinner: { zh: '做饭', py: 'zuò fàn', it: 'Cucinare', en: 'Cooking' },
  two_books: { zh: '两本书', py: 'liǎng běn shū', it: 'Due libri', en: 'Two books' },
  sleeping_bed: { zh: '睡觉', py: 'shuìjiào', it: 'Dormire', en: 'Sleeping' },
  wooden_chair: { zh: '一把椅子', py: 'yì bǎ yǐzi', it: 'Una sedia', en: 'A wooden chair' },
  library_reading: { zh: '看书', py: 'kàn shū', it: 'Leggere in biblioteca', en: 'Reading books' },
  cold_winter: { zh: '天气很冷', py: 'tiānqì hěn lěng', it: 'Freddo d’inverno', en: 'Cold weather' },
  five_chairs: { zh: '五把椅子', py: 'wǔ bǎ yǐzi', it: 'Cinque sedie', en: 'Five chairs' },
  headphones_music: { zh: '听音乐', py: 'tīng yīnyuè', it: 'Ascoltare musica', en: 'Listening to music' },
  fruit_basket: { zh: '水果', py: 'shuǐguǒ', it: 'Frutta', en: 'Fruit basket' },
  hospital: { zh: '医院', py: 'yīyuàn', it: 'Ospedale', en: 'Hospital' },
  white_dog: { zh: '白色小狗', py: 'báisè xiǎo gǒu', it: 'Cagnolino bianco', en: 'White dog' },
  black_cat: { zh: '黑色小猫', py: 'hēisè xiǎo māo', it: 'Gatto nero', en: 'Black cat' },
  clothes_shop: { zh: '买衣服', py: 'mǎi yīfu', it: 'Negozio di vestiti', en: 'Clothes shop' },
  polite_bow: { zh: '说谢谢', py: 'shuō xièxie', it: 'Ringraziare', en: 'Saying thank you' },
  locked_door: { zh: '关门', py: 'guān mén', it: 'Porta chiusa', en: 'Closed door' },
  cinema_screen: { zh: '看电影', py: 'kàn diànyǐng', it: 'Guardare un film', en: 'Watching a movie' },
  father_daughter: { zh: '爸爸和女儿', py: 'bàba hé nǚ’ér', it: 'Papà e figlia', en: 'Father and daughter' },
  bicycle: { zh: '骑自行车', py: 'qí zìxíngchē', it: 'Bicicletta', en: 'Bicycle' },
  breakfast_table: { zh: '吃早饭', py: 'chī zǎofàn', it: 'Fare colazione', en: 'Breakfast table' },
  hot_sun: { zh: '天气很热', py: 'tiānqì hěn rè', it: 'Sole caldo', en: 'Hot sunny day' },
  clock_608: { zh: '六点零八分', py: 'liù diǎn líng bā fēn', it: 'Le 6:08', en: '6:08 o’clock' },
  doctor_patient: { zh: '看医生', py: 'kàn yīshēng', it: 'Dal medico', en: 'Doctor and patient' },
  train_station: { zh: '火车站', py: 'huǒchēzhàn', it: 'Stazione dei treni', en: 'Train station' },
  birthday_cake: { zh: '生日蛋糕', py: 'shēngrì dàngāo', it: 'Torta di compleanno', en: 'Birthday cake' },
  smartphone: { zh: '打电话', py: 'dǎ diànhuà', it: 'Telefonare', en: 'Making a phone call' },
  black_car: { zh: '开车', py: 'kāi chē', it: 'Auto nera', en: 'Black car' },
  soccer_play: { zh: '踢足球', py: 'tī zúqiú', it: 'Giocare a calcio', en: 'Playing soccer' },
  airplane: { zh: '坐飞机', py: 'zuò fēijī', it: 'Aereo', en: 'Airplane' },
  rice_veggies: { zh: '吃米饭和菜', py: 'chī mǐfàn hé cài', it: 'Riso e verdure', en: 'Rice and vegetables' },
  supermarket: { zh: '去商店买东西', py: 'qù shāngdiàn mǎi dōngxi', it: 'Negozio / Supermercato', en: 'Supermarket' },
  waitress_tray: { zh: '服务员', py: 'fúwùyuán', it: 'Cameriera', en: 'Waitress' },
  park_walk: { zh: '在公园散步', py: 'zài gōngyuán sànbù', it: 'Passeggiare al parco', en: 'Walking in the park' },
  taxi_station: { zh: '坐出租车', py: 'zuò chūzūchē', it: 'Prendere il taxi', en: 'Taking a taxi' },
  keys_chair: { zh: '椅子上的钥匙', py: 'yǐzi shàng de yàoshi', it: 'Chiavi sulla sedia', en: 'Keys on the chair' },
  airport_gate: { zh: '在机场', py: 'zài jīchǎng', it: 'In aeroporto', en: 'Airport gate' },
  sick_bed: { zh: '生病休息', py: 'shēngbìng xiūxi', it: 'Riposare a letto', en: 'Resting in bed' },
  shanghai_travel: { zh: '去上海旅游', py: 'qù Shànghǎi lǚyóu', it: 'Viaggio a Shanghai', en: 'Trip to Shanghai' },
  morning_jog: { zh: '早上跑步', py: 'zǎoshang pǎobù', it: 'Correre al mattino', en: 'Morning jog' },
  subway_home: { zh: '坐地铁回家', py: 'zuò dìtiě huí jiā', it: 'Tornare in metro', en: 'Taking the subway' },
  chopsticks_bowl: { zh: '碗和筷子', py: 'wǎn hé kuàizi', it: 'Ciotola e bacchette', en: 'Bowl and chopsticks' },
  restaurant_table: { zh: '在饭馆吃饭', py: 'zài fànguǎn chīfàn', it: 'Mangiare al ristorante', en: 'Eating at a restaurant' },
  coffee_two_books: { zh: '咖啡和书', py: 'kāfēi hé shū', it: 'Caffè e due libri', en: 'Coffee and books' },
  tired_clock12: { zh: '十二点很累', py: 'shí’èr diǎn hěn lèi', it: 'Mezzanotte, stanco', en: 'Tired at 12 o’clock' },
  bank_left: { zh: '银行', py: 'yínháng', it: 'Banca sulla sinistra', en: 'Bank on the left' },
  classroom_exam: { zh: '在教室考试', py: 'zài jiàoshì kǎoshì', it: 'Esame in aula', en: 'Exam in classroom' },
  wide_road: { zh: '大路', py: 'dà lù', it: 'Strada larga', en: 'Wide road' },
  sunglasses_sun: { zh: '晴天', py: 'qíngtiān', it: 'Giornata di sole', en: 'Sunny day' },
  cruise_ship: { zh: '坐船', py: 'zuò chuán', it: 'Viaggiare in nave', en: 'Cruise ship' },
  family_photo: { zh: '一家人', py: 'yì jiā rén', it: 'Foto di famiglia', en: 'Family photo' },
  painting_easel: { zh: '画画', py: 'huà huà', it: 'Dipingere', en: 'Painting' },
  swimming_pool: { zh: '游泳', py: 'yóuyǒng', it: 'Nuotare in piscina', en: 'Swimming' },
  map_directions: { zh: '看地图问路', py: 'kàn dìtú wèn lù', it: 'Chiedere indicazioni', en: 'Checking a map' },
  classroom_light: { zh: '明亮的教室', py: 'míngliàng de jiàoshì', it: 'Aula luminosa', en: 'Bright classroom' },
  beach_sea: { zh: '海边', py: 'hǎibiān', it: 'Al mare', en: 'At the beach' },
  thick_dictionary: { zh: '词典', py: 'cídiǎn', it: 'Dizionario spesso', en: 'Thick dictionary' },
  writing_desk: { zh: '写汉字', py: 'xiě Hànzì', it: 'Scrivere alla scrivania', en: 'Writing at desk' },
  single_cup: { zh: '一个杯子', py: 'yí ge bēizi', it: 'Un bicchiere', en: 'Single cup' },
  tea_cup: { zh: '喝茶', py: 'hē chá', it: 'Bere il tè', en: 'Drinking tea' },
  open_door: { zh: '开门', py: 'kāi mén', it: 'Porta aperta', en: 'Open door' },
  snowfall: { zh: '下雪了', py: 'xià xuě le', it: 'Nevica', en: 'Snowing' },
  rain_umbrella: { zh: '下雨了', py: 'xià yǔ le', it: 'Piove con ombrello', en: 'Raining' },
  clock_920: { zh: '九点二十分', py: 'jiǔ diǎn èrshí fēn', it: 'Le 9:20', en: '9:20 o’clock' },
  sister_brother: { zh: '姐姐和弟弟', py: 'jiějie hé dìdi', it: 'Sorella e fratello', en: 'Sister and brother' },
  steamed_buns: { zh: '包子', py: 'bāozi', it: 'Panini al vapore', en: 'Steamed buns' },
  phone_two_cups: { zh: '手机和两个杯子', py: 'shǒujī hé liǎng ge bēizi', it: 'Telefono e due tazze', en: 'Phone and two cups' },
  dumplings_plate: { zh: '吃饺子', py: 'chī jiǎozi', it: 'Mangiare ravioli', en: 'Eating dumplings' },
  laptop_night: { zh: '晚上用电脑', py: 'wǎnshang yòng diànnǎo', it: 'Computer di sera', en: 'Using laptop at night' },
  two_matching_cups: { zh: '两个一样的杯子', py: 'liǎng ge yíyàng de bēizi', it: 'Due tazze uguali', en: 'Two matching cups' },
  eggs_milk: { zh: '鸡蛋和牛奶', py: 'jīdàn hé niúnǎi', it: 'Uova e latte', en: 'Eggs and milk' },
  cat_sofa: { zh: '沙发上的小猫', py: 'shāfā shàng de xiǎo māo', it: 'Gatto sul divano', en: 'Cat on the sofa' },
  student_computer: { zh: '用电脑学习', py: 'yòng diànnǎo xuéxí', it: 'Studiare al computer', en: 'Studying on computer' },
  moving_house: { zh: '搬家', py: 'bānjiā', it: 'Traslocare', en: 'Moving house' },
  two_blue_cups: { zh: '两个蓝色杯子', py: 'liǎng ge lánsè bēizi', it: 'Due tazze blu', en: 'Two blue cups' },
  hotpot_dinner: { zh: '吃晚饭', py: 'chī wǎnfàn', it: 'Cena calda', en: 'Hotpot dinner' },
  office_phone_call: { zh: '在办公室打电话', py: 'zài bàngōngshì dǎ diànhuà', it: 'Telefonare in ufficio', en: 'Office phone call' },
  noodles_water: { zh: '面条和水', py: 'miàntiáo hé shuǐ', it: 'Noodles e acqua', en: 'Noodles and water' },
  reading_newspaper: { zh: '看报纸', py: 'kàn bàozhǐ', it: 'Leggere il giornale', en: 'Reading newspaper' },
  speaking_chinese: { zh: '说汉语', py: 'shuō Hànyǔ', it: 'Parlare cinese', en: 'Speaking Chinese' },
  wristwatch: { zh: '手表', py: 'shǒubiǎo', it: 'Orologio da polso', en: 'Wristwatch' },
  hotel_room: { zh: '宾馆房间', py: 'bīnguǎn fángjiān', it: 'Camera d’hotel', en: 'Hotel room' },
  overcoat: { zh: '买大衣', py: 'mǎi dàyī', it: 'Cappotto', en: 'Overcoat' },
  office_files: { zh: '在公司工作', py: 'zài gōngsī gōngzuò', it: 'Lavorare in ufficio', en: 'Office work' },
  tall_son_dad: { zh: '爸爸和儿子', py: 'bàba hé érzi', it: 'Papà e figlio', en: 'Father and son' },
  city_bus: { zh: '坐公共汽车', py: 'zuò gōnggòng qìchē', it: 'Autobus', en: 'City bus' },
  lecture_hall: { zh: '听老师讲课', py: 'tīng lǎoshī jiǎngkè', it: 'Lezione con l’insegnante', en: 'Class lecture' },
  reception_form: { zh: '写名字', py: 'xiě míngzi', it: 'Compilare un modulo', en: 'Filling a form' },
};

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
    level: 'hsk1',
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
    level: 'hsk1',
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
    level: 'hsk1',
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
    level: 'hsk1',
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

export const HSK1_LISTENING_GYM: ListeningGymQuestion[] = [
  // =========================================================================
  // HSK 1 — FACILE (20 esercizi: Q1-5 L1, Q6-10 L2, Q11-15 L3, Q16-20 L4)
  // =========================================================================
  makeL1(
    'lg1_e01',
    'easy',
    1,
    [{ role: 'f', text: '我喜欢喝茶。' }],
    '我喜欢喝茶。',
    'Wǒ xǐhuan hē chá.',
    'Mi piace bere il tè.',
    ['tea_cup', 'rice_veggies', 'sleeping_bed'],
    0,
    '喝茶 (hē chá) = bere il tè.'
  ),
  makeL1(
    'lg1_e02',
    'easy',
    2,
    [{ role: 'm', text: '桌子上有一本书，不是，有两本书。' }],
    '桌子上有一本书，不是，有两本书。',
    'Zhuōzi shàng yǒu yì běn shū, bú shì, yǒu liǎng běn shū.',
    'Sul tavolo c’è un libro... no, ci sono due libri.',
    ['single_cup', 'two_books', 'wooden_chair'],
    1,
    '两本书 (liǎng běn shū) = due libri.'
  ),
  makeL1(
    'lg1_e03',
    'easy',
    3,
    [{ role: 'f', text: '外面下雨了。' }],
    '外面下雨了。',
    'Wàimiàn xià yǔ le.',
    'Fuori ha iniziato a piovere.',
    ['hot_sun', 'snowfall', 'rain_umbrella'],
    2,
    '下雨了 (xià yǔ le) = sta piovendo.'
  ),
  makeL1(
    'lg1_e04',
    'easy',
    4,
    [{ role: 'm', text: '他在医院看医生。' }],
    '他在医院看医生。',
    'Tā zài yīyuàn kàn yīshēng.',
    'Lui è in ospedale dal medico.',
    ['doctor_patient', 'cinema_screen', 'clothes_shop'],
    0,
    '医院 (yīyuàn) = ospedale; 看医生 (kàn yīshēng) = andare dal medico.'
  ),
  makeL1(
    'lg1_e05',
    'easy',
    5,
    [{ role: 'f', text: '我有一个苹果和很多水果。' }],
    '我有一个苹果和很多水果。',
    'Wǒ yǒu yí ge píngguǒ hé hěn duō shuǐguǒ.',
    'Ho una mela e molta frutta.',
    ['cooking_dinner', 'fruit_basket', 'dumplings_plate'],
    1,
    '水果 (shuǐguǒ) = frutta; 苹果 (píngguǒ) = mela.'
  ),

  // Easy L2 (Q6-10)
  makeL2(
    'lg1_e06',
    'easy',
    6,
    [{ role: 'f', text: '你好，你叫什么名字？' }],
    '你好，你叫什么名字？',
    'Nǐ hǎo, nǐ jiào shénme míngzi?',
    'Ciao, come ti chiami?',
    [
      { zh: '我叫王明', py: 'Wǒ jiào Wáng Míng', it: 'Mi chiamo Wang Ming' },
      { zh: '我二十岁', py: 'Wǒ èrshí suì', it: 'Ho vent’anni' },
      { zh: '我在北京', py: 'Wǒ zài Běijīng', it: 'Sono a Pechino' },
    ],
    0,
    'Alla domanda 你叫什么名字？ si risponde con 我叫 + nome.'
  ),
  makeL2(
    'lg1_e07',
    'easy',
    7,
    [{ role: 'm', text: '谢谢你！' }],
    '谢谢你！',
    'Xièxie nǐ!',
    'Grazie mille!',
    [
      { zh: '对不起', py: 'Duìbuqǐ', it: 'Mi dispiace' },
      { zh: '不客气', py: 'Bú kèqi', it: 'Prego / Di niente' },
      { zh: '再见', py: 'Zàijiàn', it: 'Arrivederci' },
    ],
    1,
    '不客气 (bú kèqi) è la risposta standard a 谢谢 (xièxie).'
  ),
  makeL2(
    'lg1_e08',
    'easy',
    8,
    [{ role: 'f', text: '今天是星期三。' }],
    '今天是星期三。',
    'Jīntiān shì xīngqīsān.',
    'Oggi è mercoledì.',
    [
      { zh: '星期一', py: 'xīngqīyī', it: 'Lunedì' },
      { zh: '星期二', py: 'xīngqī’èr', it: 'Martedì' },
      { zh: '星期三', py: 'xīngqīsān', it: 'Mercoledì' },
    ],
    2,
    '星期三 (xīngqīsān) = mercoledì (giorno numero 3 della settimana).'
  ),
  makeL2(
    'lg1_e09',
    'easy',
    9,
    [{ role: 'm', text: '这本书十块钱。' }],
    '这本书十块钱。',
    'Zhè běn shū shí kuài qián.',
    'Questo libro costa dieci yuan.',
    [
      { zh: '十块', py: 'shí kuài', it: '10 yuan' },
      { zh: '四块', py: 'sì kuài', it: '4 yuan' },
      { zh: '七块', py: 'qī kuài', it: '7 yuan' },
    ],
    0,
    '十块钱 (shí kuài qián) = 10 yuan. Attenzione a non confondere 十 (shí) con 四 (sì).'
  ),
  makeL2(
    'lg1_e10',
    'easy',
    10,
    [{ role: 'f', text: '我是中国人，你是哪国人？' }],
    '我是中国人，你是哪国人？',
    'Wǒ shì Zhōngguórén, nǐ shì nǎ guó rén?',
    'Sono cinese, tu di che nazionalità sei?',
    [
      { zh: '我很好', py: 'Wǒ hěn hǎo', it: 'Sto molto bene' },
      { zh: '我是意大利人', py: 'Wǒ shì Yìdàlìrén', it: 'Sono italiano/a' },
      { zh: '我喜欢学习', py: 'Wǒ xǐhuan xuéxí', it: 'Mi piace studiare' },
    ],
    1,
    '哪国人 (nǎ guó rén) chiede la nazionalità.'
  ),

  // Easy L3 (Q11-15)
  makeL3(
    'lg1_e11',
    'easy',
    11,
    [
      { role: 'f', text: '你去哪儿？' },
      { role: 'm', text: '我去商店买水果。' },
    ],
    '女：你去哪儿？\n男：我去商店买水果。',
    'Nǚ: Nǐ qù nǎr? / Nán: Wǒ qù shāngdiàn mǎi shuǐguǒ.',
    'D: Dove vai? / U: Vado al negozio a comprare frutta.',
    ['hospital', 'supermarket', 'train_station', 'cinema_screen', 'park_walk'],
    1,
    '商店 (shāngdiàn) = negozio / supermercato.'
  ),
  makeL3(
    'lg1_e12',
    'easy',
    12,
    [
      { role: 'm', text: '妈妈在做什么呢？' },
      { role: 'f', text: '妈妈在厨房做饭呢。' },
    ],
    '男：妈妈在做什么呢？\n女：妈妈在厨房做饭呢。',
    'Nán: Māma zài zuò shénme ne? / Nǚ: Māma zài chúfáng zuò fàn ne.',
    'U: Cosa sta facendo la mamma? / D: Sta cucinando.',
    ['sleeping_bed', 'library_reading', 'cooking_dinner', 'smartphone', 'writing_desk'],
    2,
    '做饭 (zuò fàn) = cucinare.'
  ),
  makeL3(
    'lg1_e13',
    'easy',
    13,
    [
      { role: 'f', text: '这是你的小猫吗？' },
      { role: 'm', text: '不是，这是我的白色小狗。' },
    ],
    '女：这是你的小猫吗？\n男：不是，这是我的白色小狗。',
    'Nǚ: Zhè shì nǐ de xiǎo māo ma? / Nán: Bú shì, zhè shì wǒ de báisè xiǎo gǒu.',
    'D: Questo è il tuo gattino? / U: No, è il mio cagnolino bianco.',
    ['white_dog', 'black_cat', 'cat_sofa', 'family_photo', 'birthday_cake'],
    0,
    'La donna nomina 小猫 (gatto), ma l’uomo corregge: 小狗 (cane).'
  ),
  makeL3(
    'lg1_e14',
    'easy',
    14,
    [
      { role: 'm', text: '你怎么去北京？' },
      { role: 'f', text: '我坐飞机去。' },
    ],
    '男：你怎么去北京？\n女：我坐飞机去。',
    'Nán: Nǐ zěnme qù Běijīng? / Nǚ: Wǒ zuò fēijī qù.',
    'U: Come vai a Pechino? / D: Ci vado in aereo.',
    ['bicycle', 'black_car', 'train_station', 'airplane', 'taxi_station'],
    3,
    '坐飞机 (zuò fēijī) = prendere l’aereo.'
  ),
  makeL3(
    'lg1_e15',
    'easy',
    15,
    [
      { role: 'f', text: '现在几点了？' },
      { role: 'm', text: '晚上十点了，我要睡觉了。' },
    ],
    '女：现在几点了？\n男：晚上十点了，我要睡觉了。',
    'Nǚ: Xiànzài jǐ diǎn le? / Nán: Wǎnshang shí diǎn le, wǒ yào shuìjiào le.',
    'D: Che ore sono? / U: Sono le dieci di sera, vado a dormire.',
    ['breakfast_table', 'morning_jog', 'cinema_screen', 'clothes_shop', 'sleeping_bed'],
    4,
    '睡觉 (shuìjiào) = andare a dormire.'
  ),

  // Easy L4 (Q16-20)
  makeL4(
    'lg1_e16',
    'easy',
    16,
    [
      { role: 'm', text: '你认识李老师吗？' },
      { role: 'f', text: '认识，她是我的汉语老师。' },
      { role: 'n', text: '李老师是谁？' },
    ],
    '男：你认识李老师吗？\n女：认识，她是我的汉语老师。\n问：李老师是谁？',
    'Nán: Nǐ rènshi Lǐ lǎoshī ma? / Nǚ: Rènshi, tā shì wǒ de Hànyǔ lǎoshī. / Wèn: Lǐ lǎoshī shì shéi?',
    'U: Conosci la prof.ssa Li? / D: Sì, è la mia insegnante di cinese. / Domanda: Chi è la prof.ssa Li?',
    '李老师是谁？',
    'Lǐ lǎoshī shì shéi?',
    [
      { zh: '汉语老师', py: 'Hànyǔ lǎoshī', it: 'Insegnante di cinese' },
      { zh: '医生', py: 'yīshēng', it: 'Medico' },
      { zh: '学生', py: 'xuésheng', it: 'Studente' },
    ],
    0,
    '汉语老师 (Hànyǔ lǎoshī) = insegnante di lingua cinese.'
  ),
  makeL4(
    'lg1_e17',
    'easy',
    17,
    [
      { role: 'f', text: '你想吃米饭还是面条？' },
      { role: 'm', text: '我想吃米饭，谢谢。' },
      { role: 'n', text: '男的想吃什么？' },
    ],
    '女：你想吃米饭还是面条？\n男：我想吃米饭，谢谢。\n问：男的想吃什么？',
    'Nǚ: Nǐ xiǎng chī mǐfàn háishi miàntiáo? / Nán: Wǒ xiǎng chī mǐfàn, xièxie. / Wèn: Nán de xiǎng chī shénme?',
    'D: Vuoi mangiare riso o noodles? / U: Voglio mangiare riso, grazie. / Domanda: Cosa vuole mangiare l’uomo?',
    '男的想吃什么？',
    'Nán de xiǎng chī shénme?',
    [
      { zh: '苹果', py: 'píngguǒ', it: 'Mela' },
      { zh: '米饭', py: 'mǐfàn', it: 'Riso' },
      { zh: '水果', py: 'shuǐguǒ', it: 'Frutta' },
    ],
    1,
    'L’uomo sceglie 米饭 (mǐfàn, riso).'
  ),
  makeL4(
    'lg1_e18',
    'easy',
    18,
    [
      { role: 'm', text: '你家有几口人？' },
      { role: 'f', text: '我家有三口人：爸爸、妈妈和我。' },
      { role: 'n', text: '女的家有几口人？' },
    ],
    '男：你家有几口人？\n女：我家有三口人：爸爸、妈妈和我。\n问：女的家有几口人？',
    'Nán: Nǐ jiā yǒu jǐ kǒu rén? / Nǚ: Wǒ jiā yǒu sān kǒu rén: bàba, māma hé wǒ. / Wèn: Nǚ de jiā yǒu jǐ kǒu rén?',
    'U: Quante persone ci sono nella tua famiglia? / D: Tre: papà, mamma e io. / Domanda: Quante persone ci sono nella famiglia della donna?',
    '女的家有几口人？',
    'Nǚ de jiā yǒu jǐ kǒu rén?',
    [
      { zh: '两口人', py: 'liǎng kǒu rén', it: '2 persone' },
      { zh: '四口人', py: 'sì kǒu rén', it: '4 persone' },
      { zh: '三口人', py: 'sān kǒu rén', it: '3 persone' },
    ],
    2,
    '三口人 (sān kǒu rén) = tre membri in famiglia (口 è il classificatore per i familiari).'
  ),
  makeL4(
    'lg1_e19',
    'easy',
    19,
    [
      { role: 'f', text: '王先生在学校吗？' },
      { role: 'm', text: '不在，他在家看书呢。' },
      { role: 'n', text: '王先生现在在哪儿？' },
    ],
    '女：王先生在学校吗？\n男：不在，他在家看书呢。\n问：王先生现在在哪儿？',
    'Nǚ: Wáng xiānsheng zài xuéxiào ma? / Nán: Bú zài, tā zài jiā kàn shū ne. / Wèn: Wáng xiānsheng xiànzài zài nǎr?',
    'D: Il signor Wang è a scuola? / U: No, è a casa a leggere. / Domanda: Dov’è il signor Wang adesso?',
    '王先生现在在哪儿？',
    'Wáng xiānsheng xiànzài zài nǎr?',
    [
      { zh: '在家', py: 'zài jiā', it: 'A casa' },
      { zh: '在学校', py: 'zài xuéxiào', it: 'A scuola' },
      { zh: '在医院', py: 'zài yīyuàn', it: 'In ospedale' },
    ],
    0,
    '不在 (bú zài) esclude 学校; la posizione corretta è 在家 (a casa).'
  ),
  makeL4(
    'lg1_e20',
    'easy',
    20,
    [
      { role: 'm', text: '你会说汉语吗？' },
      { role: 'f', text: '我会说一点儿汉语。' },
      { role: 'n', text: '女的会做什么？' },
    ],
    '男：你会说汉语吗？\n女：我会说一点儿汉语。\n问：女的会做什么？',
    'Nán: Nǐ huì shuō Hànyǔ ma? / Nǚ: Wǒ huì shuō yìdiǎnr Hànyǔ. / Wèn: Nǚ de huì zuò shénme?',
    'U: Sai parlare cinese? / D: So parlare un po’ di cinese. / Domanda: Cosa sa fare la donna?',
    '女的会做什么？',
    'Nǚ de huì zuò shénme?',
    [
      { zh: '做饭', py: 'zuò fàn', it: 'Cucinare' },
      { zh: '说汉语', py: 'shuō Hànyǔ', it: 'Parlare cinese' },
      { zh: '开车', py: 'kāi chē', it: 'Guidare l’auto' },
    ],
    1,
    '会说一点儿汉语 = sa parlare un po’ di cinese.'
  ),

  // =========================================================================
  // HSK 1 — MEDIO (20 esercizi: Q1-5 L1, Q6-10 L2, Q11-15 L3, Q16-20 L4)
  // =========================================================================
  makeL1(
    'lg1_m01',
    'medium',
    1,
    [{ role: 'm', text: '我每天早上七点吃早饭，然后去学校。' }],
    '我每天早上七点吃早饭，然后去学校。',
    'Wǒ měitiān zǎoshang qī diǎn chī zǎofàn, ránhòu qù xuéxiào.',
    'Ogni mattina alle sette faccio colazione, poi vado a scuola.',
    ['breakfast_table', 'hotpot_dinner', 'sleeping_bed'],
    0,
    '早上七点吃早饭 (fare colazione alle 7 di mattina) corrisponde alla scena della colazione.'
  ),
  makeL1(
    'lg1_m02',
    'medium',
    2,
    [{ role: 'f', text: '今天天气太冷了，外面下雪了。' }],
    '今天天气太冷了，外面下雪了。',
    'Jīntiān tiānqì tài lěng le, wàimiàn xià xuě le.',
    'Oggi fa davvero freddo, fuori nevica.',
    ['rain_umbrella', 'snowfall', 'sunglasses_sun'],
    1,
    '下雪了 (xià xuě le) = nevica (non 下雨 pioggia).'
  ),
  makeL1(
    'lg1_m03',
    'medium',
    3,
    [{ role: 'm', text: '下午我想和朋友去电影院看电影。' }],
    '下午我想和朋友去电影院看电影。',
    'Xiàwǔ wǒ xiǎng hé péngyou qù diànyǐngyuàn kàn diànyǐng.',
    'Nel pomeriggio voglio andare al cinema con gli amici.',
    ['library_reading', 'restaurant_table', 'cinema_screen'],
    2,
    '电影院看电影 = guardare un film al cinema.'
  ),
  makeL1(
    'lg1_m04',
    'medium',
    4,
    [{ role: 'f', text: '爸爸开车送我去了火车站。' }],
    '爸爸开车送我去了火车站。',
    'Bàba kāi chē sòng wǒ qù le huǒchēzhàn.',
    'Papà mi ha accompagnato in macchina alla stazione dei treni.',
    ['train_station', 'airport_gate', 'hospital'],
    0,
    'La destinazione è 火车站 (stazione ferroviaria).'
  ),
  makeL1(
    'lg1_m05',
    'medium',
    5,
    [{ role: 'm', text: '这个商店的衣服很漂亮，我想买一件。' }],
    '这个商店的衣服很漂亮，我想买一件。',
    'Zhège shāngdiàn de yīfu hěn piàoliang, wǒ xiǎng mǎi yí jiàn.',
    'I vestiti di questo negozio sono molto belli, voglio comprarne uno.',
    ['fruit_basket', 'clothes_shop', 'two_books'],
    1,
    '买衣服 (mǎi yīfu) = comprare vestiti.'
  ),

  // Medium L2 (Q6-10)
  makeL2(
    'lg1_m06',
    'medium',
    6,
    [{ role: 'f', text: '请问，你去过中国吗？' }],
    '请问，你去过中国吗？',
    'Qǐngwèn, nǐ qùguo Zhōngguó ma?',
    'Scusi, sei mai stato in Cina?',
    [
      { zh: '我明年想去北京学习', py: 'Wǒ míngnián xiǎng qù Běijīng xuéxí', it: 'L’anno prossimo voglio andare a studiare a Pechino' },
      { zh: '今天天气很热', py: 'Jīntiān tiānqì hěn rè', it: 'Oggi fa molto caldo' },
      { zh: '这个杯子十块钱', py: 'Zhège bēizi shí kuài qián', it: 'Questa tazza costa 10 yuan' },
    ],
    0,
    'Solo la prima opzione risponde in modo coerente a una domanda sul viaggio in Cina.'
  ),
  makeL2(
    'lg1_m07',
    'medium',
    7,
    [{ role: 'm', text: '我昨天晚上十一点才回家，今天很累。' }],
    '我昨天晚上十一点才回家，今天很累。',
    'Wǒ zuótiān wǎnshang shíyī diǎn cái huí jiā, jīntiān hěn lèi.',
    'Ieri sera sono tornato a casa solo alle undici, oggi sono molto stanco.',
    [
      { zh: '上午十一点', py: 'shàngwǔ shíyī diǎn', it: 'Alle 11 di mattina' },
      { zh: '昨天晚上十一点', py: 'zuótiān wǎnshang shíyī diǎn', it: 'Ieri sera alle 11' },
      { zh: '今天中午十二点', py: 'jīntiān zhōngwǔ shí’èr diǎn', it: 'Oggi a mezzogiorno' },
    ],
    1,
    '昨天晚上十一点 = ieri sera alle 23:00.'
  ),
  makeL2(
    'lg1_m08',
    'medium',
    8,
    [{ role: 'f', text: '桌子上放着三个苹果和两个杯子。' }],
    '桌子上放着三个苹果和两个杯子。',
    'Zhuōzi shàng fàngzhe sān ge píngguǒ hé liǎng ge bēizi.',
    'Sul tavolo ci sono tre mele e due bicchieri.',
    [
      { zh: '两个苹果', py: 'liǎng ge píngguǒ', it: 'Due mele' },
      { zh: '三个杯子', py: 'sān ge bēizi', it: 'Tre bicchieri' },
      { zh: '两个杯子', py: 'liǎng ge bēizi', it: 'Due bicchieri' },
    ],
    2,
    'Attenzione allo scambio di quantità: 3 mele (三个苹果) e 2 bicchieri (两个杯子).'
  ),
  makeL2(
    'lg1_m09',
    'medium',
    9,
    [{ role: 'm', text: '王小姐在饭馆里工作，不是在学校。' }],
    '王小姐在饭馆里工作，不是在学校。',
    'Wáng xiǎojiě zài fànguǎn lǐ gōngzuò, bú shì zài xuéxiào.',
    'La signorina Wang lavora in un ristorante, non a scuola.',
    [
      { zh: '饭馆', py: 'fànguǎn', it: 'Ristorante' },
      { zh: '学校', py: 'xuéxiào', it: 'Scuola' },
      { zh: '医院', py: 'yīyuàn', it: 'Ospedale' },
    ],
    0,
    '不是在学校 esclude la scuola; lavora al 饭馆 (ristorante).'
  ),
  makeL2(
    'lg1_m10',
    'medium',
    10,
    [{ role: 'f', text: '他不会写这个汉字，可是他会读。' }],
    '他不会写这个汉字，可是他会读。',
    'Tā bú huì xiě zhège Hànzì, kěshì tā huì dú.',
    'Non sa scrivere questo carattere cinese, ma sa leggerlo.',
    [
      { zh: '他会写汉字', py: 'Tā huì xiě Hànzì', it: 'Sa scrivere il carattere' },
      { zh: '他会读这个汉字', py: 'Tā huì dú zhège Hànzì', it: 'Sa leggere questo carattere' },
      { zh: '他不会读也不会写', py: 'Tā bú huì dú yě bú huì xiě', it: 'Non sa né leggere né scrivere' },
    ],
    1,
    '不会写 (non sa scrivere) vs 会读 (sa leggere).'
  ),

  // Medium L3 (Q11-15)
  makeL3(
    'lg1_m11',
    'medium',
    11,
    [
      { role: 'f', text: '喂，张明，你在哪儿呢？' },
      { role: 'm', text: '我在出租车上呢，十分钟就到饭馆。' },
    ],
    '女：喂，张明，你在哪儿呢？\n男：我在出租车上呢，十分钟就到饭馆。',
    'Nǚ: Wèi, Zhāng Míng, nǐ zài nǎr ne? / Nán: Wǒ zài chūzūchē shàng ne, shí fēnzhōng jiù dào fànguǎn.',
    'D: Pronto Zhang Ming, dove sei? / U: Sono in taxi, tra 10 minuti arrivo al ristorante.',
    ['taxi_station', 'train_station', 'airplane', 'bicycle', 'subway_home'],
    0,
    '在出租车上 (zài chūzūchē shàng) = in taxi.'
  ),
  makeL3(
    'lg1_m12',
    'medium',
    12,
    [
      { role: 'm', text: '你看见我的椅子了吗？教室里不够坐。' },
      { role: 'f', text: '那边有五把椅子，你搬两把过来吧。' },
    ],
    '男：你看见我的椅子了吗？教室里不够坐。\n女：那边有五把椅子，你搬两把过来吧。',
    'Nán: Nǐ kànjiàn wǒ de yǐzi le ma? Jiàoshì lǐ bú gòu zuò. / Nǚ: Nàbiān yǒu wǔ bǎ yǐzi, nǐ bān liǎng bǎ guòlái ba.',
    'U: Hai visto le mie sedie? In aula non bastano. / D: Là ci sono cinque sedie, portane due qui.',
    ['wooden_chair', 'five_chairs', 'writing_desk', 'two_books', 'single_cup'],
    1,
    '五把椅子 (wǔ bǎ yǐzi) = cinque sedie (non una sola!).'
  ),
  makeL3(
    'lg1_m13',
    'medium',
    13,
    [
      { role: 'f', text: '明天是妹妹的生日，我们买什么？' },
      { role: 'm', text: '我们买一个大蛋糕，她一定很高兴。' },
    ],
    '女：明天是妹妹的生日，我们买什么？\n男：我们买一个大蛋糕，她一定很高兴。',
    'Nǚ: Míngtiān shì mèimei de shēngrì, wǒmen mǎi shénme? / Nán: Wǒmen mǎi yí ge dà dàngāo, tā yídìng hěn gāoxìng.',
    'D: Domani è il compleanno della sorellina, cosa compriamo? / U: Compriamo una grande torta, sarà felicissima.',
    ['fruit_basket', 'clothes_shop', 'birthday_cake', 'rice_veggies', 'tea_cup'],
    2,
    '生日 (compleanno) + 蛋糕 (torta) = torta di compleanno.'
  ),
  makeL3(
    'lg1_m14',
    'medium',
    14,
    [
      { role: 'm', text: '小李，你现在有时间吗？' },
      { role: 'f', text: '对不起，我在用电脑学习汉语呢，下午给你打电话。' },
    ],
    '男：小李，你现在有时间吗？\n女：对不起，我在用电脑学习汉语呢，下午给你打电话。',
    'Nán: Xiǎo Lǐ, nǐ xiànzài yǒu shíjiān ma? / Nǚ: Duìbuqǐ, wǒ zài yòng diànnǎo xuéxí Hànyǔ ne, xiàwǔ gěi nǐ dǎ diànhuà.',
    'U: Xiao Li, hai tempo adesso? / D: Scusa, sto studiando cinese al computer, ti chiamo nel pomeriggio.',
    ['smartphone', 'cooking_dinner', 'park_walk', 'student_computer', 'cinema_screen'],
    3,
    '在用电脑学习汉语 = sta studiando cinese al computer (la telefonata è nel pomeriggio).'
  ),
  makeL3(
    'lg1_m15',
    'medium',
    15,
    [
      { role: 'f', text: '周末你喜欢做什么？' },
      { role: 'm', text: '我喜欢在公园里看书或者走一走。' },
    ],
    '女：周末你喜欢做什么？\n男：我喜欢在公园里看书或者走一走。',
    'Nǚ: Zhōumò nǐ xǐhuan zuò shénme? / Nán: Wǒ xǐhuan zài gōngyuán lǐ kàn shū huòzhě zǒu yi zǒu.',
    'D: Cosa ti piace fare nel weekend? / U: Mi piace leggere o fare una passeggiata al parco.',
    ['hospital', 'supermarket', 'classroom_exam', 'restaurant_table', 'park_walk'],
    4,
    '在公园里走一走 = passeggiare al parco.'
  ),

  // Medium L4 (Q16-20)
  makeL4(
    'lg1_m16',
    'medium',
    16,
    [
      { role: 'f', text: '你是什么时候来北京的？' },
      { role: 'm', text: '我是去年九月来的，已经一年了。' },
      { role: 'n', text: '男的什么时候来北京的？' },
    ],
    '女：你是什么时候来北京的？\n男：我是去年九月来的，已经一年了。\n问：男的什么时候来北京的？',
    'Nǚ: Nǐ shì shénme shíhou lái Běijīng de? / Nán: Wǒ shì qùnián jiǔyuè lái de, yǐjīng yì nián le. / Wèn: Nán de shénme shíhou lái Běijīng de?',
    'D: Quando sei venuto a Pechino? / U: Sono venuto a settembre dell’anno scorso, è già un anno. / Domanda: Quando è arrivato a Pechino l’uomo?',
    '男的什么时候来北京的？',
    'Nán de shénme shíhou lái Běijīng de?',
    [
      { zh: '去年九月', py: 'qùnián jiǔyuè', it: 'Settembre dell’anno scorso' },
      { zh: '今年九月', py: 'jīnnián jiǔyuè', it: 'Settembre di quest’anno' },
      { zh: '去年七月', py: 'qùnián qīyuè', it: 'Luglio dell’anno scorso' },
    ],
    0,
    '去年九月 (qùnián jiǔyuè) = settembre dell’anno scorso.'
  ),
  makeL4(
    'lg1_m17',
    'medium',
    17,
    [
      { role: 'm', text: '这件衣服多少钱？' },
      { role: 'f', text: '八十五块。您买两件的话，一百六十块。' },
      { role: 'n', text: '买一件衣服多少钱？' },
    ],
    '男：这件衣服多少钱？\n女：八十五块。您买两件的话，一百六十块。\n问：买一件衣服多少钱？',
    'Nán: Zhè jiàn yīfu duōshao qián? / Nǚ: Bāshíwǔ kuài. Nín mǎi liǎng jiàn de huà, yìbǎi liùshí kuài. / Wèn: Mǎi yí jiàn yīfu duōshao qián?',
    'U: Quanto costa questo vestito? / D: 85 yuan. Se ne prende due, 160 yuan. / Domanda: Quanto costa un solo vestito?',
    '买一件衣服多少钱？',
    'Mǎi yí jiàn yīfu duōshao qián?',
    [
      { zh: '八十块', py: 'bāshí kuài', it: '80 yuan' },
      { zh: '八十五块', py: 'bāshíwǔ kuài', it: '85 yuan' },
      { zh: '一百六十块', py: 'yìbǎi liùshí kuài', it: '160 yuan' },
    ],
    1,
    'La domanda chiede il prezzo di 一件 (un solo capo): 八十五块 (85 yuan).'
  ),
  makeL4(
    'lg1_m18',
    'medium',
    18,
    [
      { role: 'f', text: '明天上午九点我们有汉语课，别忘了。' },
      { role: 'm', text: '好的，我八点半到教室。' },
      { role: 'n', text: '汉语课几点开始？' },
    ],
    '女：明天上午九点我们有汉语课，别忘了。\n男：好的，我八点半到教室。\n问：汉语课几点开始？',
    'Nǚ: Míngtiān shàngwǔ jiǔ diǎn wǒmen yǒu Hànyǔ kè, bié wàng le. / Nán: Hǎo de, wǒ bā diǎn bàn dào jiàoshì. / Wèn: Hànyǔ kè jǐ diǎn kāishǐ?',
    'D: Domani mattina alle 9 abbiamo lezione di cinese, non dimenticarlo. / U: Ok, arrivo in aula alle 8:30. / Domanda: A che ora inizia la lezione di cinese?',
    '汉语课几点开始？',
    'Hànyǔ kè jǐ diǎn kāishǐ?',
    [
      { zh: '八点', py: 'bā diǎn', it: 'Alle 8:00' },
      { zh: '八点半', py: 'bā diǎn bàn', it: 'Alle 8:30' },
      { zh: '九点', py: 'jiǔ diǎn', it: 'Alle 9:00' },
    ],
    2,
    'Alle 8:30 l’uomo arriva in aula, ma la lezione inizia alle 九点 (9:00).'
  ),
  makeL4(
    'lg1_m19',
    'medium',
    19,
    [
      { role: 'm', text: '你女儿今年多大了？上小学了吗？' },
      { role: 'f', text: '她今年七岁，已经上小学一年级了。' },
      { role: 'n', text: '女的的女儿几岁了？' },
    ],
    '男：你女儿今年多大了？上小学了吗？\n女：她今年七岁，已经上小学一年级了。\n问：女的的女儿几岁了？',
    'Nán: Nǐ nǚ’ér jīnnián duō dà le? Shàng xiǎoxué le ma? / Nǚ: Tā jīnnián qī suì, yǐjīng shàng xiǎoxué yī niánjí le. / Wèn: Nǚ de de nǚ’ér jǐ suì le?',
    'U: Quanti anni ha tua figlia quest’anno? Va già alle elementari? / D: Ha 7 anni ed è già in prima elementare. / Domanda: Quanti anni ha la figlia?',
    '女的的女儿几岁了？',
    'Nǚ de de nǚ’ér jǐ suì le?',
    [
      { zh: '七岁', py: 'qī suì', it: '7 anni' },
      { zh: '一岁', py: 'yí suì', it: '1 anno' },
      { zh: '九岁', py: 'jiǔ suì', it: '9 anni' },
    ],
    0,
    '七岁 (qī suì) = 7 anni; 一年级 è la prima classe elementare.'
  ),
  makeL4(
    'lg1_m20',
    'medium',
    20,
    [
      { role: 'f', text: '我的手机呢？我刚才放在桌子上了。' },
      { role: 'm', text: '你看，在椅子下面呢。' },
      { role: 'n', text: '手机现在在哪儿？' },
    ],
    '女：我的手机呢？我刚才放在桌子上了。\n男：你看，在椅子下面呢。\n问：手机现在在哪儿？',
    'Nǚ: Wǒ de shǒujī ne? Wǒ gāngcái fàng zài zhuōzi shàng le. / Nán: Nǐ kàn, zài yǐzi xiàmiàn ne. / Wèn: Shǒujī xiànzài zài nǎr?',
    'D: Dov’è il mio cellulare? Poco fa l’avevo messo sul tavolo. / U: Guarda, è sotto la sedia. / Domanda: Dov’è adesso il cellulare?',
    '手机现在在哪儿？',
    'Shǒujī xiànzài zài nǎr?',
    [
      { zh: '桌子上', py: 'zhuōzi shàng', it: 'Sopra il tavolo' },
      { zh: '椅子下面', py: 'yǐzi xiàmiàn', it: 'Sotto la sedia' },
      { zh: '商店里', py: 'shāngdiàn lǐ', it: 'Nel negozio' },
    ],
    1,
    'Trappola di posizione: lei pensava fosse sul tavolo (桌子上), ma è sotto la sedia (椅子下面).'
  ),

  // =========================================================================
  // HSK 1 — DIFFICILE (20 esercizi: trappole d'esame HSK 1, numeri, negazioni)
  // =========================================================================
  makeL1(
    'lg1_h01',
    'hard',
    1,
    [{ role: 'f', text: '我本来想喝茶，可是天气太冷了，我就喝了一杯热牛奶。' }],
    '我本来想喝茶，可是天气太冷了，我就喝了一杯热牛奶。',
    'Wǒ běnlái xiǎng hē chá, kěshì tiānqì tài lěng le, wǒ jiù hē le yì bēi rè niúnǎi.',
    'All’inizio volevo bere il tè, ma faceva troppo freddo, così ho bevuto un bicchiere di latte caldo.',
    ['tea_cup', 'milk_drink', 'coffee_two_books'],
    1,
    'Trappola classica: nomina prima 喝茶 (tè), ma la scelta finale dopo 可是 (ma) è 热牛奶 (latte caldo).'
  ),
  makeL1(
    'lg1_h02',
    'hard',
    2,
    [{ role: 'm', text: '桌子上没有书，只有两个蓝色杯子。' }],
    '桌子上没有书，只有两个蓝色杯子。',
    'Zhuōzi shàng méiyǒu shū, zhǐ yǒu liǎng ge lánsè bēizi.',
    'Sul tavolo non ci sono libri, ci sono solo due tazze blu.',
    ['coffee_two_books', 'single_cup', 'two_blue_cups'],
    2,
    '没有书 (non ci sono libri) esclude la prima immagine; 两个蓝色杯子 indica due tazze blu.'
  ),
  makeL1(
    'lg1_h03',
    'hard',
    3,
    [{ role: 'f', text: '今天不是晴天，没有太阳，而且一直在下雨，出去要带伞。' }],
    '今天不是晴天，没有太阳，而且一直在下雨，出去要带伞。',
    'Jīntiān bú shì qíngtiān, méiyǒu tàiyáng, érqiě yìzhí zài xià yǔ, chūqù yào dài sǎn.',
    'Oggi non è sereno, non c’è sole, e continua a piovere; uscendo bisogna portare l’ombrello.',
    ['rain_umbrella', 'hot_sun', 'snowfall'],
    0,
    'Attenzione alle doppie negazioni 不是晴天 e 没有太阳: la condizione reale è 在下雨 (sta piovendo).'
  ),
  makeL1(
    'lg1_h04',
    'hard',
    4,
    [{ role: 'm', text: '我妈妈不在家做饭，我们今天中午去饭馆吃米饭和菜。' }],
    '我妈妈不在家做饭，我们今天中午去饭馆吃米饭和菜。',
    'Wǒ māma bú zài jiā zuò fàn, wǒmen jīntiān zhōngwǔ qù fànguǎn chī mǐfàn hé cài.',
    'Mia mamma non cucina a casa, oggi a pranzo andiamo al ristorante a mangiare riso e piatti caldi.',
    ['cooking_dinner', 'restaurant_table', 'dumplings_plate'],
    1,
    '不在家做饭 esclude il cucinare a casa; vanno al 饭馆 (ristorante).'
  ),
  makeL1(
    'lg1_h05',
    'hard',
    5,
    [{ role: 'f', text: '门没有关，开着呢，请进吧！' }],
    '门没有关，开着呢，请进吧！',
    'Mén méiyǒu guān, kāizhe ne, qǐng jìn ba!',
    'La porta non è chiusa, è aperta, entra pure!',
    ['locked_door', 'classroom_light', 'open_door'],
    2,
    '没有关 (non è chiusa) + 开着呢 (è aperta) = porta aperta.'
  ),

  // Hard L2 (Q6-10)
  makeL2(
    'lg1_h06',
    'hard',
    6,
    [{ role: 'm', text: '星期一到星期三我都在北京，星期四上午回上海。' }],
    '星期一到星期三我都在北京，星期四上午回上海。',
    'Xīngqīyī dào xīngqīsān wǒ dōu zài Běijīng, xīngqīsì shàngwǔ huí Shànghǎi.',
    'Da lunedì a mercoledì sono a Pechino, giovedì mattina torno a Shanghai.',
    [
      { zh: '星期三去北京', py: 'Xīngqīsān qù Běijīng', it: 'Mercoledì va a Pechino' },
      { zh: '星期四上午回上海', py: 'Xīngqīsì shàngwǔ huí Shànghǎi', it: 'Giovedì mattina torna a Shanghai' },
      { zh: '星期一在上海', py: 'Xīngqīyī zài Shànghǎi', it: 'Lunedì è a Shanghai' },
    ],
    1,
    'Trappola su giorni e città: lun–mer è a Pechino, giovedì mattina (星期四上午) rientra a Shanghai.'
  ),
  makeL2(
    'lg1_h07',
    'hard',
    7,
    [{ role: 'f', text: '苹果四块钱一斤，我买了三斤，一共十二块钱。' }],
    '苹果四块钱一斤，我买了三斤，一共十二块钱。',
    'Píngguǒ sì kuài qián yì jīn, wǒ mǎi le sān jīn, yígòng shí’èr kuài qián.',
    'Le mele costano 4 yuan al mezzo chilo, ne ho comprati 3 mezzi chili, in totale 12 yuan.',
    [
      { zh: '一共十二块', py: 'yígòng shí’èr kuài', it: 'In totale 12 yuan' },
      { zh: '一共四块', py: 'yígòng sì kuài', it: 'In totale 4 yuan' },
      { zh: '一共十四块', py: 'yígòng shísì kuài', it: 'In totale 14 yuan' },
    ],
    0,
    '4 × 3 = 12 yuan (十二块). Non confondere 十二 (12) con 十四 (14).'
  ),
  makeL2(
    'lg1_h08',
    'hard',
    8,
    [{ role: 'm', text: '王老师不是我的英语老师，他是教我们汉语的老师。' }],
    '王老师不是我的英语老师，他是教我们汉语的老师。',
    'Wáng lǎoshī bú shì wǒ de Yīngyǔ lǎoshī, tā shì jiāo wǒmen Hànyǔ de lǎoshī.',
    'Il professor Wang non è il mio insegnante di inglese, è l’insegnante che ci insegna cinese.',
    [
      { zh: '英语老师', py: 'Yīngyǔ lǎoshī', it: 'Insegnante di inglese' },
      { zh: '医院的医生', py: 'yīyuàn de yīshēng', it: 'Medico dell’ospedale' },
      { zh: '汉语老师', py: 'Hànyǔ lǎoshī', it: 'Insegnante di cinese' },
    ],
    2,
    '不是英语老师 nega l’inglese; il verbo 教 (insegnare) conferma 汉语老师.'
  ),
  makeL2(
    'lg1_h09',
    'hard',
    9,
    [{ role: 'f', text: '火车九点二十开，现在九点零五分，我们还有十五分钟。' }],
    '火车九点二十开，现在九点零五分，我们还有十五分钟。',
    'Huǒchē jiǔ diǎn èrshí kāi, xiànzài jiǔ diǎn líng wǔ fēn, wǒmen hái yǒu shíwǔ fēnzhōng.',
    'Il treno parte alle 9:20, adesso sono le 9:05, abbiamo ancora 15 minuti.',
    [
      { zh: '九点零五分开', py: 'jiǔ diǎn líng wǔ fēn kāi', it: 'Parte alle 9:05' },
      { zh: '九点二十分开', py: 'jiǔ diǎn èrshí fēn kāi', it: 'Parte alle 9:20' },
      { zh: '九点十五分开', py: 'jiǔ diǎn shíwǔ fēn kāi', it: 'Parte alle 9:15' },
    ],
    1,
    'Distingui l’ora attuale (9:05), i minuti rimanenti (15) e la partenza effettiva (9:20).'
  ),
  makeL2(
    'lg1_h10',
    'hard',
    10,
    [{ role: 'm', text: '我不喜欢看电视，我每天晚上都喜欢听音乐或者看书。' }],
    '我不喜欢看电视，我每天晚上都喜欢听音乐或者看书。',
    'Wǒ bù xǐhuan kàn diànshì, wǒ měitiān wǎnshang dōu xǐhuan tīng yīnyuè huòzhě kàn shū.',
    'Non mi piace guardare la TV, ogni sera preferisco ascoltare musica o leggere.',
    [
      { zh: '他喜欢看书和听音乐', py: 'Tā xǐhuan kàn shū hé tīng yīnyuè', it: 'Gli piace leggere e ascoltare musica' },
      { zh: '他每天看电视', py: 'Tā měitiān kàn diànshì', it: 'Guarda la TV ogni giorno' },
      { zh: '他晚上去商店', py: 'Tā wǎnshang qù shāngdiàn', it: 'La sera va al negozio' },
    ],
    0,
    '不喜欢看电视 esclude la TV; le attività preferite sono 听音乐 (musica) e 看书 (leggere).'
  ),

  // Hard L3 (Q11-15)
  makeL3(
    'lg1_h11',
    'hard',
    11,
    [
      { role: 'f', text: '我们今天去电影院看电影吧？' },
      { role: 'm', text: '今天我头疼，不想去电影院，我想去医院看医生。' },
    ],
    '女：我们今天去电影院看电影吧？\n男：今天我头疼，不想去电影院，我想去医院看医生。',
    'Nǚ: Wǒmen jīntiān qù diànyǐngyuàn kàn diànyǐng ba? / Nán: Jīntiān wǒ tóuténg, bù xiǎng qù diànyǐngyuàn, wǒ xiǎng qù yīyuàn kàn yīshēng.',
    'D: Oggi andiamo al cinema? / U: Oggi ho mal di testa, non voglio andare al cinema, voglio andare in ospedale dal medico.',
    ['cinema_screen', 'hospital', 'restaurant_table', 'park_walk', 'supermarket'],
    1,
    'La donna propone il cinema, ma l’uomo rifiuta (不想去) e sceglie 医院 (ospedale).'
  ),
  makeL3(
    'lg1_h12',
    'hard',
    12,
    [
      { role: 'm', text: '你的猫在椅子下面吗？' },
      { role: 'f', text: '不在椅子下面，你看，它在沙发上睡觉呢。' },
    ],
    '男：你的猫在椅子下面吗？\n女：不在椅子下面，你看，它在沙发上睡觉呢。',
    'Nán: Nǐ de māo zài yǐzi xiàmiàn ma? / Nǚ: Bú zài yǐzi xiàmiàn, nǐ kàn, tā zài shāfā shàng shuìjiào ne.',
    'U: Il tuo gatto è sotto la sedia? / D: Non è sotto la sedia, guarda, sta dormendo sul divano.',
    ['white_dog', 'wooden_chair', 'cat_sofa', 'keys_chair', 'sleeping_bed'],
    2,
    '在沙发上 (sul divano) esclude la sedia e il letto.'
  ),
  makeL3(
    'lg1_h13',
    'hard',
    13,
    [
      { role: 'f', text: '明天早上你坐公共汽车去机场吗？' },
      { role: 'm', text: '公共汽车太慢了，我坐出租车去，半小时就到。' },
    ],
    '女：明天早上你坐公共汽车去机场吗？\n男：公共汽车太慢了，我坐出租车去，半小时就到。',
    'Nǚ: Míngtiān zǎoshang nǐ zuò gōnggòng qìchē qù jīchǎng ma? / Nán: Gōnggòng qìchē tài màn le, wǒ zuò chūzūchē qù, bàn xiǎoshí jiù dào.',
    'D: Domani mattina prendi l’autobus per andare in aeroporto? / U: L’autobus è troppo lento, prendo il taxi, arrivo in mezz’ora.',
    ['city_bus', 'airplane', 'bicycle', 'taxi_station', 'train_station'],
    3,
    'Trappola sui mezzi di trasporto: scarta l’autobus (太慢了) e sceglie 出租车 (taxi).'
  ),
  makeL3(
    'lg1_h14',
    'hard',
    14,
    [
      { role: 'm', text: '你刚才给妈妈打电话了吗？' },
      { role: 'f', text: '打了，可是她没接，我想她现在在做晚饭呢。' },
    ],
    '男：你刚才给妈妈打电话了吗？\n女：打了，可是她没接，我想她现在在做晚饭呢。',
    'Nán: Nǐ gāngcái gěi māma dǎ diànhuà le ma? / Nǚ: Dǎ le, kěshì tā méi jiē, wǒ xiǎng tā xiànzài zài zuò wǎnfàn ne.',
    'U: Hai chiamato la mamma poco fa? / D: Sì, ma non ha risposto, penso stia preparando la cena adesso.',
    ['cooking_dinner', 'smartphone', 'library_reading', 'clothes_shop', 'sleeping_bed'],
    0,
    'La mamma non ha risposto perché probabilmente sta preparando la cena (在做晚饭).'
  ),
  makeL3(
    'lg1_h15',
    'hard',
    15,
    [
      { role: 'f', text: '你上午九点去哪儿了？教室里没有人。' },
      { role: 'm', text: '上午没课，我去图书馆看书了。' },
    ],
    '女：你上午九点去哪儿了？教室里没有人。\n男：上午没课，我去图书馆看书了。',
    'Nǚ: Nǐ shàngwǔ jiǔ diǎn qù nǎr le? Jiàoshì lǐ méiyǒu rén. / Nán: Shàngwǔ méi kè, wǒ qù túshūguǎn kàn shū le.',
    'D: Dove sei andato stamattina alle 9? Non c’era nessuno in aula. / U: Stamattina non c’era lezione, sono andato in biblioteca a leggere.',
    ['classroom_exam', 'lecture_hall', 'writing_desk', 'student_computer', 'library_reading'],
    4,
    '上午没课 (niente lezione) esclude l’aula; era in biblioteca a leggere (图书馆看书).'
  ),

  // Hard L4 (Q16-20)
  makeL4(
    'lg1_h16',
    'hard',
    16,
    [
      { role: 'f', text: '请问，张先生在吗？' },
      { role: 'm', text: '他上午在公司，现在中午十二点，他出去吃饭了，一点半回来。' },
      { role: 'n', text: '张先生几点回公司？' },
    ],
    '女：请问，张先生在吗？\n男：他上午在公司，现在中午十二点，他出去吃饭了，一点半回来。\n问：张先生几点回公司？',
    'Nǚ: Qǐngwèn, Zhāng xiānsheng zài ma? / Nán: Tā shàngwǔ zài gōngsī, xiànzài zhōngwǔ shí’èr diǎn, tā chūqù chīfàn le, yì diǎn bàn huílái. / Wèn: Zhāng xiānsheng jǐ diǎn huí gōngsī?',
    'D: Scusi, c’è il signor Zhang? / U: Stamattina era in azienda, ora è mezzogiorno ed è uscito a pranzo, torna all’una e mezza. / Domanda: A che ora torna in azienda il signor Zhang?',
    '张先生几点回公司？',
    'Zhāng xiānsheng jǐ diǎn huí gōngsī?',
    [
      { zh: '十二点', py: 'shí’èr diǎn', it: 'Alle 12:00' },
      { zh: '一点半', py: 'yì diǎn bàn', it: 'Alle 13:30' },
      { zh: '两点', py: 'liǎng diǎn', it: 'Alle 14:00' },
    ],
    1,
    '十二点 è l’ora attuale; il rientro è 一点半 (13:30).'
  ),
  makeL4(
    'lg1_h17',
    'hard',
    17,
    [
      { role: 'm', text: '你买了几个杯子？' },
      { role: 'f', text: '商店里大的十五块，小的十块。我买了两个小的，没买大的。' },
      { role: 'n', text: '女的一共花了多少钱？' },
    ],
    '男：你买了几个杯子？\n女：商店里大的十五块，小的十块。我买了两个小的，没买大的。\n问：女的一共花了多少钱？',
    'Nán: Nǐ mǎi le jǐ ge bēizi? / Nǚ: Shāngdiàn lǐ dà de shíwǔ kuài, xiǎo de shí kuài. Wǒ mǎi le liǎng ge xiǎo de, méi mǎi dà de. / Wèn: Nǚ de yígòng huā le duōshao qián?',
    'U: Quante tazze hai comprato? / D: Al negozio le grandi costano 15 yuan e le piccole 10. Ho comprato due piccole, non ho comprato le grandi. / Domanda: Quanto ha speso in totale la donna?',
    '女的一共花了多少钱？',
    'Nǚ de yígòng huā le duōshao qián?',
    [
      { zh: '二十块', py: 'èrshí kuài', it: '20 yuan' },
      { zh: '十五块', py: 'shíwǔ kuài', it: '15 yuan' },
      { zh: '二十五块', py: 'èrshíwǔ kuài', it: '25 yuan' },
    ],
    0,
    'Calcolo rapido d’esame: 2 tazze piccole × 10 yuan = 20 yuan (二十块). Le grandi (15 yuan) non le ha comprate!'
  ),
  makeL4(
    'lg1_h18',
    'hard',
    18,
    [
      { role: 'f', text: '李明不是北京人吗？他的汉语说得真好！' },
      { role: 'm', text: '他住在北京，可是他老家在上海，他爸爸妈妈都在上海工作。' },
      { role: 'n', text: '李明的爸爸妈妈在哪儿工作？' },
    ],
    '女：李明不是北京人吗？他的汉语说得真好！\n男：他住在北京，可是他老家在上海，他爸爸妈妈都在上海工作。\n问：李明的爸爸妈妈在哪儿工作？',
    'Nǚ: Lǐ Míng bú shì Běijīngrén ma? Tā de Hànyǔ shuō de zhēn hǎo! / Nán: Tā zhù zài Běijīng, kěshì tā lǎojiā zài Shànghǎi, tā bàba māma dōu zài Shànghǎi gōngzuò. / Wèn: Lǐ Míng de bàba māma zài nǎr gōngzuò?',
    'D: Li Ming non è di Pechino? Parla cinese benissimo! / U: Vive a Pechino, ma è originario di Shanghai e i suoi genitori lavorano entrambi a Shanghai. / Domanda: Dove lavorano i genitori di Li Ming?',
    '李明的爸爸妈妈在哪儿工作？',
    'Lǐ Míng de bàba māma zài nǎr gōngzuò?',
    [
      { zh: '北京', py: 'Běijīng', it: 'Pechino' },
      { zh: '学校', py: 'xuéxiào', it: 'Scuola' },
      { zh: '上海', py: 'Shànghǎi', it: 'Shanghai' },
    ],
    2,
    'Li Ming vive a Pechino, ma la domanda chiede dei genitori (爸爸妈妈): lavorano a 上海 (Shanghai).'
  ),
  makeL4(
    'lg1_h19',
    'hard',
    19,
    [
      { role: 'm', text: '我们明天下午去公园玩儿吧，怎么样？' },
      { role: 'f', text: '天气预报说明天下雨，明天不去公园了，我们星期天再去吧。' },
      { role: 'n', text: '他们什么时候去公园？' },
    ],
    '男：我们明天下午去公园玩儿吧，怎么样？\n女：天气预报说明天下雨，明天不去公园了，我们星期天再去吧。\n问：他们什么时候去公园？',
    'Nán: Wǒmen míngtiān xiàwǔ qù gōngyuán wánr ba, zěnmeyàng? / Nǚ: Tiānqì yùbào shuō míngtiān xià yǔ, míngtiān bú qù gōngyuán le, wǒmen xīngqītiān zài qù ba. / Wèn: Tāmen shénme shíhou qù gōngyuán?',
    'U: Domani pomeriggio andiamo al parco, che ne dici? / D: Le previsioni dicono che domani piove, non andiamo domani, andiamo domenica. / Domanda: Quando vanno al parco?',
    '他们什么时候去公园？',
    'Tāmen shénme shíhou qù gōngyuán?',
    [
      { zh: '星期天', py: 'xīngqītiān', it: 'Domenica' },
      { zh: '明天下午', py: 'míngtiān xiàwǔ', it: 'Domani pomeriggio' },
      { zh: '今天下午', py: 'jīntiān xiàwǔ', it: 'Oggi pomeriggio' },
    ],
    0,
    'Cambio di programma: scartano 明天 (piove) e spostano l’uscita a 星期天 (domenica).'
  ),
  makeL4(
    'lg1_h20',
    'hard',
    20,
    [
      { role: 'f', text: '桌子上这三本书都是你的吗？' },
      { role: 'm', text: '只有那本汉语书是我的，另外两本是我同学王小明的。' },
      { role: 'n', text: '桌子上有几本书是男的的？' },
    ],
    '女：桌子上这三本书都是你的吗？\n男：只有那本汉语书是我的，另外两本是我同学王小明的。\n问：桌子上有几本书是男的的？',
    'Nán / Nǚ: Zhuōzi shàng zhè sān běn shū dōu shì nǐ de ma? / Nán: Zhǐ yǒu nà běn Hànyǔ shū shì wǒ de, lìngwài liǎng běn shì wǒ tóngxué Wáng Xiǎomíng de. / Wèn: Zhuōzi shàng yǒu jǐ běn shū shì nán de de?',
    'D: Questi tre libri sul tavolo sono tutti tuoi? / U: Solo quel libro di cinese è mio, gli altri due sono del mio compagno Wang Xiaoming. / Domanda: Quanti libri sul tavolo sono dell’uomo?',
    '桌子上有几本书是男的的？',
    'Zhuōzi shàng yǒu jǐ běn shū shì nán de de?',
    [
      { zh: '两本', py: 'liǎng běn', it: 'Due libri' },
      { zh: '一本', py: 'yì běn', it: 'Un libro' },
      { zh: '三本', py: 'sān běn', it: 'Tre libri' },
    ],
    1,
    '只有那本汉语书是我的 = soltanto 1 libro (一本) è suo; gli altri 2 sono del compagno di classe.'
  ),
];
