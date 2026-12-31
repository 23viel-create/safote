import { textSlug } from './audioPaths'
import { type FoundationSource, build, example, hear } from './foundationSourceTypes'
import { sentenceCards } from './foundationSourcesSentences'
import { towardsPeopleCards } from './foundationSourcesPeople'

const soundCards: readonly FoundationSource[] = [
  {
    id: 'three-way-stops',
    trackId: 'letters_sounds',
    targetTrackLevel: 1,
    titleL1: 'שלישיות עיצורים ושפתיים רפויות: מה האוזן העברית מפספסת',
    summaryL1: 'עדין, מתוח, נשוף. מבדילים בנשיפה ובגובה הקול, לא בקול של ג׳ מול ק׳.',
    relatedTags: [
      'trap:lenis', 'trap:fortis', 'trap:aspirated', 'trap:vowel_lips',
      'sound:k-lenis-fortis', 'sound:k-lenis-aspirated', 'sound:t-lenis-fortis', 'sound:t-lenis-aspirated',
      'sound:p-lenis-fortis', 'sound:p-lenis-aspirated', 'sound:j-lenis-fortis', 'sound:j-lenis-aspirated',
      'sound:s-lenis-fortis', 'sound:si-lenis-fortis', 'sound:lips-coffee', 'sound:lips-where', 'sound:lips-food',
      'sound:lips-text',
    ],
    explanationBlocks: [
      {
        ruleL1: 'שלושה סוגים: עדין (קצת אוויר, הקול שאחריו נמוך), מתוח (בלי אוויר, גרון סגור), נשוף (הרבה אוויר, הקול שאחריו גבוה).',
        examples: [example('달', 'ירח: עדין, נמוך'), example('딸', 'בת: מתוח'), example('탈', 'מסכה: נשוף, גבוה')],
      },
      {
        ruleL1: 'אצל צעירים בסיאול העדין והנשוף כבר נושפים כמעט אותו דבר. מה שמבדיל ביניהם הוא הגובה: נמוך או גבוה.',
        examples: [example('불', 'אש: נמוך'), example('풀', 'דשא: גבוה'), example('뿔', 'קרן: מתוח')],
      },
      {
        ruleL1: '{어} ו-{으} נאמרות בשפתיים רפויות, {오} ו-{우} בשפתיים מעוגלות. {애} ו-{에} כבר נשמעות אותו דבר, ואין מה לחפש ביניהן הבדל.',
        examples: [example('어디', 'איפה: רפויה'), example('오빠', 'אח גדול: מעוגלת'), example('글', 'טקסט: פרושה'), example('굴', 'צדפה: מעוגלת')],
      },
    ],
    hebrewContrastL1: 'בעברית ״גיל״ ו״קיל״ נבדלות בקול: הגרון רועד או לא. בקוריאנית שלושתן מתחילות בלי רעד. לכן {달} נשמעת לנו כמו ״טל״.',
    drills: [
      hear('딸', ['달', '딸', '탈'], 'ירח, בת או מסכה?'),
      hear('풀', ['불', '뿔', '풀'], 'אש, קרן או דשא?'),
      hear('쌀', ['살', '쌀'], 'בשר הגוף או אורז?'),
      hear('글', ['굴', '글'], 'צדפה או טקסט?'),
      build('{불} מול {풀}: מה מבדיל?', '___', ['אורך התנועה', 'גובה הקול', 'העוצמה'], 'גובה הקול'),
    ],
  },
  {
    id: 'hangul-blocks',
    trackId: 'letters_sounds',
    targetTrackLevel: 2,
    titleL1: 'בלוקים של הנגול: קוראים הברה, לא אות',
    summaryL1: 'כל ריבוע הוא הברה אחת. מכאן והלאה אין אותיות לטיניות, בכלל.',
    relatedTags: ['trap:batchim'],
    explanationBlocks: [
      {
        ruleL1: 'תנועה עומדת: העיצור משמאלה. תנועה שוכבת: העיצור מעליה. עיצור שסוגר את ההברה יושב תמיד למטה.',
        examples: [example('나', '{ㄴ} משמאל, {ㅏ} מימין'), example('소', '{ㅅ} למעלה, {ㅗ} למטה'), example('밥', '{ㅂ} גם למטה')],
      },
      {
        ruleL1: 'אין הברה בלי עיצור כתוב. כשאין מה לשמוע, עומד שם {ㅇ} ריק. למטה הוא דווקא נשמע: ״נג״ באף.',
        examples: [example('아이', 'ילד: שני עיגולים שותקים'), example('방', 'חדר: העיגול נשמע')],
      },
      {
        ruleL1: 'מי שמתעתק לאנגלית בראש קורא פעמיים. סביב 100 הברות בדקה העין מפסיקה להרכיב, ותופסת מילה שלמה.',
        examples: [example('한국', 'קוריאה: שני בלוקים'), example('학교', 'בית ספר'), example('사람', 'אדם')],
      },
    ],
    hebrewContrastL1: 'בעברית העין רגילה לשורה ישרה, מימין לשמאל, ולהשלים תנועות. כאן התנועה תמיד כתובה, והכיוון משמאל לימין.',
    drills: [
      hear('소', ['서', '소', '수'], 'איזה בלוק שמעתם?'),
      hear('방', ['밤', '반', '방'], 'לילה, חצי או חדר?'),
      build('איפה יושב העיצור הראשון ב-{구}?', '___', ['משמאל', 'למעלה', 'למטה'], 'למעלה'),
      build('כמה הברות יש ב-{한국어}?', '___', ['שמונה', 'שתיים', 'שלוש'], 'שלוש'),
      build('מה עושה {ㅇ} בתחילת {아이}?', '___', ['שותק', 'נשמע ״נג״', 'מאריך'], 'שותק'),
    ],
  },
  {
    id: 'nine-sound-rules',
    trackId: 'letters_sounds',
    targetTrackLevel: 4,
    titleL1: 'תשעה חוקי צליל: למה {한국어} נשמעת {한구거}',
    summaryL1: 'הכתיב שומר על השורש, והפה מקצר. החוקים קבועים, ולכן אפשר לסמוך עליהם.',
    relatedTags: ['trap:sound_change', 'trap:cluster', 'sound:read-forms'],
    explanationBlocks: [
      {
        ruleL1: 'סוגרים, קופצים, נמתחים. (1) בסוף נשארים רק שבעה צלילים. (2) לפני {ㅇ} הסיום קופץ הלאה. (3) אחרי סיום סגור העדין נמתח.',
        examples: [example('옷', 'בגד: נשמע {옫}'), example('한국어', 'קוריאנית: {한구거}'), example('학교', 'בית ספר: {학꾜}')],
      },
      {
        ruleL1: 'אף, נשיפה, ה׳. (4) לפני {ㄴ} ו-{ㅁ} הסיום עולה לאף. (5) {ㅎ} ועיצור עדין נעשים אחד נשוף. (6) {ㅎ} לפני תנועה נעלמת.',
        examples: [example('합니다', 'עושה: {함니다}'), example('축하', 'ברכות: {추카}'), example('좋아요', 'טוב: {조아요}')],
      },
      {
        ruleL1: 'חנכוך, נזילות, סיום כפול. (7) ט׳ + {이} = {치}. (8) {ㄴ} ליד {ㄹ} נעשית {ㄹ}. (9) מסיום כפול נשמעת אות אחת, אלא אם באה תנועה.',
        examples: [example('같이', 'יחד: {가치}'), example('논리', 'היגיון: {놀리}'), example('읽다', 'לקרוא: {익따}'), example('읽고', 'לקרוא ו־: {일꼬}')],
      },
    ],
    hebrewContrastL1: 'גם אנחנו כותבים ״חשבתי״ ואומרים ״חשפתי״. ההבדל: בעברית זה קורה במהירות, ובקוריאנית תמיד, גם לאט.',
    drills: [
      hear('읽고', ['읽다', '읽고'], 'איזו צורה שמעתם?'),
      build('איך נשמעת {학교}?', '___', ['하교', '학꾜', '항교'], '학꾜'),
      build('איך נשמעת {합니다}?', '___', ['합니다', '하니다', '함니다'], '함니다'),
      build('איך נשמעת {같이}?', '___', ['가치', '가티', '갇이'], '가치'),
      build('איך נשמעת {좋아요}?', '___', ['조하요', '조아요', '존아요'], '조아요'),
    ],
  },
]

/** The 13 cards in teaching order: sound and script, then sentences, then people. */
export const foundationSources: readonly FoundationSource[] = [
  ...soundCards,
  ...sentenceCards,
  ...towardsPeopleCards,
]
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
