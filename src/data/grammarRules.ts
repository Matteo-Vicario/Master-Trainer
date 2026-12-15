import type { GrammarRuleCard } from '../types';

export const GRAMMAR_RULES: GrammarRuleCard[] = [
  {
    id: 'gr1',
    title: '1. Ordine Base della Frase (S + T + L + V + O)',
    pattern: 'Soggetto + Tempo + zài (在) Luogo + Verbo + Oggetto',
    summary:
      'In cinese il tempo e il luogo in cui si svolge un’azione si collocano sempre PRIMA del verbo, mai alla fine della frase come in italiano.',
    watchOut:
      'Errore tipico: mettere "zài jiā lǐ (在家里)" o "jīntiān (今天)" alla fine della frase.',
    examples: [
      {
        zh: '我明天在学校学习汉语。',
        py: 'Wǒ míngtiān zài xuéxiào xuéxí Hànyǔ.',
        it: 'Domani studio cinese a scuola.',
      },
      {
        zh: '晚上爸爸在厨房做饭。',
        py: 'Wǎnshang bàba zài chúfáng zuò fàn.',
        it: 'La sera papà cucina in cucina.',
      },
    ],
  },
  {
    id: 'gr2',
    title: '2. Negazione: bù (不) vs méi / méiyǒu (没 / 没有)',
    pattern: 'bù (不) + presente/futuro/abitudini/aggettivi  |  méi (没) + passato e yǒu (有)',
    summary:
      'Usa bù (不) per negare stati presenti, intenzioni future, abitudini e aggettivi — es. bù máng (不忙), bú qù (不去). Usa méi / méiyǒu (没 / 没有) per negare azioni passate e SEMPRE con il verbo avere yǒu (有).',
    watchOut:
      'Mai scrivere "bù yǒu (不有)" o "wǒ zuótiān bú qù (我昨天不去)": si dice "méiyǒu (没有)" e "wǒ zuótiān méi qù (我昨天没去)".',
    examples: [
      {
        zh: '我明天不去公司，今天也没去。',
        py: 'Wǒ míngtiān bú qù gōngsī, jīntiān yě méi qù.',
        it: 'Domani non vado in azienda e non ci sono andato nemmeno oggi.',
      },
      {
        zh: '家里没有牛奶了。',
        py: 'Jiā lǐ méiyǒu niúnǎi le.',
        it: 'In casa non c’è più latte.',
      },
    ],
  },
  {
    id: 'gr3',
    title: '3. Quando usare èr (二) e quando liǎng (两)',
    pattern: 'liǎng (两) + Classificatore  |  èr (二) per contare, date e ordinali',
    summary:
      'Davanti a qualsiasi classificatore — es. liǎng gè (两个), liǎng běn (两本) — e per dire "le due" liǎng diǎn (两点) si usa liǎng (两). Per contare yī, èr, sān (一、二、三), nei numeri composti shí’èr / èrshí (十二 / 二十) e negli ordinali dì-èr / èr yuè (第二 / 二月) si usa èr (二).',
    watchOut:
      'Attenzione: si dice "liǎng gè píngguǒ (两个苹果)" e "liǎng diǎn bàn (两点半)", mai con èr (二).',
    examples: [
      {
        zh: '下午两点我买了两本书。',
        py: 'Xiàwǔ liǎng diǎn wǒ mǎi le liǎng běn shū.',
        it: 'Alle due del pomeriggio ho comprato due libri.',
      },
      {
        zh: '今天是二月十二号。',
        py: 'Jīntiān shì èr yuè shí’èr hào.',
        it: 'Oggi è il 12 febbraio.',
      },
    ],
  },
  {
    id: 'gr4',
    title: '4. Frasi con Aggettivi (Mai usare shì 是!)',
    pattern: 'Soggetto + hěn (很) / fēicháng (非常) / tài...le (太...了) + Aggettivo',
    summary:
      'In cinese gli aggettivi funzionano già da predicati. Non collegarli con shì (是): inserisci un avverbio di grado come hěn (很, neutro), fēicháng (非常, molto) o tài...le (太...了, troppo).',
    watchOut:
      'Errore tipico: tradurre "Sono molto occupato" con "wǒ shì hěn máng (我是很忙)". Corretto: "wǒ hěn máng (我很忙)".',
    examples: [
      {
        zh: '今天的天气非常好。',
        py: 'Jīntiān de tiānqì fēicháng hǎo.',
        it: 'Oggi il tempo è davvero bello.',
      },
      {
        zh: '这件衣服不贵，很好看。',
        py: 'Zhè jiàn yīfu bú guì, hěn hǎokàn.',
        it: 'Questo vestito non è caro, è molto bello.',
      },
    ],
  },
  {
    id: 'gr5',
    title: '5. Classificatori Essenziali HSK 1',
    pattern: 'Numero / zhè (这) / nà (那) + Classificatore + Sostantivo',
    summary:
      'Tra un numero (o dimostrativo) e un nome serve sempre il classificatore: gè (个, generico), běn (本, libri), jiàn (件, vestiti), bēi (杯, bevande), zhī (只, piccoli animali), kǒu (口, familiari).',
    watchOut:
      'Ricorda: shū (书, libro) vuole běn (本), yīfu (衣服, vestito) vuole jiàn (件), māo/gǒu (猫/狗) vogliono zhī (只).',
    examples: [
      {
        zh: '我家有四口人，还有一只小猫。',
        py: 'Wǒ jiā yǒu sì kǒu rén, hái yǒu yì zhī xiǎo māo.',
        it: 'Nella mia famiglia ci sono quattro persone e anche un gattino.',
      },
      {
        zh: '请给我一杯热茶和两个面包。',
        py: 'Qǐng gěi wǒ yì bēi rè chá hé liǎng gè miànbāo.',
        it: 'Mi dia una tazza di tè caldo e due panini.',
      },
    ],
  },
  {
    id: 'gr6',
    title: '6. La Particella le (了): Cambiamento e Azione Compiuta',
    pattern: 'Verbo + le (了) + Oggetto  |  Frase + le (了, nuova situazione)',
    summary:
      'Dopo il verbo indica un’azione completata; a fine frase segnala un cambiamento di stato ("ha iniziato a piovere", "non c’è più", "è diventato...").',
    watchOut:
      'Quando neghi un evento passato con méi (没), la particella le (了) scompare: "wǒ méi mǎi (我没买)".',
    examples: [
      {
        zh: '外边下雨了，快回家吧。',
        py: 'Wàibian xiàyǔ le, kuài huí jiā ba.',
        it: 'Fuori ha iniziato a piovere, torniamo subito a casa.',
      },
      {
        zh: '我昨天买了一部新手机。',
        py: 'Wǒ zuótiān mǎi le yí bù xīn shǒujī.',
        it: 'Ieri ho comprato un cellulare nuovo.',
      },
    ],
  },
  {
    id: 'gr7',
    title: '7. yǒudiǎnr (有点儿) vs yìdiǎnr (一点儿)',
    pattern: 'yǒudiǎnr (有点儿) + Aggettivo  |  Verbo / Aggettivo + yìdiǎnr (一点儿)',
    summary:
      'yǒudiǎnr (有点儿) va PRIMA di un aggettivo ed esprime spesso una sensazione leggermente fastidiosa (un po’ freddo, un po’ caro). yìdiǎnr (一点儿) va DOPO un verbo o un aggettivo comparativo.',
    watchOut:
      'Non invertire: "yǒudiǎnr lěng (有点儿冷)" = un po’ freddo; "piányi yìdiǎnr (便宜一点儿)" = un po’ più economico.',
    examples: [
      {
        zh: '房间里有点儿冷。',
        py: 'Fángjiān lǐ yǒudiǎnr lěng.',
        it: 'Nella stanza fa un po’ freddo.',
      },
      {
        zh: '你可以喝一点儿热水。',
        py: 'Nǐ kěyǐ hē yìdiǎnr rè shuǐ.',
        it: 'Puoi bere un po’ di acqua calda.',
      },
    ],
  },
  {
    id: 'gr8',
    title: '8. Particelle Finali: ma (吗), ne (呢), ba (吧)',
    pattern: 'ma (吗, sì/no)  |  ne (呢, e tu? / in corso)  |  ba (吧, proposta)',
    summary:
      'ma (吗) trasforma una frase affermativa in domanda chiusa; ne (呢) rimanda la domanda o accompagna zài...ne (在...呢); ba (吧) esprime un invito cortese o una richiesta di conferma.',
    watchOut:
      'Non usare mai ma (吗) se nella frase c’è già una parola interrogativa come shénme (什么), shéi (谁), nǎr (哪儿) o jǐ (几).',
    examples: [
      {
        zh: '我很好，你呢？',
        py: 'Wǒ hěn hǎo, nǐ ne?',
        it: 'Io sto bene, e tu?',
      },
      {
        zh: '我们坐地铁去吧！',
        py: 'Wǒmen zuò dìtiě qù ba!',
        it: 'Andiamoci in metropolitana, dai!',
      },
    ],
  },
];
