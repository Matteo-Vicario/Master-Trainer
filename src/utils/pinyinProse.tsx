import React from 'react';
import { RAW_VOCAB } from '../data/vocabData';
import { HSK2_VOCAB } from '../data/hsk2VocabData';
import { HSK3_EXTRA_TOKEN_PINYIN, HSK3_VOCAB } from '../data/hsk3VocabData';
import { PinyinText } from './toneColor';

/**
 * Curated multi-character compounds frequently appearing in Italian/English
 * lesson explanations, grammar notes, mistake alerts, and interactive labs.
 */
const EXTRA_PHRASES: Record<string, string> = {
  不有: 'bù yǒu',
  二个人: 'èr gè rén',
  两个人: 'liǎng gè rén',
  几岁: 'jǐ suì',
  多大: 'duō dà',
  没有: 'méiyǒu',
  没关系: 'méi guānxi',
  不客气: 'bù kèqi',
  再见: 'zàijiàn',
  你好: 'nǐ hǎo',
  您好: 'nín hǎo',
  谢谢: 'xièxie',
  对不起: 'duìbuqǐ',
  什么: 'shénme',
  怎么: 'zěnme',
  怎么样: 'zěnmeyàng',
  怎么了: 'zěnme le',
  为什么: 'wèishénme',
  哪里: 'nǎlǐ',
  哪儿: 'nǎr',
  这里: 'zhèlǐ',
  这儿: 'zhèr',
  那里: 'nàlǐ',
  那儿: 'nàr',
  意大利: 'Yìdàlì',
  意大利人: 'Yìdàlìrén',
  意大利语: 'Yìdàlìyǔ',
  美国: 'Měiguó',
  美国人: 'Měiguórén',
  中国: 'Zhōngguó',
  中国人: 'Zhōngguórén',
  汉语: 'Hànyǔ',
  中文: 'Zhōngwén',
  北京: 'Běijīng',
  上海: 'Shànghǎi',
  广州: 'Guǎngzhōu',
  深圳: 'Shēnzhèn',
  名字: 'míngzi',
  认识: 'rènshi',
  星期: 'xīngqī',
  星期一: 'xīngqīyī',
  星期二: 'xīngqī’èr',
  星期三: 'xīngqīsān',
  星期四: 'xīngqīsì',
  星期五: 'xīngqīwǔ',
  星期六: 'xīngqīliù',
  星期天: 'xīngqītiān',
  星期日: 'xīngqīrì',
  哥哥: 'gēge',
  弟弟: 'dìdi',
  姐姐: 'jiějie',
  妹妹: 'mèimei',
  爸爸: 'bàba',
  妈妈: 'māma',
  老师: 'lǎoshī',
  学生: 'xuésheng',
  同学: 'tóngxué',
  朋友: 'péngyou',
  医生: 'yīshēng',
  医院: 'yīyuàn',
  学校: 'xuéxiào',
  房间: 'fángjiān',
  商店: 'shāngdiàn',
  超市: 'chāoshì',
  饭馆: 'fànguǎn',
  面条: 'miàntiáo',
  牛奶: 'niúnǎi',
  咖啡: 'kāfēi',
  鸡蛋: 'jīdàn',
  西瓜: 'xīguā',
  炒饭: 'chǎofàn',
  水果: 'shuǐguǒ',
  出租车: 'chūzūchē',
  公交车: 'gōngjiāochē',
  自行车: 'zìxíngchē',
  飞机: 'fēijī',
  手机: 'shǒujī',
  电脑: 'diànnǎo',
  电视: 'diànshì',
  电影: 'diànyǐng',
  电话: 'diànhuà',
  早上: 'zǎoshang',
  上午: 'shàngwǔ',
  中午: 'zhōngwǔ',
  下午: 'xiàwǔ',
  晚上: 'wǎnshang',
  今天: 'jīntiān',
  明天: 'míngtiān',
  昨天: 'zuótiān',
  今年: 'jīnnián',
  明年: 'míngnián',
  去年: 'qùnián',
  现在: 'xiànzài',
  时候: 'shíhou',
  两点: 'liǎng diǎn',
  两点半: 'liǎng diǎn bàn',
  零五分: 'líng wǔ fēn',
  上班: 'shàngbān',
  下班: 'xiàbān',
  上课: 'shàngkè',
  下课: 'xiàkè',
  正在: 'zhèngzài',
  已经: 'yǐjīng',
  非常: 'fēicháng',
  可以: 'kěyǐ',
  应该: 'yīnggāi',
  可能: 'kěnéng',
  一定: 'yīdìng',
  休息: 'xiūxi',
  问题: 'wèntí',
  喜欢: 'xǐhuan',
  希望: 'xīwàng',
  打算: 'dǎsuàn',
  准备: 'zhǔnbèi',
  开始: 'kāishǐ',
  帮助: 'bāngzhù',
  告诉: 'gàosu',
  知道: 'zhīdào',
  觉得: 'juéde',
  服务员: 'fúwùyuán',
  因为: 'yīnwèi',
  所以: 'suǒyǐ',
  虽然: 'suīrán',
  但是: 'dànshì',
  如果: 'rúguǒ',
  除了: 'chúle',
  或者: 'huòzhě',
  还是: 'háishi',
  一边: 'yībiān',
  越来越: 'yuè lái yuè',
  加油: 'jiāyóu',
  衣服: 'yīfu',
  安静: 'ānjìng',
  声音: 'shēngyīn',
  厨房: 'chúfáng',
  刚才: 'gāngcái',
  运动: 'yùndòng',
  跳舞: 'tiàowǔ',
  跑步: 'pǎobù',
  踢毽子: 'tī jiànzi',
  马上: 'mǎshàng',
  白色: 'báisè',
  黑色: 'hēisè',
  蓝色: 'lánsè',
  红色: 'hóngsè',
  清楚: 'qīngchu',
  便宜: 'piányi',
  迟到: 'chídào',
  一点儿: 'yīdiǎnr',
  一会儿: 'yīhuìr',
  一下: 'yīxià',
  差不多: 'chàbuduō',
  春夏秋冬: 'chūn xià qiū dōng',
  前面: 'qiánmiàn',
  后面: 'hòumiàn',
  里面: 'lǐmiàn',
  外面: 'wàimiàn',
  上面: 'shàngmiàn',
  下面: 'xiàmiàn',
  旁边: 'pángbiān',
  多少: 'duōshao',
  多少钱: 'duōshao qián',
  块钱: 'kuài qián',
  个人: 'gè rén',
  本书: 'běn shū',
  杯茶: 'bēi chá',
  骑自行车: 'qí zìxíngchē',
  看电影: 'kàn diànyǐng',
  看书: 'kàn shū',
  听音乐: 'tīng yīnyuè',
  打电话: 'dǎ diànhuà',
  买东西: 'mǎi dōngxi',
  吃饭: 'chīfàn',
  喝茶: 'hē chá',
  喝水: 'hē shuǐ',
  喝咖啡: 'hē kāfēi',
  学汉语: 'xué Hànyǔ',
  说汉语: 'shuō Hànyǔ',
  写汉字: 'xiě Hànzì',
  汉字: 'Hànzì',
  拼音: 'pīnyīn',
  雨伞: 'yǔsǎn',
  太阳: 'tàiyáng',
  手机号码: 'shǒujī hàomǎ',
  烤鸭: 'kǎoyā',
  公园: 'gōngyuán',
  作业: 'zuòyè',
  大概: 'dàgài',
  明亮: 'míngliàng',
  习惯: 'xíguàn',
  参加: 'cānjiā',
  高铁: 'gāotiě',
  普通火车: 'pǔtōng huǒchē',
  抓紧: 'zhuājǐn',
  复习: 'fùxí',
  公共汽车: 'gōnggòng qìchē',
  直接: 'zhíjiē',
  周末: 'zhōumò',
  银行: 'yínháng',
  天气预报: 'tiānqì yùbào',
  适合: 'shìhé',
  爬山: 'páshān',
  新闻: 'xīnwén',
  健康: 'jiànkāng',
  钥匙: 'yàoshi',
  重要: 'zhòngyào',
  礼物: 'lǐwù',
  草地: 'cǎodì',
  晴朗: 'qínglǎng',
  邮局: 'yóujú',
  通过: 'tōngguò',
  二级: 'èr jí',
  总是: 'zǒngshì',
  红烧鱼: 'hóngshāoyú',
  特别: 'tèbié',
  比较: 'bǐjiào',
  耐心: 'nàixīn',
  简单: 'jiǎndān',
  解决: 'jiějué',
  照片: 'zhàopiàn',
};

