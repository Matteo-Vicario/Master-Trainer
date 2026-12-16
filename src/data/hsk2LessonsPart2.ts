import type { LessonUnit } from '../types';

export const HSK2_LESSONS_PART2: LessonUnit[] = [
  // LESSON 9: CONTINUOUS STATE WITH 着
  {
    id: 'hsk2_l09',
    number: 9,
    moduleId: 'hsk2_mod3',
    sceneId: 'open_door',
    titleIt: 'Stato Continuo e Scena Statica: 着',
    titleEn: 'Continuous State & Static Scenes: 着',
    subtitleIt: 'Descrivere cosa indossa qualcuno, se la porta è aperta o cosa c’è sul tavolo.',
    subtitleEn: 'Describing what someone is wearing, whether a door is open, or what is on a table.',
    keyPhrase: {
      zh: '教室的门开着，她穿着一件红衣服。',
      py: 'Jiàoshì de mén kāi zhe, tā chuān zhe yí jiàn hóng yīfu.',
      it: 'La porta dell’aula è aperta e lei indossa un vestito rosso.',
      en: 'The classroom door is open, and she is wearing red clothes.',
    },
    objectivesIt: [
      'Usare Verbo + 着 per descrivere uno stato che perdura (开着, 穿着, 拿着)',
      'Descrivere cosa si trova in un luogo con Luogo + Verbo + 着 + Oggetto',
      'Capire la differenza tra 正在穿 (si sta vestendo ora) e 穿着 (ha addosso)',
    ],
    objectivesEn: [
      'Use Verb + 着 for an ongoing state (开着, 穿着, 拿着)',
      'Describe static scenes with Location + Verb + 着 + Object',
      'Contrast 正在穿 (putting on right now) vs 穿着 (wearing)',
    ],
    grammarPoints: [
      {
        id: 'hsk2_l09_g1',
        titleIt: 'Verbo + 着 (stato che continua)',
        titleEn: 'Verb + 着 (Sustained State)',
        formulaIt: 'Soggetto + Verbo + 着 (+ Oggetto)',
        formulaEn: 'Subject + Verb + 着 (+ Object)',
        explanationIt:
          'Mentre 正在 descrive un movimento in corso, 着 (zhe) fotografa lo stato risultante che resta fermo nel tempo: 穿着 (indossare), 坐着 (essere seduto), 开着 (essere aperto), 拿着 (tenere in mano).',
        explanationEn:
          'While 正在 shows an active motion, 着 captures a sustained state: 穿着 (wearing), 坐着 (seated), 开着 (open), 拿着 (holding).',
        blocks: [
          { role: 'subject', zh: '门', py: 'mén', labelIt: 'Soggetto', labelEn: 'Subject' },
          { role: 'verb', zh: '开', py: 'kāi', labelIt: 'Verbo', labelEn: 'Verb' },
          { role: 'particle', zh: '着', py: 'zhe', labelIt: 'Stato', labelEn: 'State' },
          { role: 'particle', zh: '呢', py: 'ne', labelIt: 'Sfumatura', labelEn: 'Emphasis' },
        ],
        examples: [
          {
            zh: '那个笑着的女孩是我妹妹。',
            py: 'Nàge xiào zhe de nǚhái shì wǒ mèimei.',
            it: 'Quella ragazza sorridente è mia sorella minore.',
            en: 'That smiling girl is my younger sister.',
          },
          {
            zh: '桌子上放着两杯咖啡和一本书。',
            py: 'Zhuōzi shang fàng zhe liǎng bēi kāfēi hé yì běn shū.',
            it: 'Sul tavolo ci sono posate due tazze di caffè e un libro.',
            en: 'Two cups of coffee and a book are resting on the table.',
          },
        ],
      },
      {
        id: 'hsk2_l09_g2',
        titleIt: 'Due azioni insieme: Verbo1 + 着 + Verbo2',
        titleEn: 'Companion Action: Verb1 + 着 + Verb2',
        formulaIt: 'Soggetto + Verbo1 + 着 + Verbo2',
        formulaEn: 'Subject + Verb1 + 着 + Verb2',
        explanationIt:
          'Usando 着 sul primo verbo spieghi il modo in cui svolgi la seconda azione: 笑着说 (dire sorridendo), 坐着看书 (leggere seduto).',
        explanationEn:
          'Adding 着 to the first verb shows the manner of the second action: 笑着说 (say while smiling), 坐着看书 (read sitting down).',
        blocks: [
          { role: 'subject', zh: '老师', py: 'lǎoshī', labelIt: 'Soggetto', labelEn: 'Subject' },
          { role: 'verb', zh: '笑着', py: 'xiào zhe', labelIt: 'Modo', labelEn: 'Manner' },
          { role: 'verb', zh: '说', py: 'shuō', labelIt: 'Azione', labelEn: 'Main Verb' },
        ],
        examples: [
          {
            zh: '他手里拿着一张地图。',
            py: 'Tā shǒulǐ ná zhe yì zhāng dìtú.',
            it: 'Tiene in mano una mappa.',
            en: 'He is holding a map in his hand.',
          },
        ],
      },
    ],
    mistakeAlert: {
      titleIt: 'Indossare un vestito già addosso: 穿着, non 正在穿!',
      titleEn: 'Already wearing clothes: 穿着, not 正在穿!',
      wrongZh: '今天她正在穿黑衣服。',
      wrongPy: 'Jīntiān tā zhèngzài chuān hēi yīfu.',
      rightZh: '今天她穿着黑衣服。',
      rightPy: 'Jīntiān tā chuān zhe hēi yīfu.',
      whyIt:
        '正在穿 significa che si sta infilando la maglia in questo preciso istante; 穿着 significa che ce l’ha addosso oggi.',
      whyEn:
        '正在穿 means actively putting clothes on right now; 穿着 means wearing them.',
    },
    vocab: [
      { zh: '着', py: 'zhe', it: 'particella di stato continuo', en: 'continuous state particle' },
      { zh: '穿', py: 'chuān', it: 'indossare', en: 'to wear' },
      { zh: '拿', py: 'ná', it: 'tenere in mano, prendere', en: 'to hold, to take' },
      { zh: '放', py: 'fàng', it: 'mettere, posare', en: 'to put, to place' },
      { zh: '笑', py: 'xiào', it: 'ridere, sorridere', en: 'to smile, to laugh' },
      { zh: '红', py: 'hóng', it: 'rosso', en: 'red' },
      { zh: '黑', py: 'hēi', it: 'nero', en: 'black' },
      { zh: '件', py: 'jiàn', it: 'classificatore per abiti', en: 'measure word for clothes' },
    ],
    dialogueTitleIt: 'Riconoscere un’amica',
    dialogueTitleEn: 'Spotting a Friend',
    dialogue: [
      {
        speaker: 'm',
        nameZh: '大卫',
        namePy: 'Dàwèi',
        zh: '你看，前面那个穿着红衣服的女孩是谁？',
        py: 'Nǐ kàn, qiánmiàn nàge chuān zhe hóng yīfu de nǚhái shì shéi?',
        it: 'Guarda, chi è quella ragazza davanti che indossa il vestito rosso?',
        en: 'Look, who is that girl ahead wearing red?',
      },
      {
        speaker: 'f',
        nameZh: '小丽',
        namePy: 'Xiǎolì',
        zh: '手里拿着咖啡的那个吗？她是我们新来的同事。',
        py: 'Shǒulǐ ná zhe kāfēi de nàge ma? Tā shì wǒmen xīn lái de tóngshì.',
        it: 'Quella che tiene in mano il caffè? È la nostra nuova collega.',
        en: 'The one holding coffee? She’s our new colleague.',
      },
    ],
    cultureTitleIt: 'Il colore rosso (红) nella cultura cinese',
    cultureTitleEn: 'The Color Red (红) in Chinese Culture',
    cultureBodyIt:
      'Il rosso simboleggia fortuna, gioia e prosperità: si usa nei matrimoni, nelle buste augurali del Capodanno (红包, hóngbāo) e nelle feste tradizionali.',
    cultureBodyEn:
      'Red symbolizes luck, joy, and prosperity, featuring prominently at weddings and in New Year red envelopes (红包).',
    quiz: [
      {
        id: 'hsk2_l09_q1',
        promptIt: 'Come si dice “La finestra è aperta” (stato)?',
        promptEn: 'How do you say “The window is open” (state)?',
        options: [
          { zh: '窗户开着。', py: 'Chuānghu kāi zhe.' },
          { zh: '窗户开过。', py: 'Chuānghu kāi guo.' },
          { zh: '窗户开得。', py: 'Chuānghu kāi de.' },
        ],
        correctIndex: 0,
        explanationIt: '开着 fotografa lo stato “essere aperto”.',
        explanationEn: '开着 captures the ongoing state of being open.',
      },
      {
        id: 'hsk2_l09_q2',
        promptIt: 'Cosa descrive 桌子上放着一本书?',
        promptEn: 'What does 桌子上放着一本书 describe?',
        options: [
          { zh: 'C’è un libro posato sul tavolo', py: '', it: 'C’è un libro posato sul tavolo', en: 'A book is sitting on the table' },
          { zh: 'Il tavolo sta leggendo un libro', py: '', it: 'Il tavolo sta leggendo un libro', en: 'The table is reading a book' },
          { zh: 'Ho tolto il libro dal tavolo', py: '', it: 'Ho tolto il libro dal tavolo', en: 'I removed the book from the table' },
        ],
        correctIndex: 0,
        explanationIt: 'Luogo + Verbo + 着 + Oggetto descrive l’esistenza statica di qualcosa in un posto.',
        explanationEn: 'Location + Verb + 着 + Object describes static existence.',
      },
      {
        id: 'hsk2_l09_q3',
        promptIt: 'Quale frase significa “Disse sorridendo”?',
        promptEn: 'Which sentence means “Said while smiling”?',
        options: [
          { zh: '他笑了说。', py: 'Tā xiào le shuō.' },
          { zh: '他笑着说。', py: 'Tā xiào zhe shuō.' },
          { zh: '他笑过说。', py: 'Tā xiào guo shuō.' },
        ],
        correctIndex: 1,
        explanationIt: 'Verbo1 + 着 + Verbo2 esprime il modo concomitante (笑着说).',
        explanationEn: 'Verb1 + 着 + Verb2 expresses accompanying manner (笑着说).',
      },
    ],
  },

  // LESSON 10: DIRECTIONAL COMPLEMENT (来 / 去)
  {
    id: 'hsk2_l10',
    number: 10,
    moduleId: 'hsk2_mod4',
    sceneId: 'moving_house',
    titleIt: 'Direzione del Movimento: 来 e 去',
    titleEn: 'Directional Complements: 来 and 去',
    subtitleIt: 'Indicare se un movimento si avvicina a chi parla (来) o si allontana (去).',
    subtitleEn: 'Showing whether movement goes toward the speaker (来) or away (去).',
    keyPhrase: {
      zh: '快进来吧，外面太冷了！',
      py: 'Kuài jìnlái ba, wàimiàn tài lěng le!',
      it: 'Entra subito (verso di me), fuori fa troppo freddo!',
      en: 'Come inside quickly; it’s too cold outside!',
    },
    objectivesIt: [
      'Combinare i verbi di movimento (进, 出, 上, 下, 回, 过) con 来 e 去',
      'Scegliere 来 (verso chi parla) vs 去 (lontano da chi parla)',
      'Inserire i nomi di luogo sempre PRIMA di 来/去 (回家来, 进教室去)',
    ],
    objectivesEn: [
      'Combine motion verbs (进, 出, 上, 下, 回, 过) with 来 and 去',
      'Choose 来 (toward speaker) vs 去 (away from speaker)',
      'Always place location nouns BEFORE 来/去 (进教室去)',
    ],
    grammarPoints: [
      {
        id: 'hsk2_l10_g1',
        titleIt: 'La bussola di chi parla: 来 vs 去',
        titleEn: 'The Speaker’s Compass: 来 vs 去',
        formulaIt: 'Verbo di direzione (上/下/进/出/回/过) + 来 (verso di me) / 去 (via da me)',
        formulaEn: 'Direction Verb (上/下/进/出/回/过) + 来 (toward me) / 去 (away from me)',
        explanationIt:
          'Se sei al secondo piano e chiami un amico al piano terra dici 上来 (sali verso di me). Se sei al piano terra e gli dici di salire al secondo piano dici 上去 (sali lontano da me). Lo stesso vale per 进来/进去, 出来/出去, 回来/回去.',
        explanationEn:
          'If you are upstairs calling a friend up, say 上来. If you are downstairs telling them to go upstairs, say 上去. Same for 进来/进去, 出来/出去, 回来/回去.',
        blocks: [
          { role: 'subject', zh: '我', py: 'wǒ', labelIt: 'Soggetto', labelEn: 'Subject' },
          { role: 'verb', zh: '下', py: 'xià', labelIt: 'Scendere', labelEn: 'Down' },
          { role: 'object', zh: '楼', py: 'lóu', labelIt: 'Luogo', labelEn: 'Location' },
          { role: 'modifier', zh: '去', py: 'qù', labelIt: 'Lontano da me', labelEn: 'Away' },
          { role: 'verb', zh: '买水', py: 'mǎi shuǐ', labelIt: 'Scopo', labelEn: 'Purpose' },
        ],
        examples: [
          {
            zh: '请进来坐吧！',
            py: 'Qǐng jìnlái zuò ba!',
            it: 'Prego, entra pure e siediti!',
            en: 'Please come in and have a seat!',
          },
          {
            zh: '他刚刚走出教室去了。',
            py: 'Tā gānggāng zǒu chū jiàoshì qù le.',
            it: 'È appena uscito dall’aula.',
            en: 'He just walked out of the classroom.',
          },
        ],
      },
    ],
    mistakeAlert: {
      titleIt: 'Il luogo va SEMPRE in mezzo (prima di 来/去)!',
      titleEn: 'Location ALWAYS goes before 来/去!',
      wrongZh: '他回来了家。',
      wrongPy: 'Tā huílái le jiā.',
      rightZh: '他回家来了。',
      rightPy: 'Tā huí jiā lái le.',
      whyIt:
        'Con i luoghi (家, 教室, 楼) non si mette mai il luogo dopo 来/去: va incastrato in mezzo (回家来, 进教室去, 上楼来).',
      whyEn:
        'Location nouns always go between the motion verb and 来/去 (回家来, 进教室去, 上楼来).',
    },
    vocab: [
      { zh: '进', py: 'jìn', it: 'entrare', en: 'to enter' },
      { zh: '出', py: 'chū', it: 'uscire', en: 'to exit, go out' },
      { zh: '楼', py: 'lóu', it: 'edificio, piano', en: 'building, floor' },
      { zh: '外面', py: 'wàimiàn', it: 'fuori, esterno', en: 'outside' },
      { zh: '旁边', py: 'pángbiān', it: 'accanto, vicino', en: 'next to, beside' },
      { zh: '拿来', py: 'nálái', it: 'portare qui', en: 'to bring over' },
      { zh: '回来', py: 'huílái', it: 'tornare qui', en: 'to come back' },
      { zh: '过去', py: 'guòqù', it: 'andare là, passato', en: 'to go over; the past' },
    ],
    dialogueTitleIt: 'Sotto casa',
    dialogueTitleEn: 'Downstairs at the Building',
    dialogue: [
      {
        speaker: 'm',
        nameZh: '小王',
        namePy: 'Xiǎo Wáng',
        zh: '我已经到你家楼下了，你下来吧！',
        py: 'Wǒ yǐjīng dào nǐ jiā lóuxià le, nǐ xiàlái ba!',
        it: 'Sono già sotto casa tua, scendi pure!',
        en: 'I’m already downstairs at your building; come on down!',
      },
      {
        speaker: 'f',
        nameZh: '小美',
        namePy: 'Xiǎoměi',
        zh: '好，我马上穿好鞋就下去。',
        py: 'Hǎo, wǒ mǎshàng chuān hǎo xié jiù xiàqù.',
        it: 'Ok, metto subito le scarpe e scendo!',
        en: 'Okay, I’ll put on my shoes and head right down.',
      },
    ],
    cultureTitleIt: 'Contare i piani in Cina',
    cultureTitleEn: 'Floor Numbering in China',
    cultureBodyIt:
      'Attenzione negli ascensori cinesi: il piano terra si chiama 一楼 (1° piano), proprio come negli USA, non “piano zero” come in Italia!',
    cultureBodyEn:
      'In Chinese buildings, the ground floor is 一楼 (1st floor), not floor 0 like in Europe.',
    quiz: [
      {
        id: 'hsk2_l10_q1',
        promptIt: 'Sei DENTRO casa e qualcuno bussa alla porta. Cosa dici?',
        promptEn: 'You are INSIDE your home and someone knocks. What do you say?',
        options: [
          { zh: '请进来！', py: 'Qǐng jìnlái!' },
          { zh: '请进去！', py: 'Qǐng jìnqù!' },
          { zh: '请出来！', py: 'Qǐng chūlái!' },
        ],
        correctIndex: 0,
        explanationIt: 'La persona entra avvicinandosi a te → 进来.',
        explanationEn: 'They are moving inside toward you → 进来.',
      },
      {
        id: 'hsk2_l10_q2',
        promptIt: 'Scegli l’ordine corretto con il luogo 教室 (aula):',
        promptEn: 'Choose the right order with location 教室 (classroom):',
        options: [
          { zh: '他进去了教室。', py: 'Tā jìnqù le jiàoshì.' },
          { zh: '他进教室去了。', py: 'Tā jìn jiàoshì qù le.' },
          { zh: '他教室进去了。', py: 'Tā jiàoshì jìnqù le.' },
        ],
        correctIndex: 1,
        explanationIt: 'Il nome di luogo va sempre tra il verbo (进) e 来/去 (去): 进教室去了.',
        explanationEn: 'Location goes between the direction verb and 来/去: 进教室去了.',
      },
      {
        id: 'hsk2_l10_q3',
        promptIt: 'Un amico è fuori al telefono e dice che sta tornando a casa tua. Quale usa?',
        promptEn: 'A friend is calling from outside saying they are coming back to your place. Which do they use?',
        options: [
          { zh: '我马上回去。', py: 'Wǒ mǎshàng huíqù.' },
          { zh: '我马上上来。', py: 'Wǒ mǎshàng shànglái.' },
          { zh: '我马上出去。', py: 'Wǒ mǎshàng chūqù.' },
        ],
        correctIndex: 0,
        explanationIt: 'Chi parla è lontano da casa e si allontana dalla propria posizione attuale → 回去.',
        explanationEn: 'The speaker is moving away from their current location back home → 回去.',
      },
    ],
  },

  // LESSON 11: BECAUSE/SO & ALTHOUGH/BUT
  {
    id: 'hsk2_l11',
    number: 11,
    moduleId: 'hsk2_mod4',
    sceneId: 'rain_umbrella',
    titleIt: 'Collegare le Idee: 因为…所以… e 虽然…但是…',
    titleEn: 'Connecting Ideas: 因为…所以… and 虽然…但是…',
    subtitleIt: 'Spiegare motivi e contrasti con la sintassi a coppie del cinese.',
    subtitleEn: 'Explaining causes and contrasts using Chinese paired connectors.',
    keyPhrase: {
      zh: '虽然外面下雨了，但是我还是想去跑步。',
      py: 'Suīrán wàimiàn xiàyǔ le, dànshì wǒ háishì xiǎng qù pǎobù.',
      it: 'Anche se fuori piove, voglio comunque andare a correre.',
      en: 'Although it is raining outside, I still want to go jogging.',
    },
    objectivesIt: [
      'Usare insieme 因为 (poiché) e 所以 (quindi) nella stessa frase!',
      'Usare insieme 虽然 (anche se) e 但是 (ma/però) nella stessa frase!',
      'Capire che in cinese le coppie di connettori convivono (al contrario dell’italiano)',
    ],
    objectivesEn: [
      'Pair 因为 (because) with 所以 (so) in the same sentence',
      'Pair 虽然 (although) with 但是 (but) in the same sentence',
      'Embrace paired Chinese connectors (unlike English/Italian)',
    ],
    grammarPoints: [
      {
        id: 'hsk2_l11_g1',
        titleIt: 'Causa ed effetto: 因为…，所以…',
        titleEn: 'Cause and Effect: 因为…，所以…',
        formulaIt: '因为 + Causa ，所以 + Effetto',
        formulaEn: '因为 + Cause, 所以 + Effect',
        explanationIt:
          'In italiano o dici “poiché” o dici “quindi”. In cinese invece è del tutto naturale e consigliatissimo usarli ENTRAMBI insieme!',
        explanationEn:
          'In Chinese, using BOTH 因为 (because) and 所以 (so) together in one sentence is standard and natural.',
        blocks: [
          { role: 'particle', zh: '因为', py: 'yīnwèi', labelIt: 'Poiché', labelEn: 'Because' },
          { role: 'object', zh: '下雨了', py: 'xiàyǔ le', labelIt: 'Causa', labelEn: 'Cause' },
          { role: 'particle', zh: '所以', py: 'suǒyǐ', labelIt: 'Quindi', labelEn: 'So' },
          { role: 'verb', zh: '我们坐地铁去', py: 'wǒmen zuò dìtiě qù', labelIt: 'Effetto', labelEn: 'Effect' },
        ],
        examples: [
          {
            zh: '因为生病了，所以他今天没来上课。',
            py: 'Yīnwèi shēngbìng le, suǒyǐ tā jīntiān méi lái shàngkè.',
            it: 'Poiché si è ammalato, oggi non è venuto a lezione.',
            en: 'Because he got sick, he didn’t come to class today.',
          },
        ],
      },
      {
        id: 'hsk2_l11_g2',
        titleIt: 'Contrasto: 虽然…，但是…',
        titleEn: 'Contrast: 虽然…，但是…',
        formulaIt: '虽然 + Premessa ，但是 + Contrasto',
        formulaEn: '虽然 + Premise, 但是 + Contrast',
        explanationIt:
          'Anche qui la coppia lavora insieme: “Sebbene… però…”. In cinese è perfettamente elegante e fondamentale per i brani di lettura HSK 2.',
        explanationEn:
          'Likewise, 虽然 (although) and 但是 (but) work together as a pair—essential for HSK 2 reading.',
        blocks: [
          { role: 'particle', zh: '虽然', py: 'suīrán', labelIt: 'Sebbene', labelEn: 'Although' },
          { role: 'object', zh: '汉字很难', py: 'Hànzì hěn nán', labelIt: 'Premessa', labelEn: 'Premise' },
          { role: 'particle', zh: '但是', py: 'dànshì', labelIt: 'Però', labelEn: 'But' },
          { role: 'verb', zh: '很有意思', py: 'hěn yǒuyìsi', labelIt: 'Contrasto', labelEn: 'Contrast' },
        ],
        examples: [
          {
            zh: '虽然这家饭馆不大，但是菜非常好吃。',
            py: 'Suīrán zhè jiā fànguǎn bú dà, dànshì cài fēicháng hǎochī.',
            it: 'Anche se questo ristorante non è grande, il cibo è buonissimo.',
            en: 'Although this restaurant is small, the food is delicious.',
          },
        ],
      },
    ],
    mistakeAlert: {
      titleIt: 'Non scambiare le coppie!',
      titleEn: 'Don’t mix up the connector pairs!',
      wrongZh: '因为很累，但是他去上班。',
      wrongPy: 'Yīnwèi hěn lèi, dànshì tā qù shàngbān.',
      rightZh: '虽然很累，但是他还是去上班。',
      rightPy: 'Suīrán hěn lèi, dànshì tā háishì qù shàngbān.',
      whyIt:
        '因为 va solo con 所以 (causa → effetto); 虽然 va solo con 但是 (concessione → contrasto).',
      whyEn:
        '因为 only pairs with 所以 (cause → effect); 虽然 only pairs with 但是 (concession → contrast).',
    },
    vocab: [
      { zh: '因为', py: 'yīnwèi', it: 'perché, poiché', en: 'because' },
      { zh: '所以', py: 'suǒyǐ', it: 'quindi, perciò', en: 'therefore, so' },
      { zh: '虽然', py: 'suīrán', it: 'anche se, sebbene', en: 'although' },
      { zh: '还是', py: 'háishì', it: 'comunque; oppure (domande)', en: 'still; or (questions)' },
      { zh: '生病', py: 'shēngbìng', it: 'ammalarsi', en: 'to get sick' },
      { zh: '累', py: 'lèi', it: 'stanco', en: 'tired' },
      { zh: '阴天', py: 'yīntiān', it: 'giornata nuvolosa', en: 'cloudy day' },
      { zh: '带', py: 'dài', it: 'portare con sé', en: 'to bring, to carry' },
    ],
    dialogueTitleIt: 'Cambio di programma per la pioggia',
    dialogueTitleEn: 'Rainy Day Plan Change',
    dialogue: [
      {
        speaker: 'f',
        nameZh: '林娜',
        namePy: 'Línnà',
        zh: '因为今天下雨了，所以我们不去爬山了吧？',
        py: 'Yīnwèi jīntiān xiàyǔ le, suǒyǐ wǒmen bú qù páshān le ba?',
        it: 'Dato che oggi piove, non andiamo in montagna, giusto?',
        en: 'Since it’s raining today, let’s skip hiking, okay?',
      },
      {
        speaker: 'm',
        nameZh: '大卫',
        namePy: 'Dàwèi',
        zh: '好啊，虽然不能爬山，但是我们可以去看电影。',
        py: 'Hǎo a, suīrán bù néng páshān, dànshì wǒmen kěyǐ qù kàn diànyǐng.',
        it: 'Va bene! Anche se non possiamo fare escursioni, possiamo andare al cinema.',
        en: 'Sure! Although we can’t hike, we can go watch a movie.',
      },
    ],
    cultureTitleIt: 'L’ordine Causa → Effetto',
    cultureTitleEn: 'Cause-First Logic',
    cultureBodyIt:
      'In cinese la causa (因为) viene quasi sempre PRIMA dell’effetto (所以), proprio come il tempo e il luogo vengono prima dell’azione: si costruisce prima lo sfondo, poi il risultato!',
    cultureBodyEn:
      'Chinese almost always places cause before effect, matching its big-picture-first logic.',
    quiz: [
      {
        id: 'hsk2_l11_q1',
        promptIt: 'Completa: ___手机没电了，所以他没给我打电话。',
        promptEn: 'Fill in: ___手机没电了，所以他没给我打电话。',
        options: [
          { zh: '虽然', py: 'suīrán' },
          { zh: '因为', py: 'yīnwèi' },
          { zh: '但是', py: 'dànshì' },
        ],
        correctIndex: 1,
        explanationIt: 'La presenza di 所以 nella seconda metà richiede 因为 nella prima.',
        explanationEn: '所以 in the second clause pairs with 因为 in the first.',
      },
      {
        id: 'hsk2_l11_q2',
        promptIt: 'Completa: 虽然这个房间很贵，___非常安静。',
        promptEn: 'Fill in: 虽然这个房间很贵，___非常安静。',
        options: [
          { zh: '所以', py: 'suǒyǐ' },
          { zh: '但是', py: 'dànshì' },
          { zh: '因为', py: 'yīnwèi' },
        ],
        correctIndex: 1,
        explanationIt: '虽然 fa sempre coppia con 但是 per esprimere un contrasto.',
        explanationEn: '虽然 always pairs with 但是 for contrast.',
      },
      {
        id: 'hsk2_l11_q3',
        promptIt: 'In cinese è corretto usare sia 因为 sia 所以 nella stessa frase?',
        promptEn: 'Is it correct in Chinese to use both 因为 and 所以 in the same sentence?',
        options: [
          { zh: 'Sì, è la forma più naturale', py: '', it: 'Sì, è la forma più naturale', en: 'Yes, it is the most natural form' },
          { zh: 'No, è un errore grave', py: '', it: 'No, è un errore grave', en: 'No, it is a mistake' },
          { zh: 'Solo al futuro', py: '', it: 'Solo al futuro', en: 'Only in future tense' },
        ],
        correctIndex: 0,
        explanationIt: 'A differenza dell’italiano, in cinese i connettori a coppia si usano normalmente insieme.',
        explanationEn: 'Unlike English/Italian, Chinese paired connectors naturally appear together.',
      },
    ],
  },

  // LESSON 12: CONDITIONS & EXCEPTIONS (除了…以外, 如果…就…)
  {
    id: 'hsk2_l12',
    number: 12,
    moduleId: 'hsk2_mod4',
    sceneId: 'hotel_room',
    titleIt: 'Ipotesi ed Eccezioni: 如果…就… e 除了…以外',
    titleEn: 'Conditions & Exceptions: 如果…就… and 除了…以外',
    subtitleIt: 'Fare piani condizionali (“se… allora…”) e dire “oltre a” oppure “tranne”.',
    subtitleEn: 'Making conditional plans (“if… then…”) and saying “besides” or “except”.',
    keyPhrase: {
      zh: '如果明天不下雨，我们就去海边。',
      py: 'Rúguǒ míngtiān bú xiàyǔ, wǒmen jiù qù hǎibiān.',
      it: 'Se domani non piove, andiamo al mare.',
      en: 'If it doesn’t rain tomorrow, we’ll go to the beach.',
    },
    objectivesIt: [
      'Costruire ipotesi con 如果…，Soggetto + 就…',
      'Distinguere 除了…以外，还/也 (“oltre a… anche”) da 除了…以外，都 (“tranne… tutti”)',
      'Posizionare 就 sempre DOPO il soggetto della seconda frase',
    ],
    objectivesEn: [
      'Build conditionals with 如果…, Subject + 就…',
      'Distinguish 除了…以外，还/也 (“besides”) vs 除了…以外，都 (“except”)',
      'Always place 就 AFTER the subject of the second clause',
    ],
    grammarPoints: [
      {
        id: 'hsk2_l12_g1',
        titleIt: 'Periodo ipotetico: 如果…，…就…',
        titleEn: 'Conditionals: 如果…, …就…',
        formulaIt: '如果 + Condizione ，Soggetto + 就 + Conseguenza',
        formulaEn: '如果 + Condition, Subject + 就 + Result',
        explanationIt:
          '如果 significa “se” e introduce la condizione; nella seconda parte, 就 (“allora”) si piazza subito dopo il soggetto e prima del verbo.',
        explanationEn:
          '如果 introduces the condition (“if”), and 就 (“then”) sits right after the subject of the result clause.',
        blocks: [
          { role: 'particle', zh: '如果', py: 'rúguǒ', labelIt: 'Se', labelEn: 'If' },
          { role: 'object', zh: '你有时间', py: 'nǐ yǒu shíjiān', labelIt: 'Condizione', labelEn: 'Condition' },
          { role: 'subject', zh: '我们', py: 'wǒmen', labelIt: 'Soggetto', labelEn: 'Subject' },
          { role: 'adverb', zh: '就', py: 'jiù', labelIt: 'Allora', labelEn: 'Then' },
          { role: 'verb', zh: '一起吃饭', py: 'yìqǐ chīfàn', labelIt: 'Azione', labelEn: 'Action' },
        ],
        examples: [
          {
            zh: '如果你累了，就先休息一会儿吧。',
            py: 'Rúguǒ nǐ lèi le, jiù xiān xiūxi yíhuìr ba.',
            it: 'Se sei stanco, riposati prima un attimo.',
            en: 'If you’re tired, rest for a bit first.',
          },
        ],
      },
      {
        id: 'hsk2_l12_g2',
        titleIt: 'Il doppio volto di 除了…以外',
        titleEn: 'The Two Meanings of 除了…以外',
        formulaIt: '除了 A 以外，还/也 B (oltre ad A) | 除了 A 以外，都 B (tranne A)',
        formulaEn: '除了 A 以外, 还/也 B (besides A) | 除了 A 以外, 都 B (except A)',
        explanationIt:
          'Guarda sempre la parola nella seconda metà della frase! Se c’è 还 o 也 significa “oltre a (incluso)”; se c’è 都 significa “tranne (escluso)”.',
        explanationEn:
          'Always check the second clause: 还/也 means “besides/in addition to”, while 都 means “except for”.',
        blocks: [
          { role: 'particle', zh: '除了', py: 'chúle', labelIt: 'Oltre a', labelEn: 'Besides' },
          { role: 'object', zh: '汉语', py: 'Hànyǔ', labelIt: 'Elemento', labelEn: 'Item' },
          { role: 'particle', zh: '以外', py: 'yǐwài', labelIt: 'Chiusura', labelEn: 'Close' },
          { role: 'adverb', zh: '我还', py: 'wǒ hái', labelIt: 'Inclusivo', labelEn: 'Inclusive' },
          { role: 'verb', zh: '会说英语', py: 'huì shuō Yīngyǔ', labelIt: 'Altro', labelEn: 'More' },
        ],
        examples: [
          {
            zh: '除了大卫以外，大家都到了。',
            py: 'Chúle Dàwèi yǐwài, dàjiā dōu dào le.',
            it: 'Tranne David, sono arrivati tutti.',
            en: 'Everyone has arrived except David.',
          },
        ],
      },
    ],
    mistakeAlert: {
      titleIt: '就 va DOPO il soggetto, mai prima!',
      titleEn: '就 goes AFTER the subject, never before!',
      wrongZh: '如果天气好，就我们去公园。',
      wrongPy: 'Rúguǒ tiānqì hǎo, jiù wǒmen qù gōngyuán.',
      rightZh: '如果天气好，我们就去公园。',
      rightPy: 'Rúguǒ tiānqì hǎo, wǒmen jiù qù gōngyuán.',
      whyIt:
        '就 è un avverbio e gli avverbi in cinese stanno sempre dopo il soggetto e prima del verbo (我们就去).',
      whyEn:
        '就 is an adverb, so it always goes after the subject and before the verb (我们就去).',
    },
    vocab: [
      { zh: '如果', py: 'rúguǒ', it: 'se (condizionale)', en: 'if' },
      { zh: '除了', py: 'chúle', it: 'oltre a, tranne', en: 'besides, except' },
      { zh: '大家', py: 'dàjiā', it: 'tutti (le persone)', en: 'everyone' },
      { zh: '房间', py: 'fángjiān', it: 'stanza, camera', en: 'room' },
      { zh: '宾馆', py: 'bīnguǎn', it: 'albergo, hotel', en: 'hotel' },
      { zh: '服务员', py: 'fúwùyuán', it: 'cameriere, addetto', en: 'waiter, attendant' },
      { zh: '安静', py: 'ānjìng', it: 'tranquillo, silenzioso', en: 'quiet, peaceful' },
      { zh: '先', py: 'xiān', it: 'prima, innanzitutto', en: 'first' },
    ],
    dialogueTitleIt: 'Prenotare una stanza in hotel',
    dialogueTitleEn: 'Booking a Hotel Room',
    dialogue: [
      {
        speaker: 'm',
        nameZh: '客人',
        namePy: 'Kèrén',
        zh: '请问，你们宾馆除了大床房以外，还有安静一点儿的房间吗？',
        py: 'Qǐngwèn, nǐmen bīnguǎn chúle dàchuángfáng yǐwài, hái yǒu ānjìng yìdiǎnr de fángjiān ma?',
        it: 'Scusi, oltre alle camere matrimoniali, avete anche una stanza più silenziosa?',
        en: 'Excuse me, besides king rooms, do you also have a quieter room?',
      },
      {
        speaker: 'f',
        nameZh: '服务员',
        namePy: 'Fúwùyuán',
        zh: '有，五楼的房间非常安静。如果您满意，我现在就帮您办入住。',
        py: 'Yǒu, wǔ lóu de fángjiān fēicháng ānjìng. Rúguǒ nín mǎnyì, wǒ xiànzài jiù bāng nín bàn rùzhù.',
        it: 'Sì, le stanze al 5° piano sono silenziosissime. Se Le va bene, Le faccio subito il check-in.',
        en: 'Yes, the 5th-floor rooms are very quiet. If you like it, I’ll check you in right now.',
      },
    ],
    cultureTitleIt: 'Chiamare lo staff: 服务员!',
    cultureTitleEn: 'Calling Staff: 服务员!',
    cultureBodyIt:
      'In Cina al ristorante o in hotel è del tutto normale ed educato dire “服务员!” (Fúwùyuán!) alzando leggermente la mano per ordinare o chiedere il conto.',
    cultureBodyEn:
      'Calling out “服务员!” in a Chinese restaurant or hotel is completely normal and polite.',
    quiz: [
      {
        id: 'hsk2_l12_q1',
        promptIt: 'Cosa significa 除了小王以外，大家都去了?',
        promptEn: 'What does 除了小王以外，大家都去了 mean?',
        options: [
          { zh: 'Sono andati tutti tranne Xiao Wang', py: '', it: 'Sono andati tutti tranne Xiao Wang', en: 'Everyone went except Xiao Wang' },
          { zh: 'Oltre a Xiao Wang sono andati altri', py: '', it: 'Oltre a Xiao Wang sono andati altri', en: 'Besides Xiao Wang, others went too' },
          { zh: 'È andato solo Xiao Wang', py: '', it: 'È andato solo Xiao Wang', en: 'Only Xiao Wang went' },
        ],
        correctIndex: 0,
        explanationIt: 'La presenza di 都 indica esclusione: “tranne Xiao Wang”.',
        explanationEn: '都 signals exclusion: “except Xiao Wang”.',
      },
      {
        id: 'hsk2_l12_q2',
        promptIt: 'Dove va 就 nella frase con 如果?',
        promptEn: 'Where does 就 go in a 如果 sentence?',
        options: [
          { zh: 'Prima di 如果', py: '', it: 'Prima di 如果', en: 'Before 如果' },
          { zh: 'Dopo il soggetto della seconda frase', py: '', it: 'Dopo il soggetto della seconda frase', en: 'After the subject of the second clause' },
          { zh: 'Alla fine della frase', py: '', it: 'Alla fine della frase', en: 'At the very end' },
        ],
        correctIndex: 1,
        explanationIt: '如果…, Soggetto + 就 + Verbo (es. 我们就去).',
        explanationEn: '如果…, Subject + 就 + Verb (e.g., 我们就去).',
      },
      {
        id: 'hsk2_l12_q3',
        promptIt: 'Completa per dire “Oltre al tè, mi piace anche il caffè”: 除了茶以外，我___喜欢咖啡。',
        promptEn: 'Fill in for “Besides tea, I also like coffee”: 除了茶以外，我___喜欢咖啡。',
        options: [
          { zh: '也', py: 'yě' },
          { zh: '不', py: 'bù' },
          { zh: '比', py: 'bǐ' },
        ],
        correctIndex: 0,
        explanationIt: 'Con 也 / 还 la struttura 除了…以外 ha valore inclusivo (“oltre a…”).',
        explanationEn: 'With 也 or 还, 除了…以外 means “besides / in addition to”.',
      },
    ],
  },

  // LESSON 13: PIVOTAL SENTENCES (让, 帮, 请, 叫)
  {
    id: 'hsk2_l13',
    number: 13,
    moduleId: 'hsk2_mod5',
    sceneId: 'office_files',
    titleIt: 'Far Fare e Aiutare: 让, 帮 e 请',
    titleEn: 'Asking & Helping Others: 让, 帮, and 请',
    subtitleIt: 'Chiedere a qualcuno di fare qualcosa, dare il permesso e offrire aiuto.',
    subtitleEn: 'Asking someone to do something, letting them, and offering help.',
    keyPhrase: {
      zh: '经理让我明天帮他准备一下资料。',
      py: 'Jīnglǐ ràng wǒ míngtiān bāng tā zhǔnbèi yíxià zīliào.',
      it: 'Il direttore mi ha chiesto di aiutarlo domani a preparare i documenti.',
      en: 'The manager asked me to help him prepare the documents tomorrow.',
    },
    objectivesIt: [
      'Costruire la frase pivotale: Soggetto + 让/请/叫 + Persona + Azione',
      'Usare 帮 + Persona + Verbo per dire “aiutare qualcuno a fare qualcosa”',
      'Usare 一下 (yíxià) dopo il verbo per rendere una richiesta gentile e morbida',
    ],
    objectivesEn: [
      'Build pivotal sentences: Subject + 让/请/叫 + Person + Action',
      'Use 帮 + Person + Verb to say “help someone do something”',
      'Add 一下 after a verb to soften requests politely',
    ],
    grammarPoints: [
      {
        id: 'hsk2_l13_g1',
        titleIt: 'La frase pivotale con 让 / 请 / 叫',
        titleEn: 'Pivotal Sentences with 让 / 请 / 叫',
        formulaIt: 'A + 让 (lasciare/far) / 请 (invitare) / 叫 (dire di) + B + Verbo',
        formulaEn: 'A + 让 (let/make) / 请 (invite) / 叫 (tell) + B + Verb',
        explanationIt:
          'La persona B fa da “perno”: è l’oggetto del primo verbo e contemporaneamente il soggetto del secondo verbo! Es: 妈妈让我早点儿睡觉 (La mamma mi dice di andare a dormire presto).',
        explanationEn:
          'Person B is the pivot—object of the first verb and subject of the second! E.g., 妈妈让我早点儿睡觉.',
        blocks: [
          { role: 'subject', zh: '医生', py: 'yīshēng', labelIt: 'Chi chiede', labelEn: 'Asker' },
          { role: 'verb', zh: '让', py: 'ràng', labelIt: 'Verbo 1', labelEn: 'Verb 1' },
          { role: 'object', zh: '我', py: 'wǒ', labelIt: 'Perno', labelEn: 'Pivot' },
          { role: 'verb', zh: '多喝热水', py: 'duō hē rèshuǐ', labelIt: 'Azione', labelEn: 'Action' },
        ],
        examples: [
          {
            zh: '请你帮我看一下这个句子对不对。',
            py: 'Qǐng nǐ bāng wǒ kàn yíxià zhège jùzi duì bu duì.',
            it: 'Per favore, mi aiuti a controllare un attimo se questa frase è corretta?',
            en: 'Please help me check for a moment if this sentence is right.',
          },
        ],
      },
      {
        id: 'hsk2_l13_g2',
        titleIt: 'Aiutare qualcuno: 帮 + Persona + Verbo',
        titleEn: 'Helping Someone: 帮 + Person + Verb',
        formulaIt: 'Soggetto + 帮 + Persona + Verbo + (一下)',
        formulaEn: 'Subject + 帮 + Person + Verb + (一下)',
        explanationIt:
          'In cinese non si mette nessuna preposizione “a” tra la persona e l’azione: 帮我买咖啡 significa direttamente “aiutami a comprare il caffè” (o “comprami un caffè per favore”).',
        explanationEn:
          'No extra preposition is needed: 帮我买咖啡 directly means “help me buy coffee” / “grab me a coffee”.',
        blocks: [
          { role: 'subject', zh: '我', py: 'wǒ', labelIt: 'Soggetto', labelEn: 'Subject' },
          { role: 'verb', zh: '帮', py: 'bāng', labelIt: 'Aiutare', labelEn: 'Help' },
          { role: 'object', zh: '你', py: 'nǐ', labelIt: 'Chi', labelEn: 'Whom' },
          { role: 'verb', zh: '拿行李', py: 'ná xíngli', labelIt: 'Azione', labelEn: 'Action' },
        ],
        examples: [
          {
            zh: '谢谢你帮我找到了钥匙！',
            py: 'Xièxie nǐ bāng wǒ zhǎo dào le yàoshi!',
            it: 'Grazie per avermi aiutato a trovare le chiavi!',
            en: 'Thank you for helping me find my keys!',
          },
        ],
      },
    ],
    mistakeAlert: {
      titleIt: 'La negazione va PRIMA di 让, mai dopo!',
      titleEn: 'Put negation BEFORE 让!',
      wrongZh: '妈妈让我不看电视。',
      wrongPy: 'Māma ràng wǒ bú kàn diànshì.',
      rightZh: '妈妈不让我看电视。',
      rightPy: 'Māma bú ràng wǒ kàn diànshì.',
      whyIt:
        'Per dire “non mi permette di…”, nega il primo verbo: 不让我 + azione.',
      whyEn:
        'To say “doesn’t let me…”, negate 让 directly: 不让我 + action.',
    },
    vocab: [
      { zh: '让', py: 'ràng', it: 'lasciare, far fare, chiedere di', en: 'to let, to make, to ask' },
      { zh: '帮助', py: 'bāngzhù', it: 'aiutare, aiuto', en: 'to help, assistance' },
      { zh: '一下', py: 'yíxià', it: 'un attimo (attenua il verbo)', en: 'a bit, a moment' },
      { zh: '介绍', py: 'jièshào', it: 'presentare, introdurre', en: 'to introduce' },
      { zh: '告诉', py: 'gàosu', it: 'dire a, informare', en: 'to tell, to inform' },
      { zh: '药', py: 'yào', it: 'medicina', en: 'medicine' },
      { zh: '眼睛', py: 'yǎnjing', it: 'occhi', en: 'eyes' },
      { zh: '事情', py: 'shìqing', it: 'faccenda, cosa da fare', en: 'matter, affair' },
    ],
    dialogueTitleIt: 'In ufficio',
    dialogueTitleEn: 'At the Office',
    dialogue: [
      {
        speaker: 'f',
        nameZh: '小丽',
        namePy: 'Xiǎolì',
        zh: '小王，能帮我把这份文件发给张经理吗？',
        py: 'Xiǎo Wáng, néng bāng wǒ bǎ zhè fèn wénjiàn fā gěi Zhāng jīnglǐ ma?',
        it: 'Xiao Wang, puoi aiutarmi a mandare questo documento al direttore Zhang?',
        en: 'Xiao Wang, could you help me send this file to Manager Zhang?',
      },
      {
        speaker: 'm',
        nameZh: '小王',
        namePy: 'Xiǎo Wáng',
        zh: '没问题！对了，经理让我告诉你，下午三点开会。',
        py: 'Méi wèntí! Duìle, jīnglǐ ràng wǒ gàosu nǐ, xiàwǔ sān diǎn kāihuì.',
        it: 'Nessun problema! Ah, il direttore mi ha detto di avvisarti che alle 15 c’è riunione.',
        en: 'No problem! By the way, the manager asked me to tell you there’s a meeting at 3 PM.',
      },
    ],
    cultureTitleIt: 'Il segreto della cortesia: 一下',
    cultureTitleEn: 'The Secret of Politeness: 一下',
    cultureBodyIt:
      'Dire 等我 (aspettami) suona un po’ secco, mentre 等我一下 (aspettami un attimino) o 看一下 (dai un’occhiatina) rende subito la frase calorosa e naturale!',
    cultureBodyEn:
      'Adding 一下 turns blunt commands into friendly, natural requests (等一下, 看一下, 问一下).',
    quiz: [
      {
        id: 'hsk2_l13_q1',
        promptIt: 'Come si dice “Il medico non mi permette di bere caffè”?',
        promptEn: 'How do you say “The doctor won’t let me drink coffee”?',
        options: [
          { zh: '医生让我不喝咖啡。', py: 'Yīshēng ràng wǒ bù hē kāfēi.' },
          { zh: '医生不让我喝咖啡。', py: 'Yīshēng bú ràng wǒ hē kāfēi.' },
          { zh: '医生没喝我咖啡。', py: 'Yīshēng méi hē wǒ kāfēi.' },
        ],
        correctIndex: 1,
        explanationIt: 'La negazione 不 va sempre prima di 让: 不让我喝咖啡.',
        explanationEn: 'Put 不 directly before 让: 不让我喝咖啡.',
      },
      {
        id: 'hsk2_l13_q2',
        promptIt: 'Cosa significa 请帮我开一下门?',
        promptEn: 'What does 请帮我开一下门 mean?',
        options: [
          { zh: 'Per favore, mi apri un attimo la porta?', py: '', it: 'Per favore, mi apri un attimo la porta?', en: 'Please help me open the door?' },
          { zh: 'Chiudi la porta subito', py: '', it: 'Chiudi la porta subito', en: 'Close the door now' },
          { zh: 'La porta è rotta', py: '', it: 'La porta è rotta', en: 'The door is broken' },
        ],
        correctIndex: 0,
        explanationIt: '帮我 + Verbo + 一下 è il modo più gentile per chiedere un piccolo favore.',
        explanationEn: '帮我 + Verb + 一下 is the friendliest way to ask a small favor.',
      },
      {
        id: 'hsk2_l13_q3',
        promptIt: 'Quale verbo significa “informare / dire a qualcuno”?',
        promptEn: 'Which verb means “to tell / inform someone”?',
        options: [
          { zh: '告诉', py: 'gàosu' },
          { zh: '介绍', py: 'jièshào' },
          { zh: '休息', py: 'xiūxi' },
        ],
        correctIndex: 0,
        explanationIt: '告诉 + Persona + Contenuto = dire a qualcuno (es. 告诉我).',
        explanationEn: '告诉 + Person + Info = tell someone.',
      },
    ],
  },

  // LESSON 14: PROGRESSION & MULTITASKING (越…越…, 一边…一边…)
  {
    id: 'hsk2_l14',
    number: 14,
    moduleId: 'hsk2_mod5',
    sceneId: 'swimming_pool',
    titleIt: 'Sempre di Più & Due Azioni Insieme: 越来越 e 一边…一边…',
    titleEn: 'More and More & Multitasking: 越来越 and 一边…一边…',
    subtitleIt: 'Esprimere progressi nel tempo e attività svolte contemporaneamente.',
    subtitleEn: 'Expressing gradual change over time and doing two things at once.',
    keyPhrase: {
      zh: '她一边听音乐，一边学汉字，汉语越来越好了！',
      py: 'Tā yìbiān tīng yīnyuè, yìbiān xué Hànzì, Hànyǔ yuèláiyuè hǎo le!',
      it: 'Mentre ascolta musica studia i caratteri, e il suo cinese migliora sempre di più!',
      en: 'She studies characters while listening to music, and her Chinese is getting better and better!',
    },
    objectivesIt: [
      'Usare 越来越 + Aggettivo (“sempre più …”)',
      'Usare 越 A 越 B (“più A, più B”)',
      'Usare 一边 + Azione 1，一边 + Azione 2 per due azioni simultanee',
    ],
    objectivesEn: [
      'Use 越来越 + Adjective (“more and more …”)',
      'Use 越 A 越 B (“the more A, the more B”)',
      'Use 一边 + Action 1, 一边 + Action 2 for simultaneous actions',
    ],
    grammarPoints: [
      {
        id: 'hsk2_l14_g1',
        titleIt: 'Cambiamento progressivo: 越来越…',
        titleEn: 'Gradual Change: 越来越…',
        formulaIt: 'Soggetto + 越来越 + Aggettivo + (了)',
        formulaEn: 'Subject + 越来越 + Adjective + (了)',
        explanationIt:
          '越来越 significa “sempre più”. Come con 比, NON mettere mai 很 prima dell’aggettivo!',
        explanationEn:
          '越来越 means “more and more”. Just like with 比, never add 很 before the adjective!',
        blocks: [
          { role: 'subject', zh: '天气', py: 'tiānqì', labelIt: 'Soggetto', labelEn: 'Subject' },
          { role: 'adverb', zh: '越来越', py: 'yuèláiyuè', labelIt: 'Sempre più', labelEn: 'More & more' },
          { role: 'verb', zh: '暖和', py: 'nuǎnhuo', labelIt: 'Aggettivo', labelEn: 'Adjective' },
          { role: 'particle', zh: '了', py: 'le', labelIt: 'Cambio', labelEn: 'Change' },
        ],
        examples: [
          {
            zh: '学汉语的人越来越多了。',
            py: 'Xué Hànyǔ de rén yuèláiyuè duō le.',
            it: 'Le persone che studiano cinese sono sempre di più.',
            en: 'More and more people are studying Chinese.',
          },
          {
            zh: '雨越下越大。',
            py: 'Yǔ yuè xià yuè dà.',
            it: 'Più piove e più la pioggia diventa forte.',
            en: 'The rain is getting heavier and heavier.',
          },
        ],
      },
      {
        id: 'hsk2_l14_g2',
        titleIt: 'Due azioni insieme: 一边…，一边…',
        titleEn: 'Two Actions at Once: 一边…, 一边…',
        formulaIt: 'Soggetto + 一边 + Verbo 1 ，一边 + Verbo 2',
        formulaEn: 'Subject + 一边 + Verb 1, 一边 + Verb 2',
        explanationIt:
          'Entrambe le azioni devono essere svolte dallo stesso soggetto nello stesso momento (es. camminare e parlare, mangiare e guardare la TV).',
        explanationEn:
          'Both actions are performed by the same subject at the exact same time.',
        blocks: [
          { role: 'subject', zh: '我们', py: 'wǒmen', labelIt: 'Soggetto', labelEn: 'Subject' },
          { role: 'particle', zh: '一边', py: 'yìbiān', labelIt: 'Mentre 1', labelEn: 'While 1' },
          { role: 'verb', zh: '喝茶', py: 'hē chá', labelIt: 'Azione 1', labelEn: 'Action 1' },
          { role: 'particle', zh: '一边', py: 'yìbiān', labelIt: 'Mentre 2', labelEn: 'While 2' },
          { role: 'verb', zh: '聊天', py: 'liáotiān', labelIt: 'Azione 2', labelEn: 'Action 2' },
        ],
        examples: [
          {
            zh: '别一边开车一边看手机！',
            py: 'Bié yìbiān kāichē yìbiān kàn shǒujī!',
            it: 'Non guardare il cellulare mentre guidi!',
            en: 'Don’t look at your phone while driving!',
          },
        ],
      },
    ],
    mistakeAlert: {
      titleIt: 'Mai 很 dopo 越来越!',
      titleEn: 'Never use 很 after 越来越!',
      wrongZh: '汉语越来越很好。',
      wrongPy: 'Hànyǔ yuèláiyuè hěn hǎo.',
      rightZh: '汉语越来越好。',
      rightPy: 'Hànyǔ yuèláiyuè hǎo.',
      whyIt:
        '越来越 è già un avverbio di grado: aggiungere 很 è un errore classico.',
      whyEn:
        '越来越 already serves as a degree adverb, so 很 is forbidden before the adjective.',
    },
    vocab: [
      { zh: '越来越', py: 'yuèláiyuè', it: 'sempre più', en: 'more and more' },
      { zh: '一边', py: 'yìbiān', it: 'mentre (azioni simultanee)', en: 'at the same time, while' },
      { zh: '音乐', py: 'yīnyuè', it: 'musica', en: 'music' },
      { zh: '聊天', py: 'liáotiān', it: 'chiacchierare', en: 'to chat' },
      { zh: '暖和', py: 'nuǎnhuo', it: 'tiepido, mite', en: 'warm' },
      { zh: '凉快', py: 'liángkuai', it: 'fresco (clima)', en: 'cool (weather)' },
      { zh: '开车', py: 'kāichē', it: 'guidare l’auto', en: 'to drive a car' },
      { zh: '别', py: 'bié', it: 'non (imperativo negativo)', en: 'don’t' },
    ],
    dialogueTitleIt: 'Pomeriggio tra amici',
    dialogueTitleEn: 'Afternoon with Friends',
    dialogue: [
      {
        speaker: 'f',
        nameZh: '小美',
        namePy: 'Xiǎoměi',
        zh: '最近天气越来越暖和了，真舒服！',
        py: 'Zuìjìn tiānqì yuèláiyuè nuǎnhuo le, zhēn shūfu!',
        it: 'Ultimamente il tempo è sempre più mite, si sta proprio bene!',
        en: 'Lately the weather is getting warmer and warmer—so comfortable!',
      },
      {
        speaker: 'm',
        nameZh: '马可',
        namePy: 'Mǎkě',
        zh: '是啊，周末我们去茶馆，一边喝茶一边聊天吧！',
        py: 'Shì a, zhōumò wǒmen qù cháguǎn, yìbiān hē chá yìbiān liáotiān ba!',
        it: 'Vero! Nel weekend andiamo in sala da tè a bere tè e chiacchierare!',
        en: 'Indeed! Let’s go to a teahouse this weekend to drink tea and chat!',
      },
    ],
    cultureTitleIt: 'La cultura delle sale da tè (茶馆)',
    cultureTitleEn: 'Chinese Teahouse Culture (茶馆)',
    cultureBodyIt:
      'Soprattutto nel Sichuan (come a Chengdu), passare un pomeriggio in 茶馆 (cháguǎn) sorseggiando tè verde e chiacchierando con gli amici è una vera arte di vivere.',
    cultureBodyEn:
      'Especially in Sichuan, spending an afternoon at a 茶馆 (teahouse) sipping green tea and chatting is a cherished way of life.',
    quiz: [
      {
        id: 'hsk2_l14_q1',
        promptIt: 'Quale frase è corretta per “Il suo cinese diventa sempre più fluente”?',
        promptEn: 'Which sentence is right for “His Chinese is getting better and better”?',
        options: [
          { zh: '他的汉语越来越很好。', py: 'Tā de Hànyǔ yuèláiyuè hěn hǎo.' },
          { zh: '他的汉语越来越好了。', py: 'Tā de Hànyǔ yuèláiyuè hǎo le.' },
          { zh: '他的汉语很越来越好。', py: 'Tā de Hànyǔ hěn yuèláiyuè hǎo.' },
        ],
        correctIndex: 1,
        explanationIt: 'Con 越来越 non si usa mai 很: 越来越好了.',
        explanationEn: 'Never add 很 with 越来越: 越来越好了.',
      },
      {
        id: 'hsk2_l14_q2',
        promptIt: 'Completa: 别___走路___看手机！',
        promptEn: 'Fill in: 别___走路___看手机！',
        options: [
          { zh: '一边 … 一边', py: 'yìbiān … yìbiān' },
          { zh: '因为 … 所以', py: 'yīnwèi … suǒyǐ' },
          { zh: '虽然 … 但是', py: 'suīrán … dànshì' },
        ],
        correctIndex: 0,
        explanationIt: '一边…一边… collega due azioni fatte nello stesso momento.',
        explanationEn: '一边…一边… links two simultaneous actions.',
      },
      {
        id: 'hsk2_l14_q3',
        promptIt: 'Cosa significa 别说话?',
        promptEn: 'What does 别说话 mean?',
        options: [
          { zh: 'Non parlare!', py: '', it: 'Non parlare!', en: 'Don’t talk!' },
          { zh: 'Parla ancora', py: '', it: 'Parla ancora', en: 'Keep talking' },
          { zh: 'Ha già parlato', py: '', it: 'Ha già parlato', en: 'Already spoke' },
        ],
        correctIndex: 0,
        explanationIt: '别 + Verbo è l’imperativo negativo (“non fare…”).',
        explanationEn: '别 + Verb forms the negative imperative (“don’t…”).',
      },
    ],
  },

  // LESSON 15: INTRO TO 把, HOPES & FUTURE PLANS
  {
    id: 'hsk2_l15',
    number: 15,
    moduleId: 'hsk2_mod5',
    sceneId: 'map_directions',
    titleIt: 'Spostare Oggetti & Progetti: Intro a 把, 希望 e 打算',
    titleEn: 'Moving Objects & Plans: Intro to 把, 希望, and 打算',
    subtitleIt: 'Il ponte verso HSK 3: la struttura 把 per trasformare/spostare oggetti e parlare del futuro.',
    subtitleEn: 'Your bridge to HSK 3: the 把 sentence for moving objects and expressing future plans.',
    keyPhrase: {
      zh: '请把护照放在桌子上，我希望今年去中国旅游。',
      py: 'Qǐng bǎ hùzhào fàng zài zhuōzi shang, wǒ xīwàng jīnnián qù Zhōngguó lǚyóu.',
      it: 'Per favore metti il passaporto sul tavolo; spero di andare in Cina quest’anno.',
      en: 'Please put the passport on the table; I hope to travel to China this year.',
    },
    objectivesIt: [
      'Capire la logica della frase con 把: Soggetto + 把 + Oggetto + Verbo + Destinazione/Risultato',
      'Ricordare che dopo il verbo di una frase con 把 deve esserci SEMPRE un altro elemento',
      'Esprimere speranze e progetti con 希望 (sperare), 打算 (avere in programma) e 可能 (forse)',
    ],
    objectivesEn: [
      'Understand the 把 pattern: Subject + 把 + Object + Verb + Destination/Result',
      'Remember the verb in a 把 sentence can never stand alone',
      'Express hopes and plans with 希望, 打算, and 可能',
    ],
    grammarPoints: [
      {
        id: 'hsk2_l15_g1',
        titleIt: 'La struttura 把 (spostare o cambiare un oggetto)',
        titleEn: 'The 把 Structure (Moving or Affecting an Object)',
        formulaIt: 'Soggetto + 把 + Oggetto specifico + Verbo + Risultato / Luogo / 了',
        formulaEn: 'Subject + 把 + Specific Object + Verb + Result / Location / 了',
        explanationIt:
          '把 porta l’oggetto PRIMA del verbo per mettere in evidenza che fine fa quell’oggetto (dove viene messo, a chi viene dato, se viene finito). Il verbo non può mai restare da solo alla fine!',
        explanationEn:
          '把 moves a specific object BEFORE the verb to highlight what happens to it (where it ends up or its result). The verb can never stand bare at the end!',
        blocks: [
          { role: 'subject', zh: '请', py: 'qǐng', labelIt: 'Cortesia', labelEn: 'Polite' },
          { role: 'particle', zh: '把', py: 'bǎ', labelIt: 'Oggetto →', labelEn: 'Object →' },
          { role: 'object', zh: '咖啡', py: 'kāfēi', labelIt: 'Cosa', labelEn: 'Object' },
          { role: 'verb', zh: '放', py: 'fàng', labelIt: 'Verbo', labelEn: 'Verb' },
          { role: 'place', zh: '在桌子上', py: 'zài zhuōzi shang', labelIt: 'Dove finisce', labelEn: 'Where' },
        ],
        examples: [
          {
            zh: '我把今天的作业写完了。',
            py: 'Wǒ bǎ jīntiān de zuòyè xiě wán le.',
            it: 'Ho finito tutti i compiti di oggi.',
            en: 'I finished today’s homework.',
          },
          {
            zh: '请把门打开一下。',
            py: 'Qǐng bǎ mén dǎkāi yíxià.',
            it: 'Per favore, apri un attimo la porta.',
            en: 'Please open the door for a moment.',
          },
        ],
      },
      {
        id: 'hsk2_l15_g2',
        titleIt: 'Speranze e piani futuri: 希望, 打算, 可能',
        titleEn: 'Hopes & Plans: 希望, 打算, 可能',
        formulaIt: 'Soggetto + 希望 / 打算 / 可能 + Frase/Azione',
        formulaEn: 'Subject + 希望 / 打算 / 可能 + Clause/Action',
        explanationIt:
          '希望 (sperare) può avere anche un secondo soggetto diverso (我希望你开心 = spero che tu sia felice). 打算 (progettare) e 可能 (forse/probabilmente) ti permettono di raccontare i tuoi piani reali.',
        explanationEn:
          '希望 (hope) can even take a different subject (我希望你开心). 打算 (plan) and 可能 (maybe) let you share real future plans.',
        blocks: [
          { role: 'subject', zh: '我', py: 'wǒ', labelIt: 'Soggetto', labelEn: 'Subject' },
          { role: 'verb', zh: '希望', py: 'xīwàng', labelIt: 'Spero', labelEn: 'Hope' },
          { role: 'time', zh: '明年', py: 'míngnián', labelIt: 'Quando', labelEn: 'When' },
          { role: 'verb', zh: '通过', py: 'tōngguò', labelIt: 'Superare', labelEn: 'Pass' },
          { role: 'object', zh: 'HSK二级考试', py: 'HSK èr jí kǎoshì', labelIt: 'Obiettivo', labelEn: 'Goal' },
        ],
        examples: [
          {
            zh: '下个月我打算去北京看朋友。',
            py: 'Xià gè yuè wǒ dǎsuàn qù Běijīng kàn péngyou.',
            it: 'Il mese prossimo ho in programma di andare a Pechino a trovare amici.',
            en: 'Next month I plan to go to Beijing to visit friends.',
          },
        ],
      },
    ],
    mistakeAlert: {
      titleIt: 'Con 把 il verbo non può restare nudo!',
      titleEn: 'Never leave the verb bare in a 把 sentence!',
      wrongZh: '我把书看。',
      wrongPy: 'Wǒ bǎ shū kàn.',
      rightZh: '我把书看完了。',
      rightPy: 'Wǒ bǎ shū kàn wán le.',
      whyIt:
        'Una frase con 把 deve sempre mostrare il risultato o la nuova posizione dell’oggetto (看完了, 放在桌子上, 给老师了).',
      whyEn:
        'A 把 sentence must always show a result, destination, or completion after the verb.',
    },
    vocab: [
      { zh: '把', py: 'bǎ', it: 'particella che anticipa l’oggetto', en: 'object-fronting particle' },
      { zh: '希望', py: 'xīwàng', it: 'sperare, speranza', en: 'to hope, hope' },
      { zh: '打算', py: 'dǎsuàn', it: 'avere in programma, piano', en: 'to plan, plan' },
      { zh: '可能', py: 'kěnéng', it: 'forse, probabile', en: 'maybe, possible' },
      { zh: '打开', py: 'dǎkāi', it: 'aprire, accendere', en: 'to open, to turn on' },
      { zh: '关', py: 'guān', it: 'chiudere, spegnere', en: 'to close, to turn off' },
      { zh: '地图', py: 'dìtú', it: 'mappa', en: 'map' },
      { zh: '成功', py: 'chénggōng', it: 'avere successo', en: 'to succeed, success' },
    ],
    dialogueTitleIt: 'Pronti per l’esame HSK 2!',
    dialogueTitleEn: 'Ready for the HSK 2 Exam!',
    dialogue: [
      {
        speaker: 'f',
        nameZh: '李老师',
        namePy: 'Lǐ lǎoshī',
        zh: '你已经学完十五课了！接下来有什么打算？',
        py: 'Nǐ yǐjīng xué wán shíwǔ kè le! Jiēxiàlái yǒu shénme dǎsuàn?',
        it: 'Hai già finito tutte e 15 le lezioni! Che progetti hai adesso?',
        en: 'You’ve already finished all 15 lessons! What are your plans next?',
      },
      {
        speaker: 'm',
        nameZh: '马可',
        namePy: 'Mǎkě',
        zh: '我打算每天做一套模拟题，希望顺利通过HSK二级！',
        py: 'Wǒ dǎsuàn měitiān zuò yí tào mónǐtí, xīwàng shùnlì tōngguò HSK èr jí!',
        it: 'Ho in programma di fare una simulazione al giorno, spero di superare bene l’HSK 2!',
        en: 'I plan to do a mock test every day; I hope to pass HSK 2 smoothly!',
      },
      {
        speaker: 'f',
        nameZh: '李老师',
        namePy: 'Lǐ lǎoshī',
        zh: '把听力和生词都复习好，你一定能成功！',
        py: 'Bǎ tīnglì hé shēngcí dōu fùxí hǎo, nǐ yídìng néng chénggōng!',
        it: 'Ripassa bene ascolto e vocaboli, riuscirai sicuramente!',
        en: 'Review your listening and vocabulary well, and you’re sure to succeed!',
      },
    ],
    cultureTitleIt: 'Augurare buona fortuna: 加油!',
    cultureTitleEn: 'Cheering Someone On: 加油!',
    cultureBodyIt:
      'Letteralmente “aggiungi olio!” (nel motore), 加油 (jiāyóu!) è l’incoraggiamento cinese più famoso di tutti: si usa prima di un esame, di una gara o per fare il tifo a un amico!',
    cultureBodyEn:
      'Literally “add oil!”, 加油 (jiāyóu!) is China’s beloved way to say “You’ve got this! Keep going!”',
    quiz: [
      {
        id: 'hsk2_l15_q1',
        promptIt: 'Quale frase con 把 è corretta?',
        promptEn: 'Which 把 sentence is grammatically correct?',
        options: [
          { zh: '请把窗户关。', py: 'Qǐng bǎ chuānghu guān.' },
          { zh: '请把窗户关上吧。', py: 'Qǐng bǎ chuānghu guān shàng ba.' },
          { zh: '请关把窗户上。', py: 'Qǐng guān bǎ chuānghu shàng.' },
        ],
        correctIndex: 1,
        explanationIt: 'La struttura è 把 + Oggetto + Verbo + Risultato (关上).',
        explanationEn: 'Use 把 + Object + Verb + Result (关上).',
      },
      {
        id: 'hsk2_l15_q2',
        promptIt: 'Cosa significa 我打算明年去上海?',
        promptEn: 'What does 我打算明年去上海 mean?',
        options: [
          { zh: 'Ho in programma di andare a Shanghai l’anno prossimo', py: '', it: 'Ho in programma di andare a Shanghai l’anno prossimo', en: 'I plan to go to Shanghai next year' },
          { zh: 'Sono stato a Shanghai l’anno scorso', py: '', it: 'Sono stato a Shanghai l’anno scorso', en: 'I went to Shanghai last year' },
          { zh: 'Non posso andare a Shanghai', py: '', it: 'Non posso andare a Shanghai', en: 'I cannot go to Shanghai' },
        ],
        correctIndex: 0,
        explanationIt: '打算 indica un’intenzione o un piano per il futuro.',
        explanationEn: '打算 expresses a plan or intention.',
      },
      {
        id: 'hsk2_l15_q3',
        promptIt: 'Dove si mette 把 nella frase?',
        promptEn: 'Where does 把 go in the sentence?',
        options: [
          { zh: 'Dopo il verbo', py: '', it: 'Dopo il verbo', en: 'After the verb' },
          { zh: 'Prima dell’oggetto, che viene spostato prima del verbo', py: '', it: 'Prima dell’oggetto, prima del verbo', en: 'Before the object, ahead of the verb' },
          { zh: 'Alla fine della frase', py: '', it: 'Alla fine della frase', en: 'At the end of the sentence' },
        ],
        correctIndex: 1,
        explanationIt: '把 anticipa l’oggetto prima del verbo: Soggetto + 把 + Oggetto + Verbo + Risultato.',
        explanationEn: '把 fronts the object before the verb: Subject + 把 + Object + Verb + Result.',
      },
    ],
  },
];
