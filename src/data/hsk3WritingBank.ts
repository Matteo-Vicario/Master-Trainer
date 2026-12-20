import type { ExamOption, ExamTrackKey, ExamWritingPrompt } from '../types';
import type { H2WriteSeed } from './hsk2WritingBank';

type W1Tuple = [
  num: number,
  passageZh: string,
  passagePy: string,
  passageIt: string,
  targetChar: string,
  basePart: string,
  pinyinHint: string,
  opts: [string, string, string][], // 6 items: [zh, py, it], correct at correctIndex (0..2)
  correctIndex: 0 | 1 | 2,
  note: string,
];

type W2Tuple = [
  num: number,
  passageZh: string,
  passagePy: string,
  passageIt: string,
  targetChar: string,
  pinyinHint: string,
  opts: [string, string, string][], // 3 items
  correctIndex: 0 | 1 | 2,
  note: string,
];

function buildW1(t: W1Tuple): H2WriteSeed {
  const [num, passageZh, passagePy, passageIt, targetChar, basePart, pinyinHint, opts, correctIndex, note] = t;
  const toOpt = ([zh, py, it]: [string, string, string]): ExamOption => ({ zh, py, it });
  const writingPrompt: ExamWritingPrompt = { kind: 'complete_char', targetChar, basePart, pinyinHint };
  return {
    num,
    subPart: 'W1',
    passageZh,
    passagePy,
    passageIt,
    questionZh: `Scegli la parte mancante per completare ${targetChar} (${pinyinHint})`,
    writingPrompt,
    options: [toOpt(opts[0]), toOpt(opts[1]), toOpt(opts[2])],
    extraOptions: opts.slice(3).map(toOpt),
    correctIndex,
    note,
  };
}

function buildW2(t: W2Tuple): H2WriteSeed {
  const [num, passageZh, passagePy, passageIt, targetChar, pinyinHint, opts, correctIndex, note] = t;
  const toOpt = ([zh, py, it]: [string, string, string]): ExamOption => ({ zh, py, it });
  const writingPrompt: ExamWritingPrompt = { kind: 'fill_hanzi', targetChar, pinyinHint };
  return {
    num,
    subPart: 'W2',
    passageZh,
    passagePy,
    passageIt,
    questionZh: `Inserisci il carattere mancante per (${pinyinHint})`,
    writingPrompt,
    options: [toOpt(opts[0]), toOpt(opts[1]), toOpt(opts[2])],
    correctIndex,
    note,
  };
}

const P1_W1: W1Tuple[] = [
  [51, '请 [ ？ + 巴 ] 窗子关上吧。 (bǎ · marcatore oggetto)', 'Qǐng bǎ chuāngzi guānshàng ba.', 'Per favore chiudi la finestra.', '把', '巴', 'bǎ', [['扌', 'shǒu', 'radicale mano'], ['木', 'mù', 'radicale legno'], ['口', 'kǒu', 'radicale bocca'], ['氵', 'shuǐ', 'radicale acqua'], ['亻', 'rén', 'radicale persona'], ['讠', 'yán', 'radicale parola']], 0, '把 (bǎ) unisce il radicale della mano 扌 + 巴 (bā).'],
  [52, '这个消息让大家都非常 [ 方 + ？ ] 心。 (fàng · posare / 放心)', 'Zhège xiāoxi ràng dàjiā dōu fēicháng fàngxīn.', 'Questa notizia ha tranquillizzato tutti.', '放', '方', 'fàng', [['亻', 'rén', 'persona'], ['攵', 'pū', 'radicale azione/colpire'], ['木', 'mù', 'legno'], ['口', 'kǒu', 'bocca'], ['氵', 'shuǐ', 'acqua'], ['心', 'xīn', 'cuore']], 1, '放 (fàng) unisce 方 + 攵 (radicale d’azione).'],
  [53, '我把房间打 [ 扌 + ？ ] 得很干净。 (sǎo · spazzare)', 'Wǒ bǎ fángjiān dǎsǎo de hěn gānjìng.', 'Ho pulito la stanza rendendola pulitissima.', '扫', '扌', 'sǎo', [['巴', 'bā', 'componente bā'], ['丁', 'dīng', 'componente dīng'], ['彐', 'jì', 'componente 彐'], ['寸', 'cùn', 'pollice'], ['工', 'gōng', 'lavoro'], ['力', 'lì', 'forza']], 2, '扫 (sǎo, spazzare/scansionare) = 扌 (mano) + 彐.'],
  [54, '明天我们去图书馆 [ 辶 + ？ ] 书。 (huán · restituire)', 'Míngtiān wǒmen qù túshūguǎn huán shū.', 'Domani andiamo in biblioteca a restituire i libri.', '还', '辶', 'huán', [['不', 'bù', 'componente bù'], ['井', 'jǐng', 'pozzo'], ['元', 'yuán', 'moneta'], ['云', 'yún', 'nuvola'], ['斤', 'jīn', 'ascia'], ['寸', 'cùn', 'pollice']], 0, '还 (huán restituire / hái ancora) = 辶 + 不.'],
  [55, '奶奶的身体现在很 [ 亻 + ？ ] 康。 (jiàn · sano)', 'Nǎinai de shēntǐ xiànzài hěn jiànkāng.', 'La salute della nonna ora è ottima.', '健', '亻', 'jiàn', [['生', 'shēng', 'nascere'], ['建', 'jiàn', 'componente fonetico jiàn'], ['见', 'jiàn', 'vedere'], ['青', 'qīng', 'verde'], ['白', 'bái', 'bianco'], ['寸', 'cùn', 'pollice']], 1, '健 (jiàn, salute) unisce 亻 (persona) + 建 (jiàn).'],
];

