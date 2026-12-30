import { numberClips } from './numberSources'
import { textSlug } from './audioPaths'
import { type FoundationSource, build, example, hear } from './foundationSourceTypes'
import { sentenceCards } from './foundationSourcesSentences'

const soundCards: readonly FoundationSource[] = [
  {
    id: 'hebrew-head-start',
    trackId: 'letters_sounds',
    targetTrackLevel: 1,
    titleL1: 'היתרון העברי, ומה לשכוח מאנגלית',
    summaryL1: 'ה-{r} כבר שלכם. את {ch}, {j} ו-{u} צריך לקרוא מחדש.',
    relatedTags: [],
    explanationBlocks: [
      {
        ruleL1: 'ר׳ עברית גרונית היא הצליל הצרפתי. דוברי אנגלית עובדים עליו חודשים, ואתם לא צריכים.',
        examples: [example('[r]ue', 'רחוב', 'רִוּ'), example('[r]ouge', 'אדום', 'רוּז׳'), example('F[r]ance', 'צרפת', 'פְרָ~ס')],
      },
      {
        ruleL1: 'רק בסוף הברה מרככים אותה, כמעט נשיפה. ר׳ חזקה בסוף {bonjour} היא מה שמסגיר מבטא.',
        examples: [example('bonjou[r]', 'שלום', 'בּוֹ~ז׳וּר'), example('me[r]ci', 'תודה', 'מֶרְסִי'), example('po[r]te', 'דלת', 'פּוֹרְט')],
      },
      {
        ruleL1: '{ch} היא שׁ׳, {j} היא ז׳ רכה בלי ד׳, ו-{qu} היא ק׳. צ׳, ג׳ ו״קְוּ״ הן הרגל מאנגלית, לא מעברית.',
        examples: [example('[ch]at', 'חתול', 'שָׁה'), example('[j]our', 'יום', 'ז׳וּר'), example('[qu]atre', 'ארבע', 'קָאטְר')],
      },
    ],
    hebrewContrastL1: 'הטעם של אנגלית מפריע כאן יותר מהעברית. כשאתם בספק, קראו כמו בעברית ולא כמו באנגלית.',
    drills: [
      hear('chat', ['chat', 'jaune']),
      hear('rue', ['lue', 'rue']),
      hear('jour', ['cour', 'jour']),
      build('חתול', '___at', ['ch', 'sh', 'tch'], 'ch'),
      build('ארבע', '___atre', ['kw', 'qu', 'c'], 'qu'),
    ],
  },
  {
    id: 'nasal-vowels',
    trackId: 'letters_sounds',
    targetTrackLevel: 2,
    titleL1: 'שלוש תנועות אף: עוצרים לפני ה-{n}',
    summaryL1: '{an}, {on}, {in}, ומתי האף נסגר והנ׳ חוזרת.',
    relatedTags: ['sound:o-on', 'sound:in-en', 'sound:an-on', 'sound:on-onne', 'sound:un-une', 'trap:nasal_vowel'],
    explanationBlocks: [
      {
        ruleL1: 'התנועה יוצאת גם דרך האף, והלשון לא נוגעת בחיך. אם שמעתם נ׳, המשכתם רחוק מדי.',
        examples: [example('v[ent]', 'רוח', 'וָ~'), example('b[on]', 'טוב', 'בּוֹ~'), example('v[in]', 'יין', 'וֶ~')],
      },
      {
        ruleL1: 'הפה מבדיל ביניהן: פתוח ב-{an}, עגול ב-{on}, ומחויך ב-{in}.',
        examples: [example('s[ans]', 'בלי', 'סָ~'), example('s[on]', 'שלו', 'סוֹ~'), example('p[ain]', 'לחם', 'פֶּ~')],
      },
      {
        ruleL1: 'תנועה אחרי ה-{n}, או {nn}, סוגרת את האף. אז התנועה רגילה, וכן שומעים נ׳. כך נבדלת נקבה מזכר.',
        examples: [example('b[onne]', 'טובה', 'בּוֹן'), example('vois[ine]', 'שכנה', 'ווּאָזִין'), example('[une]', 'אחת', 'אִוּן')],
      },
    ],
    hebrewContrastL1: 'בעברית כל נ׳ נשמעת, ולכן הנטייה היא לומר ״בּוֹן״. נסו לצבוט את האף: ב-{bon} הצליל אמור להיחסם.',
    drills: [
      hear('vent', ['vin', 'vent']),
      hear('bonne', ['bonne', 'bon']),
      hear('son', ['sans', 'son']),
      hear('voisin', ['voisin', 'voisine']),
      build('שכנה', 'une ___', ['voisin', 'voisine'], 'voisine'),
    ],
  },
  {
    id: 'rounded-vowels',
    trackId: 'letters_sounds',
    targetTrackLevel: 3,
    titleL1: '{u} מול {ou}, ו-{eu}',
    summaryL1: 'הלשון של ״אִי״ או ״אֶה״, והשפתיים של ״אוּ״.',
    relatedTags: ['sound:u-ou-t', 'sound:u-ou-r', 'sound:u-ou-v', 'sound:eu-ou', 'trap:rounded_vowel'],
    explanationBlocks: [
      {
        ruleL1: 'ל-{u} אומרים ״אִי״ ארוכה, ובלי להזיז את הלשון מעגלים שפתיים כמו לשריקה.',
        examples: [example('t[u]', 'אתה', 'טִוּ'), example('r[u]e', 'רחוב', 'רִוּ'), example('v[u]', 'ראה', 'וִוּ')],
      },
      {
        ruleL1: '{ou} היא ״אוּ״ עברית רגילה. החלפה ביניהן מחליפה מילה.',
        examples: [example('t[ou]t', 'הכול', 'טוּ'), example('r[ou]e', 'גלגל', 'רוּ'), example('v[ou]s', 'אתם', 'ווּ')],
      },
      {
        ruleL1: 'ל-{eu} ול-{œu} אותו תרגיל, אבל מתחילים מ״אֶה״.',
        examples: [example('d[eu]x', 'שניים', 'דֶוּ'), example('p[eu]', 'מעט', 'פֶּוּ'), example('s[œu]r', 'אחות', 'סֶוּר')],
      },
    ],
    hebrewContrastL1: 'בעברית שפתיים עגולות הולכות תמיד עם לשון אחורית. כאן הן נפרדות, ולכן בתעתיק כתוב ״אִוּ״ ו״אֶוּ״: תנועה אחת, לא שתיים.',
    drills: [
      hear('tu', ['tout', 'tu']),
      hear('roue', ['roue', 'rue']),
      hear('deux', ['doux', 'deux']),
      hear('vous', ['vu', 'vous']),
      build('שניים', 'd___x', ['ou', 'eu', 'u'], 'eu'),
    ],
  },
  {
    id: 'silent-letters',
    trackId: 'letters_sounds',
    targetTrackLevel: 4,
    titleL1: 'אותיות שותקות, והעוגן שלהן',
    summaryL1: 'למה כותבים {grand} עם {d} שלא שומעים.',
    relatedTags: ['trap:silent_letter'],
    explanationBlocks: [
      {
        ruleL1: '{s}, {t}, {d}, {p}, {x} ו-{z} בסוף מילה בדרך כלל שותקות. {c}, {r}, {f} ו-{l} בדרך כלל נשמעות.',
        examples: [example('peti[t]', 'קטן', 'פֶּטִי'), example('beaucou[p]', 'הרבה', 'בּוֹקוּ'), example('ave[c]', 'עם', 'אָוֶוק')],
      },
      {
        ruleL1: 'האות היא עוגן למשפחת המילה. כשנוספת {e} היא מתעוררת: כך שומעים נקבה.',
        examples: [example('gran[d]', 'גדול', 'גְרָ~'), example('gran[de]', 'גדולה', 'גְרָ~ד'), example('peti[te]', 'קטנה', 'פֶּטִיט')],
      },
      {
        ruleL1: 'בפעלים שותקת סיומת שלמה: {-ent} של ״הם״. וב-{-aient} חמש אותיות הן ״אֶ״.',
        examples: [example('ils parl[ent]', 'הם מדברים', 'אִיל פָּרְל'), example('ils parl[aient]', 'הם דיברו', 'אִיל פָּרְלֶה')],
      },
    ],
    hebrewContrastL1: 'בעברית כמעט כל עיצור כתוב גם נשמע, ואת התנועות משלימים לבד. כאן להפך: התנועות כתובות, והעיצור האחרון הוא זיכרון.',
    drills: [
      hear('grande', ['grand', 'grande']),
      hear('petit', ['petit', 'petite']),
      hear('verte', ['verte', 'vert']),
      build('הם מדברים', 'Ils parl___.', ['ent', 'e', 'en'], 'ent'),
      build('היא קטנה', 'Elle est ___.', ['petit', 'petite'], 'petite'),
    ],
  },
  {
    id: 'falling-e',
    trackId: 'letters_sounds',
    targetTrackLevel: 5,
    titleL1: 'ה-{e} הנופלת וכלל שלושת העיצורים',
    summaryL1: 'למה {samedi} הוא ״סַמְדִי״, ו-{vendredi} נשאר שלם.',
    relatedTags: ['trap:e_muet'],
    explanationBlocks: [
      {
        ruleL1: '{e} בלי סימן נופלת אם נשארים אחריה שני עיצורים לכל היותר.',
        examples: [example('sam[e]di', 'שבת', 'סָמְדִי'), example('maint[e]nant', 'עכשיו', 'מֶ~טְנָ~'), example('boulang[e]rie', 'מאפייה', 'בּוּלָ~ז׳ְרִי')],
      },
      {
        ruleL1: 'אם בלעדיה היו נדחסים שלושה עיצורים, היא נשארת.',
        examples: [example('vendr[e]di', 'יום שישי', 'וָ~דְרֶדִי'), example('mercr[e]di', 'יום רביעי', 'מֶרְקְרֶדִי'), example('appart[e]ment', 'דירה', 'אָפָּרְטֶמָ~')],
      },
      {
        ruleL1: 'אותו כלל עובד גם בין מילים קטנות: {je}, {le}, {de}, {me}.',
        examples: [example("Je n[e] sais pas", 'אני לא יודע', 'זֶ׳ן סֶה פָּא'), example('un peu d[e] pain', 'קצת לחם', 'אֶ~ פֶּוּ דְפֶּ~')],
      },
    ],
    hebrewContrastL1: 'זה מוכר לכם משווא: ״יַלְדָּה״ ולא ״יַלֶדָה״. גם שם שומרים על התנועה כשהעיצורים צפופים מדי.',
    drills: [
      hear('samedi', ['samedi', 'mercredi']),
      hear('maintenant', ['maintenant', 'mercredi']),
      build('שבת', 'sam___di', ['e', 'é', 'i'], 'e'),
      build('יום שישי', 'vendr___di', ['i', 'e', 'é'], 'e'),
      build('עכשיו', 'maint___nant', ['a', 'é', 'e'], 'e'),
    ],
  },
  {
    id: 'liaison',
    trackId: 'letters_sounds',
    targetTrackLevel: 6,
    titleL1: 'חיבור בין מילים: חובה, ואסור',
    summaryL1: '{les amis} מתחבר. {les héros} לא, ולטעות כאן זה לומר ״האפסים״.',
    relatedTags: [
      'sound:liaison-ont', 'sound:liaison-heros', 'pattern:liaison-obligatoire', 'pattern:liaison-interdite',
    ],
    explanationBlocks: [
      {
        ruleL1: 'חובה אחרי מילה קטנה: {les}, {des}, {mes}, {deux}, {vous}, {ils}, {très}, {petit}. {s} ו-{x} נשמעות ז׳, ו-{d} נשמעת ט׳.',
        examples: [example('les‿amis', 'החברים', 'לֶה זָמִי'), example('vous‿avez', 'יש לכם', 'ווּ זָוֶוה'), example('un petit‿enfant', 'ילד קטן', 'אֶ~ פֶּטִי טָ~פָ~')],
      },
      {
        ruleL1: 'אסור אחרי {et}, לפני {h} חוסמת, לפני {onze}, ואחרי שם עצם ביחיד.',
        examples: [example('les | héros', 'הגיבורים', 'לֶה אֶרוֹ'), example('et | il part', 'והוא הולך', 'אֶה אִיל פָּר'), example('le chien | aboie', 'הכלב נובח', 'לֶה שְׁיֶ~ אָבּוּאָה')],
      },
      {
        ruleL1: '{ils ont} עם ז׳ הוא ״יש להם״. {ils sont} עם ס׳ הוא ״הם״. כל המשמעות בעיצור אחד.',
        examples: [example('ils‿ont', 'יש להם', 'אִיל זוֹ~'), example('ils sont', 'הם', 'אִיל סוֹ~')],
      },
      {
        ruleL1: 'עיצור שנשמע ממילא פשוט גולש למילה הבאה. הגבול בין המילים נעלם, וזה בסדר.',
        examples: [example('avec elle', 'איתה', 'אָוֶוקֶל'), example('il arrive', 'הוא מגיע', 'אִילָרִיב')],
      },
    ],
    hebrewContrastL1: 'בעברית עוצרים לרגע לפני תנועה. בצרפתית העצירה הזאת קיימת רק במקומות האסורים, ולכן שם היא נשמעת נכונה.',
    drills: [
      hear('les héros', ['les zéros', 'les héros']),
      hear('ils ont', ['ils ont', 'ils sont']),
      hear('ils sont', ['ils ont', 'ils sont']),
      build('שני אירו', '___', ['deux | euros', 'deux‿euros'], 'deux‿euros'),
      build('שעועית', '___', ['des | haricots', 'des‿haricots'], 'des | haricots'),
    ],
  },
]

/** The 12 cards in teaching order: reading and sound first, then sentences. */
export const foundationSources: readonly FoundationSource[] = [...soundCards, ...sentenceCards]

/** A liaison sign is for the eye only. */
export const withoutLinks = (text: string) => text.replaceAll('‿', ' ').replaceAll(' | ', ' ')

export const foundationText = (target: string) => withoutLinks(target.replace(/[[\]]/g, ''))

export const foundationAudioPath = (target: string) =>
  numberClips.get(foundationText(target)) ?? `foundations/${textSlug(foundationText(target))}`

/** Every word and sentence that needs a clip of its own, once. */
export const foundationAudioTexts: readonly string[] = [
  ...new Set(
    foundationSources.flatMap(({ explanationBlocks, drills }) => [
      ...explanationBlocks.flatMap(({ examples }) => examples.map(({ target }) => foundationText(target))),
      ...drills.flatMap((drill) => (drill.type === 'sound_pick' ? [drill.word] : [])),
    ]),
  ),
].filter((text) => !numberClips.has(text))
