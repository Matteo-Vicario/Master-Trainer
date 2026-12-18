import React, { useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Delete, Keyboard } from 'lucide-react';
import type { AppLanguage } from '../types';
import { RAW_VOCAB } from '../data/vocabData';
import { HSK2_VOCAB } from '../data/hsk2VocabData';
import { HSK_HANDWRITING_100 } from '../data/hskHandwriting100';

interface PinyinCharInputProps {
  value: string;
  onChange: (val: string) => void;
  onSubmit: (val: string) => void;
  disabled?: boolean;
  questionId: string;
  submitLabel: string;
  lang: AppLanguage;
  savedDraftChar?: string;
}

const HANZI_REGEX = /[\u4e00-\u9fff]/;

function stripTones(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/ü/g, 'v')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z]/g, '');
}

/**
 * Curated realistic HSK 1–2 single-character homophone & syllable candidates
 * so every typed Pinyin syllable (especially all HSK 2 W2 items) offers 5–6
 * authentic Chinese characters without leaking the right answer by count or rank.
 */
const CURATED_PINYIN_CANDIDATES: Record<string, string[]> = {
  a: ['啊', '阿', '阿姨'],
  ai: ['爱', '矮', '挨', '哎', '碍', '癌'],
  an: ['安', '按', '岸', '暗', '案', '俺'],
  ba: ['吧', '八', '把', '爸', '巴', '拔'],
  bai: ['白', '百', '摆', '败', '拜', '柏'],
  ban: ['班', '半', '办', '搬', '板', '伴'],
  bang: ['棒', '帮', '绑', '榜', '邦', '傍'],
  bao: ['包', '报', '饱', '保', '抱', '宝'],
  bei: ['北', '杯', '被', '备', '背', '倍'],
  ben: ['本', '笨', '奔', '苯', '夯'],
  bi: ['笔', '比', '必', '闭', '鼻', '币'],
  bian: ['边', '变', '便', '遍', '编', '扁'],
  biao: ['表', '标', '表', '彪', '裱', '飙'],
  bie: ['憋', '别', '瘪', '鳖', '蹩'],
  bing: ['病', '冰', '并', '饼', '兵', '柄'],
  bu: ['不', '步', '部', '布', '补', '捕'],
  cai: ['菜', '才', '猜', '彩', '踩', '采'],
  cha: ['茶', '差', '查', '插', '察', '叉'],
  chang: ['长', '常', '场', '唱', '尝', '肠'],
  che: ['车', '彻', '撤', '扯', '澈'],
  chi: ['吃', '迟', '持', '池', '尺', '齿'],
  chu: ['出', '初', '除', '处', '厨', '触'],
  chuan: ['穿', '船', '传', '川', '串', '喘'],
  chuang: ['床', '窗', '创', '闯', '疮'],
  ci: ['次', '词', '磁', '辞', '此', '刺'],
  cong: ['聪', '从', '匆', '葱', '丛', '囱'],
  cuo: ['错', '措', '挫', '搓', '撮'],
  da: ['大', '打', '答', '达', '搭', '哒'],
  dai: ['带', '代', '袋', '待', '戴', '呆'],
  dan: ['但', '蛋', '单', '担', '淡', '弹'],
  dao: ['到', '道', '倒', '导', '刀', '岛'],
  de: ['的', '得', '地', '德', '嘚'],
  deng: ['灯', '等', '登', '凳', '邓', '瞪'],
  di: ['的', '第', '地', '低', '弟', '底'],
  dian: ['点', '电', '店', '典', '垫', '巅'],
  dong: ['东', '懂', '动', '冬', '洞', '冻'],
  dou: ['都', '豆', '斗', '抖', '兜', '陡'],
  du: ['读', '都', '度', '独', '肚', '堵'],
  dui: ['对', '队', '堆', '兑', '碓'],
  duo: ['多', '朵', '躲', '夺', '度', '跺'],
  er: ['二', '儿', '而', '耳', '尔', '饵'],
  fa: ['发', '法', '罚', '乏', '伐', '阀'],
  fan: ['饭', '反', '翻', '烦', '范', '凡'],
  fang: ['放', '房', '方', '访', '防', '仿'],
  fei: ['飞', '非', '费', '肥', '废', '肺'],
  fen: ['分', '份', '粉', '奋', '愤', '纷'],
  feng: ['风', '封', '丰', '峰', '疯', '缝'],
  fu: ['服', '夫', '父', '付', '复', '富'],
  gao: ['高', '告', '搞', '糕', '稿', '膏'],
  ge: ['个', '哥', '歌', '各', '格', '隔'],
  gei: ['给'],
  gen: ['跟', '根', '亘', '哏', '艮'],
  gong: ['工', '公', '共', '功', '宫', '供'],
  gou: ['狗', '够', '购', '构', '沟', '勾'],
  gu: ['故', '古', '姑', '骨', '谷', '鼓'],
  guan: ['关', '馆', '管', '观', '惯', '官'],
  gui: ['贵', '归', '规', '鬼', '柜', '跪'],
  guo: ['国', '果', '过', '锅', '裹', '郭'],
  hai: ['海', '孩', '还', '害', '咳', '嗨'],
  han: ['汉', '寒', '喊', '汗', '含', '旱'],
  hao: ['好', '号', '毫', '豪', '耗', '浩'],
  he: ['和', '喝', '河', '合', '盒', '何'],
  hei: ['黑', '嘿', '嗨'],
  hen: ['很', '恨', '狠', '痕'],
  hong: ['洪', '红', '虹', '宏', '哄', '鸿'],
  hou: ['后', '候', '厚', '猴', '喉', '吼'],
  hua: ['花', '画', '话', '划', '化', '滑'],
  huai: ['坏', '怀', '淮', '徊', '槐'],
  huan: ['欢', '还', '换', '环', '缓', '幻'],
  huang: ['黄', '慌', '皇', '荒', '晃', '谎'],
  hui: ['会', '回', '灰', '汇', '挥', '悔'],
  huo: ['火', '活', '或', '货', '伙', '获'],
  ji: ['几', '机', '记', '己', '急', '极'],
  jia: ['家', '加', '假', '架', '价', '夹'],
  jian: ['见', '间', '件', '简', '减', '健'],
  jiang: ['讲', '江', '奖', '降', '将', '酱'],
  jiao: ['叫', '教', '觉', '交', '脚', '角'],
  jie: ['姐', '借', '接', '结', '节', '街'],
  jin: ['进', '今', '近', '紧', '金', '斤'],
  jing: ['经', '京', '精', '静', '镜', '景'],
  jiu: ['就', '九', '酒', '久', '旧', '救'],
  ju: ['句', '具', '举', '居', '局', '剧'],
  jue: ['觉', '决', '绝', '掘', '嚼'],
  kai: ['开', '凯', '慨', '楷', '揩'],
  kan: ['看', '砍', '刊', '勘', '堪'],
  kao: ['考', '靠', '烤', '拷'],
  ke: ['可', '课', '客', '刻', '科', '渴'],
  kong: ['空', '恐', '控', '孔'],
  kou: ['口', '扣', '叩', '寇'],
  kuai: ['块', '快', '筷', '蒯', '脍'],
  ku: ['裤', '哭', '苦', '库', '酷'],
  lai: ['来', '赖', '莱', '睐'],
  lan: ['蓝', '篮', '懒', '烂', '拦', '览'],
  lao: ['老', '劳', '牢', '捞', '姥'],
  le: ['了', '乐', '勒', '肋'],
  lei: ['类', '累', '泪', '雷', '蕾', '垒'],
  leng: ['冷', '愣', '棱'],
  li: ['里', '离', '力', '礼', '理', '立'],
  lian: ['连', '练', '脸', '联', '恋', '怜'],
  liang: ['两', '亮', '凉', '量', '辆', '粮'],
  ling: ['零', '另', '领', '灵', '铃', '龄'],
  liu: ['六', '留', '流', '刘', '柳', '溜'],
  lou: ['楼', '漏', '露', '搂', '陋'],
  lu: ['路', '录', '陆', '露', '炉', '鹿'],
  lv: ['绿', '旅', '律', '率', '虑', '履'],
  ma: ['吗', '妈', '马', '麻', '骂', '码'],
  mai: ['买', '卖', '麦', '迈', '埋', '脉'],
  man: ['满', '慢', '漫', '蛮', '曼', '瞒'],
  mang: ['忙', '盲', '茫', '芒', '莽'],
  mao: ['猫', '毛', '帽', '冒', '贸', '貌'],
  mei: ['没', '美', '每', '妹', '媒', '眉'],
  men: ['们', '门', '闷', '扪'],
  mi: ['米', '迷', '密', '秘', '蜜', '觅'],
  mian: ['面', '棉', '免', '眠', '勉', '缅'],
  ming: ['明', '名', '命', '鸣', '铭', '冥'],
  na: ['那', '哪', '拿', '呐', '纳', '钠'],
  nai: ['奶', '耐', '奈', '乃', '氖'],
  nan: ['男', '难', '南', '楠', '喃'],
  ne: ['呢', '哪', '讷'],
  neng: ['能'],
  ni: ['你', '泥', '拟', '逆', '腻', '尼'],
  nian: ['年', '念', '粘', '碾', '捻'],
  niao: ['鸟', '尿', '袅'],
  nin: ['您'],
  nu: ['女', '努', '怒', '奴'],
  nv: ['女', '钕'],
  pang: ['旁', '胖', '庞', '乓', '膀'],
  pao: ['跑', '泡', '炮', '抛', '袍', '刨'],
  peng: ['朋', '碰', '捧', '棚', '膨', '烹'],
  pian: ['片', '便', '骗', '偏', '篇', '翩'],
  piao: ['漂', '票', '飘', '朴', '瓢', '瞟'],
  ping: ['平', '苹', '瓶', '评', '凭', '屏'],
  qi: ['七', '起', '气', '期', '妻', '骑'],
  qian: ['前', '钱', '千', '签', '浅', '铅'],
  qing: ['请', '晴', '清', '轻', '情', '青'],
  qiu: ['球', '秋', '求', '丘', '囚'],
  qu: ['去', '区', '趣', '取', '曲', '驱'],
  ran: ['然', '染', '燃', '冉'],
  rang: ['让', '嚷', '壤', '攘'],
  re: ['热', '惹', '喏'],
  ren: ['人', '认', '任', '忍', '仁', '刃'],
  ri: ['日'],
  rou: ['肉', '柔', '揉', '蹂'],
  san: ['三', '伞', '散', '叁'],
  se: ['色', '涩', '瑟', '塞'],
  shan: ['山', '衫', '善', '闪', '扇', '删'],
  shang: ['商', '上', '伤', '赏', '尚', '晌'],
  shao: ['少', '烧', '绍', '勺', '稍', '哨'],
  shei: ['谁'],
  shen: ['什', '身', '深', '神', '申', '审'],
  sheng: ['生', '声', '升', '省', '胜', '剩'],
  shi: ['是', '十', '时', '事', '师', '识'],
  shou: ['手', '受', '收', '首', '瘦', '售'],
  shu: ['书', '树', '数', '舒', '叔', '熟'],
  shui: ['水', '睡', '谁', '税', '帅'],
  shuo: ['说', '硕', '烁', '朔'],
  si: ['四', '思', '死', '丝', '司', '私'],
  song: ['松', '送', '宋', '诵', '耸', '颂'],
  su: ['诉', '素', '速', '宿', '俗', '苏'],
  sui: ['岁', '虽', '随', '碎', '遂', '穗'],
  suo: ['所', '锁', '缩', '索', '梭'],
  ta: ['他', '她', '它', '塔', '踏', '塌'],
  tai: ['太', '台', '抬', '态', '泰', '胎'],
  teng: ['疼', '腾', '藤', '誊'],
  ti: ['题', '体', '踢', '提', '替', '梯'],
  tian: ['天', '甜', '田', '填', '添'],
  tiao: ['条', '跳', '挑', '调', '贴'],
  ting: ['听', '停', '厅', '挺', '庭', '亭'],
  tong: ['同', '通', '痛', '童', '统', '铜'],
  tou: ['头', '偷', '投', '透', '骰'],
  wai: ['外', '歪', '崴'],
  wan: ['晚', '玩', '完', '万', '碗', '弯'],
  wang: ['网', '王', '往', '忘', '望', '旺'],
  wei: ['为', '位', '喂', '味', '卫', '微'],
  wen: ['问', '文', '温', '闻', '稳', '吻'],
  wo: ['我', '握', '卧', '窝', '沃'],
  wu: ['五', '午', '舞', '物', '无', '屋'],
  xi: ['西', '洗', '喜', '习', '息', '细'],
  xia: ['下', '夏', '吓', '狭', '虾', '瞎'],
  xian: ['先', '现', '线', '显', '限', '鲜'],
  xiang: ['想', '向', '像', '香', '箱', '响'],
  xiao: ['小', '笑', '校', '消', '效', '晓'],
  xie: ['写', '些', '谢', '鞋', '斜', '协'],
  xin: ['新', '心', '信', '辛', '欣', '薪'],
  xing: ['星', '行', '姓', '兴', '形', '醒'],
  xiu: ['休', '修', '秀', '袖', '绣', '羞'],
  xue: ['学', '雪', '血', '靴', '穴'],
  yan: ['眼', '颜', '演', '言', '严', '烟'],
  yang: ['样', '阳', '羊', '养', '洋', '扬'],
  yao: ['要', '药', '咬', '摇', '腰', '遥'],
  ye: ['也', '爷', '夜', '业', '叶', '页'],
  yi: ['一', '以', '已', '意', '医', '衣'],
  yin: ['因', '阴', '音', '银', '引', '印'],
  ying: ['影', '应', '英', '迎', '硬', '赢'],
  yong: ['用', '泳', '永', '勇', '拥', '庸'],
  you: ['有', '友', '右', '游', '又', '油'],
  yu: ['雨', '鱼', '语', '与', '遇', '预'],
  yuan: ['远', '元', '院', '员', '圆', '愿'],
  yue: ['月', '越', '约', '乐', '阅', '跃'],
  yun: ['运', '云', '允', '匀', '晕', '韵'],
  zai: ['在', '再', '载', '栽', '灾', '宰'],
  zao: ['早', '造', '澡', '枣', '糟', '噪'],
  zen: ['怎'],
  zhan: ['站', '占', '展', '战', '粘', '斩'],
  zhang: ['张', '长', '丈', '账', '掌', '涨'],
  zhao: ['找', '照', '着', '招', '朝', '召'],
  zhe: ['这', '着', '折', '者', '哲', '遮'],
  zhen: ['真', '针', '阵', '珍', '振', '镇'],
  zheng: ['正', '整', '证', '政', '争', '挣'],
  zhi: ['只', '知', '纸', '支', '指', '直'],
  zhong: ['中', '钟', '重', '种', '终', '众'],
  zhou: ['周', '洲', '粥', '轴', '舟', '昼'],
  zhu: ['住', '主', '助', '祝', '猪', '煮'],
  zhun: ['准', '谆', '肫', '窀', '埻'],
  zhuo: ['桌', '捉', '着', '卓', '浊', '琢'],
  zi: ['字', '子', '自', '紫', '资', '姿'],
  zou: ['走', '奏', '揍', '邹'],
  zu: ['足', '租', '组', '祖', '族', '阻'],
  zui: ['嘴', '最', '醉', '罪', '咀'],
  zuo: ['做', '坐', '作', '左', '座', '昨'],
};

