import { textSlug } from './audioPaths'
import { type FoundationSource, build, example, hear, said } from './foundationSourceTypes'
import { sentenceCards } from './foundationSourcesSentences'

const soundCards: readonly FoundationSource[] = [
  {
    id: 'three-layers',
    trackId: 'letters_sounds',
    targetTrackLevel: 1,
    titleL1: 'טאגאלוג, פיליפינית וטאגליש',
    summaryL1: 'שפה אחת בשלוש שכבות: בבית, בחדשות ובהודעות.',
    relatedTags: ['trap:taglish', 'pattern:taglish-verbs', 'pattern:call-na-check', 'pattern:call-message-mo'],
    explanationBlocks: [
      {
        ruleL1: 'טאגאלוג היא שפת מנילה וסביבתה. פיליפינית היא השם הרשמי של אותה שפה כשפה לאומית. מי שמדבר אחת מבין את השנייה.',
        examples: [example('Nagsasalita ako ng Tagalog.', 'אני מדבר טאגאלוג'), example('Nakatira ako sa Maynila.', 'אני גר במנילה')],
      },
      {
        ruleL1: 'מאות שנים של ספרדית השאירו אלפי מילים יומיומיות, בכתיב מקומי: {silya}, {kutsara}, {sapatos}.',
        examples: [said('[sílya]', 'כיסא'), said('[kutsára]', 'כף'), said('[sapátos]', 'נעליים')],
      },
      {
        ruleL1: 'טאגליש היא הדיבור הרגיל בעיר: שורשים אנגליים בתוך התבניות של טאגאלוג. לומדים אותה מאוחר יותר, כי בלי התבניות היא נשמעת כמו אנגלית שבורה.',
        examples: [example('[Nag-order] ako ng kape.', 'הזמנתי קפה'), example('[Na-late] ako.', 'איחרתי')],
      },
    ],
    hebrewContrastL1: 'גם עברית עושה את זה: ״לסמס״, ״לקטלג״, ״להתאפס״. מילה זרה נכנסת לבניין ומתחילה להתנהג כמו כולן.',
    drills: [
      build('כיסא', 'Nasa kuwarto ang ___.', ['silla', 'silya', 'chair'], 'silya'),
      build('כף', '___ at tinidor', ['Kutsara', 'Cuchara', 'Spoon'], 'Kutsara'),
      build('הזמנתי קפה', '___ ako ng kape.', ['Order', 'Nag-order', 'Ordered'], 'Nag-order'),
      build('איחרתי', '___ ako.', ['Late na', 'Nag-late', 'Na-late'], 'Na-late'),
      build('אני גר במנילה', 'Nakatira ako sa ___.', ['Manila', 'Maynila', 'Tagalog'], 'Maynila'),
    ],
  },
  {
    id: 'four-stress-patterns',
    trackId: 'letters_sounds',
    targetTrackLevel: 2,
    titleL1: 'ארבע תבניות של הטעמה ועצירה',
    summaryL1: 'אותן אותיות, מילים שונות. {á}, {à} ו-{â} כתובים במילון, ובדפוס רגיל אינם.',
    relatedTags: [
      'sound:stress-basa', 'sound:stress-bukas', 'sound:stress-pito', 'sound:stress-aso', 'sound:stress-tubo',
      'sound:stress-kita', 'sound:stress-gabi', 'sound:stress-baba', 'trap:stress', 'trap:final_stop',
    ],
    explanationBlocks: [
      {
        ruleL1: '{malumay}: ההטעמה לפני האחרונה, וזה המצב הרגיל. {mabilis}: ההטעמה בסוף. ההברה המוטעמת ארוכה יותר.',
        examples: [said('b[á]sa', 'קריאה'), said('b[ú]kas', 'מחר'), said('buk[á]s', 'פתוח'), said('pit[ó]', 'שבע')],
      },
      {
        ruleL1: '{malumi}, הסימן {à}. כאן טועים כולם: הסימן יושב על הסוף, אבל ההטעמה נשארת לפני האחרונה. הוא אומר רק: בסוף עוצרים בגרון.',
        examples: [said('bat[à]', 'ילד'), said('gur[ò]', 'מורה'), said('sus[ì]', 'מפתח')],
      },
      {
        ruleL1: '{maragsa}, הסימן {â}: גם הטעמה בסוף וגם עצירה.',
        examples: [said('bas[â]', 'רטוב'), said('hind[î]', 'לא'), said('wal[â]', 'אין')],
      },
      {
        ruleL1: 'העצירה בסוף היא א׳ אמיתית, כמו האמצע של ״אה־אה״. בתוך משפט מהיר היא נחלשת או נעלמת. בקולות הממוחשבים כאן היא חלשה מאוד, ולכן כדאי להקשיב לה אצל אנשים.',
        examples: [said('Hindî po.', 'לא (בנימוס)'), said('Walâ na.', 'כבר אין')],
      },
    ],
    hebrewContrastL1: 'גם בעברית ההטעמה מבדילה: ״בִּירָה״ לשתות ו״בִּירָה״ של מדינה. כאן זה קורה במאות מילים. מי שמטעים הכול בסוף, כמו בעברית, יאמר ״פתוח״ במקום ״מחר״.',
    drills: [
      hear('bukás', ['búkas', 'bukás']),
      hear('bása', ['bása', 'basâ']),
      hear('pitó', ['pitó', 'píto']),
      build('ילד. איפה ההטעמה?', '___', ['BA-ta', 'ba-TA', 'BA-TA'], 'BA-ta'),
      build('רטוב: הטעמה בסוף ועצירה', '___', ['basà', 'bása', 'basâ'], 'basâ'),
    ],
  },
  {
    id: 'ng-sound',
    trackId: 'letters_sounds',
    targetTrackLevel: 3,
    titleL1: 'הצליל {ng} בתחילת מילה',
    summaryL1: 'אות אחת בשתי צורות: {ng}. מכירים אותה מהסוף של ״סינג״, ועכשיו היא זזה להתחלה.',
    relatedTags: ['sound:ng-ngayon', 'sound:ng-ngiti', 'trap:sound_spelling'],
    explanationBlocks: [
      {
        ruleL1: 'אומרים לאט ״סינג־אלונג״. נשארים על הסוף של ״סינג״, בלי ג׳ בסופו, ומוסיפים תנועה: ״נגֿ־א״. עכשיו מוחקים את ״סי״.',
        examples: [said('[ng]ayón', 'עכשיו'), said('[ng]ípin', 'שן'), said('[ng]itî', 'חיוך')],
      },
      {
        ruleL1: 'גב הלשון נוגע מאחור, וקצה הלשון נח למטה. אם הקצה עלה לשיניים יצאה נ׳, וזו מילה אחרת: {nayon} הוא כפר.',
        examples: [said('[ng]ayón', 'עכשיו'), said('[n]áyon', 'כפר')],
      },
      {
        ruleL1: 'באמצע המילה {ng} לבדה היא עדיין צליל אחד. רק {ngg} מוסיפה ג׳ אמיתית.',
        examples: [said('sa[ng]á', 'ענף'), said('ma[ngg]á', 'מנגו'), said('ila[ng] batà', 'כמה ילדים')],
      },
    ],
    hebrewContrastL1: 'בעברית הצליל קיים, אבל רק לפני ג׳ או ק׳: ״בנק״, ״אנגליה״. האוזן שומעת אותו כנ׳, ולכן {ngayon} נשמע בהתחלה כמו ״נאיון״.',
    drills: [
      hear('ngayón', ['nayon', 'ngayon']),
      hear('ngitî', ['ngiti', 'nito']),
      build('עכשיו', '___', ['nayon', 'gayon', 'ngayon'], 'ngayon'),
      build('שן', '___', ['nipin', 'ngipin', 'gipin'], 'ngipin'),
      build('מנגו, עם ג׳ אמיתית', '___', ['mangga', 'manga', 'mana'], 'mangga'),
    ],
  },
  {
    id: 'roots-you-know',
    trackId: 'letters_sounds',
    targetTrackLevel: 4,
    titleL1: 'השורש נשאר, התבנית זזה',
    summaryL1: 'המוח העברי כבר יודע לעשות את זה: {luto}, {nagluto}, {nagluluto}, {niluto}.',
    relatedTags: [
      'sound:verb-kumain', 'sound:verb-kakain', 'trap:aspect', 'pattern:mag-three-times', 'pattern:um-three-times',
    ],
    explanationBlocks: [
      {
        ruleL1: 'שורש ותבנית, כמו כ־ת־ב בתוך ״כתב״, ״מכתב״ ו״הכתיב״. כאן השורש הוא מילה שלמה, והתבנית נדבקת לפניו, אחריו או בתוכו.',
        examples: [example('[nag]luto', 'בישל'), example('[ma]tulog', 'לישון'), example('[pag]kain', 'אוכל')],
      },
      {
        ruleL1: 'תוספת אמצע נכנסת אחרי העיצור הראשון: {k-um-ain}, {k-in-ain}. לפני תנועה היא פשוט בהתחלה: {uminom}, {ininom}.',
        examples: [example('k[um]ain', 'אכל'), example('k[in]ain', 'אכל את'), example('[um]inom', 'שתה')],
      },
      {
        ruleL1: 'לפני {l}, {w}, {y} ולפעמים {n} ו-{h}, קל יותר לומר {ni-} בהתחלה: {niluto}, לא {linuto}.',
        examples: [example('[ni]luto', 'בישל את'), example('[ni]linis', 'ניקה את')],
      },
      {
        ruleL1: 'ההברה הראשונה של השורש נאמרת פעמיים: זה עוד לא נגמר. {kakain} יאכל, {natutulog} ישן עכשיו.',
        examples: [example('[ka]kain', 'יאכל'), example('na[tu]tulog', 'ישן עכשיו'), example('nag[lu]luto', 'מבשל עכשיו')],
      },
    ],
    hebrewContrastL1: 'בעברית התבנית משנה את התנועות של השורש. כאן השורש נשאר שלם, וקל למצוא אותו: מורידים את מה שנדבק, ונשארת מילה מהמילון.',
    drills: [
      hear('kumáin', ['kumain', 'kinain']),
      hear('kakáin', ['kumakain', 'kakain']),
      build('מה השורש של {nagluluto}?', '___', ['naglu', 'luto', 'luluto'], 'luto'),
      build('שתה', '___ siya ng tubig.', ['Inumom', 'Uminom', 'Inom'], 'Uminom'),
      build('הוא ישן עכשיו', '___ siya.', ['Natutulog', 'Natulog', 'Matulog'], 'Natutulog'),
    ],
  },
]

export const foundationSources: readonly FoundationSource[] = [...soundCards, ...sentenceCards]

export const foundationAudioPath = (text: string) => `foundations/${textSlug(text)}`

/** Every text that a card plays, once, with its marks where they matter. */
export const foundationAudioTexts: readonly string[] = [
  ...new Map(
    foundationSources
      .flatMap(({ explanationBlocks, drills }) => [
        ...explanationBlocks.flatMap(({ examples }) => examples.map(({ spoken }) => spoken)),
        ...drills.flatMap((drill) => (drill.type === 'sound_pick' ? [drill.word] : [])),
      ])
      .map((text) => [foundationAudioPath(text), text]),
  ).values(),
]
