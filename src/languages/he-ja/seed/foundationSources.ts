import { textSlug } from './audioPaths'
import { type FoundationSource, build, example, hear } from './foundationSourceTypes'
import { sentenceCards } from './foundationSourcesSentences'

const soundCards: readonly FoundationSource[] = [
  {
    id: 'mora-and-pitch',
    trackId: 'letters_sounds',
    targetTrackLevel: 1,
    titleL1: 'מורה וגובה: למה ההטעמה הישראלית שוברת מילים',
    summaryL1: 'כל מורה באותו אורך. מה שמשתנה הוא הגובה, לא המשך.',
    relatedTags: [
      'trap:mora', 'trap:pitch', 'sound:pitch-ame', 'sound:pitch-ame-carrier', 'sound:pitch-hashi-chopsticks',
      'sound:pitch-hashi-edge', 'sound:pitch-kaki',
    ],
    explanationBlocks: [
      {
        ruleL1: 'בעברית ההברה המוטעמת ארוכה יותר, ולפי האורך בעיקר מזהים אותה. ביפנית אורך הוא מילה אחרת: {おばさん} דודה, {おばあさん} סבתא.',
        examples: [example('おばさん', 'דודה: ארבע מורות'), example('おば[あ]さん', 'סבתא: חמש מורות')],
      },
      {
        ruleL1: 'ההטעמה היא מקום אחד שבו הקול יורד. לא חזק יותר ולא ארוך יותר, רק נמוך יותר מכאן והלאה.',
        examples: [example('雨', 'גשם: גבוה, נמוך'), example('飴', 'סוכרייה: נמוך, גבוה')],
      },
      {
        ruleL1: 'במילים כמו ״גשר״ הירידה באה רק על החלקיק. לבד לא שומעים אותה.',
        examples: [example('箸 が ある', 'יש מקלות: יורד מיד'), example('橋 が ある', 'יש גשר: יורד על החלקיק'), example('端 が ある', 'יש קצה: לא יורד')],
      },
    ],
    hebrewContrastL1: 'אצלנו ״בּוֹקר״ ו״בוֹקֵר״ נבדלות בהטעמה, והיא ארוכה. ביפנית מפרידים בין השניים: האורך סופר, הגובה מנגן.',
    drills: [
      hear('おばあさん', ['おばさん', 'おばあさん'], 'דודה או סבתא?'),
      hear('雨', ['飴', '雨'], 'גשם או סוכרייה?'),
      hear('橋がある', ['端がある', '橋がある'], 'גשר או קצה?'),
      build('כמה מורות יש ב-{おばあさん}?', '___', ['ארבע', 'חמש', 'שלוש'], 'חמש'),
      build('מה קורה להברה הגבוהה?', '___', ['היא ארוכה יותר', 'אחריה הקול יורד', 'היא חזקה יותר'], 'אחריה הקול יורד'),
    ],
  },
  {
    id: 'special-moras',
    trackId: 'letters_sounds',
    targetTrackLevel: 2,
    titleL1: 'מורות מיוחדות: הארכה, עצירה, {ん} ותנועה בלחש',
    summaryL1: 'שלושה סוגים של מורה בלי עיצור ותנועה, ושתי תנועות שכמעט נעלמות.',
    relatedTags: [
      'trap:geminate', 'trap:devoicing', 'sound:long-obasan', 'sound:long-ojisan', 'sound:long-biru', 'sound:long-koko',
      'sound:long-kuro', 'sound:pause-kitte', 'sound:pause-ikka', 'sound:pause-sakka', 'sound:pause-otto', 'sound:nasal-kinen',
    ],
    explanationBlocks: [
      {
        ruleL1: 'הארכה, עצירה ו-{ん}: כל אחת מחזיקה מורה שלמה. טפחו על השולחן, טפיחה לכל מורה.',
        examples: [example('ビ[ー]ル', 'בירה: שלוש'), example('き[っ]て', 'בול: שלוש'), example('ほ[ん]', 'ספר: שתיים')],
      },
      {
        ruleL1: '{っ} היא שקט. עוצרים את האוויר, מחכים מורה, ואז משחררים. בלי זה ״בול״ נעשה ״בוא״.',
        examples: [example('切手', 'בול'), example('夫', 'בעלי'), example('作家', 'סופר')],
      },
      {
        ruleL1: '״אוּ״ ו״אִי״ בין עיצורים בלי קול נאמרות בלחש. {です} נשמעת ״דֶס״, {好き} ״סְקִי״. המורה עדיין נספרת.',
        examples: [example('好き です', 'אוהב'), example('明日', 'מחר'), example('二つ', 'שניים')],
      },
    ],
    hebrewContrastL1: 'דגש חזק היה פעם הכפלה אמיתית, והיום כבר לא אומרים אותו. ביפנית הוא חי, ומשנה משמעות.',
    drills: [
      hear('きって', ['きて', 'きって'], 'בוא או בול?'),
      hear('おと', ['おっと', 'おと'], 'צליל או בעל?'),
      hear('ビール', ['ビル', 'ビール'], 'בניין או בירה?'),
      hear('きんえん', ['きねん', 'きんえん'], 'זיכרון או ״אסור לעשן״?'),
      build('איזו תנועה נאמרת בלחש ב-{です}?', '___', ['״אֶה״', '״אוּ״', 'אף אחת'], '״אוּ״'),
    ],
  },
  {
    id: 'hiragana-only',
    trackId: 'letters_sounds',
    targetTrackLevel: 3,
    titleL1: 'היראגאנה ישר מהצליל, בלי אותיות לטיניות',
    summaryL1: 'למה לא תראו כאן אף מילה באותיות אנגליות.',
    relatedTags: ['letter:vowels', 'letter:hira-t', 'letter:hira-h', 'letter:dakuten', 'letter:yoon'],
    explanationBlocks: [
      {
        ruleL1: 'אותיות לטיניות מפעילות את האנגלית: ר׳ אמריקאית, הטעמה והברות שנבלעות. מי שמתחיל איתן נשאר תלוי בהן.',
        examples: [example('すし', 'סושי: שתי מורות קצרות'), example('カラオケ', 'קריוקי: ארבע מורות שוות')],
      },
      {
        ruleL1: 'סימן אחד הוא מורה אחת, תמיד באותו צליל. סימן קטן נבלע בקודמו.',
        examples: [example('お茶', 'תה: שתי מורות'), example('旅行', 'טיול: שלוש מורות')],
      },
      {
        ruleL1: 'שלושה חלקיקים נכתבים אחרת מכפי שהם נשמעים: {は} היא {わ}, {へ} היא {え}, {を} היא {お}.',
        examples: [example('私 [は]', 'אני: נשמע {わ}'), example('日本 [へ]', 'ליפן: נשמע {え}'), example('水 [を]', 'את המים: נשמע {お}')],
      },
    ],
    hebrewContrastL1: 'גם עולים שלמדו עברית מתעתיק נתקעו. מי שקרא מהיום הראשון באותיות עבריות, קורא היום.',
    drills: [
      build('איך נשמע {は} ב-{私は}?', '___', ['は', 'わ', 'ば'], 'わ'),
      build('״צוּ״', '___', ['す', 'し', 'つ'], 'つ'),
      build('״שִׁי״', '___', ['さ', 'し', 'ち'], 'し'),
      hear('お茶', ['お茶', '写真']),
      build('״תה״ בהיראגאנה', 'お___', ['ちや', 'ちゃ', 'しゃ'], 'ちゃ'),
    ],
  },
  {
    id: 'katakana-decoder',
    trackId: 'letters_sounds',
    targetTrackLevel: 5,
    titleL1: 'מפענחים קטאקאנה: שלושה כללי הוספה',
    summaryL1: 'מוחקים ״אוּ״, ״אוֹ״ או ״אִי״, ומתחת מסתתרת מילה מוכרת.',
    relatedTags: ['trap:epenthesis', 'letter:kata-epenthesis-u', 'letter:kata-epenthesis-o', 'letter:kata-epenthesis-i', 'letter:kata-long'],
    explanationBlocks: [
      {
        ruleL1: 'עיצור לא עומד לבדו. ביותר מ-70% מהמקרים נוספת לו ״אוּ״.',
        examples: [example('[ク]ロ[ス]', 'קרוס: מפה או צלב'), example('ホテ[ル]', 'הוטל: מלון'), example('バ[ス]', 'באס: אוטובוס')],
      },
      {
        ruleL1: 'אחרי ט׳ וד׳ נוספת ״אוֹ״, בערך בחמישית מהמקרים. אחרי צ׳ וג׳ נוספת ״אִי״.',
        examples: [example('ヒン[ト]', 'הינט: רמז'), example('ベッ[ド]', 'בד: מיטה'), example('マッ[チ]', 'מאץ׳: משחק, גפרור')],
      },
      {
        ruleL1: '{ー} היא מורה נוספת, לרוב במקום ר׳ אנגלית או הברה מוטעמת.',
        examples: [example('コ[ー]ヒ[ー]', 'קפה'), example('コンピュ[ー]タ[ー]', 'מחשב')],
      },
    ],
    hebrewContrastL1: 'גם עברית מוסיפה תנועה: ״סְטֵייק״ נשמע אצל רבים ״אֶסטייק״. ביפנית זה כלל קבוע, ולכן אפשר להפוך אותו.',
    drills: [
      build('״הינט״, רמז', 'ヒン___', ['ツ', 'ト', 'チ'], 'ト'),
      build('״מאץ׳״', 'マッ___', ['ト', 'ツ', 'チ'], 'チ'),
      build('״קרוס״', '___ロス', ['コ', 'ク', 'キ'], 'ク'),
      hear('ビール', ['ビール', 'ビル']),
      build('״חולצה״. שימו לב לקווים', '___ャツ', ['ツ', 'シ', 'ソ'], 'シ'),
    ],
  },
  {
    id: 'kanji-in-words',
    trackId: 'letters_sounds',
    targetTrackLevel: 7,
    titleL1: 'קאנג׳י במילים שלמות, ופוריגאנה שנעלמת',
    summaryL1: 'שני קאנג׳י יחד: לרוב קריאה סינית. אחד עם זנב: לרוב יפנית.',
    relatedTags: ['trap:kanji_reading', 'letter:kanji-yama', 'letter:kanji-sei', 'letter:kanji-nichi'],
    explanationBlocks: [
      {
        ruleL1: 'שני קאנג׳י צמודים בלי היראגאנה נקראים לרוב בקריאה הסינית.',
        examples: [example('火山', 'הר געש: {か} + {ざん}'), example('電話', 'טלפון: {でん} + {わ}'), example('旅行', 'טיול: {りょ} + {こう}')],
      },
      {
        ruleL1: 'קאנג׳י לבדו, או עם זנב של היראגאנה, נקרא לרוב בקריאה היפנית.',
        examples: [example('山', 'הר: {やま}'), example('食[べる]', 'לאכול: {た} + הזנב'), example('高[い]', 'גבוה: {たか} + הזנב')],
      },
      {
        ruleL1: 'זה כלל של הסתברות, לא חוק. {生} נקרא לפי המילה.',
        examples: [example('先[生]', 'מורה: {せい}'), example('[生]ビール', 'בירה מהחבית: {なま}')],
      },
      {
        ruleL1: 'הפוריגאנה הקטנה שמעל הקאנג׳י יורדת מכל מילה אחרי שנזכרתם בה שלוש פעמים.',
        examples: [example('学校', 'בית ספר'), example('友達', 'חבר')],
      },
    ],
    hebrewContrastL1: 'גם ״ספר״ בלי ניקוד נקרא לפי ההקשר: סֵפֶר, סַפָּר, סָפַר. אתם כבר יודעים לתת למשפט להחליט.',
    drills: [
      build('איך נקרא {山} לבדו?', '___', ['さん', 'やま', 'ざん'], 'やま'),
      build('איך נקרא {山} ב-{火山}?', 'か___', ['やま', 'さん', 'ざん'], 'ざん'),
      build('איך נקרא {生} ב-{先生}?', 'せん___', ['なま', 'せい', 'しょう'], 'せい'),
      build('איך נקרא {食} ב-{食べる}?', '___べる', ['しょく', 'の', 'た'], 'た'),
      hear('電車', ['電話', '電車']),
    ],
  },
  {
    id: 'reading-unspaced',
    trackId: 'letters_sounds',
    targetTrackLevel: 9,
    titleL1: 'לקרוא בלי רווחים: הקאנג׳י הם העוגנים',
    summaryL1: 'יפנית לא צריכה רווחים. הצפיפות מסמנת איפה מתחילה מילה.',
    relatedTags: ['letter:kanji-iku', 'letter:kanji-gaku', 'letter:hira-y-w'],
    explanationBlocks: [
      {
        ruleL1: 'קאנג׳י צפוף נושא משמעות, היראגאנה קלה מחברת. המעבר מקלה לצפופה הוא לרוב תחילת מילה.',
        examples: [example('毎日 電車 で 会社 に 通って います 。', 'כל יום אני נוסע ברכבת לעבודה'), example('私 は 本 を 読みます 。', 'אני קורא ספר')],
      },
      {
        ruleL1: 'קטאקאנה בולטת כמו כתב נטוי: זו מילה זרה, או הדגשה.',
        examples: [example('朝 は コーヒー を 飲みます 。', 'בבוקר אני שותה קפה'), example('ホテル は 駅 の 近く です 。', 'המלון ליד התחנה')],
      },
      {
        ruleL1: 'העיניים קופצות מקאנג׳י לקאנג׳י, והחלקיק ביניהם אומר מה הקשר.',
        examples: [example('友達 [と] 旅行 [に] 行きます 。', 'אני נוסע לטיול עם חבר')],
      },
    ],
    hebrewContrastL1: 'בעברית הרווח מפריד בין מילים. כאן שלושה כתבים עושים את העבודה, ולכן רק היראגאנה, בלי קאנג׳י, קשה יותר לקריאה.',
    drills: [
      build('איפה מתחילה המילה השנייה? ״אני הולך לבית הספר״', '私 は___に 行きます 。', ['学', '学校', '校'], '学校'),
      build('השלימו: אני קורא ספר', '本 ___ 読みます 。', ['が', 'に', 'を'], 'を'),
      build('״המלון קרוב״: איזו מילה זרה?', '___ は 近い です 。', ['会社', 'ホテル', '部屋'], 'ホテル'),
      hear('友達と話します', ['友達と話します', '先生と話します']),
      build('השלימו: אני נוסע ברכבת', '電車 ___ 行きます 。', ['を', 'で', 'が'], 'で'),
    ],
  },
]

/** The 13 cards in teaching order: sound and script first, then sentences. */
export const foundationSources: readonly FoundationSource[] = [...soundCards, ...sentenceCards]

/** Without the brackets around what matters. */
export const withoutMarks = (text: string) => text.replace(/[[\]]/g, '')

export const foundationAudioPath = (target: string) =>
  `foundations/${textSlug(withoutMarks(target))}`

/** Every word and sentence that needs a clip, once. */
export const foundationAudioTexts: readonly string[] = [
  ...new Map(
    foundationSources
      .flatMap(({ explanationBlocks, drills }) => [
        ...explanationBlocks.flatMap(({ examples }) => examples.map(({ target }) => withoutMarks(target))),
        ...drills.flatMap((drill) => (drill.type === 'sound_pick' ? [drill.word] : [])),
      ])
      .map((text) => [foundationAudioPath(text), text]),
  ).values(),
]