let cachedLookup: Map<string, string[]> | null = null;

function buildPinyinLookup(): Map<string, string[]> {
  if (cachedLookup) return cachedLookup;
  const map = new Map<string, string[]>();

  const addChar = (syl: string, ch: string) => {
    if (!syl || !ch || ch.length !== 1 || !HANZI_REGEX.test(ch)) return;
    const list = map.get(syl) || [];
    if (!list.includes(ch)) {
      list.push(ch);
      map.set(syl, list);
    }
  };

  // Seed curated bank first (ensures authentic frequency & 5–6 realistic homophones)
  for (const [syl, chars] of Object.entries(CURATED_PINYIN_CANDIDATES)) {
    for (const ch of chars) addChar(syl, ch);
  }

  // Enrich with all single-character entries from HSK 1 + HSK 2 vocab & 100 handwriting chars
  for (const item of [...RAW_VOCAB, ...HSK2_VOCAB]) {
    const hanziParts = item.hanzi.split('/').map((s) => s.trim());
    const pyParts = item.pinyin.split('/').map((s) => s.trim());
    hanziParts.forEach((h, i) => {
      if (h.length === 1 && HANZI_REGEX.test(h)) {
        const py = pyParts[i] || pyParts[0] || '';
        const syl = stripTones(py);
        addChar(syl, h);
      }
    });
  }

  for (const entry of HSK_HANDWRITING_100) {
    const syl = stripTones(entry.pinyin.split('/')[0] || '');
    addChar(syl, entry.char);
  }

  cachedLookup = map;
  return map;
}

