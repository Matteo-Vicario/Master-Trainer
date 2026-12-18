import type { ExamImageChoice, ExamSceneId, ExamVisualPrompt } from '../types';

interface SceneMeta {
  zh: string;
  py: string;
  it: string;
  en: string;
}

/**
 * Canonical captions for every zero-text editorial SVG scene.
 * Revealed ONLY after the student submits an answer, so there are zero text spoilers before answering.
 */
export const SCENE_META: Record<ExamSceneId, SceneMeta> = {
  milk_drink: { zh: '喝牛奶', py: 'hē niúnǎi', it: 'Bere il latte', en: 'Drinking milk' },
  cooking_dinner: { zh: '做晚饭', py: 'zuò wǎnfàn', it: 'Cucinare la cena', en: 'Cooking dinner' },
  two_books: { zh: '两本书', py: 'liǎng běn shū', it: 'Due libri sul tavolo', en: 'Two books on a desk' },
  sleeping_bed: { zh: '睡觉', py: 'shuìjiào', it: 'Dormire a letto', en: 'Sleeping in bed' },
  wooden_chair: { zh: '一把椅子', py: 'yì bǎ yǐzi', it: 'Una sedia di legno', en: 'A wooden chair' },
  library_reading: { zh: '看书', py: 'kànshū', it: 'Leggere in biblioteca / libreria', en: 'Reading in a library / bookstore' },
  cold_winter: { zh: '很冷', py: 'hěn lěng', it: 'Fa molto freddo', en: 'Very cold weather' },
  five_chairs: { zh: '五把椅子', py: 'wǔ bǎ yǐzi', it: 'Cinque sedie', en: 'Five chairs' },
  headphones_music: { zh: '听音乐', py: 'tīng yīnyuè', it: 'Ascoltare musica / audio', en: 'Listening to music / audio' },
  fruit_basket: { zh: '水果', py: 'shuǐguǒ', it: 'Frutta fresca', en: 'Fresh fruit' },
  hospital: { zh: '医院', py: 'yīyuàn', it: 'Ospedale', en: 'Hospital' },
  white_dog: { zh: '小狗', py: 'xiǎo gǒu', it: 'Cagnolino bianco', en: 'Little white dog' },
  black_cat: { zh: '小猫', py: 'xiǎo māo', it: 'Gatto nero', en: 'Black cat' },
  clothes_shop: { zh: '买衣服', py: 'mǎi yīfu', it: 'Vestiti in negozio', en: 'Clothes in a shop' },
  polite_bow: { zh: '不客气 / 欢迎', py: 'bú kèqi / huānyíng', it: 'Saluto cortese / benvenuto', en: 'Polite greeting / welcome' },
  locked_door: { zh: '门关着', py: 'mén guān zhe', it: 'Porta chiusa a chiave', en: 'Locked door' },
  cinema_screen: { zh: '看电影', py: 'kàn diànyǐng', it: 'Cinema / guardare un film', en: 'Cinema / watching a movie' },
  father_daughter: { zh: '爸爸和女儿', py: 'bàba hé nǚ’ér', it: 'Papà e figlia', en: 'Father and daughter' },
  bicycle: { zh: '骑自行车', py: 'qí zìxíngchē', it: 'Andare in bicicletta', en: 'Riding a bicycle' },
  breakfast_table: { zh: '吃早饭', py: 'chī zǎofàn', it: 'Fare colazione', en: 'Having breakfast' },
  hot_sun: { zh: '天很热 / 暖和', py: 'tiān hěn rè / nuǎnhuo', it: 'Sole caldo / giornata mite', en: 'Warm sunny weather' },
  clock_608: { zh: '六点零八分', py: 'liù diǎn líng bā fēn', it: 'Orologio alle 6:08', en: 'Clock showing 6:08' },
  doctor_patient: { zh: '看病', py: 'kànbìng', it: 'Medico e paziente', en: 'Doctor and patient' },
  train_station: { zh: '坐火车 / 高铁', py: 'zuò huǒchē / gāotiě', it: 'Treno in stazione', en: 'Train at the station' },
  birthday_cake: { zh: '生日蛋糕', py: 'shēngrì dàngāo', it: 'Torta di compleanno', en: 'Birthday cake' },
  smartphone: { zh: '新手机', py: 'xīn shǒujī', it: 'Smartphone nuovo', en: 'New smartphone' },
  black_car: { zh: '开汽车', py: 'kāi qìchē', it: 'Automobile nera', en: 'Black car' },
  soccer_play: { zh: '踢足球', py: 'tī zúqiú', it: 'Giocare a calcio', en: 'Playing soccer' },
  airplane: { zh: '坐飞机', py: 'zuò fēijī', it: 'Aereo in volo', en: 'Airplane in flight' },
  rice_veggies: { zh: '米饭和菜', py: 'mǐfàn hé cài', it: 'Riso e piatti cinesi', en: 'Rice and Chinese dishes' },
  supermarket: { zh: '在超市', py: 'zài chāoshì', it: 'Al supermercato', en: 'At the supermarket' },
  waitress_tray: { zh: '服务员', py: 'fúwùyuán', it: 'Cameriera con vassoio', en: 'Waitress with tray' },
  park_walk: { zh: '在公园散步', py: 'zài gōngyuán sànbù', it: 'Passeggiare nel parco', en: 'Walking in the park' },
  taxi_station: { zh: '出租车', py: 'chūzūchē', it: 'Taxi fuori dalla stazione', en: 'Taxi outside station' },
  keys_chair: { zh: '钥匙在椅子旁边', py: 'yàoshi zài yǐzi pángbiān', it: 'Chiavi accanto alla sedia', en: 'Keys beside a chair' },
  airport_gate: { zh: '在机场', py: 'zài jīchǎng', it: 'In aeroporto / al gate', en: 'At the airport gate' },
  sick_bed: { zh: '生病休息', py: 'shēngbìng xiūxi', it: 'Riposo a letto con febbre', en: 'Resting sick in bed' },
  shanghai_travel: { zh: '去旅游', py: 'qù lǚyóu', it: 'Viaggio con valigia', en: 'City travel with suitcase' },
  morning_jog: { zh: '早上跑步', py: 'zǎoshang pǎobù', it: 'Corsa mattutina', en: 'Morning jogging' },
  subway_home: { zh: '地铁站', py: 'dìtiězhàn', it: 'Stazione metropolitana vicino casa', en: 'Subway station near home' },
  chopsticks_bowl: { zh: '两双筷子', py: 'liǎng shuāng kuàizi', it: 'Due paia di bacchette', en: 'Two pairs of chopsticks' },
  restaurant_table: { zh: '在饭店 / 食堂', py: 'zài fàndiàn / shítáng', it: 'Al ristorante / mensa', en: 'At a restaurant / cafeteria' },
  coffee_two_books: { zh: '咖啡和两本书', py: 'kāfēi hé liǎng běn shū', it: 'Caffè caldo e due libri', en: 'Hot coffee and two books' },
  tired_clock12: { zh: '十二点很累', py: 'shí’èr diǎn hěn lèi', it: 'Mezzanotte, molto stanco', en: 'Midnight, very tired' },
  bank_left: { zh: '往左拐银行', py: 'wǎng zuǒ guǎi yínháng', it: 'Svolta a sinistra verso la banca', en: 'Turn left to the bank' },
  classroom_exam: { zh: '在教室上课/考试', py: 'zài jiàoshì shàngkè', it: 'In aula / lezione ed esame', en: 'Classroom lesson / exam' },
  wide_road: { zh: '很宽的路', py: 'hěn kuān de lù', it: 'Una strada larga', en: 'A wide road' },
  sunglasses_sun: { zh: '戴太阳镜', py: 'dài tàiyángjìng', it: 'Sole forte e occhiali da sole', en: 'Bright sun and sunglasses' },
  cruise_ship: { zh: '坐轮船', py: 'zuò lúnchuán', it: 'Nave sul mare', en: 'Ship on the sea' },
  family_photo: { zh: '全家福照片', py: 'quánjiāfú zhàopiàn', it: 'Foto di famiglia sul muro', en: 'Framed family photo on wall' },
  painting_easel: { zh: '画画', py: 'huàhuà', it: 'Dipingere su cavalletto', en: 'Painting on an easel' },
  swimming_pool: { zh: '游泳', py: 'yóuyǒng', it: 'Nuotare in piscina', en: 'Swimming in a pool' },
  map_directions: { zh: '看地图找路', py: 'kàn dìtú zhǎo lù', it: 'Guardare la mappa stradale', en: 'Checking a street map' },
  classroom_light: { zh: '教室里的灯亮着', py: 'jiàoshì lǐ de dēng liàng zhe', it: 'Luce accesa in aula', en: 'Light glowing in classroom' },
  beach_sea: { zh: '在海边', py: 'zài hǎibiān', it: 'Spiaggia e mare', en: 'Beach by the sea' },
  thick_dictionary: { zh: '很厚的词典', py: 'hěn hòu de cídiǎn', it: 'Dizionario spesso', en: 'Thick dictionary' },
  writing_desk: { zh: '写字 / 写作业', py: 'xiězì / xiě zuòyè', it: 'Scrivere su quaderno', en: 'Writing on a notebook' },
  single_cup: { zh: '新杯子', py: 'xīn bēizi', it: 'Una tazza / bicchiere nuovo', en: 'A new cup / mug' },
  tea_cup: { zh: '喝茶', py: 'hē chá', it: 'Bere il tè', en: 'Drinking tea' },
  open_door: { zh: '门开着 / 请进', py: 'mén kāi zhe / qǐng jìn', it: 'Porta aperta · Prego entri', en: 'Open door · Please come in' },
  snowfall: { zh: '下雪了', py: 'xiàxuě le', it: 'Nevica fuori', en: 'Snowing outside' },
  rain_umbrella: { zh: '下雨打伞', py: 'xiàyǔ dǎsǎn', it: 'Pioggia e ombrelli', en: 'Rain and umbrellas' },
  clock_920: { zh: '九点二十分', py: 'jiǔ diǎn èrshí fēn', it: 'Orologio alle 9:20', en: 'Clock showing 9:20' },
  sister_brother: { zh: '姐姐和弟弟', py: 'jiějie hé dìdi', it: 'Sorella maggiore e fratellino', en: 'Older sister and younger brother' },
  steamed_buns: { zh: '吃包子', py: 'chī bāozi', it: 'Panini al vapore (baozi)', en: 'Steamed buns (baozi)' },
  phone_two_cups: { zh: '手机和两个杯子', py: 'shǒujī hé liǎng gè bēizi', it: 'Smartphone e due bicchieri', en: 'Smartphone and two cups' },
  dumplings_plate: { zh: '吃饺子', py: 'chī jiǎozi', it: 'Piatto di ravioli (jiaozi)', en: 'Plate of dumplings (jiaozi)' },
  laptop_night: { zh: '晚上看电脑', py: 'wǎnshang kàn diànnǎo', it: 'Guardare il computer di sera tardi', en: 'Using a laptop late at night' },
  two_matching_cups: { zh: '两个很像的杯子', py: 'liǎng gè hěn xiàng de bēizi', it: 'Due bicchieri quasi uguali', en: 'Two matching cups' },
  eggs_milk: { zh: '鸡蛋和牛奶', py: 'jīdàn hé niúnǎi', it: 'Uova e bottiglia di latte', en: 'Eggs and a bottle of milk' },
  cat_sofa: { zh: '小猫睡在沙发上', py: 'xiǎo māo shuì zài shāfā shang', it: 'Gattino che dorme sul divano', en: 'Kitten sleeping on a sofa' },
  student_computer: { zh: '学电脑', py: 'xué diànnǎo', it: 'Studiare al computer', en: 'Studying computer science' },
  moving_house: { zh: '搬家', py: 'bānjiā', it: 'Trasloco in nuova casa', en: 'Moving into a new home' },
  two_blue_cups: { zh: '两个蓝色的茶杯', py: 'liǎng gè lánsè de chábēi', it: 'Due tazze da tè blu', en: 'Two blue teacups' },
  hotpot_dinner: { zh: '吃火锅', py: 'chī huǒguō', it: 'Mangiare l’hotpot', en: 'Eating hotpot' },
  office_phone_call: { zh: '在公司打电话', py: 'zài gōngsī dǎ diànhuà', it: 'Telefonata dall’ufficio', en: 'Phone call from the office' },
  noodles_water: { zh: '面条和冰水', py: 'miàntiáo hé bīngshuǐ', it: 'Noodles e acqua fredda', en: 'Noodles and iced water' },
  reading_newspaper: { zh: '爷爷看报纸', py: 'yéye kàn bàozhǐ', it: 'Il nonno legge il giornale', en: 'Grandpa reading the newspaper' },
  speaking_chinese: { zh: '说汉语', py: 'shuō Hànyǔ', it: 'Parlare cinese fluentemente', en: 'Speaking Chinese fluently' },
  wristwatch: { zh: '手表礼物', py: 'shǒubiǎo lǐwù', it: 'Orologio da polso regalo', en: 'Wristwatch birthday gift' },
  hotel_room: { zh: '干净的宾馆房间', py: 'gānjìng de bīnguǎn fángjiān', it: 'Camera d’albergo pulita', en: 'Clean hotel room' },
  overcoat: { zh: '大衣', py: 'dàyī', it: 'Cappotto invernale', en: 'Winter overcoat' },
  office_files: { zh: '整理文件', py: 'zhěnglǐ wénjiàn', it: 'Ordinare documenti in ufficio', en: 'Organizing office files' },
  tall_son_dad: { zh: '弟弟比爸爸高', py: 'dìdi bǐ bàba gāo', it: 'Il fratellino più alto di papà', en: 'Younger brother taller than Dad' },
  city_bus: { zh: '公共汽车', py: 'gōnggòng qìchē', it: 'Autobus cittadino', en: 'City bus' },
  lecture_hall: { zh: '听教授讲课', py: 'tīng jiàoshòu jiǎngkè', it: 'Conferenza in aula magna', en: 'Professor lecture in hall' },
  reception_form: { zh: '填表格交前台', py: 'tián biǎogé jiāo qiántái', it: 'Modulo alla reception', en: 'Form at the reception desk' },
};

