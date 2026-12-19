import type { VocabCategoryKey, VocabItem } from '../types';

type H2CompactEntry = [
  num: number,
  hanzi: string,
  pinyin: string,
  meaning: string,
  category: Exclude<VocabCategoryKey, 'all'>,
  exampleZh: string,
  examplePy: string,
  exampleIt: string,
];

/**
 * Complete 200-word HSK 2 syllabus (HSK 3.0, 2025) from official CLEC/SayMei list.
 * Combined with the 300 HSK 1 words, this covers the full 500-word Level 1–2 curriculum.
 */
const HSK2_30_ENTRIES: H2CompactEntry[] = [
  [1, '啊', 'a', 'particella esclamativa / addolcisce il tono', 'grammar', '今天的天气真好啊！', 'Jīntiān de tiānqì zhēn hǎo a!', 'Il tempo oggi è davvero bello!'],
  [2, '爱好', 'àihào', 'passatempo / hobby / amare', 'objects', '我的爱好是跑步和游泳。', 'Wǒ de àihào shì pǎobù hé yóuyǒng.', 'I miei hobby sono la corsa e il nuoto.'],
  [3, '白色', 'báisè', 'bianco', 'adjectives', '他穿了一件白色的衣服。', 'Tā chuān le yí jiàn báisè de yīfu.', 'Indossa un capo bianco.'],
  [4, '班', 'bān', 'classe / gruppo / turno', 'people', '我们班有二十个学生。', 'Wǒmen bān yǒu èrshí gè xuéshēng.', 'Nella nostra classe ci sono venti studenti.'],
  [5, '帮', 'bāng', 'aiutare', 'verbs', '你能帮我拿一下书包吗？', 'Nǐ néng bāng wǒ ná yíxià shūbāo ma?', 'Puoi aiutarmi a tenere un attimo lo zaino?'],
  [6, '帮忙', 'bāngmáng', 'dare una mano / aiutare', 'verbs', '谢谢你过来帮忙。', 'Xièxie nǐ guòlái bāngmáng.', 'Grazie per essere venuto ad aiutare.'],
  [7, '包', 'bāo', 'borsa / pacchetto / avvolgere', 'objects', '我的手机在包里。', 'Wǒ de shǒujī zài bāo lǐ.', 'Il mio cellulare è nella borsa.'],
  [8, '本子', 'běnzi', 'quaderno', 'objects', '请把新词写在本子上。', 'Qǐng bǎ xīn cí xiě zài běnzi shang.', 'Scrivi le parole nuove sul quaderno.'],
  [9, '比', 'bǐ', 'rispetto a / confrontare', 'grammar', '今天比昨天暖和一点儿。', 'Jīntiān bǐ zuótiān nuǎnhuo yìdiǎnr.', 'Oggi è un po’ più mite di ieri.'],
  [10, '笔', 'bǐ', 'penna / pennello', 'objects', '这支笔很好写。', 'Zhè zhī bǐ hěn hǎo xiě.', 'Questa penna scrive molto bene.'],
  [11, '别', 'bié', 'non (imperativo)', 'grammar', '别忘了带雨伞。', 'Bié wàng le dài yǔsǎn.', 'Non dimenticare di portare l’ombrello.'],
  [12, '不错', 'búcuò', 'niente male / piuttosto buono', 'adjectives', '这家饭馆的菜很不错。', 'Zhè jiā fànguǎn de cài hěn búcuò.', 'I piatti di questo ristorante sono ottimi.'],
  [13, '不好意思', 'bù hǎoyìsi', 'mi scusi / scusa / imbarazzato', 'grammar', '不好意思，我来晚了。', 'Bù hǎoyìsi, wǒ lái wǎn le.', 'Scusa, sono arrivato in ritardo.'],
  [14, '长', 'cháng', 'lungo', 'adjectives', '这条路很长。', 'Zhè tiáo lù hěn cháng.', 'Questa strada è molto lunga.'],
  [15, '车站', 'chēzhàn', 'stazione / fermata', 'places', '车站离我家很近。', 'Chēzhàn lí wǒ jiā hěn jìn.', 'La stazione è molto vicina a casa mia.'],
  [16, '出', 'chū', 'uscire / emettere', 'verbs', '今天出太阳了。', 'Jīntiān chū tàiyáng le.', 'Oggi è uscito il sole.'],
  [17, '出国', 'chūguó', 'andare all’estero', 'verbs', '她明年准备出国学习。', 'Tā míngnián zhǔnbèi chūguó xuéxí.', 'L’anno prossimo ha intenzione di studiare all’estero.'],
  [18, '出来', 'chūlái', 'uscire (verso chi parla)', 'verbs', '请从房间里出来吧。', 'Qǐng cóng fángjiān lǐ chūlái ba.', 'Esci pure dalla stanza.'],
  [19, '出门', 'chūmén', 'uscire di casa', 'verbs', '出门前请关好门。', 'Chūmén qián qǐng guān hǎo mén.', 'Chiudi bene la porta prima di uscire.'],
  [20, '出去', 'chūqù', 'uscire (allontanandosi)', 'verbs', '他刚刚出去了。', 'Tā gānggāng chūqù le.', 'È appena uscito.'],
  [21, '床', 'chuáng', 'letto', 'objects', '房间里有一张大床。', 'Fángjiān lǐ yǒu yì zhāng dà chuáng.', 'Nella stanza c’è un letto grande.'],
  [22, '词', 'cí', 'parola / termine', 'objects', '这个词是什么意思？', 'Zhège cí shì shénme yìsi?', 'Che cosa significa questa parola?'],
  [23, '次', 'cì', 'volta (classificatore di frequenza)', 'grammar', '我去过两次上海。', 'Wǒ qù guo liǎng cì Shànghǎi.', 'Sono stato due volte a Shanghai.'],
  [24, '从', 'cóng', 'da (punto di partenza)', 'grammar', '你从哪儿来？', 'Nǐ cóng nǎr lái?', 'Da dove vieni?'],
  [25, '从小', 'cóngxiǎo', 'fin da piccolo', 'time', '她从小就喜欢画画。', 'Tā cóngxiǎo jiù xǐhuan huàhuà.', 'Le piace disegnare fin da piccola.'],
  [26, '错', 'cuò', 'sbagliato / errore', 'adjectives', '这道题我做错了。', 'Zhè dào tí wǒ zuò cuò le.', 'Ho sbagliato questo esercizio.'],
  [27, '打', 'dǎ', 'colpire / giocare (con le mani)', 'verbs', '我们下午去打篮球吧。', 'Wǒmen xiàwǔ qù dǎ lánqiú ba.', 'Nel pomeriggio andiamo a giocare a basket.'],
  [28, '打车', 'dǎchē', 'prendere un taxi', 'verbs', '下雨了，我们打车回去吧。', 'Xiàyǔ le, wǒmen dǎchē huíqù ba.', 'Piove, torniamo in taxi.'],
  [29, '打开', 'dǎkāi', 'aprire / accendere', 'verbs', '请打开课本。', 'Qǐng dǎkāi kèběn.', 'Per favore aprite il libro.'],
  [30, '但', 'dàn', 'ma / però', 'grammar', '东西不贵，但很好看。', 'Dōngxi bú guì, dàn hěn hǎokàn.', 'Non è caro, ma è molto bello.'],
  [31, '但是', 'dànshì', 'ma / tuttavia', 'grammar', '虽然很累，但是很高兴。', 'Suīrán hěn lèi, dànshì hěn gāoxìng.', 'Anche se sono stanco, sono contento.'],
  [32, '得', 'de', 'particella di grado (verbo + 得)', 'grammar', '她说汉语说得很快。', 'Tā shuō Hànyǔ shuō de hěn kuài.', 'Parla cinese molto velocemente.'],
  [33, '地', 'de', 'particella avverbiale (-mente)', 'grammar', '他认真地写汉字。', 'Tā rènzhēn de xiě Hànzì.', 'Scrive i caratteri con attenzione.'],
  [34, '等', 'děng', 'aspettare', 'verbs', '请等我一会儿。', 'Qǐng děng wǒ yíhuìr.', 'Aspettami un attimo per favore.'],
  [35, '地铁', 'dìtiě', 'metropolitana', 'places', '坐地铁上班很快。', 'Zuò dìtiě shàngbān hěn kuài.', 'Andare al lavoro in metro è molto veloce.'],
  [36, '点', 'diǎn', 'ordinare (cibo) / cliccare / punto', 'verbs', '你想点什么菜？', 'Nǐ xiǎng diǎn shénme cài?', 'Che piatti vuoi ordinare?'],
  [37, '懂', 'dǒng', 'capire / comprendere', 'verbs', '这句话你听懂了吗？', 'Zhè jù huà nǐ tīng dǒng le ma?', 'Hai capito questa frase?'],
  [38, '动', 'dòng', 'muovere / muoversi / toccare', 'verbs', '请别动桌子上的东西。', 'Qǐng bié dòng zhuōzi shang de dōngxi.', 'Non toccare le cose sul tavolo.'],
  [39, '饭馆', 'fànguǎn', 'ristorante', 'places', '学校旁边有一家饭馆。', 'Xuéxiào pángbiān yǒu yì jiā fànguǎn.', 'Accanto alla scuola c’è un ristorante.'],
  [40, '飞', 'fēi', 'volare', 'verbs', '小鸟在天上飞。', 'Xiǎoniǎo zài tiānshang fēi.', 'L’uccellino vola nel cielo.'],
  [41, '高', 'gāo', 'alto', 'adjectives', '哥哥个子很高。', 'Gēge gèzi hěn gāo.', 'Mio fratello maggiore è molto alto.'],
  [42, '高中', 'gāozhōng', 'scuola superiore / liceo', 'places', '妹妹今年上高中了。', 'Mèimei jīnnián shàng gāozhōng le.', 'Mia sorella minore quest’anno va alle superiori.'],
  [43, '告诉', 'gàosu', 'dire a / informare', 'verbs', '请告诉我你的电话。', 'Qǐng gàosu wǒ nǐ de diànhuà.', 'Dimmi il tuo numero di telefono.'],
  [44, '个子', 'gèzi', 'statura / altezza di una persona', 'people', '他的个子比我高。', 'Tā de gèzi bǐ wǒ gāo.', 'Lui è più alto di me.'],
  [45, '跟', 'gēn', 'con / seguire', 'grammar', '我跟朋友一起去看电影。', 'Wǒ gēn péngyou yìqǐ qù kàn diànyǐng.', 'Vado al cinema con un amico.'],
  [46, '公交车', 'gōngjiāochē', 'autobus urbano', 'objects', '我每天坐公交车上学。', 'Wǒ měitiān zuò gōngjiāochē shàngxué.', 'Ogni giorno vado a scuola in autobus.'],
  [47, '过', 'guò', 'passare / attraversare / trascorrere', 'verbs', '过马路要小心。', 'Guò mǎlù yào xiǎoxīn.', 'Fai attenzione ad attraversare la strada.'],
  [48, '过来', 'guòlái', 'venire qui / avvicinarsi', 'verbs', '请过来坐一下。', 'Qǐng guòlái zuò yíxià.', 'Vieni qui a sederti un attimo.'],
  [49, '过年', 'guònián', 'festeggiare il Capodanno cinese', 'time', '过年的时候大家都很高兴。', 'Guònián de shíhou dàjiā dōu hěn gāoxìng.', 'A Capodanno tutti sono felici.'],
  [50, '过去', 'guòqù', 'andare là / passare / il passato', 'verbs', '我马上过去找你。', 'Wǒ mǎshàng guòqù zhǎo nǐ.', 'Vengo subito da te.'],
  [51, '过', 'guo', 'particella di esperienza passata', 'grammar', '我吃过北京烤鸭。', 'Wǒ chī guo Běijīng kǎoyā.', 'Ho mangiato l’anatra arrosto di Pechino.'],
  [52, '还是', 'háishi', 'oppure (in domande) / ancora', 'grammar', '你喝红茶还是绿茶？', 'Nǐ hē hóngchá háishi lǜchá?', 'Bevi tè nero o tè verde?'],
  [53, '黑色', 'hēisè', 'nero', 'adjectives', '我买了一条黑色的裤子。', 'Wǒ mǎi le yì tiáo hēisè de kùzi.', 'Ho comprato un paio di pantaloni neri.'],
  [54, '红茶', 'hóngchá', 'tè nero', 'objects', '请给我一杯红茶。', 'Qǐng gěi wǒ yì bēi hóngchá.', 'Mi dia una tazza di tè nero.'],
  [55, '红色', 'hóngsè', 'rosso', 'adjectives', '她很喜欢红色。', 'Tā hěn xǐhuan hóngsè.', 'Le piace molto il rosso.'],
  [56, '后面', 'hòumiàn', 'dietro / parte posteriore', 'places', '学校后面是一个公园。', 'Xuéxiào hòumiàn shì yí gè gōngyuán.', 'Dietro la scuola c’è un parco.'],
  [57, '花', 'huā', 'spendere (soldi / tempo)', 'verbs', '我花了两个小时做作业。', 'Wǒ huā le liǎng gè xiǎoshí zuò zuòyè.', 'Ho impiegato due ore a fare i compiti.'],
  [58, '花', 'huā', 'fiore', 'objects', '桌子上有很多漂亮的花。', 'Zhuōzi shang yǒu hěn duō piàoliang de huā.', 'Sul tavolo ci sono molti fiori belli.'],
  [59, '画', 'huà', 'disegnare / dipingere / quadro', 'verbs', '这张画真好看。', 'Zhè zhāng huà zhēn hǎokàn.', 'Questo dipinto è davvero bello.'],
  [60, '坏', 'huài', 'rotto / guasto / cattivo', 'adjectives', '我的手表坏了。', 'Wǒ de shǒubiǎo huài le.', 'Il mio orologio si è rotto.'],
  [61, '回来', 'huílái', 'tornare (qui)', 'verbs', '爸爸晚上七点回来。', 'Bàba wǎnshang qī diǎn huílái.', 'Papà torna alle sette di sera.'],
  [62, '回去', 'huíqù', 'tornare (là)', 'verbs', '天晚了，我们回去吧。', 'Tiān wǎn le, wǒmen huíqù ba.', 'È tardi, torniamo indietro.'],
  [63, '机场', 'jīchǎng', 'aeroporto', 'places', '去机场坐地铁最方便。', 'Qù jīchǎng zuò dìtiě zuì fāngbiàn.', 'La metro è il modo più comodo per andare in aeroporto.'],
  [64, '机票', 'jīpiào', 'biglietto aereo', 'objects', '我已经买好机票了。', 'Wǒ yǐjīng mǎi hǎo jīpiào le.', 'Ho già comprato il biglietto aereo.'],
  [65, '记得', 'jìde', 'ricordare', 'verbs', '我还记得他的名字。', 'Wǒ hái jìde tā de míngzi.', 'Ricordo ancora il suo nome.'],
  [66, '间', 'jiān', 'classificatore per stanze / tra', 'grammar', '这间教室很明亮。', 'Zhè jiān jiàoshì hěn míngliàng.', 'Questa aula è molto luminosa.'],
  [67, '教', 'jiāo', 'insegnare', 'verbs', '王老师教我们汉语。', 'Wáng lǎoshī jiāo wǒmen Hànyǔ.', 'Il prof. Wang ci insegna cinese.'],
  [68, '教室', 'jiàoshì', 'aula / classe', 'places', '同学们都在教室里看书。', 'Tóngxuémen dōu zài jiàoshì lǐ kànshū.', 'I compagni stanno leggendo in aula.'],
  [69, '介绍', 'jièshào', 'presentare / introdurre', 'verbs', '请介绍一下你自己。', 'Qǐng jièshào yíxià nǐ zìjǐ.', 'Presentati brevemente per favore.'],
  [70, '进', 'jìn', 'entrare', 'verbs', '请进，不要客气。', 'Qǐng jìn, búyào kèqi.', 'Prego entra, fai pure.'],
  [71, '近', 'jìn', 'vicino', 'adjectives', '药店离这里很近。', 'Yàodiàn lí zhèlǐ hěn jìn.', 'La farmacia è molto vicina a qui.'],
  [72, '进来', 'jìnlái', 'entrare (verso chi parla)', 'verbs', '外面冷，快进来吧。', 'Wàimiàn lěng, kuài jìnlái ba.', 'Fuori fa freddo, entra subito.'],
  [73, '进去', 'jìnqù', 'entrare (allontanandosi)', 'verbs', '我们进去看看吧。', 'Wǒmen jìnqù kànkan ba.', 'Entriamo a dare un’occhiata.'],
  [74, '经常', 'jīngcháng', 'spesso / frequentemente', 'time', '我经常在公园跑步。', 'Wǒ jīngcháng zài gōngyuán pǎobù.', 'Corro spesso al parco.'],
  [75, '酒店', 'jiǔdiàn', 'hotel / albergo', 'places', '这家酒店很舒服。', 'Zhè jiā jiǔdiàn hěn shūfu.', 'Questo hotel è molto confortevole.'],
  [76, '就', 'jiù', 'subito / proprio / allora', 'grammar', '我吃完早饭就出门。', 'Wǒ chī wán zǎofàn jiù chūmén.', 'Appena finisco colazione esco.'],
  [77, '咖啡', 'kāfēi', 'caffè', 'objects', '早上我喜欢喝一杯咖啡。', 'Zǎoshang wǒ xǐhuan hē yì bēi kāfēi.', 'Al mattino mi piace bere una tazza di caffè.'],
  [78, '开始', 'kāishǐ', 'iniziare / inizio', 'verbs', '考试九点开始。', 'Kǎoshì jiǔ diǎn kāishǐ.', 'L’esame inizia alle nove.'],
  [79, '开学', 'kāixué', 'iniziare la scuola / l’anno scolastico', 'verbs', '九月一号开学。', 'Jiǔyuè yī hào kāixué.', 'La scuola inizia il primo settembre.'],
  [80, '考', 'kǎo', 'fare un esame / esaminare', 'verbs', '我下周要考汉语。', 'Wǒ xià zhōu yào kǎo Hànyǔ.', 'La settimana prossima ho l’esame di cinese.'],
  [81, '考试', 'kǎoshì', 'esame / sostenere un esame', 'objects', '准备好了参加考试吗？', 'Zhǔnbèi hǎo le cānjiā kǎoshì ma?', 'Sei pronto a sostenere l’esame?'],
  [82, '可能', 'kěnéng', 'forse / possibile / possibilità', 'grammar', '明天可能会下雨。', 'Míngtiān kěnéng huì xiàyǔ.', 'Domani potrebbe piovere.'],
  [83, '裤子', 'kùzi', 'pantaloni', 'objects', '这条裤子有点儿长。', 'Zhè tiáo kùzi yǒudiǎnr cháng.', 'Questi pantaloni sono un po’ lunghi.'],
  [84, '快', 'kuài', 'veloce / presto', 'adjectives', '他跑得真快。', 'Tā pǎo de zhēn kuài.', 'Corre davvero veloce.'],
  [85, '快乐', 'kuàilè', 'felice / allegro', 'adjectives', '祝你生日快乐！', 'Zhù nǐ shēngrì kuàilè!', 'Buon compleanno!'],
  [86, '快要', 'kuàiyào', 'stare per / quasi', 'time', '火车快要开了。', 'Huǒchē kuàiyào kāi le.', 'Il treno sta per partire.'],
  [87, '篮球', 'lánqiú', 'pallacanestro / basket', 'objects', '弟弟很喜欢打篮球。', 'Dìdi hěn xǐhuan dǎ lánqiú.', 'A mio fratello piace giocare a basket.'],
  [88, '累', 'lèi', 'stanco / stancarsi', 'adjectives', '今天工作了一天，有点儿累。', 'Jīntiān gōngzuò le yì tiān, yǒudiǎnr lèi.', 'Oggi ho lavorato tutto il giorno, sono un po’ stanco.'],
  [89, '离', 'lí', 'distare da (spazio o tempo)', 'grammar', '我家离地铁站很近。', 'Wǒ jiā lí dìtiězhàn hěn jìn.', 'Casa mia è vicina alla metro.'],
  [90, '里面', 'lǐmiàn', 'dentro / all’interno', 'places', '书包里面有三本书。', 'Shūbāo lǐmiàn yǒu sān běn shū.', 'Dentro lo zaino ci sono tre libri.'],
  [91, '楼', 'lóu', 'edificio / piano', 'places', '教室在三楼。', 'Jiàoshì zài sān lóu.', 'L’aula è al terzo piano.'],
  [92, '路', 'lù', 'strada / via / percorso', 'places', '前面那条路很宽。', 'Qiánmiàn nà tiáo lù hěn kuān.', 'Quella strada davanti è molto larga.'],
  [93, '路上', 'lùshang', 'per strada / lungo il tragitto', 'places', '他在上班的路上。', 'Tā zài shàngbān de lùshang.', 'È sulla strada per il lavoro.'],
  [94, '旅游', 'lǚyóu', 'viaggiare / turismo', 'verbs', '我们准备去中国旅游。', 'Wǒmen zhǔnbèi qù Zhōngguó lǚyóu.', 'Abbiamo intenzione di viaggiare in Cina.'],
  [95, '绿茶', 'lǜchá', 'tè verde', 'objects', '爸爸最爱喝绿茶。', 'Bàba zuì ài hē lǜchá.', 'Papà ama soprattutto il tè verde.'],
  [96, '绿色', 'lǜsè', 'verde / ecologico', 'adjectives', '春天的树都是绿色的。', 'Chūntiān de shù dōu shì lǜsè de.', 'In primavera gli alberi sono tutti verdi.'],
  [97, '慢', 'màn', 'lento', 'adjectives', '请慢走！', 'Qǐng màn zǒu!', 'Arrivederci / buon rientro!'],
  [98, '没意思', 'méi yìsi', 'noioso / poco interessante', 'adjectives', '这个电影有点儿没意思。', 'Zhège diànyǐng yǒudiǎnr méi yìsi.', 'Questo film è un po’ noioso.'],
  [99, '每', 'měi', 'ogni / ciascuno', 'pronouns', '我每天都听汉语录音。', 'Wǒ měitiān dōu tīng Hànyǔ lùyīn.', 'Ogni giorno ascolto audio in cinese.'],
  [100, '门', 'mén', 'porta / cancello', 'objects', '请帮我把门打开。', 'Qǐng bāng wǒ bǎ mén dǎkāi.', 'Per favore aprimi la porta.'],
  [101, '门口', 'ménkǒu', 'ingresso / davanti alla porta', 'places', '我在学校门口等你。', 'Wǒ zài xuéxiào ménkǒu děng nǐ.', 'Ti aspetto all’ingresso della scuola.'],
  [102, '门票', 'ménpiào', 'biglietto d’ingresso', 'objects', '公园的门票不贵。', 'Gōngyuán de ménpiào bú guì.', 'Il biglietto d’ingresso del parco non è caro.'],
  [103, '面', 'miàn', 'lato / faccia / superficie', 'places', '外面正在下雨。', 'Wàimiàn zhèngzài xiàyǔ.', 'Fuori sta piovendo.'],
  [104, '名', 'míng', 'nome / classificatore per persone / posizione', 'grammar', '我们班有三十名学生。', 'Wǒmen bān yǒu sānshí míng xuéshēng.', 'Nella nostra classe ci sono trenta studenti.'],
  [105, '拿', 'ná', 'prendere / tenere in mano', 'verbs', '请拿好你的机票。', 'Qǐng ná hǎo nǐ de jīpiào.', 'Tieni bene il tuo biglietto aereo.'],
  [106, '那么', 'nàme', 'così / tanto / allora', 'pronouns', '今天天气那么好！', 'Jīntiān tiānqì nàme hǎo!', 'Oggi il tempo è così bello!'],
  [107, '那样', 'nàyàng', 'in quel modo / di quel tipo', 'pronouns', '不要那样说话。', 'Búyào nàyàng shuōhuà.', 'Non parlare in quel modo.'],
  [108, '奶茶', 'nǎichá', 'tè al latte (milk tea)', 'objects', '我想买一杯奶茶。', 'Wǒ xiǎng mǎi yì bēi nǎichá.', 'Vorrei comprare un tè al latte.'],
  [109, '奶奶', 'nǎinai', 'nonna (paterna)', 'people', '奶奶今年七十五岁了。', 'Nǎinai jīnnián qīshíwǔ suì le.', 'La nonna quest’anno ha settantacinque anni.'],
  [110, '男孩儿', 'nánháir', 'ragazzo / bambino', 'people', '那个男孩儿跑得很快。', 'Nàge nánháir pǎo de hěn kuài.', 'Quel bambino corre molto veloce.'],
  [111, '鸟', 'niǎo', 'uccello', 'objects', '树上有两只小鸟。', 'Shù shang yǒu liǎng zhī xiǎoniǎo.', 'Sull’albero ci sono due uccellini.'],
  [112, '女孩儿', 'nǚháir', 'ragazza / bambina', 'people', '那个女孩儿喜欢跳舞。', 'Nàge nǚháir xǐhuan tiàowǔ.', 'A quella ragazza piace ballare.'],
  [113, '旁边', 'pángbiān', 'accanto / a fianco', 'places', '银行就在超市旁边。', 'Yínháng jiù zài chāoshì pángbiān.', 'La banca è proprio accanto al supermercato.'],
  [114, '跑', 'pǎo', 'correre', 'verbs', '别跑，慢慢走。', 'Bié pǎo, mànman zǒu.', 'Non correre, cammina piano.'],
  [115, '跑步', 'pǎobù', 'fare jogging / correre', 'verbs', '我每天早上跑步半小时。', 'Wǒ měitiān zǎoshang pǎobù bàn xiǎoshí.', 'Ogni mattina corro per mezz’ora.'],
  [116, '票', 'piào', 'biglietto', 'objects', '你买到火车票了吗？', 'Nǐ mǎi dào huǒchēpiào le ma?', 'Sei riuscito a comprare il biglietto del treno?'],
  [117, '妻子', 'qīzi', 'moglie', 'people', '他的妻子是一名医生。', 'Tā de qīzi shì yì míng yīshēng.', 'Sua moglie è medico.'],
  [118, '起来', 'qǐlái', 'alzarsi / cominciare a', 'verbs', '天气热起来了。', 'Tiānqì rè qǐlái le.', 'Ha iniziato a fare caldo.'],
  [119, '前面', 'qiánmiàn', 'davanti / di fronte', 'places', '前面就是地铁站。', 'Qiánmiàn jiù shì dìtiězhàn.', 'Proprio qui davanti c’è la metro.'],
  [120, '晴', 'qíng', 'sereno / soleggiato', 'adjectives', '明天是晴天。', 'Míngtiān shì qíngtiān.', 'Domani sarà sereno.'],
  [121, '球', 'qiú', 'palla / sport con la palla', 'objects', '孩子在外面玩球。', 'Háizi zài wàimiàn wán qiú.', 'Il bambino gioca a palla fuori.'],
  [122, '让', 'ràng', 'lasciare / far fare / da (passivo)', 'verbs', '老师让我们多读课文。', 'Lǎoshī ràng wǒmen duō dú kèwén.', 'L’insegnante ci fa leggere spesso il testo.'],
  [123, '肉', 'ròu', 'carne', 'objects', '今天的晚饭有鱼有肉。', 'Jīntiān de wǎnfàn yǒu yú yǒu ròu.', 'Per cena oggi ci sono pesce e carne.'],
  [124, '商场', 'shāngchǎng', 'centro commerciale', 'places', '周末我们去商场买衣服。', 'Zhōumò wǒmen qù shāngchǎng mǎi yīfu.', 'Nel weekend andiamo al centro commerciale a comprare vestiti.'],
  [125, '上来', 'shànglái', 'salire (verso chi parla)', 'verbs', '我在三楼，你上来吧。', 'Wǒ zài sān lóu, nǐ shànglái ba.', 'Sono al terzo piano, sali pure.'],
  [126, '上面', 'shàngmiàn', 'sopra / sulla parte superiore', 'places', '桌子上面有一杯茶。', 'Zhuōzi shàngmiàn yǒu yì bēi chá.', 'Sopra il tavolo c’è una tazza di tè.'],
  [127, '上去', 'shàngqù', 'salire (allontanandosi)', 'verbs', '我们上去看看吧。', 'Wǒmen shàngqù kànkan ba.', 'Saliamo a vedere.'],
  [128, '上网', 'shàngwǎng', 'navigare su internet', 'verbs', '他喜欢晚上上网看新闻。', 'Tā xǐhuan wǎnshang shàngwǎng kàn xīnwén.', 'Di sera gli piace leggere notizie online.'],
  [129, '身体', 'shēntǐ', 'corpo / salute', 'people', '多运动对身体好。', 'Duō yùndòng duì shēntǐ hǎo.', 'Fare sport fa bene alla salute.'],
  [130, '生日', 'shēngrì', 'compleanno', 'time', '明天是我妈妈的生日。', 'Míngtiān shì wǒ māma de shēngrì.', 'Domani è il compleanno di mia mamma.'],
  [131, '时', 'shí', 'momento / ora / quando', 'time', '出门时请带好钥匙。', 'Chūmén shí qǐng dài hǎo yàoshi.', 'Quando esci porta le chiavi.'],
  [132, '事情', 'shìqing', 'faccenda / cosa / affare', 'objects', '我今天有很多事情要做。', 'Wǒ jīntiān yǒu hěn duō shìqing yào zuò.', 'Oggi ho molte cose da fare.'],
  [133, '手', 'shǒu', 'mano', 'people', '吃饭前要洗手。', 'Chīfàn qián yào xǐshǒu.', 'Prima di mangiare bisogna lavarsi le mani.'],
  [134, '手表', 'shǒubiǎo', 'orologio da polso', 'objects', '这块手表很漂亮。', 'Zhè kuài shǒubiǎo hěn piàoliang.', 'Questo orologio da polso è molto bello.'],
  [135, '书包', 'shūbāo', 'zaino scolastico', 'objects', '你的书包在椅子上。', 'Nǐ de shūbāo zài yǐzi shang.', 'Il tuo zaino è sulla sedia.'],
  [136, '舒服', 'shūfu', 'comodo / sentirsi bene', 'adjectives', '今天身体不太舒服。', 'Jīntiān shēntǐ bú tài shūfu.', 'Oggi non mi sento tanto bene.'],
  [137, '送', 'sòng', 'regalare / accompagnare / consegnare', 'verbs', '我送你去机场吧。', 'Wǒ sòng nǐ qù jīchǎng ba.', 'Ti accompagno in aeroporto.'],
  [138, '虽然', 'suīrán', 'sebbene / anche se', 'grammar', '虽然下雨了，但是我还是去了。', 'Suīrán xiàyǔ le, dànshì wǒ háishi qù le.', 'Anche se pioveva, ci sono andato lo stesso.'],
  [139, '所以', 'suǒyǐ', 'quindi / perciò', 'grammar', '因为太累了，所以早点儿睡。', 'Yīnwèi tài lèi le, suǒyǐ zǎodiǎnr shuì.', 'Siccome sono troppo stanco, vado a dormire presto.'],
  [140, '疼', 'téng', 'dolorante / fare male', 'adjectives', '我今天头有点儿疼。', 'Wǒ jīntiān tóu yǒudiǎnr téng.', 'Oggi ho un po’ di mal di testa.'],
  [141, '踢', 'tī', 'calciare', 'verbs', '男孩子们在草地上踢足球。', 'Nánháirmen zài cǎodì shang tī zúqiú.', 'I ragazzi giocano a calcio sul prato.'],
  [142, '题', 'tí', 'domanda / esercizio / tema', 'objects', '这道题不太难。', 'Zhè dào tí bú tài nán.', 'Questa domanda non è troppo difficile.'],
  [143, '条', 'tiáo', 'classificatore per cose lunghe e sottili', 'grammar', '河里有很多条鱼。', 'Hé lǐ yǒu hěn duō tiáo yú.', 'Nel fiume ci sono molti pesci.'],
  [144, '跳舞', 'tiàowǔ', 'ballare / danzare', 'verbs', '她跳舞跳得很好看。', 'Tā tiàowǔ tiào de hěn hǎokàn.', 'Balla molto bene.'],
  [145, '头', 'tóu', 'testa / classificatore per bestiame', 'people', '我有点儿头疼。', 'Wǒ yǒudiǎnr tóuténg.', 'Ho un po’ di mal di testa.'],
  [146, '外国', 'wàiguó', 'paese straniero / estero', 'places', '我有几个外国朋友。', 'Wǒ yǒu jǐ gè wàiguó péngyou.', 'Ho alcuni amici stranieri.'],
  [147, '外面', 'wàimiàn', 'fuori / esterno', 'places', '外面天气很晴朗。', 'Wàimiàn tiānqì hěn qínglǎng.', 'Fuori il tempo è sereno.'],
  [148, '完', 'wán', 'finire / completare', 'verbs', '这本书我已经看完了。', 'Zhè běn shū wǒ yǐjīng kàn wán le.', 'Ho già finito di leggere questo libro.'],
  [149, '万', 'wàn', 'diecimila', 'grammar', '这里有一万多人。', 'Zhèlǐ yǒu yí wàn duō rén.', 'Qui ci sono più di diecimila persone.'],
  [150, '往', 'wǎng', 'verso (direzione)', 'grammar', '请往前走两百米。', 'Qǐng wǎng qián zǒu liǎngbǎi mǐ.', 'Vai dritto per duecento metri.'],
  [151, '网上', 'wǎngshang', 'online / su internet', 'places', '我在网上买了一张票。', 'Wǒ zài wǎngshang mǎi le yì zhāng piào.', 'Ho comprato un biglietto online.'],
  [152, '忘', 'wàng', 'dimenticare', 'verbs', '我忘了带手机。', 'Wǒ wàng le dài shǒujī.', 'Ho dimenticato di portare il cellulare.'],
  [153, '位', 'wèi', 'classificatore cortese per persone', 'grammar', '这位是张老师。', 'Zhè wèi shì Zhāng lǎoshī.', 'Questo è il professor Zhang.'],
  [154, '为什么', 'wèi shénme', 'perché', 'pronouns', '你为什么今天没来上课？', 'Nǐ wèi shénme jīntiān méi lái shàngkè?', 'Perché oggi non sei venuto a lezione?'],
  [155, '希望', 'xīwàng', 'sperare / speranza', 'verbs', '我希望今年通过考试。', 'Wǒ xīwàng jīnnián tōngguò kǎoshì.', 'Spero di superare l’esame quest’anno.'],
  [156, '洗', 'xǐ', 'lavare', 'verbs', '请先把水果洗一下。', 'Qǐng xiān bǎ shuǐguǒ xǐ yíxià.', 'Lava prima la frutta per favore.'],
  [157, '洗手间', 'xǐshǒujiān', 'bagno / toilette', 'places', '请问洗手间在哪儿？', 'Qǐngwèn xǐshǒujiān zài nǎr?', 'Mi scusi, dov’è il bagno?'],
  [158, '下来', 'xiàlái', 'scendere (verso chi parla)', 'verbs', '请从楼上下来吧。', 'Qǐng cóng lóushàng xiàlái ba.', 'Scendi pure dal piano di sopra.'],
  [159, '下面', 'xiàmiàn', 'sotto / qui sotto', 'places', '小猫在桌子下面睡觉。', 'Xiǎomāo zài zhuōzi xiàmiàn shuìjiào.', 'Il gattino dorme sotto il tavolo.'],
  [160, '下去', 'xiàqù', 'scendere / continuare', 'verbs', '我们一起下去吃饭吧。', 'Wǒmen yìqǐ xiàqù chīfàn ba.', 'Scendiamo insieme a mangiare.'],
  [161, '小孩儿', 'xiǎoháir', 'bambino / bimbo', 'people', '小孩儿正在公园里玩。', 'Xiǎoháir zhèngzài gōngyuán lǐ wán.', 'Il bambino sta giocando al parco.'],
  [162, '小时候', 'xiǎoshíhou', 'da piccolo / durante l’infanzia', 'time', '我小时候住在奶奶家。', 'Wǒ xiǎoshíhou zhù zài nǎinai jiā.', 'Da piccolo abitavo dalla nonna.'],
  [163, '笑', 'xiào', 'ridere / sorridere', 'verbs', '她总是笑着跟大家说话。', 'Tā zǒngshì xiàozhe gēn dàjiā shuōhuà.', 'Parla sempre con tutti sorridendo.'],
  [164, '姓', 'xìng', 'cognome / fare di cognome', 'people', '请问您贵姓？', 'Qǐngwèn nín guìxìng?', 'Qual è il suo cognome?'],
  [165, '姓名', 'xìngmíng', 'nome e cognome', 'people', '请在这里写下你的姓名。', 'Qǐng zài zhèlǐ xiě xià nǐ de xìngmíng.', 'Scrivi qui il tuo nome e cognome.'],
  [166, '颜色', 'yánsè', 'colore', 'objects', '你最喜欢什么颜色？', 'Nǐ zuì xǐhuan shénme yánsè?', 'Qual è il tuo colore preferito?'],
  [167, '眼睛', 'yǎnjing', 'occhio / occhi', 'people', '她的眼睛很大。', 'Tā de yǎnjing hěn dà.', 'Ha gli occhi molto grandi.'],
  [168, '药', 'yào', 'medicina / farmaco', 'objects', '生病了要按时吃药。', 'Shēngbìng le yào ànshí chīyào.', 'Quando sei malato prendi le medicine in orario.'],
  [169, '药店', 'yàodiàn', 'farmacia', 'places', '前面路口有一家药店。', 'Qiánmiàn lùkǒu yǒu yì jiā yàodiàn.', 'All’incrocio davanti c’è una farmacia.'],
  [170, '爷爷', 'yéye', 'nonno (paterno)', 'people', '爷爷每天早上喝绿茶。', 'Yéye měitiān zǎoshang hē lǜchá.', 'Il nonno beve tè verde ogni mattina.'],
  [171, '一会儿', 'yíhuìr', 'un attimo / tra poco', 'time', '请等一会儿，我马上好。', 'Qǐng děng yíhuìr, wǒ mǎshàng hǎo.', 'Aspetta un attimo, ho quasi finito.'],
  [172, '已经', 'yǐjīng', 'già', 'time', '现在已经晚上十点了。', 'Xiànzài yǐjīng wǎnshang shí diǎn le.', 'Sono già le dieci di sera.'],
  [173, '一起', 'yìqǐ', 'insieme', 'grammar', '我们一起学习汉语吧。', 'Wǒmen yìqǐ xuéxí Hànyǔ ba.', 'Studiamo cinese insieme.'],
  [174, '意思', 'yìsi', 'significato / idea', 'objects', '我明白你的意思了。', 'Wǒ míngbai nǐ de yìsi le.', 'Ho capito cosa intendi.'],
  [175, '阴', 'yīn', 'nuvoloso / coperto', 'adjectives', '今天是阴天，有点儿冷。', 'Jīntiān shì yīntiān, yǒudiǎnr lěng.', 'Oggi è nuvoloso e fa un po’ freddo.'],
  [176, '因为', 'yīnwèi', 'perché / poiché', 'grammar', '因为下雨，所以我打车回家。', 'Yīnwèi xiàyǔ, suǒyǐ wǒ dǎchē huíjiā.', 'Poiché piove, torno a casa in taxi.'],
  [177, '游', 'yóu', 'nuotare / viaggiare', 'verbs', '鱼在水里游来游去。', 'Yú zài shuǐ lǐ yóu lái yóu qù.', 'I pesci nuotano nell’acqua.'],
  [178, '游泳', 'yóuyǒng', 'nuotare / nuoto', 'verbs', '夏天我经常去游泳。', 'Xiàtiān wǒ jīngcháng qù yóuyǒng.', 'In estate vado spesso a nuotare.'],
  [179, '有意思', 'yǒu yìsi', 'interessante / divertente', 'adjectives', '这本书非常有意思。', 'Zhè běn shū fēicháng yǒu yìsi.', 'Questo libro è davvero interessante.'],
  [180, '有时', 'yǒushí', 'qualche volta / a volte', 'time', '我有时在家做饭。', 'Wǒ yǒushí zài jiā zuòfàn.', 'A volte cucino a casa.'],
  [181, '右', 'yòu', 'destra / lato destro', 'places', '请往右看。', 'Qǐng wǎng yòu kàn.', 'Guarda verso destra per favore.'],
  [182, '右边', 'yòubian', 'a destra / il lato destro', 'places', '书店在银行右边。', 'Shūdiàn zài yínháng yòubian.', 'La libreria è a destra della banca.'],
  [183, '鱼', 'yú', 'pesce', 'objects', '这条鱼做得很好吃。', 'Zhè tiáo yú zuò de hěn hǎochī.', 'Questo pesce è cucinato benissimo.'],
  [184, '远', 'yuǎn', 'lontano', 'adjectives', '机场离市中心比较远。', 'Jīchǎng lí shìzhōngxīn bǐjiào yuǎn.', 'L’aeroporto è piuttosto lontano dal centro.'],
  [185, '运动', 'yùndòng', 'fare sport / esercizio fisico', 'verbs', '你喜欢做什么运动？', 'Nǐ xǐhuan zuò shénme yùndòng?', 'Che sport ti piace fare?'],
  [186, '站', 'zhàn', 'stazione / fermata / stare in piedi', 'places', '下一站就到了。', 'Xià yí zhàn jiù dào le.', 'Arriviamo alla prossima fermata.'],
  [187, '丈夫', 'zhàngfu', 'marito', 'people', '她的丈夫在公司上班。', 'Tā de zhàngfu zài gōngsī shàngbān.', 'Suo marito lavora in azienda.'],
  [188, '这么', 'zhème', 'così / tanto', 'pronouns', '这道题怎么这么简单？', 'Zhè dào tí zěnme zhème jiǎndān?', 'Come mai questa domanda è così semplice?'],
  [189, '这样', 'zhèyàng', 'così / in questo modo', 'pronouns', '这样做很好。', 'Zhèyàng zuò hěn hǎo.', 'Fare così va benissimo.'],
  [190, '着', 'zhe', 'particella di stato continuo', 'grammar', '教室的门开着呢。', 'Jiàoshì de mén kāi zhe ne.', 'La porta dell’aula è aperta.'],
  [191, '正', 'zhèng', 'proprio / nel mezzo di un’azione', 'time', '我正准备给你打电话。', 'Wǒ zhèng zhǔnbèi gěi nǐ dǎ diànhuà.', 'Stavo proprio per chiamarti.'],
  [192, '周', 'zhōu', 'settimana', 'time', '我们下周有考试。', 'Wǒmen xià zhōu yǒu kǎoshì.', 'La prossima settimana abbiamo un esame.'],
  [193, '准备', 'zhǔnbèi', 'preparare / avere intenzione di', 'verbs', '我已经准备好行李了。', 'Wǒ yǐjīng zhǔnbèi hǎo xíngli le.', 'Ho già preparato i bagagli.'],
  [194, '自己', 'zìjǐ', 'sé stesso / proprio', 'pronouns', '这件事我可以自己做。', 'Zhè jiàn shì wǒ kěyǐ zìjǐ zuò.', 'Posso fare questa cosa da solo.'],
  [195, '走', 'zǒu', 'camminare / andare via', 'verbs', '我们往前面走吧。', 'Wǒmen wǎng qiánmiàn zǒu ba.', 'Camminiamo in avanti.'],
  [196, '走路', 'zǒulù', 'camminare / andare a piedi', 'verbs', '走路去学校只要十分钟。', 'Zǒulù qù xuéxiào zhǐyào shí fēnzhōng.', 'A piedi per andare a scuola bastano dieci minuti.'],
  [197, '足球', 'zúqiú', 'calcio / pallone da calcio', 'objects', '哥哥每天下午踢足球。', 'Gēge měitiān xiàwǔ tī zúqiú.', 'Mio fratello gioca a calcio ogni pomeriggio.'],
  [198, '最', 'zuì', 'il più (superlativo)', 'grammar', '我最喜欢喝绿茶。', 'Wǒ zuì xǐhuan hē lǜchá.', 'Il tè verde è quello che preferisco.'],
  [199, '左', 'zuǒ', 'sinistra / lato sinistro', 'places', '请往左转。', 'Qǐng wǎng zuǒ zhuǎn.', 'Gira a sinistra per favore.'],
  [200, '左边', 'zuǒbian', 'a sinistra / il lato sinistro', 'places', '洗手间在大厅左边。', 'Xǐshǒujiān zài dàtīng zuǒbian.', 'Il bagno è a sinistra della hall.'],
];