const P1_W2: W2Tuple[] = [
  [56, '他不但聪明，而 [ qiě ] 非常努力。', 'Tā búdàn cōngmíng, érqiě fēicháng nǔlì.', 'Non solo è intelligente, ma anche molto diligente.', '且', 'qiě', [['且', 'qiě', 'inoltre (而且)'], ['目', 'mù', 'occhio'], ['具', 'jù', 'strumento']], 0, '而且 (érqiě) si scrive con 且.'],
  [57, '房间太冷了，请把空 [ tiáo ] 关了吧。', 'Fángjiān tài lěng le, qǐng bǎ kōngtiáo guān le ba.', 'La stanza è troppo fredda, spegni il condizionatore.', '调', 'tiáo', [['条', 'tiáo', 'classificatore'], ['调', 'tiáo', 'regolare (空调)'], ['跳', 'tiào', 'saltare']], 1, '空调 (kōngtiáo, aria condizionata) usa 调 (regolare).'],
  [58, '为了提高汉语水 [ píng ]，我每天练习。', 'Wèile tígāo Hànyǔ shuǐpíng, wǒ měitiān liànxí.', 'Per migliorare il livello di cinese mi esercito ogni giorno.', '平', 'píng', [['瓶', 'píng', 'bottiglia'], ['评', 'píng', 'valutare'], ['平', 'píng', 'livello (水平)']], 2, '水平 (shuǐpíng, livello/standard) usa 平.'],
  [59, '刚才谁给你发 [ yóu ] 件了？', 'Gāngcái shéi gěi nǐ fā yóujiàn le?', 'Chi ti ha mandato un’email poco fa?', '邮', 'yóu', [['邮', 'yóu', 'posta (邮件)'], ['游', 'yóu', 'nuotare/viaggiare'], ['由', 'yóu', 'da']], 0, '邮件 (yóujiàn, email) e 邮箱 (casella) usano 邮 (posta).'],
  [60, '如果明天不下雨，我们就去爬 [ shān ]。', 'Rúguǒ míngtiān bú xiàyǔ, wǒmen jiù qù páshān.', 'Se domani non piove andiamo in montagna.', '山', 'shān', [['衫', 'shān', 'camicia'], ['山', 'shān', 'montagna'], ['三', 'sān', 'tre']], 1, '爬山 (páshān) = scalare la montagna.'],
];