const HSK1_SCENE_META: Partial<Record<ExamSceneId, SceneMeta>> = {
  cooking_dinner: { zh: '做饭', py: 'zuò fàn', it: 'Cucinare', en: 'Cooking a meal' },
  wooden_chair: { zh: '椅子', py: 'yǐzi', it: 'Una sedia', en: 'A chair' },
  five_chairs: { zh: '五个椅子', py: 'wǔ gè yǐzi', it: 'Cinque sedie', en: 'Five chairs' },
  library_reading: { zh: '看书', py: 'kànshū', it: 'Leggere un libro', en: 'Reading a book' },
  cold_winter: { zh: '天气很冷', py: 'tiānqì hěn lěng', it: 'Fa molto freddo', en: 'Very cold weather' },
  hot_sun: { zh: '天气很热', py: 'tiānqì hěn rè', it: 'Fa molto caldo', en: 'Very hot weather' },
  rain_umbrella: { zh: '下雨了', py: 'xiàyǔ le', it: 'Piove', en: 'It is raining' },
  polite_bow: { zh: '谢谢 / 不客气', py: 'xièxie / bú kèqi', it: 'Grazie / Prego', en: 'Thank you / You are welcome' },
  doctor_patient: { zh: '看病', py: 'kànbìng', it: 'Andare dal medico', en: 'Seeing a doctor' },
  train_station: { zh: '坐火车', py: 'zuò huǒchē', it: 'Prendere il treno', en: 'Taking the train' },
  black_car: { zh: '开车', py: 'kāichē', it: 'Guidare l’auto', en: 'Driving a car' },
  supermarket: { zh: '在超市买东西', py: 'zài chāoshì mǎi dōngxi', it: 'Comprare al supermercato', en: 'Shopping at a supermarket' },
  restaurant_table: { zh: '在饭店吃饭', py: 'zài fàndiàn chīfàn', it: 'Mangiare al ristorante', en: 'Eating at a restaurant' },
  classroom_exam: { zh: '在学校上课', py: 'zài xuéxiào shàngkè', it: 'Fare lezione a scuola', en: 'Attending class at school' },
  family_photo: { zh: '爸爸、妈妈和我', py: 'bàba, māma hé wǒ', it: 'Papà, mamma e io', en: 'Dad, mom and me' },
  writing_desk: { zh: '写字', py: 'xiězì', it: 'Scrivere caratteri', en: 'Writing characters' },
  single_cup: { zh: '杯子', py: 'bēizi', it: 'Un bicchiere', en: 'A cup' },
  laptop_night: { zh: '看电脑', py: 'kàn diànnǎo', it: 'Guardare il computer', en: 'Looking at a computer' },
  two_matching_cups: { zh: '两个杯子', py: 'liǎng gè bēizi', it: 'Due bicchieri', en: 'Two cups' },
  cat_sofa: { zh: '小猫睡觉', py: 'xiǎo māo shuìjiào', it: 'Il gattino dorme', en: 'Kitten sleeping' },
  student_computer: { zh: '看电脑学习', py: 'kàn diànnǎo xuéxí', it: 'Studiare al computer', en: 'Studying on a computer' },
  two_blue_cups: { zh: '两个杯子', py: 'liǎng gè bēizi', it: 'Due bicchieri', en: 'Two cups' },
  office_phone_call: { zh: '打电话', py: 'dǎ diànhuà', it: 'Telefonare', en: 'Making a phone call' },
};