/**
 * Single-character fallback map covering all HSK 1–2 characters and every
 * character used across lessons, grammar guides, trap pairs, stories, and labs.
 */
const SINGLE_CHAR_PINYIN: Record<string, string> = {
  一: 'yī', 二: 'èr', 三: 'sān', 四: 'sì', 五: 'wǔ', 六: 'liù', 七: 'qī', 八: 'bā', 九: 'jiǔ', 十: 'shí',
  零: 'líng', 两: 'liǎng', 百: 'bǎi', 千: 'qiān', 万: 'wàn', 半: 'bàn',
  个: 'gè', 口: 'kǒu', 本: 'běn', 杯: 'bēi', 块: 'kuài', 元: 'yuán', 毛: 'máo', 角: 'jiǎo',
  件: 'jiàn', 条: 'tiáo', 只: 'zhī', 张: 'zhāng', 些: 'xiē', 岁: 'suì', 号: 'hào', 点: 'diǎn', 分: 'fēn',
  年: 'nián', 月: 'yuè', 日: 'rì', 天: 'tiān', 星: 'xīng', 期: 'qī',
  我: 'wǒ', 你: 'nǐ', 您: 'nín', 他: 'tā', 她: 'tā', 它: 'tā', 们: 'men', 自: 'zì', 己: 'jǐ',
  这: 'zhè', 那: 'nà', 哪: 'nǎ', 谁: 'shéi', 什: 'shén', 么: 'me', 几: 'jǐ', 怎: 'zěn', 样: 'yàng',
  的: 'de', 得: 'de', 地: 'de', 了: 'le', 着: 'zhe', 过: 'guò', 吗: 'ma', 呢: 'ne', 吧: 'ba', 啊: 'a',
  不: 'bù', 没: 'méi', 很: 'hěn', 太: 'tài', 真: 'zhēn', 也: 'yě', 都: 'dōu', 就: 'jiù', 才: 'cái',
  还: 'hái', 再: 'zài', 又: 'yòu', 更: 'gèng', 最: 'zuì', 非: 'fēi', 常: 'cháng', 正: 'zhèng', 刚: 'gāng',
  已: 'yǐ', 经: 'jīng', 越: 'yuè', 每: 'měi', 挺: 'tǐng',
  是: 'shì', 有: 'yǒu', 在: 'zài', 叫: 'jiào', 姓: 'xìng', 做: 'zuò', 去: 'qù', 来: 'lái', 回: 'huí',
  到: 'dào', 进: 'jìn', 出: 'chū', 上: 'shàng', 下: 'xià', 开: 'kāi', 关: 'guān', 坐: 'zuò', 站: 'zhàn',
  走: 'zǒu', 跑: 'pǎo', 飞: 'fēi', 骑: 'qí', 住: 'zhù', 吃: 'chī', 喝: 'hē', 买: 'mǎi', 卖: 'mài',
  看: 'kàn', 听: 'tīng', 说: 'shuō', 读: 'dú', 写: 'xiě', 学: 'xué', 习: 'xí', 问: 'wèn', 答: 'dá',
  想: 'xiǎng', 要: 'yào', 会: 'huì', 能: 'néng', 可: 'kě', 以: 'yǐ', 爱: 'ài', 喜: 'xǐ', 欢: 'huān',
  认: 'rèn', 识: 'shi', 知: 'zhī', 道: 'dào', 懂: 'dǒng', 觉: 'jué', 希: 'xī', 望: 'wàng', 算: 'suàn',
  找: 'zhǎo', 给: 'gěi', 送: 'sòng', 等: 'děng', 带: 'dài', 拿: 'ná', 穿: 'chuān', 放: 'fàng',
  让: 'ràng', 帮: 'bāng', 助: 'zhù', 告: 'gào', 诉: 'sù', 请: 'qǐng', 谢: 'xiè', 对: 'duì', 起: 'qǐ',
  用: 'yòng', 接: 'jiē', 订: 'dìng', 完: 'wán', 备: 'bèi', 始: 'shǐ', 传: 'chuán', 发: 'fā', 炒: 'chǎo',
  跳: 'tiào', 舞: 'wǔ', 玩: 'wán', 踢: 'tī', 运: 'yùn', 动: 'dòng', 休: 'xiū', 息: 'xi', 睡: 'shuì',
  和: 'hé', 跟: 'gēn', 比: 'bǐ', 把: 'bǎ', 被: 'bèi', 从: 'cóng', 离: 'lí', 向: 'xiàng', 往: 'wǎng',
  因: 'yīn', 为: 'wèi', 所: 'suǒ', 虽: 'suī', 然: 'rán', 但: 'dàn', 如: 'rú', 果: 'guǒ', 除: 'chú',
  或: 'huò', 者: 'zhě', 而: 'ér', 且: 'qiě',
  人: 'rén', 大: 'dà', 小: 'xiǎo', 多: 'duō', 少: 'shǎo', 好: 'hǎo', 坏: 'huài', 高: 'gāo', 矮: 'ǎi',
  长: 'cháng', 短: 'duǎn', 快: 'kuài', 慢: 'màn', 早: 'zǎo', 晚: 'wǎn', 新: 'xīn', 旧: 'jiù',
  远: 'yuǎn', 近: 'jìn', 冷: 'lěng', 热: 'rè', 贵: 'guì', 便: 'pián', 宜: 'yi', 忙: 'máng', 累: 'lèi',
  难: 'nán', 易: 'yì', 错: 'cuò', 差: 'chà', 迟: 'chí', 静: 'jìng', 清: 'qīng', 楚: 'chu',
  白: 'bái', 黑: 'hēi', 红: 'hóng', 蓝: 'lán', 黄: 'huáng', 绿: 'lǜ', 色: 'sè',
  男: 'nán', 女: 'nǚ', 爸: 'bà', 妈: 'mā', 哥: 'gē', 弟: 'dì', 姐: 'jiě', 妹: 'mèi',
  儿: 'ér', 子: 'zi', 孩: 'hái', 家: 'jiā', 友: 'yǒu', 朋: 'péng', 师: 'shī', 生: 'shēng', 同: 'tóng',
  老: 'lǎo', 医: 'yī', 院: 'yuàn', 服: 'fú', 务: 'wù', 员: 'yuán', 王: 'Wáng', 李: 'Lǐ', 峰: 'fēng',
  前: 'qián', 后: 'hòu', 左: 'zuǒ', 右: 'yòu', 里: 'lǐ', 外: 'wài', 中: 'zhōng', 间: 'jiān', 边: 'biān',
  旁: 'páng', 面: 'miàn', 楼: 'lóu', 房: 'fáng', 校: 'xiào', 班: 'bān', 课: 'kè', 商: 'shāng',
  超: 'chāo', 市: 'shì', 店: 'diàn', 馆: 'guǎn', 厨: 'chú', 路: 'lù', 街: 'jiē', 场: 'chǎng',
  京: 'jīng', 海: 'hǎi', 广: 'guǎng', 深: 'shēn', 国: 'guó', 意: 'yì', 利: 'lì', 美: 'měi',
  水: 'shuǐ', 茶: 'chá', 饭: 'fàn', 菜: 'cài', 肉: 'ròu', 鱼: 'yú', 牛: 'niú', 奶: 'nǎi',
  咖: 'kā', 啡: 'fēi', 鸡: 'jī', 蛋: 'dàn', 瓜: 'guā', 苹: 'píng', 油: 'yóu', 加: 'jiā',
  书: 'shū', 笔: 'bǐ', 纸: 'zhǐ', 包: 'bāo', 衣: 'yī', 车: 'chē', 租: 'zū', 公: 'gōng', 交: 'jiāo',
  行: 'xíng', 机: 'jī', 电: 'diàn', 影: 'yǐng', 视: 'shì', 话: 'huà', 题: 'tí', 名: 'míng', 字: 'zì',
  声: 'shēng', 音: 'yīn', 力: 'lì', 气: 'qì', 客: 'kè', 系: 'xì', 候: 'hòu', 午: 'wǔ', 昨: 'zuó',
  今: 'jīn', 明: 'míng', 步: 'bù', 马: 'mǎ', 毽: 'jiàn', 吻: 'wěn', 钱: 'qián', 东: 'dōng', 西: 'xī',
  春: 'chūn', 夏: 'xià', 秋: 'qiū', 冬: 'dōng', 风: 'fēng', 雨: 'yǔ', 雪: 'xuě', 云: 'yún',
  猫: 'māo', 狗: 'gǒu', 鸟: 'niǎo', 门: 'mén', 桌: 'zhuō', 椅: 'yǐ', 床: 'chuáng', 灯: 'dēng',
  手: 'shǒu', 眼: 'yǎn', 嘴: 'zuǐ', 耳: 'ěr', 头: 'tóu', 心: 'xīn', 身: 'shēn', 体: 'tǐ',
  病: 'bìng', 药: 'yào', 痛: 'tòng', 汉: 'hàn', 语: 'yǔ', 文: 'wén',
  笑: 'xiào', 哭: 'kū', 唱: 'chàng', 歌: 'gē', 画: 'huà', 拍: 'pāi', 照: 'zhào',
  支: 'zhī', 伞: 'sǎn', 阳: 'yáng', 部: 'bù', 讲: 'jiǎng', 码: 'mǎ', 烤: 'kǎo', 鸭: 'yā',
  园: 'yuán', 作: 'zuò', 业: 'yè', 概: 'gài', 亮: 'liàng', 先: 'xiān', 惯: 'guàn', 参: 'cān',
  铁: 'tiě', 普: 'pǔ', 通: 'tōng', 祝: 'zhù', 爬: 'pá', 山: 'shān', 抓: 'zhuā', 紧: 'jǐn',
  复: 'fù', 共: 'gòng', 汽: 'qì', 直: 'zhí', 树: 'shù', 末: 'mò', 银: 'yín', 预: 'yù',
  报: 'bào', 适: 'shì', 合: 'hé', 闻: 'wén', 健: 'jiàn', 康: 'kāng', 钥: 'yào', 匙: 'shi',
  重: 'zhòng', 礼: 'lǐ', 物: 'wù', 草: 'cǎo', 河: 'hé', 朗: 'lǎng', 邮: 'yóu', 局: 'jú',
  级: 'jí', 总: 'zǒng', 种: 'zhǒng', 烧: 'shāo', 特: 'tè', 较: 'jiào', 耐: 'nài', 简: 'jiǎn',
  单: 'dān', 解: 'jiě', 决: 'jué', 转: 'zhuǎn', 片: 'piàn',
};