const P2_W1: W1Tuple[] = [
  [51, '蛋糕 [ ？ + 皮 ] 弟弟吃完了。 (bèi · passivo)', 'Dàngāo bèi dìdi chīwán le.', 'La torta è stata finita dal fratellino.', '被', '皮', 'bèi', [['衤', 'yī', 'radicale vestito'], ['礻', 'shì', 'radicale altare'], ['扌', 'shǒu', 'radicale mano'], ['亻', 'rén', 'persona'], ['氵', 'shuǐ', 'acqua'], ['木', 'mù', 'legno']], 0, '被 (bèi) usa il radicale del vestito 衤 (2 trattini!) + 皮.'],
  [52, '你别 [ 忄 + ？ ]，我陪你一起去。 (pà · avere paura)', 'Nǐ bié pà, wǒ péi nǐ yìqǐ qù.', 'Non avere paura, ti accompagno io.', '怕', '忄', 'pà', [['日', 'rì', 'sole'], ['白', 'bái', 'componente bái'], ['目', 'mù', 'occhio'], ['百', 'bǎi', 'cento'], ['自', 'zì', 'sé'], ['口', 'kǒu', 'bocca']], 1, '怕 (pà, avere paura) = 忄 (cuore) + 白.'],
  [53, '我 [ ？ + 己 ] 住了他的电话号码。 (jì · ricordare)', 'Wǒ jìzhù le tā de diànhuà hàomǎ.', 'Ho memorizzato il suo numero di telefono.', '记', '己', 'jì', [['氵', 'shuǐ', 'acqua'], ['亻', 'rén', 'persona'], ['讠', 'yán', 'radicale parola'], ['扌', 'shǒu', 'mano'], ['木', 'mù', 'legno'], ['口', 'kǒu', 'bocca']], 2, '记 (jì, ricordare/annotare) = 讠 (parola) + 己.'],
  [54, '秋天常常 [ 舌 + ？ ] 风，很凉快。 (guā · soffiare)', 'Qiūtiān chángcháng guāfēng, hěn liángkuai.', 'In autunno tira spesso vento ed è fresco.', '刮', '舌', 'guā', [['刂', 'dāo', 'radicale coltello'], ['力', 'lì', 'forza'], ['口', 'kǒu', 'bocca'], ['月', 'yuè', 'luna'], ['寸', 'cùn', 'pollice'], ['木', 'mù', 'legno']], 0, '刮 (guā, soffiare il vento / raschiare) = 舌 + 刂.'],
  [55, '请帮我 [ 扌 + ？ ] 一张新的。 (huàn · cambiare)', 'Qǐng bāng wǒ huàn yìzhāng xīn de.', 'Per favore aiutami a cambiarne una nuova.', '换', '扌', 'huàn', [['巴', 'bā', 'bā'], ['奂', 'huàn', 'componente huàn'], ['丁', 'dīng', 'dīng'], ['寸', 'cùn', 'pollice'], ['工', 'gōng', 'lavoro'], ['口', 'kǒu', 'bocca']], 1, '换 (huàn, cambiare/scambiare) = 扌 + 奂.'],
];

const P2_W2: W2Tuple[] = [
  [56, '除了周末以 [ wài ]，我每天都上班。', 'Chúle zhōumò yǐwài, wǒ měitiān dōu shàngbān.', 'Tranne nel weekend lavoro tutti i giorni.', '外', 'wài', [['外', 'wài', 'fuori/oltre (以外)'], ['处', 'chù', 'luogo'], ['多', 'duō', 'molto']], 0, '除了…以外 (chúle…yǐwài) = tranne / oltre a.'],
  [57, '从北京坐高 [ tiě ] 去上海很快。', 'Cóng Běijīng zuò gāotiě qù Shànghǎi hěn kuài.', 'Da Pechino a Shanghai in treno veloce è rapidissimo.', '铁', 'tiě', [['失', 'shī', 'perdere'], ['铁', 'tiě', 'ferro/ferrovia (高铁)'], ['跌', 'diē', 'cadere']], 1, '高铁 (gāotiě) = treno ad alta velocità (con radicale metallo 钅).'],
  [58, '这家宾馆的服 [ wù ] 非常热情。', 'Zhè jiā bīnguǎn de fúwù fēicháng rèqíng.', 'Il servizio di questo hotel è calorosissimo.', '务', 'wù', [['物', 'wù', 'oggetto'], ['午', 'wǔ', 'mezzogiorno'], ['务', 'wù', 'servizio/affari (服务)']], 2, '服务 (fúwù, servizio) si scrive con 务.'],
  [59, '请大家先看一 [ biàn ] 课文。', 'Qǐng dàjiā xiān kàn yí biàn kèwén.', 'Per favore leggete prima il testo una volta dall’inizio alla fine.', '遍', 'biàn', [['遍', 'biàn', 'volta intera'], ['变', 'biàn', 'cambiare'], ['边', 'biān', 'lato']], 0, '遍 (biàn, con 辶) = volta completa dall’inizio alla fine.'],
  [60, '他对历史非常感兴 [ qù ]。', 'Tā duì lìshǐ fēicháng gǎn xìngqù.', 'È molto interessato alla storia.', '趣', 'qù', [['去', 'qù', 'andare'], ['趣', 'qù', 'interesse (感兴趣)'], ['取', 'qǔ', 'prendere']], 1, '感兴趣 (gǎn xìngqù) usa 趣 (interesse).'],
];