const UNIT_BY_CAT: Record<Exclude<VocabCategoryKey, 'all'>, string> = {
  verbs: 'HSK 2 · Verbi e azioni',
  time: 'HSK 2 · Tempo e frequenza',
  places: 'HSK 2 · Luoghi e direzioni',
  pronouns: 'HSK 2 · Pronomi e domande',
  people: 'HSK 2 · Persone e corpo',
  objects: 'HSK 2 · Oggetti e vita quotidiana',
  adjectives: 'HSK 2 · Aggettivi e stati',
  grammar: 'HSK 2 · Grammatica e particelle',
  proper: 'HSK 2 · Nomi propri',
};

const DISTRACTOR_POOL: Record<Exclude<VocabCategoryKey, 'all'>, string[]> = {
  verbs: ['准备', '告诉', '希望', '记得', '帮忙', '介绍'],
  time: ['已经', '经常', '有时', '一会儿', '快要', '从小'],
  places: ['车站', '机场', '商场', '旁边', '左边', '右边'],
  pronouns: ['自己', '为什么', '每', '这样', '那么', '那样'],
  people: ['奶奶', '爷爷', '妻子', '丈夫', '男孩儿', '女孩儿'],
  objects: ['本子', '书包', '手表', '咖啡', '机票', '事情'],
  adjectives: ['快', '慢', '近', '远', '累', '不错'],
  grammar: ['比', '离', '往', '就', '虽然', '所以'],
  proper: ['中国', '北京', '上海', '学校'],
};