let cachedPhraseMap: Map<string, string> | null = null;
let cachedMaxLen = 4;

function getPhraseMap(): { map: Map<string, string>; maxLen: number } {
  if (cachedPhraseMap) return { map: cachedPhraseMap, maxLen: cachedMaxLen };
  const map = new Map<string, string>();
  let maxLen = 1;

  const insert = (zh: string, py: string) => {
    const cleanZh = zh.trim();
    const cleanPy = py.split(/\s*\/\s*/)[0].trim();
    if (!cleanZh || !cleanPy) return;
    if (!map.has(cleanZh)) {
      map.set(cleanZh, cleanPy);
      if (cleanZh.length > maxLen) maxLen = cleanZh.length;
    }
  };

  // Highest priority: curated grammar compounds
  for (const [zh, py] of Object.entries(EXTRA_PHRASES)) {
    insert(zh, py);
  }
  // HSK 1 + HSK 2 + HSK 3 official vocabulary (1,000 words)
  for (const item of RAW_VOCAB) {
    insert(item.hanzi, item.pinyin);
  }
  for (const item of HSK2_VOCAB) {
    insert(item.hanzi, item.pinyin);
  }
  for (const item of HSK3_VOCAB) {
    insert(item.hanzi, item.pinyin);
  }
  for (const [zh, py] of Object.entries(HSK3_EXTRA_TOKEN_PINYIN)) {
    insert(zh, py);
  }
  // Single-character fallback
  for (const [ch, py] of Object.entries(SINGLE_CHAR_PINYIN)) {
    insert(ch, py);
  }

  cachedPhraseMap = map;
  cachedMaxLen = maxLen;
  return { map, maxLen };
}