const P3_W1: W1Tuple[] = [
  [51, '我相 [ 亻 + ？ ] 你一定能做到。 (xìn · credere)', 'Wǒ xiāngxìn nǐ yídìng néng zuòdào.', 'Credo che riuscirai sicuramente a farcela.', '信', '亻', 'xìn', [['言', 'yán', 'parola'], ['口', 'kǒu', 'bocca'], ['日', 'rì', 'sole'], ['心', 'xīn', 'cuore'], ['木', 'mù', 'legno'], ['土', 'tǔ', 'terra']], 0, '信 (xìn, credere/fidarsi) = 亻 (persona) + 言 (parola): mantenere la parola!'],
  [52, '外面下雨了，请带一把 [ 人 + ？ ]。 (sǎn · ombrello)', 'Wàimiàn xiàyǔ le, qǐng dài yì bǎ sǎn.', 'Fuori piove, porta un ombrello.', '伞', '人', 'sǎn', [['木', 'mù', 'legno'], ['十', 'shí', 'croce/struttura'], ['大', 'dà', 'grande'], ['小', 'xiǎo', 'piccolo'], ['口', 'kǒu', 'bocca'], ['土', 'tǔ', 'terra']], 1, '伞 (sǎn) è un pittogramma di un ombrello: tetto 人 + stecche e asta 十.'],
  [53, '我们小区 [ 阝 + ？ ] 近有地铁站。 (fù · vicino)', 'Wǒmen xiǎoqū fùjìn yǒu dìtiězhàn.', 'Vicino al nostro complesso c’è la stazione della metro.', '附', '阝', 'fù', [['府', 'fǔ', 'palazzo'], ['父', 'fù', 'padre'], ['付', 'fù', 'componente fonetico fù'], ['村', 'cūn', 'villaggio'], ['寸', 'cùn', 'pollice'], ['对', 'duì', 'corretto']], 2, '附 (fù, in 附近) = 阝 + 付 (fù).'],
  [54, '每天早上我都会 [ 氵 + ？ ] 澡。 (xǐ · lavare)', 'Měitiān zǎoshang wǒ dōu huì xǐzǎo.', 'Ogni mattina faccio la doccia.', '洗', '氵', 'xǐ', [['先', 'xiān', 'componente xiān'], ['生', 'shēng', 'nascere'], ['元', 'yuán', 'moneta'], ['见', 'jiàn', 'vedere'], ['光', 'guāng', 'luce'], ['无', 'wú', 'senza']], 0, '洗 (xǐ, lavare) = 氵 (acqua) + 先.'],
  [55, '过马路要看红 [ 纟 + ？ ] 灯。 (lǜ · verde)', 'Guò mǎlù yào kàn hóng-lǜdēng.', 'Attraversando la strada guarda il semaforo.', '绿', '纟', 'lǜ', [['红', 'hóng', 'rosso'], ['录', 'lù', 'componente lù'], ['给', 'gěi', 'dare'], ['纸', 'zhǐ', 'carta'], ['经', 'jīng', 'passare'], ['练', 'liàn', 'praticare']], 1, '绿 (lǜ, verde) = 纟 (seta) + 录.'],
];