const COMMON_SEGMENT_WORDS = new Set<string>([
  '今天', '昨天', '明天', '今年', '明年', '去年', '现在', '每天', '上午', '中午', '下午', '晚上', '早上',
  '时候', '时间', '小时', '分钟', '星期', '周末', '春天', '夏天', '秋天', '冬天', '晴天', '阴天',
  '我们', '你们', '他们', '她们', '大家', '自己', '别人', '朋友', '同学', '同学们', '老师', '学生',
  '爸爸', '妈妈', '哥哥', '姐姐', '弟弟', '妹妹', '爷爷', '奶奶', '妻子', '丈夫', '孩子', '小孩儿', '男孩儿', '女孩儿',
  '中国', '北京', '上海', '学校', '教室', '房间', '公园', '超市', '银行', '医院', '书店', '饭馆', '酒店', '商场', '机场', '车站', '地铁', '地铁站', '药店', '洗手间', '门口', '大厅', '市中心',
  '汉语', '汉字', '中文', '作业', '课本', '课文', '考试', '问题', '事情', '名字', '电话', '手机', '电脑', '电视', '电影', '衣服', '裤子', '手表', '书包', '本子', '雨伞', '钥匙', '行李', '机票', '门票', '火车票', '火车', '飞机', '公交车', '出租车', '马路', '草地',
  '桌子', '椅子', '太阳', '天气', '水果', '咖啡', '红茶', '绿茶', '奶茶', '早饭', '午饭', '晚饭', '烤鸭', '小鸟', '小猫', '小狗', '东西', '颜色', '眼睛', '身体', '个子', '爱好', '录音', '新闻', '足球', '篮球',
  '喜欢', '可以', '没有', '不要', '客气', '谢谢', '请问', '一点儿', '有点儿', '非常', '比较', '认真', '高兴', '漂亮', '好看', '好吃', '暖和', '舒服', '晴朗', '明亮', '简单', '方便', '小心', '明白', '不错', '有意思', '没意思', '不好意思', '快乐',
  '学习', '工作', '上班', '下班', '上课', '下课', '上学', '开学', '看书', '写字', '画画', '吃饭', '做饭', '洗手', '吃药', '生病', '睡觉', '说话', '跑步', '游泳', '跳舞', '运动', '旅游', '上网', '打车', '走路', '参加', '通过', '按时', '马上', '刚刚', '总是', '经常', '已经', '正在', '一起', '开始', '准备', '希望', '告诉', '介绍', '记得', '帮忙', '打开', '出来', '出去', '进来', '进去', '上来', '上去', '下来', '下去', '回来', '回去', '过来', '过去', '起来', '出国', '出门', '过年', '从小', '小时候', '一会儿', '快要', '有时',
  '为什么', '什么', '怎么', '哪儿', '哪里', '这里', '那里', '前面', '后面', '里面', '外面', '上面', '下面', '旁边', '左边', '右边', '楼上', '楼下', '路上', '网上', '天上', '虽然', '但是', '因为', '所以', '还是', '可能', '这么', '那么', '这样', '那样', '只要', '一下',
  '一个', '两个', '三个', '几个', '二十', '三十', '两百', '十分钟', '半小时', '七十五', '下个月', '九月', '一号', '三楼', '下周', '两次', '一张', '一条', '一杯', '一本', '一件', '一块', '这支', '这道', '这家', '这间', '这位', '这个', '那个', '这张', '这条', '这本', '这件', '这块', '那条', '王老师', '张老师',
  ...HSK2_30_ENTRIES.map((e) => e[1]),
]);