function stableHash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

const PAGE_SIZE = 6;

export const PinyinCharInput: React.FC<PinyinCharInputProps> = ({
  value,
  onChange,
  onSubmit,
  disabled = false,
  questionId,
  submitLabel,
  lang,
  savedDraftChar,
}) => {
  const [page, setPage] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const trimmed = value.trim();
  const hasHanzi = HANZI_REGEX.test(trimmed);
  const latinQuery = useMemo(() => {
    if (!trimmed || hasHanzi) return '';
    return trimmed
      .toLowerCase()
      .replace(/ü/g, 'v')
      .replace(/[^a-z]/g, '');
  }, [trimmed, hasHanzi]);

  const candidates = useMemo(() => {
    if (!latinQuery) return [];
    const lookup = buildPinyinLookup();
    const exact = lookup.get(latinQuery) || [];
    const out: string[] = [];
    const pushUnique = (ch: string) => {
      if (!out.includes(ch)) out.push(ch);
    };

    // Deterministic rotation on exact matches so position never leaks the exam answer
    if (exact.length > 1) {
      const shift = stableHash(`${questionId}_${latinQuery}`) % Math.min(exact.length, PAGE_SIZE);
      const head = exact.slice(0, Math.min(exact.length, PAGE_SIZE));
      const rotated = [...head.slice(shift), ...head.slice(0, shift)];
      rotated.forEach(pushUnique);
      exact.slice(PAGE_SIZE).forEach(pushUnique);
    } else {
      exact.forEach(pushUnique);
    }

    // Prefix completions when the learner is mid-syllable (e.g. "de", "zh", "sh")
    if (out.length < PAGE_SIZE && latinQuery.length >= 1) {
      const prefixKeys = Array.from(lookup.keys())
        .filter((k) => k.startsWith(latinQuery) && k !== latinQuery)
        .sort((a, b) => a.length - b.length || a.localeCompare(b));
      for (const k of prefixKeys) {
        const list = lookup.get(k) || [];
        for (const ch of list) {
          pushUnique(ch);
          if (out.length >= 18) break;
        }
        if (out.length >= 18) break;
      }
    }

    return out;
  }, [latinQuery, questionId]);

  const totalPages = Math.max(1, Math.ceil(candidates.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages - 1);
  const visibleCandidates = candidates.slice(
    safePage * PAGE_SIZE,
    safePage * PAGE_SIZE + PAGE_SIZE
  );

  const pickCandidate = (ch: string) => {
    if (disabled) return;
    onChange(ch);
    setPage(0);
    window.setTimeout(() => inputRef.current?.focus(), 0);
  };

  const handleInputChange = (nextVal: string) => {
    setPage(0);
    // Keep either a single committed Hanzi or up to 8 latin letters for Pinyin entry
    if (HANZI_REGEX.test(nextVal)) {
      const hanziChars = Array.from(nextVal).filter((c) => HANZI_REGEX.test(c));
      onChange(hanziChars.slice(-1).join(''));
    } else {
      onChange(nextVal.slice(0, 8));
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (disabled) return;
    if (visibleCandidates.length > 0 && latinQuery) {
      const digit = Number(e.key);
      if (digit >= 1 && digit <= visibleCandidates.length) {
        e.preventDefault();
        pickCandidate(visibleCandidates[digit - 1]);
        return;
      }
      if (e.key === ' ' && visibleCandidates.length > 0) {
        e.preventDefault();
        pickCandidate(visibleCandidates[0]);
        return;
      }
      if ((e.key === '=' || e.key === 'ArrowRight') && safePage < totalPages - 1) {
        e.preventDefault();
        setPage((p) => Math.min(totalPages - 1, p + 1));
        return;
      }
      if ((e.key === '-' || e.key === 'ArrowLeft') && safePage > 0) {
        e.preventDefault();
        setPage((p) => Math.max(0, p - 1));
        return;
      }
    }
  };

  const canSubmit = !disabled && hasHanzi;

  return (
    <div className="flex flex-col items-center gap-3 pt-1 w-full">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (canSubmit) {
            onSubmit(trimmed);
          } else if (visibleCandidates.length > 0 && latinQuery) {
            // Pressing Enter while still typing Pinyin selects candidate #1 for smooth IME flow
            pickCandidate(visibleCandidates[0]);
          }
        }}
        className="flex flex-wrap items-center justify-center gap-2.5 w-full"
      >
        <div className="relative flex items-center">
          <input
            ref={inputRef}
            type="text"
            value={value}
            disabled={disabled}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            onChange={(e) => handleInputChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={lang === 'en' ? 'pinyin / 汉字' : 'pinyin / 汉字'}
            aria-label={
              lang === 'en'
                ? 'Type Pinyin without tones or Chinese character'
                : 'Digita il Pinyin senza toni o il carattere cinese'
            }
            className={`h-14 w-44 rounded-[4px] border border-[var(--border-strong)] bg-[var(--paper-card)] px-3 pr-9 text-center font-semibold text-[var(--ink)] placeholder:text-[15px] placeholder:font-normal placeholder:text-[var(--muted-light)] focus:border-[var(--hsk-red)] focus:outline-none disabled:opacity-70 ${
              hasHanzi ? 'font-chinese text-3xl' : 'text-lg tracking-wide'
            }`}
          />
          {value && !disabled && (
            <button
              type="button"
              onClick={() => {
                onChange('');
                setPage(0);
                inputRef.current?.focus();
              }}
              aria-label={lang === 'en' ? 'Clear input' : 'Cancella testo'}
              className="absolute right-2 p-1 text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
            >
              <Delete size={16} strokeWidth={1.6} />
            </button>
          )}
        </div>

        <button
          type="submit"
          disabled={!canSubmit}
          className="min-h-[56px] rounded-[4px] bg-[var(--hsk-red)] px-5 text-sm font-semibold text-[#FAF7F1] transition hover:bg-[var(--hsk-red-dark)] disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
        >
          {submitLabel}
        </button>
      </form>

      {/* Integrated Pinyin IME Candidate Bar */}
      {!disabled && latinQuery && (
        <div className="w-full max-w-md rounded-[4px] border border-[var(--border)] bg-[var(--card-white)] px-3 py-2.5">
          <div className="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-[var(--border)]/70">
            <div className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[var(--muted)]">
              <Keyboard size={14} strokeWidth={1.6} />
              <span className="font-mono text-[var(--ink)]">{latinQuery}</span>
              <span>
                {visibleCandidates.length > 0
                  ? lang === 'en'
                    ? '· pick 1–6 or tap'
                    : '· premi 1–6 o tocca'
                  : lang === 'en'
                  ? '· no exact syllable'
                  : '· nessuna sillaba trovata'}
              </span>
            </div>
            {totalPages > 1 && (
              <div className="inline-flex items-center gap-1">
                <button
                  type="button"
                  disabled={safePage === 0}
                  onClick={() => setPage((p) => Math.max(0, p - 1))}
                  className="p-1 rounded-[4px] border border-[var(--border)] text-[var(--ink)] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                  aria-label={lang === 'en' ? 'Previous candidates' : 'Candidati precedenti'}
                >
                  <ChevronLeft size={14} strokeWidth={1.6} />
                </button>
                <span className="text-[11px] font-semibold text-[var(--muted)] tabular-nums px-1">
                  {safePage + 1}/{totalPages}
                </span>
                <button
                  type="button"
                  disabled={safePage >= totalPages - 1}
                  onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                  className="p-1 rounded-[4px] border border-[var(--border)] text-[var(--ink)] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                  aria-label={lang === 'en' ? 'Next candidates' : 'Candidati successivi'}
                >
                  <ChevronRight size={14} strokeWidth={1.6} />
                </button>
              </div>
            )}
          </div>

          {visibleCandidates.length > 0 ? (
            <div className="grid grid-cols-6 gap-1.5">
              {visibleCandidates.map((ch, idx) => (
                <button
                  key={`${ch}_${idx}`}
                  type="button"
                  onClick={() => pickCandidate(ch)}
                  className="flex flex-col items-center justify-center min-h-[48px] rounded-[4px] border border-[var(--border)] bg-[var(--paper-card)] hover:border-[var(--hsk-red)] hover:bg-[#FAF7F1] transition-colors cursor-pointer"
                >
                  <span className="text-[10px] font-semibold text-[var(--muted)] leading-none mb-0.5 tabular-nums">
                    {idx + 1}
                  </span>
                  <span className="font-chinese text-[22px] font-semibold text-[var(--ink)] leading-tight">
                    {ch}
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <p className="text-[12px] text-[var(--muted)] text-center py-1">
              {lang === 'en'
                ? 'Type standard Pinyin without tone marks (use "v" for ü, e.g. "lv").'
                : 'Scrivi il Pinyin senza accenti tonali (usa "v" per ü, es. "lv").'}
            </p>
          )}
        </div>
      )}

      {/* Subtle helper note when idle */}
      {!disabled && !latinQuery && !hasHanzi && (
        <div className="inline-flex items-center gap-1.5 text-[12px] text-[var(--muted)]">
          <Keyboard size={13} strokeWidth={1.6} />
          <span>
            {lang === 'en'
              ? 'Built-in Pinyin keyboard: type e.g. "deng" without tones, or type Hanzi directly.'
              : 'Tastiera Pinyin integrata: scrivi es. "deng" senza toni oppure inserisci direttamente il carattere.'}
          </span>
        </div>
      )}

      {savedDraftChar && (
        <div className="text-xs font-semibold text-[var(--ink)]">
          {lang === 'en' ? 'Saved:' : 'Risposta salvata:'}{' '}
          <span className="font-chinese text-base">{savedDraftChar}</span>
        </div>
      )}
    </div>
  );
};