function makeChoice(sceneId: ExamSceneId, isCorrect: boolean, hsk1Only = false): ExamImageChoice {
  const m = (hsk1Only && HSK1_SCENE_META[sceneId]) || SCENE_META[sceneId];
  return {
    sceneId,
    captionZh: m.zh,
    captionPy: m.py,
    captionIt: m.it,
    captionEn: m.en,
    isCorrect,
  };
}

/** 3-image choice (A / B / C) — Official HSK 3.0 Listening Part 1 format */
function grid3(correct: ExamSceneId, d1: ExamSceneId, d2: ExamSceneId, hsk1Only = false): ExamVisualPrompt {
  return {
    format: 'image_choice',
    layout: 'grid3',
    choices: [
      makeChoice(correct, true, hsk1Only),
      makeChoice(d1, false, hsk1Only),
      makeChoice(d2, false, hsk1Only),
    ],
  };
}

function hsk1Grid3(correct: ExamSceneId, d1: ExamSceneId, d2: ExamSceneId): ExamVisualPrompt {
  return grid3(correct, d1, d2, true);
}

/** Shared 5-image panel (A–E) — Official HSK 3.0 Listening Part 3 & Reading Part 1 format */
function match5Block(
  panel: [ExamSceneId, ExamSceneId, ExamSceneId, ExamSceneId, ExamSceneId],
  mapping: Record<string, ExamSceneId>,
  hsk1Only = false
): Record<string, ExamVisualPrompt> {
  const out: Record<string, ExamVisualPrompt> = {};
  for (const [qId, correctScene] of Object.entries(mapping)) {
    out[qId] = {
      format: 'image_choice',
      layout: 'match5',
      choices: panel.map((sceneId) => makeChoice(sceneId, sceneId === correctScene, hsk1Only)),
    };
  }
  return out;
}

