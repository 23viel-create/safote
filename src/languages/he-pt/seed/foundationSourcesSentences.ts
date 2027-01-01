import { type FoundationSource, build, example, hear, said } from './foundationSourceTypes'

/** Cards about words and sentences. */
export const sentenceCards: readonly FoundationSource[] = [
  {
    id: 'numbers-and-prices',
    trackId: 'patterns',
    targetTrackLevel: 1,
    titleL1: 'מספרים, מחירים ושעות',
    summaryL1: '{e} בכל חיבור, שניים שמשתנה במין, ו-{meia} במקום שש בטלפון.',
    relatedTags: [
      'sound:number-6-7', 'sound:number-60-70', 'sound:number-14-40', 'sound:number-2-12', 'trap:number',
      'pattern:numbers-prices', 'pattern:telling-time', 'pattern:phone-number', 'pattern:big-prices',
      'pattern:call-quanto-custa', 'pattern:call-que-horas',
    ],
    explanationBlocks: [
      {
        ruleL1: '1 ו-2 משתנים במין: {um, uma} וגם {dois, duas}. אחריהם רק המאות: {duzentos reais}, {duzentas pessoas}.',
        examples: [example('[dois] reais', '2 ריאל'), example('[duas] horas', 'שעתיים'), example('duzent[as] pessoas', '200 אנשים')],
      },
      {
        ruleL1: '{e} בין כל שני חלקים: מאות, עשרות, יחידות, וגם לפני הסנטים. {cem} למאה בדיוק, {cento e...} כשיש המשך.',
        examples: [said('vinte [e] dois', '22'), said('cento [e] vinte', '120'), said('dez reais [e] cinquenta', '10,50 ריאל')],
      },
      {
        ruleL1: '{seis} ו-{sete}, {sessenta} ו-{setenta}: האות השנייה של העשרות, ס׳ או ט׳. {quatorze} עשרה ומשהו, {quarenta} עשרות.',
        examples: [said('se[ss]enta', '60'), said('se[t]enta', '70'), said('quator[ze]', '14'), said('quar[enta]', '40')],
      },
      {
        ruleL1: 'בטלפון שש הוא {meia}, מ״חצי תריסר״, כדי שלא יישמע כמו {sete}. ובשעון {meia} היא חצי: {duas e meia}. שעה תמיד בנקבה, עם {às}.',
        examples: [example('nove, [meia], dois', '9-6-2 במספר טלפון'), example('duas e [meia]', '02:30'), example('[das] oito [às] seis', 'משמונה עד שש')],
      },
    ],
    hebrewContrastL1: 'בעברית יום שני הוא היום השני, וכך גם {segunda-feira}. מבין השפות הרומאניות הגדולות רק פורטוגזית סופרת ימים כמונו.',
    drills: [
      hear('sessenta', ['setenta', 'sessenta']),
      hear('seis', ['seis', 'sete']),
      hear('doze', ['dois', 'doze']),
      build('שתי דקות (זכר) ושתי שעות (נקבה)', '___ minutos, ___ horas', ['dois', 'doze', 'duas'], 'dois', 'duas'),
      build('6 במספר טלפון', 'nove, ___, um', ['seis e', 'média', 'meia'], 'meia'),
    ],
  },
  {
    id: 'greetings-and-glue',
    trackId: 'patterns',
    targetTrackLevel: 2,
    titleL1: 'שלום, דבק של שיחה, ולמה {você} מסוכנת בפורטוגל',
    summaryL1: '{tudo bem?} לפני הכול. {imagina}, {pois é}, {saudade}. ומי זה ״אתה״ בליסבון.',
    relatedTags: ['trap:social_formula', 'trap:discourse', 'pattern:call-tudo-bem', 'pattern:call-obrigado', 'pattern:call-a-conta'],
    explanationBlocks: [
      {
        ruleL1: 'בברזיל לא פותחים בבקשה. קודם {oi, tudo bem?}, מחכים לתשובה, ורק אז {com licença}. ישר לעניין נשמע כמו כעס.',
        examples: [example('[Oi, tudo bem?]', 'היי, מה שלומך?'), example('[Com licença], posso entrar?', 'סליחה, אפשר להיכנס?')],
      },
      {
        ruleL1: 'תודה לפי מי שמדבר: גבר {obrigado}, אישה {obrigada}. ותשובה חמה: {imagina!}, ״מה פתאום, אין על מה״.',
        examples: [example('Obrigad[a]!', 'תודה! (אישה)'), example('[Imagina!]', 'אין על מה!')],
      },
      {
        ruleL1: 'הדבק: {pois é} הוא ״כן... מה לעשות״, {né?} הוא ״נכון?״, {então} הוא ״אז...״. {saudade} היא געגוע, ואומרים אותה הרבה: {que saudade!}',
        examples: [example('[Pois é], tá caro.', 'כן, מה לעשות, יקר'), example('Tá frio, [né]?', 'קר, נכון?'), example('Que [saudade]!', 'איזה געגועים!')],
      },
      {
        ruleL1: 'בברזיל {você} היא ״אתה״ לכולם. בפורטוגל היא באמצע ועלולה לצרום: לחבר {tu}, לזר {o senhor} או {a senhora}, או בלי כינוי בכלל.',
        examples: [example('[Você] quer café?', 'רוצה קפה?'), said('[Tu queres] café?', 'רוצה קפה?', 'pt_pt'), said('[O senhor] quer café?', 'אדוני רוצה קפה?', 'pt_pt')],
      },
    ],
    hebrewContrastL1: 'אצלנו ״תגיד, איפה השירותים?״ הוא חברי. בברזיל אותו משפט בלי {oi, tudo bem?} נשמע קר, ובלי {por favor} כמו פקודה.',
    drills: [
      build('אישה מודה', 'Muito ___!', ['obrigado', 'obrigada', 'obrigar'], 'obrigada'),
      build('הודו לכם. תשובה חמה', '___!', ['Aceito', 'Desculpa', 'Imagina'], 'Imagina'),
      build('לפני שעוברים בין אנשים', '___!', ['Com licença', 'Desculpa', 'Pois é'], 'Com licença'),
      build('בליסבון, לחבר: רוצה קפה?', '___ um café?', ['Você quer', 'O senhor quer', 'Queres'], 'Queres'),
      hear('Pois é.', ['Pois é.', 'Pode ser.']),
    ],
  },
  {
    id: 'sixteen-contractions',
    trackId: 'patterns',
    targetTrackLevel: 3,
    titleL1: '16 מילים שנדבקות: {do, na, pelo, à}',
    summaryL1: 'ארבע מילות יחס וארבע תוויות. החיבור הוא חובה, ואת {à} בודקים בשנייה.',
    relatedTags: ['trap:contraction', 'pattern:do-da-no-na', 'pattern:pelo-pela', 'pattern:ao-a-crase', 'pattern:gostar-de'],
    explanationBlocks: [
      {
        ruleL1: '{de} ועוד {o} הם {do}. {em} ועוד {o} הם {no}. אותו דבר עם {a, os, as}. {de o} פשוט לא קיים.',
        examples: [example('Saí [do] carro.', 'יצאתי מהמכונית'), example('Estou [na] praia.', 'אני בחוף'), example('Gosto [das] praias.', 'אני אוהב את החופים')],
      },
      {
        ruleL1: '{por} ועוד {o} הם {pelo}: דרך, בגלל, תמורת. לא שיער! שיער הוא {cabelo}.',
        examples: [example('Obrigado [pela] ajuda.', 'תודה על העזרה'), example('Passei [pelo] parque.', 'עברתי דרך הפארק')],
      },
      {
        ruleL1: '{a} ועוד {o} הם {ao}. {a} ועוד {a} מתאחדות ל-{à}. הבדיקה: החליפו במילה בזכר. {vou ao parque}? אז גם {vou à praia}.',
        examples: [said('Vou [ao] parque.', 'אני הולך לפארק'), said('Vou [à] praia.', 'אני הולך לחוף'), said('Vou [à] praia [às] oito.', 'אני הולך לחוף בשמונה')],
      },
      {
        ruleL1: 'לפני פועל אין ״ה-״, ולכן אין סימן: {comecei a estudar}. וברחוב {para o} ו-{para a} הם {pro} ו-{pra}.',
        examples: [example('Comecei [a] estudar.', 'התחלתי ללמוד'), example('Vou [pro] trabalho.', 'אני הולך לעבודה')],
      },
    ],
    hebrewContrastL1: 'העברית עושה בדיוק את זה: ״ב״ ועוד ״ה״ הן ״בַּ״. אף אחד לא אומר ״בהבית״, וכאן אף אחד לא אומר {em a casa}.',
    drills: [
      build('אני בעבודה', 'Estou ___ trabalho.', ['em o', 'no', 'na'], 'no'),
      build('המפתח של המכונית', 'a chave ___ carro', ['do', 'de o', 'da'], 'do'),
      build('אני הולך לחוף', 'Vou ___ praia.', ['a', 'à', 'ao'], 'à'),
      build('התחלתי לעבוד', 'Comecei ___ trabalhar.', ['à', 'ao', 'a'], 'a'),
      hear('Vou pro trabalho.', ['Vou no trabalho.', 'Vou pro trabalho.']),
    ],
  },
  {
    id: 'three-ways-to-be',
    trackId: 'patterns',
    targetTrackLevel: 4,
    titleL1: '{ser, estar, ficar}: ומה בין {por} ל-{para}',
    summaryL1: 'מה זה, איך זה עכשיו, מה נעשה מזה. ושני חצים: ממה, ולאן.',
    relatedTags: [
      'trap:ser_estar_ficar', 'trap:por_para', 'pattern:ser-identity', 'pattern:ficar-place',
      'pattern:ser-estar-ficar', 'pattern:por-path', 'pattern:para-goal', 'pattern:call-onde-fica',
    ],
    explanationBlocks: [
      {
        ruleL1: 'הטעות הישראלית היא לשכוח פועל: ״אני עייף״ הוא {estou cansado}. {ser} הוא מה הדבר, {estar} הוא מצבו עכשיו.',
        examples: [example('[Sou] médica.', 'אני רופאה'), example('[Estou] cansado.', 'אני עייף'), example('A sopa [está] fria.', 'המרק קר')],
      },
      {
        ruleL1: '{ficar} עושה שני דברים. מקום קבוע: {onde fica o banco?}. ושינוי: {fiquei feliz}, ״נעשיתי שמח״. בספרדית אין כזה.',
        examples: [example('Onde [fica] o banco?', 'איפה הבנק?'), example('[Fiquei] muito feliz.', 'נורא שמחתי'), example('Onde [está] a chave?', 'איפה המפתח?')],
      },
      {
        ruleL1: 'אירוע לא נמצא, הוא קורה: {a festa é no sábado}, {a festa é na casa da Ana}.',
        examples: [example('A festa [é] no sábado.', 'המסיבה בשבת'), example('A festa [é] aqui.', 'המסיבה כאן')],
      },
      {
        ruleL1: '{por} מסתכל אחורה: סיבה, דרך, תמורה. {para} מסתכל קדימה: יעד, מטרה, מי שמקבל. ״בשביל״ בעברית מכסה את שניהם, ולכן שואלים: ממה, או לאן?',
        examples: [example('Obrigado [por] tudo.', 'תודה על הכול'), example('Um presente [para] você.', 'מתנה בשבילך'), example('Estudo [para] falar.', 'אני לומד כדי לדבר')],
      },
    ],
    hebrewContrastL1: 'בעברית אין ״להיות״ בהווה, ולכן המוח מדלג עליו. לפני כל משפט של תיאור שאלו: איפה הפועל שלי?',
    drills: [
      build('איפה הבנק?', 'Onde ___ o banco?', ['está', 'fica', 'tem'], 'fica'),
      build('נעשיתי עצבני', '___ nervoso.', ['Fui', 'Era', 'Fiquei'], 'Fiquei'),
      build('המסיבה היום', 'A festa ___ hoje.', ['é', 'está', 'fica'], 'é'),
      build('תודה על המתנה', 'Obrigado ___ presente.', ['para o', 'pelo', 'por'], 'pelo'),
      build('המתנה בשבילך', 'O presente é ___ você.', ['por', 'pelo', 'para'], 'para'),
    ],
  },
  {
    id: 'spoken-brazil',
    trackId: 'patterns',
    targetTrackLevel: 5,
    titleL1: 'מה נשמע ברחוב: {tô, cê, a gente, bora}',
    summaryL1: 'הספר אומר {você está}, והרחוב {cê tá}. שניהם נכונים, כל אחד במקומו.',
    relatedTags: ['pattern:spoken-to-ta', 'pattern:a-gente', 'pattern:cade-bora', 'pattern:call-bora'],
    explanationBlocks: [
      {
        ruleL1: '{estou, está, estão} מאבדות את ההתחלה: {tô, tá, tão}. {você} היא {cê}, ו-{para} היא {pra}. כך גם כותבים בהודעות.',
        examples: [said('[Tô] falando com você.', 'אני מדבר איתך'), said('[Cê] vai [pro] trabalho?', 'אתה הולך לעבודה?'), said('Ela [tá] em casa.', 'היא בבית')],
      },
      {
        ruleL1: '{a gente} היא ״אנחנו״, והפועל ביחיד: {a gente vai}. {nós vamos} נכון ורשמי יותר. רק לא לערבב: {a gente vamos} נשמע לא משכיל.',
        examples: [example('[A gente vai] pra praia.', 'אנחנו הולכים לחוף'), example('[Nós vamos] à praia.', 'אנחנו הולכים לחוף (רשמי)')],
      },
      {
        ruleL1: 'בסוף פועל {r} נעלמת: {comer} הוא {comê}. ו-{vamos} הוא {vamo}. אומרים, ולא כותבים.',
        examples: [said('Vamo comê!', 'בואו נאכל!'), said('Bora comer?', 'יאללה לאכול?'), said('Cadê minha chave?', 'איפה המפתח שלי?')],
      },
    ],
    hebrewContrastL1: 'גם אנחנו כותבים ״אני הולך לבית״ ואומרים ״אניולך הביתה״. ההבדל: כאן הצורה הקצרה גם נכתבת, בהודעות ובשירים.',
    drills: [
      build('שמעתם {tô}. מה הצורה המלאה?', '___', ['está', 'estou', 'estão'], 'estou'),
      build('שמעתם {cê}. מה הצורה המלאה?', '___', ['ele', 'que', 'você'], 'você'),
      build('אנחנו הולכים (דיבור)', 'A gente ___.', ['vai', 'vamos', 'vão'], 'vai'),
      hear('Cê tá bem?', ['Se tem bem?', 'Cê tá bem?']),
      hear('Tô em casa.', ['Tô em casa.', 'Tá em casa.']),
    ],
  },
  {
    id: 'two-past-tenses',
    trackId: 'patterns',
    targetTrackLevel: 6,
    titleL1: 'שני עברים, ו-{queria} אחת מנומסת',
    summaryL1: 'תפאורה ומה שקרה מולה. ובבית קפה, עבר שהוא בכלל נימוס.',
    relatedTags: ['trap:verb_tense', 'pattern:event-or-scene', 'pattern:queria-polite'],
    explanationBlocks: [
      {
        ruleL1: '{perfeito} הוא אירוע סגור: {tocou, comprei, foi}. אפשר לומר מתי נגמר.',
        examples: [example('O telefone [tocou].', 'הטלפון צלצל'), example('Ontem [comprei] pão.', 'אתמול קניתי לחם')],
      },
      {
        ruleL1: '{imperfeito} הוא תפאורה או הרגל: {dormia, chovia, era}. כמעט כל הפעלים לפי הכלל, ורק ארבעה חריגים: {era, tinha, vinha, punha}.',
        examples: [example('[Chovia] muito.', 'ירד גשם חזק'), example('Eu [morava] no Rio.', 'גרתי בריו')],
      },
      {
        ruleL1: 'ביחד: מה שהיה ברקע, ומה שחתך אותו. {enquanto} מציירת את הרקע, {quando} לרוב מביאה את החיתוך.',
        examples: [example('Enquanto eu [dormia], o telefone [tocou].', 'בזמן שישנתי, הטלפון צלצל')],
      },
      {
        ruleL1: '{queria um cafezinho}: עבר שמרחיק את הבקשה מהפנים של המוכר. {podia me ajudar?} עושה אותו דבר.',
        examples: [example('[Queria] um cafezinho, por favor.', 'רציתי קפה קטן, בבקשה'), example('[Podia] me ajudar?', 'תוכל לעזור לי?')],
      },
    ],
    hebrewContrastL1: '״ישנתי״ הוא גם ״ישנתי שמונה שעות״ וגם ״ישנתי כשצלצלת״. נסו ״הייתי ישן״ או ״באמצע״: אם זה מתאים, זה {imperfeito}.',
    drills: [
      build('ירד גשם כשיצאתי', '___ quando saí.', ['Choveu', 'Chovia', 'Chove'], 'Chovia'),
      build('אתמול הגעתי מאוחר', 'Ontem ___ tarde.', ['chegava', 'chego', 'cheguei'], 'cheguei'),
      build('רציתי מים, בבקשה', '___ uma água, por favor.', ['Queria', 'Quis', 'Quero já'], 'Queria'),
      hear('dormia', ['dormi', 'dormia']),
      hear('Ela falou.', ['Ela falou.', 'Ela falava.']),
    ],
  },
  {
    id: 'future-subjunctive',
    trackId: 'patterns',
    targetTrackLevel: 7,
    titleL1: '{quando eu for}: מה שעוד לא קרה',
    summaryL1: 'שתי צורות שאין בספרדית: {se quiser, quando puder}, ושם פועל עם סיומת.',
    relatedTags: [
      'trap:future_subjunctive', 'pattern:quando-eu-for', 'pattern:se-voce-quiser', 'pattern:quando-tudo-der',
      'pattern:para-nos-fazermos', 'pattern:antes-de-chegarem',
    ],
    explanationBlocks: [
      {
        ruleL1: 'אחרי {quando} ו-{se} על העתיד באה צורה מיוחדת, והיא בכל שיחה: {quando eu for}, {se você quiser}, {se puder}. לומדים כגושים.',
        examples: [example('Quando eu [for], te aviso.', 'כשאלך, אודיע לך'), example('Se você [quiser], eu ajudo.', 'אם תרצה, אעזור'), example('Se [puder], me liga.', 'אם תוכל, תתקשר')],
      },
      {
        ruleL1: 'מאיפה זה בא: מהעבר של ״הם״, בלי {-am}. {fizeram, fizer}. {tiveram, tiver}. {deram, der}. {foram, for}.',
        examples: [example('Se você [fizer] isso', 'אם תעשה את זה'), example('Quando você [tiver] tempo', 'כשיהיה לך זמן'), example('Quando tudo [der] certo', 'כשהכול יסתדר')],
      },
      {
        ruleL1: 'ולהרגל רגיל אין צורך בה: {quando eu vou à praia} הוא ״כל פעם שאני הולך״. {quando eu for à praia} הוא ״כשאלך״.',
        examples: [example('Quando [vou] à praia, nado.', 'כשאני הולך לחוף אני שוחה'), example('Quando [for] à praia, vou nadar.', 'כשאלך לחוף אשחה')],
      },
      {
        ruleL1: 'שם פועל אישי: {para nós fazermos}, ״כדי שנעשה״. {-mos} לאנחנו, {-em} להם. ברחוב עוקפים: {para a gente fazer}.',
        examples: [example('É melhor [irmos] agora.', 'כדאי שנלך עכשיו'), example('Antes de eles [chegarem]', 'לפני שהם יגיעו'), example('para a gente [fazer] isso', 'כדי שנעשה את זה')],
      },
    ],
    hebrewContrastL1: '״כשאלך״, ״בלכתנו״: העברית כבר מכירה את שני הרעיונות. ״כש״ ועתיד הוא {quando eu for}, ו״בלכתנו״ הוא ממש {irmos}.',
    drills: [
      build('כשאלך לריו', 'Quando eu ___ ao Rio', ['vou', 'for', 'vá'], 'for'),
      build('אם תרצי', 'Se você ___', ['quiser', 'quer', 'queira'], 'quiser'),
      build('כדאי שנלך', 'É melhor ___.', ['vamos', 'ir a gente', 'irmos'], 'irmos'),
      build('כשהכול יסתדר', 'Quando tudo ___ certo', ['dá', 'der', 'dar'], 'der'),
      hear('se puder', ['se puder', 'se pode']),
    ],
  },
  {
    id: 'anti-portunol',
    trackId: 'patterns',
    targetTrackLevel: 8,
    titleL1: 'נגד {portunhol}: מילים שמטעות',
    summaryL1: 'מוזר ולא טעים, למשוך ולא לדחוף, שוחד ולא טיפ. ושתי מילים שמחליפות גוון מעבר לים.',
    relatedTags: ['trap:false_friend', 'trap:portunol', 'trap:gender_flip', 'pattern:false-friend-swaps'],
    explanationBlocks: [
      {
        ruleL1: '{esquisito} הוא מוזר, לא מעודן. {puxar} הוא למשוך. {oficina} היא מוסך, {propina} היא שוחד בברזיל, {polvo} הוא תמנון.',
        examples: [example('Que cheiro [esquisito]!', 'איזה ריח מוזר!'), example('O carro está na [oficina].', 'המכונית במוסך'), example('Deixei uma [gorjeta].', 'השארתי טיפ')],
      },
      {
        ruleL1: 'אותה מילה, שתי מדינות: {apelido} הוא כינוי בברזיל ושם משפחה בפורטוגל. {constipado} הוא עצור בברזיל ומצונן בפורטוגל.',
        examples: [example('Meu [apelido] é Beto.', 'הכינוי שלי הוא בטו'), said('Estou [constipado].', 'אני מצונן', 'pt_pt'), example('Estou [resfriado].', 'אני מצונן')],
      },
      {
        ruleL1: 'זהירות: {rapariga} היא ״נערה״ בפורטוגל, ועלבון בחלקים מברזיל. {bicha} היא ״תור״ ישן בפורטוגל, ומילת גנאי בברזיל. אומרים {moça} ו-{fila}.',
        examples: [example('a [moça]', 'הבחורה'), example('a [fila]', 'התור')],
      },
      {
        ruleL1: 'המין מתחלף מול ספרדית: {o leite} זכר, {a viagem}, {a árvore}, {a cor} בנקבה. לכן לומדים כל מילה עם {o} או {a}.',
        examples: [example('[a] viagem', 'הנסיעה'), example('[o] leite', 'החלב'), example('[a] cor', 'הצבע')],
      },
    ],
    hebrewContrastL1: 'מי שיודע ספרדית מבין מהר, ונתקע ב״כמעט״. מי שלא יודע, דווקא לא ייפול כאן. לשניהם אותו פתרון: משפט שלם, לא תרגום.',
    drills: [
      build('האוכל טעים', 'A comida está ___.', ['esquisita', 'gostosa', 'exquisita'], 'gostosa'),
      build('על הדלת כתוב {puxe}. מה עושים?', '___', ['empurrar', 'puxar', 'fechar'], 'puxar'),
      build('טיפ למלצר', 'a ___', ['propina', 'conta', 'gorjeta'], 'gorjeta'),
      build('נסיעה, עם המין', '___ viagem', ['o', 'a', 'um'], 'a'),
      hear('gostoso', ['gostoso', 'curioso']),
    ],
  },
  {
    id: 'soft-no',
    trackId: 'patterns',
    targetTrackLevel: 9,
    titleL1: '{-inho}, ״לא״ שלא נאמר, ו״חם לי״',
    summaryL1: 'איך מקטינים בקשה, איך מסרבים בלי {não}, ולמה לא {estou quente}.',
    relatedTags: ['pattern:softened-inho', 'pattern:estar-com', 'pattern:call-poxa', 'pattern:call-ajudinha', 'pattern:call-aceita-cafezinho'],
    explanationBlocks: [
      {
        ruleL1: '{-inho} מקטין את הטרחה: {um cafezinho}, {uma ajudinha}, {rapidinho}. הכוס באותו גודל.',
        examples: [example('Você me dá uma [ajudinha]?', 'תעזור לי רגע?'), example('Só um [minutinho].', 'רק רגע קטן'), example('É [rapidinho]!', 'זה צ׳יק-צ׳ק!')],
      },
      {
        ruleL1: '״לא״ ברזילאי מרוכך: {poxa}, סיבה כללית, ו-{vamos marcar}. שמעתם {vou ver} או {qualquer coisa eu te ligo}? זה כנראה לא.',
        examples: [example('Poxa, hoje tá meio [corrido].', 'אוי, היום קצת לחוץ'), example('Vamos [marcar] outro dia!', 'נקבע ביום אחר!')],
      },
      {
        ruleL1: 'הציעו לכם משהו? {obrigado} לבד הוא ״לא, תודה״. רוצים? {sim, por favor} או {aceito, obrigado}.',
        examples: [example('[Aceito], obrigado!', 'אשמח, תודה!'), example('[Sim, por favor]!', 'כן, בבקשה!')],
      },
      {
        ruleL1: 'תחושות הן ״עם״: {estou com calor, com fome, com sede, com saudade}. {estou quente} על אדם נשמע מיני, ו-{quente} שמור לקפה.',
        examples: [example('Estou [com calor].', 'חם לי'), example('Estou [com fome].', 'אני רעב'), example('O café está [quente].', 'הקפה חם')],
      },
    ],
    hebrewContrastL1: '״לא יכול היום״ אצלנו הוא תשובה ישרה ומכבדת. בברזיל אותה ישירות נשמעת כמו ״לא רוצה אותך״. הוסיפו {poxa} ותאריך פתוח.',
    drills: [
      build('חם לי', 'Estou ___.', ['quente', 'com calor', 'calor'], 'com calor'),
      build('הציעו קפה, ואתם רוצים', '___, obrigado!', ['Aceito', 'Não', 'Imagina'], 'Aceito'),
      build('סירוב רך', '___, hoje não dá.', ['Beleza', 'Valeu', 'Poxa'], 'Poxa'),
      build('רגע קטן', 'Só um ___.', ['minutão', 'minutinho', 'minuto já'], 'minutinho'),
      hear('cafezinho', ['café', 'cafezinho']),
    ],
  },
]