const P3_W2: W2Tuple[] = [
  [56, '只要坚持练习，成绩 [ jiù ] 会提高。', 'Zhǐyào jiānchí liànxí, chéngjì jiù huì tígāo.', 'Basta continuare a esercitarsi e i voti miglioreranno.', '就', 'jiù', [['就', 'jiù', 'allora (只要…就)'], ['旧', 'jiù', 'vecchio'], ['久', 'jiǔ', 'a lungo']], 0, '只要 si abbina sempre con 就.'],
  [57, '我 [ yǐ ] 为你已经回家了。', 'Wǒ yǐwéi nǐ yǐjīng huíjiā le.', 'Credevo (erroneamente) che fossi già tornato a casa.', '以', 'yǐ', [['已', 'yǐ', 'già (已经)'], ['以', 'yǐ', 'credere erroneamente (以为)'], ['己', 'jǐ', 'sé stesso']], 1, '以为 (yǐwéi) usa 以; 已经 (yǐjīng) usa 已!'],
  [58, '桌子上放着一 [ píng ] 矿泉水。', 'Zhuōzi shang fàngzhe yì píng kuàngquánshuǐ.', 'Sul tavolo c’è una bottiglia di acqua minerale.', '瓶', 'píng', [['平', 'píng', 'piatto'], ['苹', 'píng', 'mela'], ['瓶', 'píng', 'bottiglia (瓶子)']], 2, '瓶 (píng, con 瓦 vaso/ceramica) significa bottiglia.'],
  [59, '飞机起飞前请把手机关 [ jī ]。', 'Fēijī qǐfēi qián qǐng bǎ shǒujī guānjī.', 'Prima del decollo spegni il telefono.', '机', 'jī', [['机', 'jī', 'dispositivo (关机)'], ['鸡', 'jī', 'pollo'], ['极', 'jí', 'estremamente']], 0, '关机 / 开机 / 手机 usano tutti 机.'],
  [60, '这座城市的环 [ jìng ] 越来越好了。', 'Zhè zuò chéngshì de huánjìng yuèláiyuè hǎo le.', 'L’ambiente di questa città è sempre migliore.', '境', 'jìng', [['静', 'jìng', 'silenzioso'], ['境', 'jìng', 'ambiente (环境)'], ['净', 'jìng', 'pulito']], 1, '环境 (huánjìng) usa 境 (con radicale terra 土).'],
];

const P4_W1: W1Tuple[] = [
  [51, '请你 [ 讠 + ？ ] 试一下这件大衣。 (shì · provare)', 'Qǐng nǐ shì yíxià zhè jiàn dàyī.', 'Per favore prova questo cappotto.', '试', '讠', 'shì', [['式', 'shì', 'componente fonetico shì'], ['市', 'shì', 'mercato'], ['室', 'shì', 'stanza'], ['事', 'shì', 'cosa'], ['是', 'shì', 'essere'], ['士', 'shì', 'studioso']], 0, '试 (shì, provare/testare) = 讠 + 式 (shì).'],
  [52, '他买了一 [ 车 + ？ ] 新汽车。 (liàng · classificatore veicoli)', 'Tā mǎi le yí liàng xīn qìchē.', 'Ha comprato un’auto nuova.', '辆', '车', 'liàng', [['斤', 'jīn', 'mezzo chilo'], ['两', 'liǎng', 'componente fonetico liǎng'], ['门', 'mén', 'porta'], ['马', 'mǎ', 'cavallo'], ['东', 'dōng', 'est'], ['西', 'xī', 'ovest']], 1, '辆 (liàng, classificatore per veicoli) = 车 (veicolo) + 两 (liǎng).'],
  [53, '请帮我 [ 扌 + ？ ] 一张照片。 (pāi · scattare foto)', 'Qǐng bāng wǒ pāi yì zhāng zhàopiàn.', 'Per favore scattami una foto.', '拍', '扌', 'pāi', [['日', 'rì', 'sole'], ['目', 'mù', 'occhio'], ['白', 'bái', 'componente bái'], ['百', 'bǎi', 'cento'], ['口', 'kǒu', 'bocca'], ['月', 'yuè', 'luna']], 2, '拍 (pāi, scattare foto / battere) = 扌 (mano) + 白.'],
  [54, '这个菜味道很 [ 舌 + ？ ]。 (tián · dolce)', 'Zhège cài wèidào hěn tián.', 'Questo piatto ha un sapore molto dolce.', '甜', '舌', 'tián', [['甘', 'gān', 'dolce/piacevole'], ['日', 'rì', 'sole'], ['口', 'kǒu', 'bocca'], ['目', 'mù', 'occhio'], ['田', 'tián', 'campo'], ['白', 'bái', 'bianco']], 0, '甜 (tián, dolce) = 舌 (lingua) + 甘 (dolce).'],
  [55, '我收到了一 [ ？ + 寸 ] 朋友的信。 (fēng · classificatore lettere)', 'Wǒ shōudào le yì fēng péngyou de xìn.', 'Ho ricevuto una lettera da un amico.', '封', '寸', 'fēng', [['土', 'tǔ', 'terra'], ['圭', 'guī', 'doppio 土 (componente)'], ['王', 'wáng', 're'], ['工', 'gōng', 'lavoro'], ['木', 'mù', 'legno'], ['山', 'shān', 'montagna']], 1, '封 (fēng, classificatore per lettere/email) = 圭 + 寸.'],
];