function hsk1Match5Block(
  panel: [ExamSceneId, ExamSceneId, ExamSceneId, ExamSceneId, ExamSceneId],
  mapping: Record<string, ExamSceneId>
): Record<string, ExamVisualPrompt> {
  return match5Block(panel, mapping, true);
}

/**
 * Official HSK 3.0 Multi-Image Visual Prompts (ZERO True/False anywhere).
 * Covers:
 *  - HSK 1 Listening Part 1 (L1, Q1–Q5 × 5 tests = 25 Qs): Audio → Choose 1 of 3 images (A/B/C)
 *  - HSK 1 Listening Part 3 (L3, Q11–Q15 × 5 tests = 25 Qs): Dialogue → Match 1 of 5 images (A–E)
 *  - HSK 1 Reading Part 1   (R1, Q21–Q25 × 5 tests = 25 Qs): Sentence → Match 1 of 5 images (A–E)
 *  - HSK 2 Listening Part 1 (L1, Q1–Q10 × 5 tests = 50 Qs): Audio → Choose 1 of 3 images (A/B/C)
 */
export const EXAM_VISUAL_PROMPTS: Record<string, ExamVisualPrompt> = {
  // =========================================================================
  // HSK 1 — LISTENING PART 1 (L1: Q1–Q5 · 3 IMAGES A/B/C)
  // =========================================================================
  // Prova 1
  P1_Q01: hsk1Grid3('tea_cup', 'rice_veggies', 'fruit_basket'),
  P1_Q02: hsk1Grid3('cooking_dinner', 'sleeping_bed', 'library_reading'),
  P1_Q03: hsk1Grid3('two_books', 'five_chairs', 'single_cup'),
  P1_Q04: hsk1Grid3('writing_desk', 'sleeping_bed', 'cinema_screen'),
  P1_Q05: hsk1Grid3('single_cup', 'wooden_chair', 'two_books'),

  // Prova 2
  P2_Q01: hsk1Grid3('cold_winter', 'hot_sun', 'rain_umbrella'),
  P2_Q02: hsk1Grid3('five_chairs', 'wooden_chair', 'two_books'),
  P2_Q03: hsk1Grid3('speaking_chinese', 'sleeping_bed', 'cooking_dinner'),
  P2_Q04: hsk1Grid3('fruit_basket', 'clothes_shop', 'rice_veggies'),
  P2_Q05: hsk1Grid3('hospital', 'train_station', 'restaurant_table'),

  // Prova 3
  P3_Q01: hsk1Grid3('white_dog', 'black_cat', 'single_cup'),
  P3_Q02: hsk1Grid3('clothes_shop', 'fruit_basket', 'two_books'),
  P3_Q03: hsk1Grid3('restaurant_table', 'sleeping_bed', 'hospital'),
  P3_Q04: hsk1Grid3('polite_bow', 'cold_winter', 'rain_umbrella'),
  P3_Q05: hsk1Grid3('wooden_chair', 'two_books', 'tea_cup'),

  // Prova 4
  P4_Q01: hsk1Grid3('cinema_screen', 'library_reading', 'tea_cup'),
  P4_Q02: hsk1Grid3('father_daughter', 'doctor_patient', 'white_dog'),
  P4_Q03: hsk1Grid3('airplane', 'taxi_station', 'train_station'),
  P4_Q04: hsk1Grid3('rice_veggies', 'sleeping_bed', 'clothes_shop'),
  P4_Q05: hsk1Grid3('rain_umbrella', 'hot_sun', 'cold_winter'),

  // Prova 5
  P5_Q01: hsk1Grid3('fruit_basket', 'tea_cup', 'two_books'),
  P5_Q02: hsk1Grid3('laptop_night', 'cinema_screen', 'writing_desk'),
  P5_Q03: hsk1Grid3('supermarket', 'hospital', 'cinema_screen'),
  P5_Q04: hsk1Grid3('clock_608', 'clock_920', 'wooden_chair'),
  P5_Q05: hsk1Grid3('doctor_patient', 'father_daughter', 'white_dog'),

  // =========================================================================
  // HSK 1 — LISTENING PART 3 (L3: Q11–Q15 · MATCH 5 IMAGES A–E)
  // =========================================================================
  ...hsk1Match5Block(
    ['rice_veggies', 'tea_cup', 'two_matching_cups', 'clock_920', 'library_reading'],
    {
      P1_Q11: 'tea_cup',
      P1_Q12: 'clock_920',
      P1_Q13: 'library_reading',
      P1_Q14: 'rice_veggies',
      P1_Q15: 'two_matching_cups',
    }
  ),

  ...hsk1Match5Block(
    ['rain_umbrella', 'two_blue_cups', 'cinema_screen', 'laptop_night', 'restaurant_table'],
    {
      P2_Q11: 'rain_umbrella',
      P2_Q12: 'cinema_screen',
      P2_Q13: 'restaurant_table',
      P2_Q14: 'laptop_night',
      P2_Q15: 'two_blue_cups',
    }
  ),

  ...hsk1Match5Block(
    ['cat_sofa', 'cinema_screen', 'fruit_basket', 'student_computer', 'writing_desk'],
    {
      P3_Q11: 'fruit_basket',
      P3_Q12: 'writing_desk',
      P3_Q13: 'cat_sofa',
      P3_Q14: 'student_computer',
      P3_Q15: 'cinema_screen',
    }
  ),

  ...hsk1Match5Block(
    ['office_phone_call', 'train_station', 'library_reading', 'single_cup', 'family_photo'],
    {
      P4_Q11: 'library_reading',
      P4_Q12: 'family_photo',
      P4_Q13: 'single_cup',
      P4_Q14: 'office_phone_call',
      P4_Q15: 'train_station',
    }
  ),

  ...hsk1Match5Block(
    ['cold_winter', 'cooking_dinner', 'restaurant_table', 'two_blue_cups', 'office_phone_call'],
    {
      P5_Q11: 'two_blue_cups',
      P5_Q12: 'restaurant_table',
      P5_Q13: 'cold_winter',
      P5_Q14: 'office_phone_call',
      P5_Q15: 'cooking_dinner',
    }
  ),

  // =========================================================================
  // HSK 1 — READING PART 1 (R1: Q21–Q25 · MATCH 5 IMAGES A–E)
  // =========================================================================
  ...hsk1Match5Block(
    ['white_dog', 'black_car', 'library_reading', 'office_phone_call', 'doctor_patient'],
    {
      P1_Q21: 'library_reading',
      P1_Q22: 'doctor_patient',
      P1_Q23: 'white_dog',
      P1_Q24: 'office_phone_call',
      P1_Q25: 'black_car',
    }
  ),

  ...hsk1Match5Block(
    ['fruit_basket', 'taxi_station', 'student_computer', 'airplane', 'clothes_shop'],
    {
      P2_Q21: 'airplane',
      P2_Q22: 'student_computer',
      P2_Q23: 'fruit_basket',
      P2_Q24: 'taxi_station',
      P2_Q25: 'clothes_shop',
    }
  ),

  ...hsk1Match5Block(
    ['train_station', 'sleeping_bed', 'classroom_exam', 'rice_veggies', 'black_cat'],
    {
      P3_Q21: 'sleeping_bed',
      P3_Q22: 'black_cat',
      P3_Q23: 'train_station',
      P3_Q24: 'rice_veggies',
      P3_Q25: 'classroom_exam',
    }
  ),

  ...hsk1Match5Block(
    ['taxi_station', 'tea_cup', 'supermarket', 'speaking_chinese', 'hot_sun'],
    {
      P4_Q21: 'supermarket',
      P4_Q22: 'hot_sun',
      P4_Q23: 'tea_cup',
      P4_Q24: 'taxi_station',
      P4_Q25: 'speaking_chinese',
    }
  ),

  ...hsk1Match5Block(
    ['airplane', 'rain_umbrella', 'wooden_chair', 'hospital', 'restaurant_table'],
    {
      P5_Q21: 'wooden_chair',
      P5_Q22: 'restaurant_table',
      P5_Q23: 'airplane',
      P5_Q24: 'hospital',
      P5_Q25: 'rain_umbrella',
    }
  ),

  // =========================================================================
  // HSK 2 (HSK 3.0) — LISTENING PART 1 (L1: Q1–Q5 · 3 IMAGES A/B/C)
  // =========================================================================
  // HSK 2 Prova 1
  H2_P1_Q01: grid3('hot_sun', 'cold_winter', 'rain_umbrella'),
  H2_P1_Q02: grid3('shanghai_travel', 'hospital', 'supermarket'),
  H2_P1_Q03: grid3('open_door', 'locked_door', 'wooden_chair'),
  H2_P1_Q04: grid3('morning_jog', 'sleeping_bed', 'swimming_pool'),
  H2_P1_Q05: grid3('sick_bed', 'soccer_play', 'park_walk'),

  // HSK 2 Prova 2
  H2_P2_Q01: grid3('cold_winter', 'beach_sea', 'hot_sun'),
  H2_P2_Q02: grid3('coffee_two_books', 'phone_two_cups', 'rice_veggies'),
  H2_P2_Q03: grid3('tired_clock12', 'morning_jog', 'breakfast_table'),
  H2_P2_Q04: grid3('writing_desk', 'soccer_play', 'cooking_dinner'),
  H2_P2_Q05: grid3('soccer_play', 'swimming_pool', 'bicycle'),

  // HSK 2 Prova 3
  H2_P3_Q01: grid3('wide_road', 'swimming_pool', 'library_reading'),
  H2_P3_Q02: grid3('writing_desk', 'bicycle', 'cinema_screen'),
  H2_P3_Q03: grid3('sunglasses_sun', 'rain_umbrella', 'snowfall'),
  H2_P3_Q04: grid3('cruise_ship', 'airplane', 'train_station'),
  H2_P3_Q05: grid3('family_photo', 'painting_easel', 'clock_920'),

  // HSK 2 Prova 4
  H2_P4_Q01: grid3('tall_son_dad', 'white_dog', 'cat_sofa'),
  H2_P4_Q02: grid3('polite_bow', 'sick_bed', 'locked_door'),
  H2_P4_Q03: grid3('map_directions', 'cooking_dinner', 'birthday_cake'),
  H2_P4_Q04: grid3('airport_gate', 'subway_home', 'bicycle'),
  H2_P4_Q05: grid3('cold_winter', 'hot_sun', 'beach_sea'),

  // HSK 2 Prova 5
  H2_P5_Q01: grid3('headphones_music', 'swimming_pool', 'cooking_dinner'),
  H2_P5_Q02: grid3('classroom_light', 'park_walk', 'beach_sea'),
  H2_P5_Q03: grid3('rice_veggies', 'clothes_shop', 'airplane'),
  H2_P5_Q04: grid3('breakfast_table', 'sleeping_bed', 'cinema_screen'),
  H2_P5_Q05: grid3('city_bus', 'airplane', 'cruise_ship'),

  // =========================================================================
  // HSK 2 (HSK 3.0) — LISTENING PART 2 (L2: Q6–Q15 · TWO SETS OF 5 IMAGES A–E)
  // =========================================================================
  // Prova 1 (Q6-10 & Q11-15)
  ...match5Block(
    ['clothes_shop', 'train_station', 'city_bus', 'cooking_dinner', 'sick_bed'],
    {
      H2_P1_Q06: 'city_bus',
      H2_P1_Q07: 'clothes_shop',
      H2_P1_Q08: 'sick_bed',
      H2_P1_Q09: 'cooking_dinner',
      H2_P1_Q10: 'train_station',
    }
  ),
  ...match5Block(
    ['smartphone', 'rain_umbrella', 'birthday_cake', 'classroom_exam', 'office_files'],
    {
      H2_P1_Q11: 'classroom_exam',
      H2_P1_Q12: 'rain_umbrella',
      H2_P1_Q13: 'office_files',
      H2_P1_Q14: 'smartphone',
      H2_P1_Q15: 'birthday_cake',
    }
  ),

  // Prova 2 (Q6-10 & Q11-15)
  ...match5Block(
    ['tea_cup', 'overcoat', 'hotel_room', 'shanghai_travel', 'thick_dictionary'],
    {
      H2_P2_Q06: 'hotel_room',
      H2_P2_Q07: 'tea_cup',
      H2_P2_Q08: 'overcoat',
      H2_P2_Q09: 'thick_dictionary',
      H2_P2_Q10: 'shanghai_travel',
    }
  ),
  ...match5Block(
    ['doctor_patient', 'reading_newspaper', 'clothes_shop', 'coffee_two_books', 'student_computer'],
    {
      H2_P2_Q11: 'reading_newspaper',
      H2_P2_Q12: 'student_computer',
      H2_P2_Q13: 'doctor_patient',
      H2_P2_Q14: 'clothes_shop',
      H2_P2_Q15: 'coffee_two_books',
    }
  ),

  // Prova 3 (Q6-10 & Q11-15)
  ...match5Block(
    ['smartphone', 'park_walk', 'map_directions', 'single_cup', 'clothes_shop'],
    {
      H2_P3_Q06: 'map_directions',
      H2_P3_Q07: 'smartphone',
      H2_P3_Q08: 'clothes_shop',
      H2_P3_Q09: 'single_cup',
      H2_P3_Q10: 'park_walk',
    }
  ),
  ...match5Block(
    ['subway_home', 'writing_desk', 'cooking_dinner', 'reception_form', 'office_files'],
    {
      H2_P3_Q11: 'reception_form',
      H2_P3_Q12: 'writing_desk',
      H2_P3_Q13: 'subway_home',
      H2_P3_Q14: 'office_files',
      H2_P3_Q15: 'cooking_dinner',
    }
  ),

  // Prova 4 (Q6-10 & Q11-15)
  ...match5Block(
    ['fruit_basket', 'airplane', 'clothes_shop', 'supermarket', 'classroom_exam'],
    {
      H2_P4_Q06: 'clothes_shop',
      H2_P4_Q07: 'airplane',
      H2_P4_Q08: 'classroom_exam',
      H2_P4_Q09: 'fruit_basket',
      H2_P4_Q10: 'supermarket',
    }
  ),
  ...match5Block(
    ['soccer_play', 'black_car', 'reception_form', 'open_door', 'city_bus'],
    {
      H2_P4_Q11: 'reception_form',
      H2_P4_Q12: 'soccer_play',
      H2_P4_Q13: 'city_bus',
      H2_P4_Q14: 'open_door',
      H2_P4_Q15: 'black_car',
    }
  ),

  // Prova 5 (Q6-10 & Q11-15)
  ...match5Block(
    ['taxi_station', 'overcoat', 'bank_left', 'sick_bed', 'polite_bow'],
    {
      H2_P5_Q06: 'bank_left',
      H2_P5_Q07: 'polite_bow',
      H2_P5_Q08: 'taxi_station',
      H2_P5_Q09: 'overcoat',
      H2_P5_Q10: 'sick_bed',
    }
  ),
  ...match5Block(
    ['train_station', 'cinema_screen', 'reception_form', 'shanghai_travel', 'office_files'],
    {
      H2_P5_Q11: 'cinema_screen',
      H2_P5_Q12: 'train_station',
      H2_P5_Q13: 'office_files',
      H2_P5_Q14: 'shanghai_travel',
      H2_P5_Q15: 'reception_form',
    }
  ),

  // =========================================================================
  // HSK 2 (HSK 3.0) — READING PART 1 (R1: Q26–Q30 · MATCH 5 IMAGES A–E)
  // =========================================================================
  ...match5Block(
    ['doctor_patient', 'taxi_station', 'bank_left', 'cold_winter', 'polite_bow'],
    {
      H2_P1_Q26: 'taxi_station',
      H2_P1_Q27: 'cold_winter',
      H2_P1_Q28: 'polite_bow',
      H2_P1_Q29: 'doctor_patient',
      H2_P1_Q30: 'bank_left',
    }
  ),
  ...match5Block(
    ['noodles_water', 'swimming_pool', 'library_reading', 'snowfall', 'office_files'],
    {
      H2_P2_Q26: 'swimming_pool',
      H2_P2_Q27: 'snowfall',
      H2_P2_Q28: 'office_files',
      H2_P2_Q29: 'noodles_water',
      H2_P2_Q30: 'library_reading',
    }
  ),
  ...match5Block(
    ['fruit_basket', 'two_books', 'headphones_music', 'airplane', 'sleeping_bed'],
    {
      H2_P3_Q26: 'two_books',
      H2_P3_Q27: 'airplane',
      H2_P3_Q28: 'fruit_basket',
      H2_P3_Q29: 'sleeping_bed',
      H2_P3_Q30: 'headphones_music',
    }
  ),
  ...match5Block(
    ['cat_sofa', 'cooking_dinner', 'classroom_exam', 'lecture_hall', 'clothes_shop'],
    {
      H2_P4_Q26: 'classroom_exam',
      H2_P4_Q27: 'cat_sofa',
      H2_P4_Q28: 'clothes_shop',
      H2_P4_Q29: 'lecture_hall',
      H2_P4_Q30: 'cooking_dinner',
    }
  ),
  ...match5Block(
    ['supermarket', 'tea_cup', 'park_walk', 'polite_bow', 'rain_umbrella'],
    {
      H2_P5_Q26: 'park_walk',
      H2_P5_Q27: 'rain_umbrella',
      H2_P5_Q28: 'supermarket',
      H2_P5_Q29: 'polite_bow',
      H2_P5_Q30: 'tea_cup',
    }
  ),
};