/**
 * Converts a pure Hanzi span (e.g. "不有", "二个人", "没有") into spaced Pinyin
 * via greedy longest-match against our HSK 1–2 + grammar dictionary.
 */
export function hanziToPinyin(zh: string): string {
  const { map, maxLen } = getPhraseMap();
  const out: string[] = [];
  let i = 0;
  while (i < zh.length) {
    let matched = false;
    const limit = Math.min(maxLen, zh.length - i);
    for (let len = limit; len >= 1; len -= 1) {
      const sub = zh.slice(i, i + len);
      const py = map.get(sub);
      if (py) {
        out.push(py);
        i += len;
        matched = true;
        break;
      }
    }
    if (!matched) {
      // Fallback: leave unknown char as-is (should be 0 in our curated corpus)
      out.push(zh[i]);
      i += 1;
    }
  }
  return out.join(' ');
}

const PINYIN_ONLY_RE =
  /^[A-Za-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜĀÁǍÀĒÉĚÈĪÍǏÌŌÓǑÒŪÚǓÙǕǗǙǛüÜ'’\-\s/,·]+$/;

// Matches either:
// 1. Existing "HANZI (pinyin)" e.g. "两 (liǎng)" or "个(gè)" -> group 1 = hanzi, group 2 = pinyin
// 2. Existing "pinyin (HANZI)" e.g. "liǎng (两)" -> handled cleanly by leaving pinyin first
// 3. Bare HANZI spans -> group 3 = hanzi
const TOKEN_RE =
  /([\u4e00-\u9fff]+)\s*\(([^()\u4e00-\u9fff]{1,42})\)|([\u4e00-\u9fff]+)/g;

interface PinyinProseProps {
  text: string;
  toneColors: boolean;
  /** When true (default), renders Hanzi small & muted in parentheses right after Pinyin: `yǒu (有)` */
  showHanzi?: boolean;
  className?: string;
}

/**
 * Renders Italian/English instructional prose with Pinyin as the PRIMARY
 * readable text wherever Chinese characters appear inline.
 *
 * Examples:
 * - "Esprimere possesso con 有 e ricordare che la sua negazione è SEMPRE 没有"
 *   -> "Esprimere possesso con yǒu (有) e ricordare che la sua negazione è SEMPRE méiyǒu (没有)"
 * - "Mai dire 不有 né 二个人!"
 *   -> "Mai dire bù yǒu (不有) né èr gè rén (二个人)!"
 * - "diventa SEMPRE 两 (liǎng), mai 二."
 *   -> "diventa SEMPRE liǎng (两), mai èr (二)."
 */
export const PinyinProse: React.FC<PinyinProseProps> = ({
  text,
  toneColors,
  showHanzi = true,
  className,
}) => {
  if (!text || !/[\u4e00-\u9fff]/.test(text)) {
    return className ? <span className={className}>{text}</span> : <>{text}</>;
  }

  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;
  let keyIdx = 0;

  // Reset regex state
  TOKEN_RE.lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = TOKEN_RE.exec(text)) !== null) {
    const start = match.index;
    const end = TOKEN_RE.lastIndex;

    if (start > lastIndex) {
      nodes.push(
        <React.Fragment key={`t_${keyIdx++}`}>{text.slice(lastIndex, start)}</React.Fragment>
      );
    }

    const hanziWithParen = match[1];
    const parenContent = match[2];
    const bareHanzi = match[3];

    if (hanziWithParen && parenContent) {
      // Check if parenContent is actually Pinyin (e.g. "两 (liǎng)") vs an Italian gloss (e.g. "几岁 (bambini)")
      const trimmedParen = parenContent.trim();
      const hasToneMark = /[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜü]/i.test(trimmedParen);
      const looksLikePinyin =
        PINYIN_ONLY_RE.test(trimmedParen) &&
        (hasToneMark ||
          (trimmedParen.length <= 16 &&
            !/\b(di|da|in|con|per|su|tra|fra|il|lo|la|le|un|una|bambini|ragazzi|adulti|nel|davanti|persone|libri|tazze|generico|scritto|parlato|ora|minuti|mese|giorno|conteggio|or|and|the|for|with|children|adults|people|books|cups|pure)\b/i.test(
              trimmedParen
            )));

      if (looksLikePinyin) {
        nodes.push(
          <span key={`p_${keyIdx++}`} className="inline-flex items-baseline gap-1">
            <span className="font-bold">
              <PinyinText text={trimmedParen} toneColors={toneColors} />
            </span>
            {showHanzi && (
              <span className="hanzi-text text-[0.82em] font-normal opacity-65">
                ({hanziWithParen})
              </span>
            )}
          </span>
        );
      } else {
        // Parenthesis contains an Italian/English explanation like "几岁 (bambini)" -> convert hanzi and keep gloss!
        const py = hanziToPinyin(hanziWithParen);
        nodes.push(
          <React.Fragment key={`g_${keyIdx++}`}>
            <span className="inline-flex items-baseline gap-1">
              <span className="font-bold">
                <PinyinText text={py} toneColors={toneColors} />
              </span>
              {showHanzi && (
                <span className="hanzi-text text-[0.82em] font-normal opacity-65">
                  ({hanziWithParen})
                </span>
              )}
            </span>{' '}
            ({parenContent})
          </React.Fragment>
        );
      }
    } else if (bareHanzi) {
      // Check if immediately preceded by "(", e.g., already "yǒu (有)" -> don't double-expand inside parens if preceded by pinyin
      const before = text.slice(Math.max(0, start - 24), start);
      const afterChar = text[end] || '';
      const alreadyInsidePinyinParen =
        /[A-Za-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜü]\s*\($/.test(before) && afterChar === ')';

      if (alreadyInsidePinyinParen) {
        nodes.push(
          showHanzi ? (
            <span key={`h_${keyIdx++}`} className="hanzi-text text-[0.85em] font-normal opacity-65">
              {bareHanzi}
            </span>
          ) : null
        );
      } else {
        const py = hanziToPinyin(bareHanzi);
        nodes.push(
          <span key={`b_${keyIdx++}`} className="inline-flex items-baseline gap-1">
            <span className="font-bold">
              <PinyinText text={py} toneColors={toneColors} />
            </span>
            {showHanzi && (
              <span className="hanzi-text text-[0.82em] font-normal opacity-65">
                ({bareHanzi})
              </span>
            )}
          </span>
        );
      }
    }

    lastIndex = end;
  }

  if (lastIndex < text.length) {
    nodes.push(<React.Fragment key={`e_${keyIdx++}`}>{text.slice(lastIndex)}</React.Fragment>);
  }

  return className ? <span className={className}>{nodes}</span> : <>{nodes}</>;
};