const P4_W2: W2Tuple[] = [
  [56, '奶奶终于出 [ yuàn ] 回家了。', 'Nǎinai zhōngyú chūyuàn huíjiā le.', 'La nonna è finalmente stata dimessa ed è tornata a casa.', '院', 'yuàn', [['院', 'yuàn', 'ospedale/cortile (出院)'], ['愿', 'yuàn', 'volere'], ['远', 'yuǎn', 'lontano']], 0, '住院 (ricoverarsi) e 出院 (essere dimessi) usano 院 (di 医院).'],
  [57, '周末我们一家人去动物 [ yuán ]。', 'Zhōumò wǒmen yìjiārén qù dòngwùyuán.', 'Nel weekend tutta la famiglia va allo zoo.', '园', 'yuán', [['员', 'yuán', 'membro/addetto'], ['园', 'yuán', 'parco/giardino (动物园)'], ['元', 'yuán', 'yuan']], 1, '公园, 花园, 动物园, 校园 usano tutti 园 (recinto/parco).'],
  [58, '请问银行在哪个方 [ xiàng ]？', 'Qǐngwèn yínháng zài nǎge fāngxiàng?', 'Scusi, in che direzione è la banca?', '向', 'xiàng', [['像', 'xiàng', 'somigliare'], ['箱', 'xiāng', 'valigia'], ['向', 'xiàng', 'direzione (方向)']], 2, '方向 (fāngxiàng) usa 向 (verso/direzione).'],
  [59, '只有认真复 [ xí ]，才能考好。', 'Zhǐyǒu rènzhēn fùxí, cái néng kǎo hǎo.', 'Solo ripassando seriamente si va bene all’esame.', '习', 'xí', [['习', 'xí', 'praticare/ripassare (复习)'], ['西', 'xī', 'ovest'], ['洗', 'xǐ', 'lavare']], 0, '复习, 练习, 学习, 习惯 usano tutti 习.'],
  [60, '这双鞋的大 [ xiǎo ] 非常合适。', 'Zhè shuāng xié de dàxiǎo fēicháng héshì.', 'La misura di queste scarpe è perfetta.', '小', 'xiǎo', [['少', 'shǎo', 'poco'], ['小', 'xiǎo', 'piccolo (大小 misura)'], ['笑', 'xiào', 'ridere']], 1, '大小 (dàxiǎo) = dimensione / taglia.'],
];

const P5_W1: W1Tuple[] = [
  [51, '我 [ 扌 + ？ ] 算明年去中国留学。 (dǎ · 打算 progettare)', 'Wǒ dǎsuàn míngnián qù Zhōngguó liúxué.', 'Ho intenzione di andare a studiare in Cina l’anno prossimo.', '打', '扌', 'dǎ', [['丁', 'dīng', 'componente dīng'], ['巴', 'bā', 'bā'], ['寸', 'cùn', 'pollice'], ['口', 'kǒu', 'bocca'], ['工', 'gōng', 'lavoro'], ['力', 'lì', 'forza']], 0, '打算 (dǎsuàn, avere intenzione) inizia con 打 = 扌 + 丁.'],
  [52, '天气太热了，我好 [ 氵 + ？ ] 啊！ (kě · assetato)', 'Tiānqì tài rè le, wǒ hǎo kě a!', 'Fa caldissimo, ho tanta sete!', '渴', '氵', 'kě', [['口', 'kǒu', 'bocca'], ['曷', 'hé', 'componente hé'], ['日', 'rì', 'sole'], ['月', 'yuè', 'luna'], ['木', 'mù', 'legno'], ['火', 'huǒ', 'fuoco']], 1, '渴 (kě, assetato) ha il radicale dell’acqua 氵 + 曷 (mentre 喝 bere ha 口!).'],
  [53, '他向我 [ 亻 + ？ ] 了一本词典。 (jiè · prendere in prestito)', 'Tā xiàng wǒ jiè le yì běn cídiǎn.', 'Mi ha chiesto in prestito un dizionario.', '借', '亻', 'jiè', [['日', 'rì', 'sole'], ['月', 'yuè', 'luna'], ['昔', 'xī', 'componente xī'], ['白', 'bái', 'bianco'], ['目', 'mù', 'occhio'], ['青', 'qīng', 'verde']], 2, '借 (jiè, prendere/dare in prestito) = 亻 + 昔.'],
  [54, '这本 [ 讠 + ？ ] 典非常有用。 (cí · parola/dizionario)', 'Zhè běn cídiǎn fēicháng yǒuyòng.', 'Questo dizionario è utilissimo.', '词', '讠', 'cí', [['司', 'sī', 'componente fonetico sī'], ['同', 'tóng', 'uguale'], ['向', 'xiàng', 'verso'], ['问', 'wèn', 'chiedere'], ['句', 'jù', 'frase'], ['可', 'kě', 'potere']], 0, '词 (cí, parola in 词典) = 讠 + 司.'],
  [55, '他是一名有名的 [ 辶 + ？ ] 动员。 (yùn · sport/trasporto)', 'Tā shì yì míng yǒumíng de yùndòngyuán.', 'È un atleta molto famoso.', '运', '辶', 'yùn', [['元', 'yuán', 'moneta'], ['云', 'yún', 'componente fonetico yún'], ['不', 'bù', 'no'], ['井', 'jǐng', 'pozzo'], ['斤', 'jīn', 'mezzo chilo'], ['寸', 'cùn', 'pollice']], 1, '运 (yùn, in 运动会/运动员) = 辶 + 云.'],
];

