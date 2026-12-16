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

/**
 * Strictly official HSK 3.0 (2025) 300-word HSK 1 scene caption overrides.
 */
export const HSK1_GYM_SCENE_META: Partial<Record<ExamSceneId, SceneMeta>> = {
  wooden_chair: { zh: '一个椅子', py: 'yí gè yǐzi', it: 'Una sedia', en: 'A chair' },
  five_chairs: { zh: '五个椅子', py: 'wǔ gè yǐzi', it: 'Cinque sedie', en: 'Five chairs' },
  library_reading: { zh: '看书', py: 'kànshū', it: 'Leggere un libro', en: 'Reading a book' },
  headphones_music: { zh: '听歌', py: 'tīng gē', it: 'Ascoltare canzoni', en: 'Listening to songs' },
  white_dog: { zh: '小狗', py: 'xiǎo gǒu', it: 'Cagnolino', en: 'Little dog' },
  black_cat: { zh: '小猫', py: 'xiǎo māo', it: 'Gattino', en: 'Little cat' },
  doctor_patient: { zh: '看病', py: 'kànbìng', it: 'Andare dal medico', en: 'Seeing a doctor' },
  train_station: { zh: '坐火车', py: 'zuò huǒchē', it: 'Prendere il treno', en: 'Taking the train' },
  supermarket: { zh: '在超市买东西', py: 'zài chāoshì mǎi dōngxi', it: 'Fare la spesa al supermercato', en: 'Shopping at the supermarket' },
  restaurant_table: { zh: '在饭店吃饭', py: 'zài fàndiàn chīfàn', it: 'Mangiare al ristorante', en: 'Eating at a restaurant' },
  classroom_exam: { zh: '在学校上课', py: 'zài xuéxiào shàngkè', it: 'Fare lezione a scuola', en: 'Attending class at school' },
  laptop_night: { zh: '晚上看电脑', py: 'wǎnshang kàn diànnǎo', it: 'Guardare il computer di sera', en: 'Using a laptop at night' },
  two_matching_cups: { zh: '两个杯子', py: 'liǎng gè bēizi', it: 'Due bicchieri', en: 'Two cups' },
  cat_sofa: { zh: '小猫睡觉', py: 'xiǎo māo shuìjiào', it: 'Gattino che dorme', en: 'Kitten sleeping' },
  student_computer: { zh: '看电脑学习', py: 'kàn diànnǎo xuéxí', it: 'Studiare al computer', en: 'Studying on a computer' },
  two_blue_cups: { zh: '两个杯子', py: 'liǎng gè bēizi', it: 'Due bicchieri', en: 'Two cups' },
  office_phone_call: { zh: '在公司打电话', py: 'zài gōngsī dǎ diànhuà', it: 'Telefonare in azienda', en: 'Phone call at the company' },
  noodles_water: { zh: '面条儿和水', py: 'miàntiáor hé shuǐ', it: 'Noodles e acqua', en: 'Noodles and water' },
  hotel_room: { zh: '房间', py: 'fángjiān', it: 'Camera / Stanza', en: 'Room' },
  overcoat: { zh: '大衣服', py: 'dà yīfu', it: 'Vestito pesante', en: 'Warm coat' },
  lecture_hall: { zh: '听老师上课', py: 'tīng lǎoshī shàngkè', it: 'Seguire la lezione', en: 'Listening to the teacher in class' },
};

const DIFF_LABEL: Record<ListeningDifficulty, { label: string; speed: number }> = {
  easy: { label: 'Palestra Ascolto · Facile', speed: 0.9 },
  medium: { label: 'Palestra Ascolto · Medio', speed: 1.0 },
  hard: { label: 'Palestra Ascolto · Difficile', speed: 1.05 },
};