function segmentChunk(chunk: string): string[] {
  const tokens: string[] = [];
  let i = 0;
  while (i < chunk.length) {
    let matched = '';
    const maxLen = Math.min(4, chunk.length - i);
    for (let len = maxLen; len >= 2; len -= 1) {
      const slice = chunk.slice(i, i + len);
      if (COMMON_SEGMENT_WORDS.has(slice)) {
        matched = slice;
        break;
      }
    }
    if (matched) {
      tokens.push(matched);
      i += matched.length;
    } else {
      tokens.push(chunk[i]);
      i += 1;
    }
  }
  return tokens;
}

function tokenizeSentence(zh: string, target: string): string[] {
  const clean = zh.replace(/[，。！？、]/g, '').trim();
  if (!clean) return [target];
  const idx = clean.indexOf(target);
  if (idx === -1) return segmentChunk(clean);
  const before = segmentChunk(clean.slice(0, idx));
  const after = segmentChunk(clean.slice(idx + target.length));
  return [...before, target, ...after];
}

export function buildHsk2Syllabus30(existingByHanzi: Map<string, VocabItem>): VocabItem[] {
  return HSK2_30_ENTRIES.map(
    ([num, hanzi, pinyin, meaning, category, exampleZh, examplePy, exampleIt]) => {
      const existing = existingByHanzi.get(hanzi);
      if (existing && existing.pinyin.toLowerCase() === pinyin.toLowerCase()) {
        return existing;
      }
      const id = `h2_30_${String(num).padStart(3, '0')}`;
      const distractors = DISTRACTOR_POOL[category]
        .filter((d) => d !== hanzi)
        .slice(0, 4);
      return {
        id,
        level: 'hsk2',
        category,
        hanzi,
        pinyin,
        tones: pinyin,
        meaning,
        unit: UNIT_BY_CAT[category],
        exampleHanzi: exampleZh,
        examplePinyin: examplePy,
        exampleIt,
        sentenceTokens: tokenizeSentence(exampleZh, hanzi),
        sentencePinyin: examplePy,
        sentenceIt: exampleIt,
        distractors,
        trapNote: `${hanzi} (${pinyin}): ${meaning}. Parola del sillabo ufficiale HSK 2 (3.0).`,
      };
    }
  );
}