const P5_W2: W2Tuple[] = [
  [56, '请先刷 [ kǎ ] 再进图书馆。', 'Qǐng xiān shuākǎ zài jìn túshūguǎn.', 'Prima passa la tessera e poi entra in biblioteca.', '卡', 'kǎ', [['卡', 'kǎ', 'tessera/carta (银行卡)'], ['上', 'shàng', 'sopra'], ['下', 'xià', 'sotto']], 0, '卡 (kǎ) combina 上 e 下: 银行卡, 信用卡, 刷卡.'],
  [57, '我们一边喝茶，一边聊 [ tiān ] 儿。', 'Wǒmen yìbiān hē chá, yìbiān liáotiānr.', 'Chiacchieriamo mentre beviamo tè.', '天', 'tiān', [['大', 'dà', 'grande'], ['天', 'tiān', 'cielo/giorno (聊天儿)'], ['太', 'tài', 'troppo']], 1, '聊天儿 (liáotiānr) = chiacchierare.'],
  [58, '为了身体健 [ kāng ]，要多运动。', 'Wèile shēntǐ jiànkāng, yào duō yùndòng.', 'Per la salute bisogna fare più sport.', '康', 'kāng', [['建', 'jiàn', 'costruire'], ['广', 'guǎng', 'ampio'], ['康', 'kāng', 'salute (健康)']], 2, '健康 (jiànkāng) = sano / salute.'],
  [59, '你的护照放进 [ xiāng ] 子里了吗？', 'Nǐ de hùzhào fàng jìn xiāngzi lǐ le ma?', 'Hai messo il passaporto in valigia?', '箱', 'xiāng', [['箱', 'xiāng', 'valigia/scatola (箱子)'], ['相', 'xiāng', 'reciproco/foto'], ['香', 'xiāng', 'profumato']], 0, '箱子 (xiāngzi) e 冰箱 (frigorifero) usano 箱 (con radicale bambù 竹).'],
  [60, '我终于完 [ chéng ] 了全部作业。', 'Wǒ zhōngyú wánchéng le quánbù zuòyè.', 'Ho finalmente completato tutti i compiti.', '成', 'chéng', [['城', 'chéng', 'città (城市)'], ['成', 'chéng', 'completare (完成)'], ['乘', 'chéng', 'prendere mezzo']], 1, '完成 (wánchéng) = completare; 成绩 = voto; 变成 = diventare.'],
];

export const HSK3_WRITING_BY_TRACK: Record<ExamTrackKey, H2WriteSeed[]> = {
  prova1: [...P1_W1.map(buildW1), ...P1_W2.map(buildW2)],
  prova2: [...P2_W1.map(buildW1), ...P2_W2.map(buildW2)],
  prova3: [...P3_W1.map(buildW1), ...P3_W2.map(buildW2)],
  prova4: [...P4_W1.map(buildW1), ...P4_W2.map(buildW2)],
  prova5: [...P5_W1.map(buildW1), ...P5_W2.map(buildW2)],
};