function hsk1SceneChoice(sceneId: ExamSceneId, isCorrect: boolean): ExamImageChoice {
  const m = HSK1_GYM_SCENE_META[sceneId] || GYM_SCENE_META[sceneId];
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
  num: number,
  difficulty: ListeningDifficulty,
  segments: SpeechSegment[],
  scriptZh: string,
  scriptPinyin: string,
  scriptIt: string,
  scenes: [ExamSceneId, ExamSceneId, ExamSceneId],
  correctIdx: 0 | 1 | 2,
  note: string
): ListeningGymQuestion {
  const choices = scenes.map((s, idx) => hsk1SceneChoice(s, idx === correctIdx));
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
  num: number,
  difficulty: ListeningDifficulty,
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
  num: number,
  difficulty: ListeningDifficulty,
  segments: SpeechSegment[],
  scriptZh: string,
  scriptPinyin: string,
  scriptIt: string,
  scenes: [ExamSceneId, ExamSceneId, ExamSceneId, ExamSceneId, ExamSceneId],
  correctSceneIdx: 0 | 1 | 2 | 3 | 4,
  note: string
): ListeningGymQuestion {
  const choices = scenes.map((s, idx) => hsk1SceneChoice(s, idx === correctSceneIdx));
  const correctChoice = choices[correctSceneIdx];
  const distractors = choices.filter((_, i) => i !== correctSceneIdx).slice(0, 2);
  const options: [ExamOption, ExamOption, ExamOption] = [
    { zh: correctChoice.captionZh, py: correctChoice.captionPy, it: correctChoice.captionIt, en: correctChoice.captionEn, sceneId: correctChoice.sceneId },
    { zh: distractors[0].captionZh, py: distractors[0].captionPy, it: distractors[0].captionIt, en: distractors[0].captionEn, sceneId: distractors[0].sceneId },
    { zh: distractors[1].captionZh, py: distractors[1].captionPy, it: distractors[1].captionIt, en: distractors[1].captionEn, sceneId: distractors[1].sceneId },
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
  num: number,
  difficulty: ListeningDifficulty,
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

/**
 * HSK 1 Listening Gym — Base 60 Drills (20 Easy · 20 Medium · 20 Hard)
 * 100% aligned with the official HSK 3.0 (2025) 300-word HSK 1 syllabus.
 */
export const HSK1_LISTENING_GYM: ListeningGymQuestion[] = [
  // ===================== FACILE (20) =====================
  // L1 (1–5)
  makeL1(
    'lg1_e01', 1, 'easy',
    [{ role: 'f', text: '我早上喝牛奶。' }],
    '我早上喝牛奶。',
    'Wǒ zǎoshang hē niúnǎi.',
    'La mattina bevo il latte.',
    ['milk_drink', 'tea_cup', 'rice_veggies'], 0,
    '喝牛奶 (hē niúnǎi) = bere latte; 早上 (zǎoshang) = mattina.'
  ),
  makeL1(
    'lg1_e02', 2, 'easy',
    [{ role: 'm', text: '桌子上有两本书。' }],
    '桌子上有两本书。',
    'Zhuōzi shàng yǒu liǎng běn shū.',
    'Sul tavolo ci sono due libri.',
    ['wooden_chair', 'two_books', 'single_cup'], 1,
    '两本书 (liǎng běn shū) = due libri; 本 è il classificatore dei libri.'
  ),
  makeL1(
    'lg1_e03', 3, 'easy',
    [{ role: 'f', text: '今天天气很冷，下雪了。' }],
    '今天天气很冷，下雪了。',
    'Jīntiān tiānqì hěn lěng, xiàxuě le.',
    'Oggi fa molto freddo, nevica.',
    ['hot_sun', 'rain_umbrella', 'snowfall'], 2,
    '下雪了 (xiàxuě le) = nevica; 很冷 = fa molto freddo.'
  ),
  makeL1(
    'lg1_e04', 4, 'easy',
    [{ role: 'm', text: '爸爸在医院看病呢。' }],
    '爸爸在医院看病呢。',
    'Bàba zài yīyuàn kànbìng ne.',
    'Papà è dal medico in ospedale.',
    ['doctor_patient', 'cinema_screen', 'clothes_shop'], 0,
    '看病 (kànbìng) = andare dal medico; 医院 = ospedale.'
  ),
  makeL1(
    'lg1_e05', 5, 'easy',
    [{ role: 'f', text: '下午我想去电影院看电影。' }],
    '下午我想去电影院看电影。',
    'Xiàwǔ wǒ xiǎng qù diànyǐngyuàn kàn diànyǐng.',
    'Nel pomeriggio voglio andare al cinema a vedere un film.',
    ['sleeping_bed', 'cinema_screen', 'cooking_dinner'], 1,
    '电影院 (diànyǐngyuàn) = cinema; 看电影 = guardare un film.'
  ),

  // L2 (6–10)
  makeL2(
    'lg1_e06', 6, 'easy',
    [{ role: 'f', text: '你好！请问，你叫什么名字？' }],
    '你好！请问，你叫什么名字？',
    'Nǐ hǎo! Qǐngwèn, nǐ jiào shénme míngzi?',
    'Ciao! Scusa, come ti chiami?',
    [
      { zh: '我叫李明。', py: 'Wǒ jiào Lǐ Míng.', it: 'Mi chiamo Li Ming.', en: 'My name is Li Ming.' },
      { zh: '我二十岁。', py: 'Wǒ èrshí suì.', it: 'Ho vent’anni.', en: 'I am twenty years old.' },
      { zh: '我很好，谢谢。', py: 'Wǒ hěn hǎo, xièxie.', it: 'Sto bene, grazie.', en: 'I am fine, thanks.' },
    ], 0,
    '你叫什么名字？ chiede il nome → 我叫李明。'
  ),
  makeL2(
    'lg1_e07', 7, 'easy',
    [{ role: 'm', text: '这个苹果多少钱？' }],
    '这个苹果多少钱？',
    'Zhège píngguǒ duōshao qián?',
    'Quanto costa questa mela?',
    [
      { zh: '明天上午。', py: 'Míngtiān shàngwǔ.', it: 'Domani mattina.', en: 'Tomorrow morning.' },
      { zh: '五块钱。', py: 'Wǔ kuài qián.', it: 'Cinque yuan.', en: 'Five yuan.' },
      { zh: '在桌子上。', py: 'Zài zhuōzi shàng.', it: 'Sul tavolo.', en: 'On the table.' },
    ], 1,
    '多少钱？ (duōshao qián) chiede il prezzo → 五块钱。'
  ),
  makeL2(
    'lg1_e08', 8, 'easy',
    [{ role: 'f', text: '现在几点了？' }],
    '现在几点了？',
    'Xiànzài jǐ diǎn le?',
    'Che ore sono adesso?',
    [
      { zh: '今天星期三。', py: 'Jīntiān xīngqīsān.', it: 'Oggi è mercoledì.', en: 'Today is Wednesday.' },
      { zh: '五月八号。', py: 'Wǔ yuè bā hào.', it: 'L’8 maggio.', en: 'May 8th.' },
      { zh: '现在九点半。', py: 'Xiànzài jiǔ diǎn bàn.', it: 'Sono le nove e mezza.', en: 'It is 9:30 now.' },
    ], 2,
    '几点 (jǐ diǎn) chiede l’orario → 九点半 (le 9:30).'
  ),
  makeL2(
    'lg1_e09', 9, 'easy',
    [{ role: 'm', text: '谢谢你的水果！' }],
    '谢谢你的水果！',
    'Xièxie nǐ de shuǐguǒ!',
    'Grazie per la tua frutta!',
    [
      { zh: '不客气！', py: 'Bú kèqi!', it: 'Prego!', en: 'You’re welcome!' },
      { zh: '对不起。', py: 'Duìbuqǐ.', it: 'Scusa.', en: 'Sorry.' },
      { zh: '再见！', py: 'Zàijiàn!', it: 'Arrivederci!', en: 'Goodbye!' },
    ], 0,
    'A 谢谢 (grazie) si risponde sempre 不客气 (prego).'
  ),
  makeL2(
    'lg1_e10', 10, 'easy',
    [{ role: 'f', text: '你是哪国人？' }],
    '你是哪国人？',
    'Nǐ shì nǎ guó rén?',
    'Di che nazionalità sei?',
    [
      { zh: '我是大学生。', py: 'Wǒ shì dàxuéshēng.', it: 'Sono uno studente universitario.', en: 'I am a university student.' },
      { zh: '我是意大利人。', py: 'Wǒ shì Yìdàlì rén.', it: 'Sono italiano.', en: 'I am Italian.' },
      { zh: '我住在北京。', py: 'Wǒ zhù zài Běijīng.', it: 'Vivo a Pechino.', en: 'I live in Beijing.' },
    ], 1,
    '哪国人 chieda la nazionalità → 意大利人.'
  ),

  // L3 (11–15)
  makeL3(
    'lg1_e11', 11, 'easy',
    [{ role: 'f', text: '明天上午你怎么去北京？' }, { role: 'm', text: '我坐火车去。' }],
    '女：明天上午你怎么去北京？\n男：我坐火车去。',
    'Nǚ: Míngtiān shàngwǔ nǐ zěnme qù Běijīng? Nán: Wǒ zuò huǒchē qù.',
    'Donna: Come vai a Pechino domani mattina? Uomo: Ci vado in treno.',
    ['airplane', 'train_station', 'taxi_station', 'black_car', 'hospital'], 1,
    '坐火车 (zuò huǒchē) = prendere il treno.'
  ),
  makeL3(
    'lg1_e12', 12, 'easy',
    [{ role: 'm', text: '妈妈在做什么呢？' }, { role: 'f', text: '妈妈在做晚饭呢。' }],
    '男：妈妈在做什么呢？\n女：妈妈在做晚饭呢。',
    'Nán: Māma zài zuò shénme ne? Nǚ: Māma zài zuò wǎnfàn ne.',
    'Uomo: Cosa sta facendo la mamma? Donna: Sta cucinando la cena.',
    ['sleeping_bed', 'library_reading', 'cooking_dinner', 'tea_cup', 'cinema_screen'], 2,
    '做晚饭 (zuò wǎnfàn) = cucinare la cena.'
  ),
  makeL3(
    'lg1_e13', 13, 'easy',
    [{ role: 'f', text: '你看见我的小猫了吗？' }, { role: 'm', text: '看见了，小猫在睡觉呢。' }],
    '女：你看见我的小猫了吗？\n男：看见了，小猫在睡觉呢。',
    'Nǚ: Nǐ kànjiàn wǒ de xiǎo māo le ma? Nán: Kànjiàn le, xiǎo māo zài shuìjiào ne.',
    'Donna: Hai visto il mio gattino? Uomo: Sì, il gattino sta dormendo.',
    ['white_dog', 'cat_sofa', 'fruit_basket', 'single_cup', 'two_books'], 1,
    '小猫在睡觉呢 = il gattino sta dormendo.'
  ),
  makeL3(
    'lg1_e14', 14, 'easy',
    [{ role: 'm', text: '哥哥今天怎么去公司？' }, { role: 'f', text: '他开车去公司。' }],
    '男：哥哥今天怎么去公司？\n女：他开车去公司。',
    'Nán: Gēge jīntiān zěnme qù gōngsī? Nǚ: Tā kāichē qù gōngsī.',
    'Uomo: Come va in azienda il fratello maggiore oggi? Donna: Va in macchina.',
    ['black_car', 'airplane', 'train_station', 'hospital', 'supermarket'], 0,
    '开车 (kāichē) = guidare l’auto.'
  ),
  makeL3(
    'lg1_e15', 15, 'easy',
    [{ role: 'f', text: '姐姐，早饭吃什么？' }, { role: 'm', text: '吃鸡蛋，喝牛奶。' }],
    '女：姐姐，早饭吃什么？\n男：吃鸡蛋，喝牛奶。',
    'Nǚ: Jiějie, zǎofàn chī shénme? Nán: Chī jīdàn, hē niúnǎi.',
    'Donna: Sorella, cosa mangiamo a colazione? Uomo: Mangiamo uova e beviamo latte.',
    ['dumplings_plate', 'steamed_buns', 'rice_veggies', 'eggs_milk', 'noodles_water'], 3,
    '鸡蛋和牛奶 = uova e latte.'
  ),

  // L4 (16–20)
  makeL4(
    'lg1_e16', 16, 'easy',
    [
      { role: 'f', text: '我星期六去商店买衣服。' },
      { role: 'n', text: '她星期六去做什么？' },
    ],
    '女：我星期六去商店买衣服。\n问：她星期六去做什么？',
    'Nǚ: Wǒ xīngqīliù qù shāngdiàn mǎi yīfu. Wèn: Tā xīngqīliù qù zuò shénme?',
    'Donna: Sabato vado in negozio a comprare vestiti. Domanda: Cosa va a fare sabato?',
    '她星期六去做什么？', 'Tā xīngqīliù qù zuò shénme?',
    [
      { zh: '买衣服', py: 'mǎi yīfu', it: 'Comprare vestiti', en: 'Buy clothes' },
      { zh: '看电影', py: 'kàn diànyǐng', it: 'Vedere un film', en: 'Watch a movie' },
      { zh: '看医生', py: 'kàn yīshēng', it: 'Andare dal medico', en: 'See a doctor' },
    ], 0,
    '买衣服 (mǎi yīfu) = comprare vestiti.'
  ),
  makeL4(
    'lg1_e17', 17, 'easy',
    [
      { role: 'm', text: '大卫在大学学习汉语，他会写很多汉字。' },
      { role: 'n', text: '大卫在学习什么？' },
    ],
    '男：大卫在大学学习汉语，他会写很多汉字。\n问：大卫在学习什么？',
    'Nán: Dàwèi zài dàxué xuéxí Hànyǔ, tā huì xiě hěn duō Hànzì. Wèn: Dàwèi zài xuéxí shénme?',
    'Uomo: David studia cinese all’università e sa scrivere molti caratteri. Domanda: Cosa studia David?',
    '大卫在学习什么？', 'Dàwèi zài xuéxí shénme?',
    [
      { zh: '做饭', py: 'zuò fàn', it: 'Cucinare', en: 'Cooking' },
      { zh: '汉语', py: 'Hànyǔ', it: 'Cinese', en: 'Chinese' },
      { zh: '开车', py: 'kāichē', it: 'Guidare', en: 'Driving' },
    ], 1,
    '学习汉语 = studiare la lingua cinese.'
  ),
  makeL4(
    'lg1_e18', 18, 'easy',
    [
      { role: 'f', text: '我女儿今年八岁，是小学生。' },
      { role: 'n', text: '她女儿今年几岁？' },
    ],
    '女：我女儿今年八岁，是小学生。\n问：她女儿今年几岁？',
    'Nǚ: Wǒ nǚ’ér jīnnián bā suì, shì xiǎoxuéshēng. Wèn: Tā nǚ’ér jīnnián jǐ suì?',
    'Donna: Mia figlia ha otto anni quest’anno ed è una scolara delle elementari. Domanda: Quanti anni ha sua figlia?',
    '她女儿今年几岁？', 'Tā nǚ’ér jīnnián jǐ suì?',
    [
      { zh: '六岁', py: 'liù suì', it: 'Sei anni', en: 'Six years old' },
      { zh: '七岁', py: 'qī suì', it: 'Sette anni', en: 'Seven years old' },
      { zh: '八岁', py: 'bā suì', it: 'Otto anni', en: 'Eight years old' },
    ], 2,
    '今年八岁 (bā suì) = otto anni quest’anno.'
  ),
  makeL4(
    'lg1_e19', 19, 'easy',
    [
      { role: 'm', text: '中午我和朋友在饭店吃饺子。' },
      { role: 'n', text: '他们中午吃什么？' },
    ],
    '男：中午我和朋友在饭店吃饺子。\n问：他们中午吃什么？',
    'Nán: Zhōngwǔ wǒ hé péngyou zài fàndiàn chī jiǎozi. Wèn: Tāmen zhōngwǔ chī shénme?',
    'Uomo: A mezzogiorno mangio ravioli al ristorante con un amico. Domanda: Cosa mangiano a pranzo?',
    '他们中午吃什么？', 'Tāmen zhōngwǔ chī shénme?',
    [
      { zh: '饺子', py: 'jiǎozi', it: 'Ravioli', en: 'Dumplings' },
      { zh: '面包', py: 'miànbāo', it: 'Pane', en: 'Bread' },
      { zh: '水果', py: 'shuǐguǒ', it: 'Frutta', en: 'Fruit' },
    ], 0,
    '吃饺子 (chī jiǎozi) = mangiare ravioli.'
  ),
  makeL4(
    'lg1_e20', 20, 'easy',
    [
      { role: 'f', text: '外边下雨了，我们回家吧。' },
      { role: 'n', text: '外边天气怎么样？' },
    ],
    '女：外边下雨了，我们回家吧。\n问：外边天气怎么样？',
    'Nǚ: Wàibian xiàyǔ le, wǒmen huí jiā ba. Wèn: Wàibian tiānqì zěnmeyàng?',
    'Donna: Fuori piove, torniamo a casa. Domanda: Com’è il tempo fuori?',
    '外边天气怎么样？', 'Wàibian tiānqì zěnmeyàng?',
    [
      { zh: '很热', py: 'hěn rè', it: 'Molto caldo', en: 'Very hot' },
      { zh: '下雨了', py: 'xiàyǔ le', it: 'Piove', en: 'It is raining' },
      { zh: '下雪了', py: 'xiàxuě le', it: 'Nevica', en: 'It is snowing' },
    ], 1,
    '外边下雨了 = fuori sta piovendo.'
  ),

  // ===================== MEDIO (20) =====================
  // L1 (1–5)
  makeL1(
    'lg1_m01', 1, 'medium',
    [{ role: 'm', text: '妹妹早上七点起床，吃包子和鸡蛋。' }],
    '妹妹早上七点起床，吃包子和鸡蛋。',
    'Mèimei zǎoshang qī diǎn qǐchuáng, chī bāozi hé jīdàn.',
    'La sorellina si alza alle 7 di mattina e mangia baozi e uova.',
    ['steamed_buns', 'sleeping_bed', 'laptop_night'], 0,
    '吃包子 (chī bāozi) = mangiare panini al vapore.'
  ),
  makeL1(
    'lg1_m02', 2, 'medium',
    [{ role: 'f', text: '今天天气太热了，我想喝一点儿冷茶。' }],
    '今天天气太热了，我想喝一点儿冷茶。',
    'Jīntiān tiānqì tài rè le, wǒ xiǎng hē yìdiǎnr lěng chá.',
    'Oggi fa troppo caldo, vorrei bere un po’ di tè freddo.',
    ['cold_winter', 'hot_sun', 'snowfall'], 1,
    '天气太热了 = il tempo è troppo caldo.'
  ),
  makeL1(
    'lg1_m03', 3, 'medium',
    [{ role: 'm', text: '这家饭店的菜非常好吃，也不贵。' }],
    '这家饭店的菜非常好吃，也不贵。',
    'Zhè jiā fàndiàn de cài fēicháng hǎochī, yě bú guì.',
    'I piatti di questo ristorante sono squisiti e neanche cari.',
    ['hospital', 'clothes_shop', 'restaurant_table'], 2,
    '这家饭店 (fàndiàn) = questo ristorante.'
  ),
  makeL1(
    'lg1_m04', 4, 'medium',
    [{ role: 'f', text: '李先生明天上午十点坐飞机去上海。' }],
    '李先生明天上午十点坐飞机去上海。',
    'Lǐ xiānsheng míngtiān shàngwǔ shí diǎn zuò fēijī qù Shànghǎi.',
    'Il signor Li domani mattina alle 10 prende l’aereo per Shanghai.',
    ['airplane', 'taxi_station', 'train_station'], 0,
    '坐飞机去上海 = andare a Shanghai in aereo.'
  ),
  makeL1(
    'lg1_m05', 5, 'medium',
    [{ role: 'm', text: '弟弟正在房间里看电脑学习中文呢。' }],
    '弟弟正在房间里看电脑学习中文呢。',
    'Dìdi zhèngzài fángjiān lǐ kàn diànnǎo xuéxí Zhōngwén ne.',
    'Il fratellino sta studiando cinese al computer in camera.',
    ['cooking_dinner', 'student_computer', 'white_dog'], 1,
    '正在...看电脑学习 = sta studiando al computer.'
  ),

  // L2 (6–10)
  makeL2(
    'lg1_m06', 6, 'medium',
    [{ role: 'f', text: '请问，书店在学校前面还是后面？' }],
    '请问，书店在学校前面还是后面？',
    'Qǐngwèn, shūdiàn zài xuéxiào qiánmiàn háishì hòumiàn?',
    'Scusi, la libreria è davanti o dietro la scuola?',
    [
      { zh: '在学校前面。', py: 'Zài xuéxiào qiánmiàn.', it: 'È davanti alla scuola.', en: 'In front of the school.' },
      { zh: '这本书二十元。', py: 'Zhè běn shū èrshí yuán.', it: 'Questo libro costa 20 yuan.', en: 'This book is 20 yuan.' },
      { zh: '我喜欢看书。', py: 'Wǒ xǐhuan kànshū.', it: 'Mi piace leggere.', en: 'I like reading.' },
    ], 0,
    'La domanda chiede la posizione della libreria → 在学校前面.'
  ),
  makeL2(
    'lg1_m07', 7, 'medium',
    [{ role: 'm', text: '你明天有时间吗？我们一起去超市吧。' }],
    '你明天有时间吗？我们一起去超市吧。',
    'Nǐ míngtiān yǒu shíjiān ma? Wǒmen yìqǐ qù chāoshì ba.',
    'Hai tempo domani? Andiamo al supermercato insieme.',
    [
      { zh: '超市卖水果。', py: 'Chāoshì mài shuǐguǒ.', it: 'Il supermercato vende frutta.', en: 'The supermarket sells fruit.' },
      { zh: '好吧，明天上午十点见。', py: 'Hǎo ba, míngtiān shàngwǔ shí diǎn jiàn.', it: 'Va bene, ci vediamo domani alle 10.', en: 'Sure, see you tomorrow at 10 AM.' },
      { zh: '昨天我去了超市。', py: 'Zuótiān wǒ qù le chāoshì.', it: 'Ieri sono andato al supermercato.', en: 'I went yesterday.' },
    ], 1,
    'Proposta con 吧 → risposta coerente di accordo con orario.'
  ),
  makeL2(
    'lg1_m08', 8, 'medium',
    [{ role: 'f', text: '对不起，我来晚了！' }],
    '对不起，我来晚了！',
    'Duìbuqǐ, wǒ lái wǎn le!',
    'Scusa, sono arrivata tardi!',
    [
      { zh: '不客气。', py: 'Bú kèqi.', it: 'Prego.', en: 'You’re welcome.' },
      { zh: '你好。', py: 'Nǐ hǎo.', it: 'Ciao.', en: 'Hello.' },
      { zh: '没关系，我也现在到。', py: 'Méi guānxi, wǒ yě xiànzài dào.', it: 'Non fa niente, arrivo anch’io ora.', en: 'No problem, I just arrived too.' },
    ], 2,
    'A 对不起 (scusa) si risponde 没关系 (non fa niente).'
  ),
  makeL2(
    'lg1_m09', 9, 'medium',
    [{ role: 'm', text: '王女士在哪儿工作？' }],
    '王女士在哪儿工作？',
    'Wáng nǚshì zài nǎr gōngzuò?',
    'Dove lavora la signora Wang?',
    [
      { zh: '她在一家大公司工作。', py: 'Tā zài yì jiā dà gōngsī gōngzuò.', it: 'Lavora in una grande azienda.', en: 'She works at a big company.' },
      { zh: '她工作很忙。', py: 'Tā gōngzuò hěn máng.', it: 'È molto impegnata al lavoro.', en: 'She is busy at work.' },
      { zh: '她是王老师。', py: 'Tā shì Wáng lǎoshī.', it: 'È la professoressa Wang.', en: 'She is Teacher Wang.' },
    ], 0,
    '在哪儿工作 chiede il luogo di lavoro → 在一家大公司工作.'
  ),
  makeL2(
    'lg1_m10', 10, 'medium',
    [{ role: 'f', text: '你觉得这个电影怎么样？' }],
    '你觉得这个电影怎么样？',
    'Nǐ juéde zhège diànyǐng zěnmeyàng?',
    'Come trovi questo film?',
    [
      { zh: '下午三点。', py: 'Xiàwǔ sān diǎn.', it: 'Alle tre del pomeriggio.', en: '3 PM.' },
      { zh: '非常好看！', py: 'Fēicháng hǎokàn!', it: 'Bellissimo!', en: 'Very good to watch!' },
      { zh: '去电影院。', py: 'Qù diànyǐngyuàn.', it: 'Andare al cinema.', en: 'Go to the cinema.' },
    ], 1,
    '怎么样 chiede un giudizio → 非常好看 (molto bello da vedere).'
  ),

  // L3 (11–15)
  makeL3(
    'lg1_m11', 11, 'medium',
    [{ role: 'f', text: '喂，你在哪儿呢？' }, { role: 'm', text: '我在公司给朋友打电话呢。' }],
    '女：喂，你在哪儿呢？\n男：我在公司给朋友打电话呢。',
    'Nǚ: Wèi, nǐ zài nǎr ne? Nán: Wǒ zài gōngsī gěi péngyou dǎ diànhuà ne.',
    'Donna: Pronto, dove sei? Uomo: Sono in azienda che telefono a un amico.',
    ['office_phone_call', 'restaurant_table', 'sleeping_bed', 'supermarket', 'train_station'], 0,
    '在公司打电话 = telefonare in azienda.'
  ),
  makeL3(
    'lg1_m12', 12, 'medium',
    [{ role: 'm', text: '林老师，明天上午九点二十分上课吗？' }, { role: 'f', text: '对，九点二十分上课。' }],
    '男：林老师，明天上午九点二十分上课吗？\n女：对，九点二十分上课。',
    'Nán: Lín lǎoshī, míngtiān shàngwǔ jiǔ diǎn èrshí fēn shàngkè ma? Nǚ: Duì, jiǔ diǎn èrshí fēn shàngkè.',
    'Uomo: Professoressa Lin, domani mattina la lezione è alle 9:20? Donna: Esatto, alle 9:20.',
    ['clock_608', 'clock_920', 'two_books', 'writing_desk', 'hospital'], 1,
    '九点二十分 = 9:20.'
  ),
  makeL3(
    'lg1_m13', 13, 'medium',
    [{ role: 'f', text: '今天中午我们吃面条儿还是米饭？' }, { role: 'm', text: '我想吃面条儿，喝一点儿水。' }],
    '女：今天中午我们吃面条儿还是米饭？\n男：我想吃面条儿，喝一点儿水。',
    'Nǚ: Jīntiān zhōngwǔ wǒmen chī miàntiáor háishì mǐfàn? Nán: Wǒ xiǎng chī miàntiáor, hē yìdiǎnr shuǐ.',
    'Donna: A pranzo mangiamo noodles o riso? Uomo: Vorrei mangiare noodles e bere un po’ d’acqua.',
    ['rice_veggies', 'steamed_buns', 'noodles_water', 'dumplings_plate', 'fruit_basket'], 2,
    '吃面条儿，喝水 = noodles e acqua.'
  ),
  makeL3(
    'lg1_m14', 14, 'medium',
    [{ role: 'm', text: '这是你的家人吗？' }, { role: 'f', text: '对，这是我爸爸、妈妈和弟弟。' }],
    '男：这是你的家人吗？\n女：对，这是我爸爸、妈妈和弟弟。',
    'Nán: Zhè shì nǐ de jiārén ma? Nǚ: Duì, zhè shì wǒ bàba, māma hé dìdi.',
    'Uomo: Questa è la tua famiglia? Donna: Sì, sono mio papà, mia mamma e mio fratello minore.',
    ['white_dog', 'black_cat', 'clothes_shop', 'family_photo', 'classroom_exam'], 3,
    '一家人 / 家人 = la famiglia.'
  ),
  makeL3(
    'lg1_m15', 15, 'medium',
    [{ role: 'f', text: '哥哥今天怎么没来上班？' }, { role: 'm', text: '他生病了，在家休息呢。' }],
    '女：哥哥今天怎么没来上班？\n男：他生病了，在家休息呢。',
    'Nǚ: Gēge jīntiān zěnme méi lái shàngbān? Nán: Tā shēngbìng le, zài jiā xiūxi ne.',
    'Donna: Come mai il fratello maggiore non è venuto al lavoro oggi? Uomo: È malato e riposa a casa.',
    ['office_files', 'cinema_screen', 'supermarket', 'taxi_station', 'sick_bed'], 4,
    '生病休息 = malato a riposo a casa.'
  ),

  // L4 (16–20)
  makeL4(
    'lg1_m16', 16, 'medium',
    [
      { role: 'f', text: '姐姐上午十点去书店买了三本中文书，下午两点回家。' },
      { role: 'n', text: '姐姐买了多少本书？' },
    ],
    '女：姐姐上午十点去书店买了三本中文书，下午两点回家。\n问：姐姐买了多少本书？',
    'Nǚ: Jiějie shàngwǔ shí diǎn qù shūdiàn mǎi le sān běn Zhōngwén shū, xiàwǔ liǎng diǎn huí jiā. Wèn: Jiějie mǎi le duōshao běn shū?',
    'Donna: Alle 10 di mattina la sorella è andata in libreria e ha comprato 3 libri di cinese; alle 14 torna a casa. Domanda: Quanti libri ha comprato?',
    '姐姐买了多少本书？', 'Jiějie mǎi le duōshao běn shū?',
    [
      { zh: '两本', py: 'liǎng běn', it: 'Due libri', en: 'Two books' },
      { zh: '三本', py: 'sān běn', it: 'Tre libri', en: 'Three books' },
      { zh: '十本', py: 'shí běn', it: 'Dieci libri', en: 'Ten books' },
    ], 1,
    '买了三本中文书 = ha comprato tre libri (10 e 2 sono gli orari!).'
  ),
  makeL4(
    'lg1_m17', 17, 'medium',
    [
      { role: 'm', text: '这个手机一千块，那个手机八百块，我想买便宜一点儿的。' },
      { role: 'n', text: '他想买多少钱的手机？' },
    ],
    '男：这个手机一千块，那个手机八百块，我想买便宜一点儿的。\n问：他想买多少钱的手机？',
    'Nán: Zhège shǒujī yìqiān kuài, nàge shǒujī bābǎi kuài, wǒ xiǎng mǎi piányi yìdiǎnr de. Wèn: Tā xiǎng mǎi duōshao qián de shǒujī?',
    'Uomo: Questo telefono costa 1000 yuan, quello 800 yuan, voglio comprare quello un po’ più economico. Domanda: Quale prezzo sceglie?',
    '他想买多少钱的手机？', 'Tā xiǎng mǎi duōshao qián de shǒujī?',
    [
      { zh: '八百块', py: 'bābǎi kuài', it: '800 yuan', en: '800 yuan' },
      { zh: '一千块', py: 'yìqiān kuài', it: '1000 yuan', en: '1000 yuan' },
      { zh: '一百块', py: 'yìbǎi kuài', it: '100 yuan', en: '100 yuan' },
    ], 0,
    '便宜一点儿的 = il più economico → 八百块 (800 yuan).'
  ),
  makeL4(
    'lg1_m18', 18, 'medium',
    [
      { role: 'f', text: '安娜是中学生，她早上七点半上学，下午五点下课。' },
      { role: 'n', text: '安娜下午几点下课？' },
    ],
    '女：安娜是中学生，她早上七点半上学，下午五点下课。\n问：安娜下午几点下课？',
    'Nǚ: Ānnà shì zhōngxuéshēng, tā zǎoshang qī diǎn bàn shàngxué, xiàwǔ wǔ diǎn xiàkè. Wèn: Ānnà xiàwǔ jǐ diǎn xiàkè?',
    'Donna: Anna è una studentessa delle medie/superiori, va a scuola alle 7:30 e finisce le lezioni alle 17:00. Domanda: A che ora finisce le lezioni?',
    '安娜下午几点下课？', 'Ānnà xiàwǔ jǐ diǎn xiàkè?',
    [
      { zh: '七点半', py: 'qī diǎn bàn', it: 'Alle 7:30', en: 'At 7:30' },
      { zh: '下午四点', py: 'xiàwǔ sì diǎn', it: 'Alle 16:00', en: 'At 4:00 PM' },
      { zh: '下午五点', py: 'xiàwǔ wǔ diǎn', it: 'Alle 17:00', en: 'At 5:00 PM' },
    ], 2,
    '下午五点下课 = finisce le lezioni alle 17:00.'
  ),
  makeL4(
    'lg1_m19', 19, 'medium',
    [
      { role: 'm', text: '我爸爸是医生，妈妈是老师，哥哥在公司工作。' },
      { role: 'n', text: '他的妈妈做什么工作？' },
    ],
    '男：我爸爸是医生，妈妈是老师，哥哥在公司工作。\n问：他的妈妈做什么工作？',
    'Nán: Wǒ bàba shì yīshēng, māma shì lǎoshī, gēge zài gōngsī gōngzuò. Wèn: Tā de māma zuò shénme gōngzuò?',
    'Uomo: Mio padre è medico, mia madre è insegnante, mio fratello maggiore lavora in azienda. Domanda: Che lavoro fa sua madre?',
    '他的妈妈做什么工作？', 'Tā de māma zuò shénme gōngzuò?',
    [
      { zh: '医生', py: 'yīshēng', it: 'Medico', en: 'Doctor' },
      { zh: '老师', py: 'lǎoshī', it: 'Insegnante', en: 'Teacher' },
      { zh: '大学生', py: 'dàxuéshēng', it: 'Universitaria', en: 'College student' },
    ], 1,
    'Attenzione ai tre familiari: 爸爸=医生, 妈妈=老师.'
  ),
  makeL4(
    'lg1_m20', 20, 'medium',
    [
      { role: 'f', text: '昨天我没去超市，我今天下午去买水果和牛奶。' },
      { role: 'n', text: '她什么时候去超市？' },
    ],
    '女：昨天我没去超市，我今天下午去买水果和牛奶。\n问：她什么时候去超市？',
    'Nǚ: Zuótiān wǒ méi qù chāoshì, wǒ jīntiān xiàwǔ qù mǎi shuǐguǒ hé niúnǎi. Wèn: Tā shénme shíhou qù chāoshì?',
    'Donna: Ieri non sono andata al supermercato, ci vado oggi pomeriggio a comprare frutta e latte. Domanda: Quando va al supermercato?',
    '她什么时候去超市？', 'Tā shénme shíhou qù chāoshì?',
    [
      { zh: '今天下午', py: 'jīntiān xiàwǔ', it: 'Oggi pomeriggio', en: 'This afternoon' },
      { zh: '昨天', py: 'zuótiān', it: 'Ieri', en: 'Yesterday' },
      { zh: '明天上午', py: 'míngtiān shàngwǔ', it: 'Domani mattina', en: 'Tomorrow morning' },
    ], 0,
    '昨天没去 esclude ieri; 今天下午去 conferma oggi pomeriggio.'
  ),

  // ===================== DIFFICILE (20) =====================
  // L1 (1–5)
  makeL1(
    'lg1_h01', 1, 'hard',
    [{ role: 'f', text: '我上午不想喝茶，我想喝一杯热牛奶。' }],
    '我上午不想喝茶，我想喝一杯热牛奶。',
    'Wǒ shàngwǔ bù xiǎng hē chá, wǒ xiǎng hē yì bēi rè niúnǎi.',
    'Stamattina non voglio bere tè, voglio bere una tazza di latte caldo.',
    ['tea_cup', 'milk_drink', 'rice_veggies'], 1,
    'Trappola negazione: 不想喝茶 esclude il tè; sceglie 热牛奶 (latte caldo).'
  ),
  makeL1(
    'lg1_h02', 2, 'hard',
    [{ role: 'm', text: '桌子上没有书，有一个手机和两个杯子。' }],
    '桌子上没有书，有一个手机和两个杯子。',
    'Zhuōzi shàng méiyǒu shū, yǒu yí gè shǒujī hé liǎng gè bēizi.',
    'Sul tavolo non ci sono libri, ci sono un cellulare e due bicchieri.',
    ['two_books', 'single_cup', 'phone_two_cups'], 2,
    '没有书 esclude i libri; 一个手机和两个杯子 = telefono e due tazze.'
  ),
  makeL1(
    'lg1_h03', 3, 'hard',
    [{ role: 'f', text: '昨天很热，今天不热，天气很冷，还下雨了。' }],
    '昨天很热，今天不热，天气很冷，还下雨了。',
    'Zuótiān hěn rè, jīntiān bú rè, tiānqì hěn lěng, hái xiàyǔ le.',
    'Ieri faceva caldo, oggi non fa caldo: fa freddo e in più piove.',
    ['rain_umbrella', 'hot_sun', 'snowfall'], 0,
    '昨天很热 è passato; oggi 不热 + 下雨了 (piove).'
  ),
  makeL1(
    'lg1_h04', 4, 'hard',
    [{ role: 'm', text: '妈妈今天太忙了，不在家做饭，我们去饭店吃晚饭吧。' }],
    '妈妈今天太忙了，不在家做饭，我们去饭店吃晚饭吧。',
    'Māma jīntiān tài máng le, bú zài jiā zuò fàn, wǒmen qù fàndiàn chī wǎnfàn ba.',
    'Oggi mamma è troppo occupata e non cucina a casa, andiamo al ristorante a cena.',
    ['cooking_dinner', 'restaurant_table', 'sleeping_bed'], 1,
    '不在家做饭 esclude cucinare a casa → 去饭店吃晚饭.'
  ),
  makeL1(
    'lg1_h05', 5, 'hard',
    [{ role: 'f', text: '我不要买水果，我想买一件新衣服。' }],
    '我不要买水果，我想买一件新衣服。',
    'Wǒ búyào mǎi shuǐguǒ, wǒ xiǎng mǎi yí jiàn xīn yīfu.',
    'Non voglio comprare frutta, voglio comprare un vestito nuovo.',
    ['fruit_basket', 'two_books', 'clothes_shop'], 2,
    '不要买水果 esclude la frutta; 一件新衣服 = un vestito nuovo.'
  ),

  // L2 (6–10)
  makeL2(
    'lg1_h06', 6, 'hard',
    [{ role: 'm', text: '请问，这儿到医院坐出租车要多少时间？' }],
    '请问，这儿到医院坐出租车要多少时间？',
    'Qǐngwèn, zhèr dào yīyuàn zuò chūzūchē yào duōshao shíjiān?',
    'Scusi, da qui all’ospedale in taxi quanto tempo ci vuole?',
    [
      { zh: '要二十分钟。', py: 'Yào èrshí fēnzhōng.', it: 'Ci vogliono venti minuti.', en: 'It takes twenty minutes.' },
      { zh: '要二十块钱。', py: 'Yào èrshí kuài qián.', it: 'Costa venti yuan.', en: 'It costs twenty yuan.' },
      { zh: '医院在那边。', py: 'Yīyuàn zài nàbiān.', it: 'L’ospedale è da quella parte.', en: 'The hospital is over there.' },
    ], 0,
    '多少时间 chiede la durata (分钟 = minuti), non il prezzo (块钱)!'
  ),
  makeL2(
    'lg1_h07', 7, 'hard',
    [{ role: 'f', text: '两个苹果十块，四个苹果多少钱？' }],
    '两个苹果十块，四个苹果多少钱？',
    'Liǎng gè píngguǒ shí kuài, sì gè píngguǒ duōshao qián?',
    'Due mele costano dieci yuan, quanto costano quattro mele?',
    [
      { zh: '十四块钱。', py: 'Shísì kuài qián.', it: 'Quattordici yuan.', en: 'Fourteen yuan.' },
      { zh: '二十块钱。', py: 'Èrshí kuài qián.', it: 'Venti yuan.', en: 'Twenty yuan.' },
      { zh: '四十块钱。', py: 'Sìshí kuài qián.', it: 'Quaranta yuan.', en: 'Forty yuan.' },
    ], 1,
    'Trappola calcolo + suoni simili: 2 mele = 10 → 4 mele = 20 (二十, non 十四 o 四十!).'
  ),
  makeL2(
    'lg1_h08', 8, 'hard',
    [{ role: 'm', text: '王老师，我可以问您一个问题吗？' }],
    '王老师，我可以问您一个问题吗？',
    'Wáng lǎoshī, wǒ kěyǐ wèn nín yí gè wèntí ma?',
    'Professor Wang, posso farLe una domanda?',
    [
      { zh: '我不知道。', py: 'Wǒ bù zhīdào.', it: 'Non lo so.', en: 'I don’t know.' },
      { zh: '明天见。', py: 'Míngtiān jiàn.', it: 'A domani.', en: 'See you tomorrow.' },
      { zh: '可以，请问吧！', py: 'Kěyǐ, qǐng wèn ba!', it: 'Certo, chiedi pure!', en: 'Sure, go ahead and ask!' },
    ], 2,
    '我可以...吗？ chiede permesso → 可以，请问吧！'
  ),
  makeL2(
    'lg1_h09', 9, 'hard',
    [{ role: 'f', text: '你弟弟会说汉语吗？' }],
    '你弟弟会说汉语吗？',
    'Nǐ dìdi huì shuō Hànyǔ ma?',
    'Tuo fratello minore sa parlare cinese?',
    [
      { zh: '会说一点儿，不太会写汉字。', py: 'Huì shuō yìdiǎnr, bú tài huì xiě Hànzì.', it: 'Sa parlarne un po’, ma non sa scrivere bene i caratteri.', en: 'He can speak a little, not great at writing.' },
      { zh: '他今年十五岁。', py: 'Tā jīnnián shíwǔ suì.', it: 'Ha quindici anni quest’anno.', en: 'He is fifteen this year.' },
      { zh: '他在中学上学。', py: 'Tā zài zhōngxué shàngxué.', it: 'Frequenta la scuola media.', en: 'He goes to middle school.' },
    ], 0,
    '会说汉语吗？ chiede l’abilità → 会说一点儿.'
  ),
  makeL2(
    'lg1_h10', 10, 'hard',
    [{ role: 'm', text: '星期天晚上你有事吗？' }],
    '星期天晚上你有事吗？',
    'Xīngqītiān wǎnshang nǐ yǒu shì ma?',
    'Hai impegni domenica sera?',
    [
      { zh: '今天星期六。', py: 'Jīntiān xīngqīliù.', it: 'Oggi è sabato.', en: 'Today is Saturday.' },
      { zh: '没事，你想做什么？', py: 'Méishì, nǐ xiǎng zuò shénme?', it: 'Nessun impegno, cosa vorresti fare?', en: 'Nothing planned, what do you want to do?' },
      { zh: '我不喜欢晚上。', py: 'Wǒ bù xǐhuan wǎnshang.', it: 'Non mi piace la sera.', en: 'I don’t like evenings.' },
    ], 1,
    '你有事吗？ = hai da fare? → 没事 = sono libero / nessun impegno.'
  ),

  // L3 (11–15)
  makeL3(
    'lg1_h11', 11, 'hard',
    [{ role: 'm', text: '妹妹，晚上我们去饭店吃饺子吧？' }, { role: 'f', text: '我生病了，不想出去，我想在房间休息。' }],
    '男：妹妹，晚上我们去饭店吃饺子吧？\n女：我生病了，不想去，我想在房间休息。',
    'Nán: Mèimei, wǎnshang wǒmen qù fàndiàn chī jiǎozi ba? Nǚ: Wǒ shēngbìng le, bù xiǎng qù, wǒ xiǎng zài fángjiān xiūxi.',
    'Uomo: Sorellina, stasera andiamo al ristorante a mangiare ravioli? Donna: Sono malata, non voglio andare, voglio riposare in camera.',
    ['restaurant_table', 'dumplings_plate', 'sick_bed', 'cinema_screen', 'supermarket'], 2,
    'La prima proposta (饭店/饺子) è rifiutata: 生病了 + 在房间休息.'
  ),
  makeL3(
    'lg1_h12', 12, 'hard',
    [{ role: 'f', text: '你看见桌子上那只小狗了吗？' }, { role: 'm', text: '没有小狗，那里有一只小猫在睡觉呢。' }],
    '女：你看见椅子上那只小狗了吗？\n男：没有小狗，那里有一只小猫在睡觉呢。',
    'Nǚ: Nǐ kànjiàn yǐzi shàng nà zhī xiǎo gǒu le ma? Nán: Méiyǒu xiǎo gǒu, nàlǐ yǒu yì zhī xiǎo māo zài shuìjiào ne.',
    'Donna: Hai visto quel cagnolino sulla sedia? Uomo: Non c’è nessun cane, lì c’è un gattino che dorme.',
    ['white_dog', 'cat_sofa', 'wooden_chair', 'two_books', 'single_cup'], 1,
    'Correzione diretta: 没有小狗 → 一只小猫在睡觉.'
  ),
  makeL3(
    'lg1_h13', 13, 'hard',
    [{ role: 'm', text: '明天上午去上海，我们坐飞机去吗？' }, { role: 'f', text: '坐飞机太贵了，我们坐火车去吧，便宜一点儿。' }],
    '男：明天上午去上海，我们坐飞机去吗？\n女：坐飞机太贵了，我们坐火车去吧，便宜一点儿。',
    'Nán: Míngtiān shàngwǔ qù Shànghǎi, wǒmen zuò fēijī qù ma? Nǚ: Zuò fēijī tài guì le, wǒmen zuò huǒchē qù ba, piányi yìdiǎnr.',
    'Uomo: Domani mattina per andare a Shanghai prendiamo l’aereo? Donna: L’aereo è troppo caro, prendiamo il treno che costa un po’ meno.',
    ['airplane', 'taxi_station', 'black_car', 'train_station', 'hospital'], 3,
    'Cambio di mezzo: 飞机太贵了 → 坐火车去吧.'
  ),
  makeL3(
    'lg1_h14', 14, 'hard',
    [{ role: 'f', text: '你下午在家里看电视呢？' }, { role: 'm', text: '没有，我在学校听老师上课呢。' }],
    '女：你下午在家里看电视呢？\n男：没有，我在学校听老师上课呢。',
    'Nǚ: Nǐ xiàwǔ zài jiā lǐ kàn diànshì ne? Nán: Méiyǒu, wǒ zài xuéxiào tīng lǎoshī shàngkè ne.',
    'Donna: Stai guardando la TV a casa nel pomeriggio? Uomo: No, sono a scuola a seguire la lezione del professore.',
    ['sleeping_bed', 'cooking_dinner', 'cinema_screen', 'office_files', 'lecture_hall'], 4,
    '没有 smentisce la TV a casa → 在学校听老师上课.'
  ),
  makeL3(
    'lg1_h15', 15, 'hard',
    [{ role: 'm', text: '你买了新手机吗？' }, { role: 'f', text: '没有，那个手机太贵了，我买了两本中文书。' }],
    '男：你买了新手机吗？\n女：没有，那个手机太贵了，我买了两本中文书。',
    'Nán: Nǐ mǎi le xīn shǒujī ma? Nǚ: Méiyǒu, nàge shǒujī tài guì le, wǒ mǎi le liǎng běn Zhōngwén shū.',
    'Uomo: Hai comprato il telefono nuovo? Donna: No, era troppo caro, ho comprato due libri di cinese.',
    ['two_books', 'smartphone', 'clothes_shop', 'fruit_basket', 'single_cup'], 0,
    '没有 esclude il telefono → 买了两本中文书.'
  ),

  // L4 (16–20)
  makeL4(
    'lg1_h16', 16, 'hard',
    [
      { role: 'f', text: '我买了一个面包五块，一杯牛奶八块，两个鸡蛋四块。' },
      { role: 'n', text: '她买了多少钱的东西？' },
    ],
    '女：我买了一个面包五块，一杯牛奶八块，两个鸡蛋四块。\n问：她买了多少钱的东西？',
    'Nǚ: Wǒ mǎi le yí gè miànbāo wǔ kuài, yì bēi niúnǎi bā kuài, liǎng gè jīdàn sì kuài. Wèn: Tā mǎi le duōshao qián de dōngxi?',
    'Donna: Ho comprato un pane da 5 yuan, un latte da 8 yuan e due uova da 4 yuan. Domanda: Quanto ha speso in totale?',
    '她买了多少钱的东西？', 'Tā mǎi le duōshao qián de dōngxi?',
    [
      { zh: '十三块', py: 'shísān kuài', it: '13 yuan', en: '13 yuan' },
      { zh: '十七块', py: 'shíqī kuài', it: '17 yuan', en: '17 yuan' },
      { zh: '二十块', py: 'èrshí kuài', it: '20 yuan', en: '20 yuan' },
    ], 1,
    'Calcolo esame: 5 + 8 + 4 = 17 yuan (十七块).'
  ),
  makeL4(
    'lg1_h17', 17, 'hard',
    [
      { role: 'm', text: '现在八点半，我们九点上课，还有半个小时。' },
      { role: 'n', text: '他们几点上课？' },
    ],
    '男：现在八点半，我们九点上课，还有半个小时。\n问：他们几点上课？',
    'Nán: Xiànzài bā diǎn bàn, wǒmen jiǔ diǎn shàngkè, hái yǒu bàn gè xiǎoshí. Wèn: Tāmen jǐ diǎn shàngkè?',
    'Uomo: Sono le 8:30, facciamo lezione alle 9:00, manca ancora mezz’ora. Domanda: A che ora hanno lezione?',
    '他们几点上课？', 'Tāmen jǐ diǎn shàngkè?',
    [
      { zh: '八点半', py: 'bā diǎn bàn', it: 'Alle 8:30', en: 'At 8:30' },
      { zh: '九点半', py: 'jiǔ diǎn bàn', it: 'Alle 9:30', en: 'At 9:30' },
      { zh: '九点', py: 'jiǔ diǎn', it: 'Alle 9:00', en: 'At 9:00' },
    ], 2,
    '现在八点半 è l’ora attuale; 九点上课 è l’ora della lezione!'
  ),
  makeL4(
    'lg1_h18', 18, 'hard',
    [
      { role: 'f', text: '哥哥不喜欢看电视，也不爱玩手机，他晚上喜欢看书。' },
      { role: 'n', text: '哥哥晚上喜欢做什么？' },
    ],
    '女：哥哥不喜欢看电视，也不爱玩手机，他晚上喜欢看书。\n问：哥哥晚上喜欢做什么？',
    'Nǚ: Gēge bù xǐhuan kàn diànshì, yě bú ài wán shǒujī, tā wǎnshang xǐhuan kànshū. Wèn: Gēge wǎnshang xǐhuan zuò shénme?',
    'Donna: Al fratello maggiore non piace guardare la TV né stare al cellulare, la sera gli piace leggere. Domanda: Cosa gli piace fare la sera?',
    '哥哥晚上喜欢做什么？', 'Gēge wǎnshang xǐhuan zuò shénme?',
    [
      { zh: '看书', py: 'kànshū', it: 'Leggere libri', en: 'Read books' },
      { zh: '看电视', py: 'kàn diànshì', it: 'Guardare la TV', en: 'Watch TV' },
      { zh: '玩手机', py: 'wán shǒujī', it: 'Usare il telefono', en: 'Play on phone' },
    ], 0,
    'Doppia negazione (不喜欢看电视, 不爱玩手机) → 喜欢看书.'
  ),
  makeL4(
    'lg1_h19', 19, 'hard',
    [
      { role: 'm', text: '今天上午天气很好，不冷也不热，下午下雨了。' },
      { role: 'n', text: '今天下午天气怎么样？' },
    ],
    '男：今天上午天气很好，不冷也不热，下午下雨了。\n问：今天下午天气怎么样？',
    'Nán: Jīntiān shàngwǔ tiānqì hěn hǎo, bù lěng yě bú rè, xiàwǔ xiàyǔ le. Wèn: Jīntiān xiàwǔ tiānqì zěnmeyàng?',
    'Uomo: Stamattina il tempo era bello, né freddo né caldo; nel pomeriggio ha piovuto. Domanda: Com’era il tempo oggi pomeriggio?',
    '今天下午天气怎么样？', 'Jīntiān xiàwǔ tiānqì zěnmeyàng?',
    [
      { zh: '很热', py: 'hěn rè', it: 'Molto caldo', en: 'Very hot' },
      { zh: '下雨了', py: 'xiàyǔ le', it: 'Ha piovuto', en: 'It rained' },
      { zh: '下雪了', py: 'xiàxuě le', it: 'Ha nevicato', en: 'It snowed' },
    ], 1,
    'La domanda chiede 下午 (pomeriggio), non 上午 (mattina) → 下雨了.'
  ),
  makeL4(
    'lg1_h20', 20, 'hard',
    [
      { role: 'f', text: '我们学校有二十个学生，十一个男学生，九个女学生。' },
      { role: 'n', text: '他们学校有多少个女学生？' },
    ],
    '女：我们学校有二十个学生，十一个男学生，九个女学生。\n问：他们学校有多少个女学生？',
    'Nǚ: Wǒmen xuéxiào yǒu èrshí gè xuésheng, shíyī gè nán xuésheng, jiǔ gè nǚ xuésheng. Wèn: Tāmen xuéxiào yǒu duōshao gè nǚ xuésheng?',
    'Donna: Nella nostra scuola ci sono 20 studenti: 11 ragazzi e 9 ragazze. Domanda: Quante studentesse ci sono?',
    '他们学校有多少个女学生？', 'Tāmen xuéxiào yǒu duōshao gè nǚ xuésheng?',
    [
      { zh: '九个', py: 'jiǔ gè', it: 'Nove', en: 'Nine' },
      { zh: '十一个', py: 'shíyī gè', it: 'Undici', en: 'Eleven' },
      { zh: '二十个', py: 'èrshí gè', it: 'Venti', en: 'Twenty' },
    ], 0,
    'Tre numeri nella stessa frase: 20 totale, 11 ragazzi, 9 ragazze (九个女学生).'
  ),
];
