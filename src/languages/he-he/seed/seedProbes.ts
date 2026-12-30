import type { LanguagePack, ProbePassage } from '../../../engine/types'
import { verifyLexicalCoverage } from '../../../engine/verifier'
import type { SemanticProbeItem } from '../../types'
import { audioUrl } from './audioPaths'
import { knownLemmas } from './familiarWords'

type ProbeSource = Pick<ProbePassage, 'id' | 'title' | 'paragraphs' | 'comprehensionQuestions'>

/**
 * Texts for measuring only: plain print without a single point, rich in words that can be read
 * in more than one way. They must never appear in practice.
 */
export const probeSources: readonly ProbeSource[] = [
  {
    id: 'probe-night-guard',
    title: 'השומר של הגשר',
    paragraphs: [
      'הגשר הישן נסגר לתנועה לפני עשר שנים, אבל השומר נשאר. איש לא שלח לו הודעה, ולכן המשיך להגיע בכל ערב, לשבת בביתן ולרשום ביומן מי עבר. רוב הלילות הוא רשם מילה אחת: איש.',
      'בחורף האחרון גילתה פקידה צעירה את המשכורת שלו ברשימות של העירייה. היא נסעה אליו כדי לפטר אותו, ומצאה על המדף עשרה יומנים מלאים.',
      'היא קראה בהם עד הבוקר. היו שם זוגות שהתחתנו, ילדים שלמדו לרכוב, וכלב אחד שעבר בכל יום בשש. בסוף החודש הפך הגשר לטיילת, והשומר קיבל תפקיד חדש: לספר למבקרים מי עבר שם.',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-night-guard-1',
        prompt: 'למה השומר המשיך לבוא אחרי שהגשר נסגר?',
        expectedConcepts: [['הודעה', 'לא הודיעו', 'לא אמרו לו', 'שכחו', 'לא שלחו', 'לא פיטרו']],
        modelAnswer: 'כי איש לא הודיע לו להפסיק.',
      },
      {
        id: 'probe-night-guard-2',
        prompt: 'מה התפקיד החדש שלו?',
        expectedConcepts: [['לספר', 'מספר', 'למבקרים', 'מדריך', 'סיפורים']],
        modelAnswer: 'לספר למבקרים בטיילת מי עבר על הגשר.',
      },
    ],
  },
  {
    id: 'probe-contract-clause',
    title: 'סעיף שמונה',
    paragraphs: [
      'חברת השליחויות ביקשה מהמשפטנים שלה לקצר את החוזה. הוא החזיק שישים עמודים, ואף לקוח לא קרא אותו עד הסוף.',
      'כדי להוכיח זאת, הוסיפה המשפטנית הראשית משפט אחד בסעיף שמונה: לקוח שיתקשר ויאמר את המילה מטרייה יקבל החזר מלא על חודש שלם. החוזה נשלח לאלפיים איש.',
      'עברו ארבעה חודשים עד שצלצל הטלפון. על הקו הייתה מורה בגמלאות מנהריה. ״קראתי הכול״, אמרה. ״יש לכם שגיאה בעמוד ארבעים, ואני רוצה גם את הכסף וגם את התיקון.״ החוזה החדש מחזיק ארבעה עמודים, והיא ערכה אותו.',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-contract-clause-1',
        prompt: 'מה המשפטנית רצתה להוכיח?',
        expectedConcepts: [['לא קורא', 'אף אחד לא קרא', 'לא קוראים', 'ארוך', 'לא קרא', 'איש לא קורא']],
        modelAnswer: 'שאף לקוח לא קורא את החוזה עד הסוף.',
      },
      {
        id: 'probe-contract-clause-2',
        prompt: 'מי ערכה את החוזה החדש?',
        expectedConcepts: [['מורה', 'המורה', 'גמלאית', 'פנסיונרית', 'מנהריה', 'הלקוחה']],
        modelAnswer: 'המורה בגמלאות מנהריה, שמצאה גם שגיאה.',
      },
    ],
  },
  {
    id: 'probe-lost-suitcase',
    title: 'המזוודה הלא נכונה',
    paragraphs: [
      'בשדה התעופה של רומא לקח גיל מזוודה שחורה שנראתה בדיוק כמו שלו. רק במלון, כשפתח אותה, מצא בה חליפה של ליצן, אף אדום ועשרים בלונים.',
      'המספר שעל התווית היה מחוק. גיל היה אמור לשאת הרצאה בבוקר, והחליפה שלו נסעה כנראה לקרקס.',
      'הוא עלה לבמה במכנסיים המשובצים של הליצן, סיפר לקהל מה קרה ודיבר על תקלות בשרשרת אספקה. זאת הייתה ההרצאה המצליחה ביותר בכנס. בערב התקשר הליצן. הוא הופיע בחליפה האפורה של גיל, ואמר שגם הילדים מעולם לא צחקו כל כך.',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-lost-suitcase-1',
        prompt: 'מה גיל לבש בהרצאה?',
        expectedConcepts: [['ליצן', 'מכנסיים משובצים', 'משובצים', 'בגדים של ליצן']],
        modelAnswer: 'את המכנסיים המשובצים של הליצן.',
      },
      {
        id: 'probe-lost-suitcase-2',
        prompt: 'איפה הייתה החליפה של גיל?',
        expectedConcepts: [['אצל הליצן', 'ליצן', 'קרקס', 'בקרקס', 'הופיע']],
        modelAnswer: 'אצל הליצן, שהופיע בה לפני ילדים.',
      },
    ],
  },
  {
    id: 'probe-silent-orchestra',
    title: 'התזמורת ששתקה',
    paragraphs: [
      'באמצע הקונצרט נפלה הפסקת חשמל על כל העיר. התזמורת ניגנה עוד שורה או שתיים מהזיכרון, ואז השתתקו הכלים בזה אחר זה.',
      'המנצחת לא ירדה מהבמה. היא ביקשה מהקהל לעצום עיניים, אף על פי שממילא לא ראו דבר, ולהקשיב לאולם. שמעו שיעול, כיסא, גשם דק על הגג ונשימה של אלף איש.',
      'כשחזר האור, איש לא מחא כפיים. שורה אחר שורה קמו האנשים ויצאו בשקט. המבקר של העיתון כתב למחרת שזה היה הקטע היפה ביותר בתוכנית, וביקש לדעת מי הלחין אותו.',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-silent-orchestra-1',
        prompt: 'למה התזמורת הפסיקה לנגן?',
        expectedConcepts: [['חשמל', 'הפסקת חשמל', 'חושך', 'לא ראו']],
        modelAnswer: 'הייתה הפסקת חשמל, והנגנים לא ראו את התווים.',
      },
      {
        id: 'probe-silent-orchestra-2',
        prompt: 'למה הקהל הקשיב בחושך?',
        expectedConcepts: [['אולם', 'לאולם', 'שקט', 'לשקט', 'גשם', 'רעשים', 'נשימה', 'שיעול']],
        modelAnswer: 'המנצחת ביקשה להקשיב לאולם: לגשם, לשיעול ולנשימה של הקהל.',
      },
    ],
  },
  {
    id: 'probe-solar-farm',
    title: 'הכבשים והשמש',
    paragraphs: [
      'כשהקיבוץ הקים שדה של לוחות סולריים, צמחו תחתיהם עשבים גבוהים שהסתירו את האור. מכסחות נתקעו בין העמודים, וחומרי ריסוס הזיקו למי התהום.',
      'רועה מהאזור הציע פתרון פשוט: מאה כבשים. הלוחות נתנו להן צל, הן אכלו את העשב, והתפוקה של השדה עלתה בשישה אחוזים.',
      'הקושי הופיע בחורף. הכבשים גילו שהצד התחתון של הלוחות חמים ונעים, וסירבו לחזור לדיר. מאז מופיעה בדוחות של חברת החשמל שורה מיוחדת, שאיש בעיר אינו מבין: ירידה זמנית בייצור, עקב כבשה שעומדת על הכבל.',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-solar-farm-1',
        prompt: 'איזו בעיה פתרו הכבשים?',
        expectedConcepts: [['עשב', 'עשבים', 'העשבים', 'צמחייה', 'הסתירו את האור']],
        modelAnswer: 'הן אכלו את העשבים שהסתירו את האור.',
      },
      {
        id: 'probe-solar-farm-2',
        prompt: 'למה הכבשים לא רצו לחזור לדיר בחורף?',
        expectedConcepts: [['חם', 'חמים', 'נעים', 'חום', 'מתחת ללוחות']],
        modelAnswer: 'כי היה להן חם ונעים מתחת ללוחות.',
      },
    ],
  },
  {
    id: 'probe-interview-lift',
    title: 'ריאיון במעלית',
    paragraphs: [
      'תמר הגיעה לריאיון עשר דקות מוקדם, ונתקעה במעלית בין קומה שלוש לקומה ארבע. יחד איתה נתקע גבר מבוגר עם קופסה של שתילים.',
      'חצי שעה הם דיברו. הוא שאל אותה איך מחליטים איזה שתיל מקבל אור ואיזה צל, והיא ענתה שקודם בודקים מה יש לכל אחד, ורק אחר כך מחלקים. הוא צחק ורשם משהו על הקופסה.',
      'כשהגיעה סוף סוף לקומה חמש, הפקידה התנצלה: המנהל מאחר, הוא תמיד מביא שתילים ביום שלישי. תמר ראתה את הקופסה על השולחן, ועליה המילים: מתחילה ביום ראשון.',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-interview-lift-1',
        prompt: 'מי היה הגבר במעלית?',
        expectedConcepts: [['מנהל', 'המנהל', 'הבוס', 'המראיין']],
        modelAnswer: 'המנהל שהיה אמור לראיין אותה.',
      },
      {
        id: 'probe-interview-lift-2',
        prompt: 'איך תמר הבינה שהתקבלה?',
        expectedConcepts: [['קופסה', 'הקופסה', 'מתחילה', 'ביום ראשון', 'כתוב']],
        modelAnswer: 'על הקופסה היה כתוב: מתחילה ביום ראשון.',
      },
    ],
  },
  {
    id: 'probe-old-map',
    title: 'מפה עם חור',
    paragraphs: [
      'במגירה של סבתא נמצאה מפה מצוירת ביד, ובאמצע שלה חור שרוף. הנכדים היו בטוחים שמישהו ניסה להסתיר אוצר, וחפרו שבועיים בחצר לפי הקווים.',
      'הם מצאו צינור, שתי כפות וצלחת שבורה. ביום השלישי של השבוע השני חתכו בטעות את כבל הטלפון של כל הרחוב.',
      'כשסבתא חזרה מהבראה, היא הביטה בבורות ואחר כך במפה. ״זאת תוכנית של הגינה״, אמרה. ״סבא צייר אותה עם סיגריה ביד. בגלל החור הזה הוא הפסיק לעשן.״ את הבורות מילאו בשושנים.',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-old-map-1',
        prompt: 'מה חיפשו הנכדים?',
        expectedConcepts: [['אוצר', 'מטמון']],
        modelAnswer: 'אוצר.',
      },
      {
        id: 'probe-old-map-2',
        prompt: 'איך נוצר החור במפה?',
        expectedConcepts: [['סיגריה', 'עישן', 'נשרף', 'סבא']],
        modelAnswer: 'סבא צייר אותה עם סיגריה ביד, והנייר נשרף.',
      },
    ],
  },
  {
    id: 'probe-translator',
    title: 'המתורגמן',
    paragraphs: [
      'שתי משלחות נפגשו כדי לסיים סכסוך על מים. שר החוץ של המדינה הצפונית פתח בנאום זועם, וקרא לשכנים שלו גנבים. המתורגמן שתק רגע, ואז אמר בשפה השנייה: ״אדוני מודאג מאוד ממצב הנהר.״',
      'הצד השני הופתע לטובה, והשיב בנימוס. כך נמשכו השיחות שלושה ימים. כל עלבון הפך לדאגה, וכל איום לבקשה.',
      'ההסכם נחתם ביום הרביעי. שנים אחר כך נשאל המתורגמן אם לא חשש שיתגלה. ״שניהם הבינו את שתי השפות״, ענה. ״הם רק חיכו שמישהו יאמר את זה יפה.״',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-translator-1',
        prompt: 'מה עשה המתורגמן עם הדברים הקשים?',
        expectedConcepts: [['ריכך', 'שינה', 'עידן', 'יפה', 'לא תרגם', 'תרגם אחרת', 'לדאגה', 'לבקשה', 'בנימוס']],
        modelAnswer: 'הוא ריכך אותם: עלבון הפך לדאגה, ואיום לבקשה.',
      },
      {
        id: 'probe-translator-2',
        prompt: 'למה הוא לא חשש שיגלו אותו?',
        expectedConcepts: [['הבינו', 'ידעו', 'שתי השפות', 'חיכו', 'רצו']],
        modelAnswer: 'כי שני הצדדים הבינו את שתי השפות, ורק חיכו לניסוח יפה.',
      },
    ],
  },
]

export const buildSeedProbePassages = (pack: LanguagePack): ProbePassage[] =>
  probeSources.map((source) => {
    const text = source.paragraphs.join('\n')
    return {
      ...source,
      unitCount: pack.tokenize(text).length,
      verifiedCoverage: verifyLexicalCoverage(text, knownLemmas, pack, 'fluency').coverageRatio,
    }
  })

type ProbeWord = readonly [id: string, text: string, spoken: string]

const contrast = (
  contrastId: string,
  categories: readonly [string, string],
  first: readonly ProbeWord[],
  second: readonly ProbeWord[],
) =>
  [first, second].flatMap((words, answer) =>
    words.map(([id, text, spoken]) => ({ id, contrastId, text, spoken, categories, answer: answer as 0 | 1 })),
  )

/** Common words judged on three contrasts. None of them is practiced anywhere. */
export const semanticProbeSources = [
  ...contrast(
    'living',
    ['חי', 'לא חי'],
    [['horse', 'סוס', 'סוּס'], ['mouse', 'עכבר', 'עַכְבָּר'], ['bird', 'ציפור', 'צִיפּוֹר'], ['fox', 'שועל', 'שׁוּעָל'], ['bear', 'דוב', 'דּוֹב']],
    [['spoon', 'כפית', 'כַּפִּית'], ['hammer', 'פטיש', 'פַּטִּישׁ'], ['pencil', 'עיפרון', 'עִיפָּרוֹן'], ['blanket', 'שמיכה', 'שְׂמִיכָה'], ['pillow', 'כרית', 'כָּרִית']],
  ),
  ...contrast(
    'size',
    ['גדול מאדם', 'קטן מאדם'],
    [['ship', 'אונייה', 'אוֹנִיָּיה'], ['forest', 'יער', 'יַעַר'], ['tower', 'מגדל', 'מִגְדָּל'], ['mountain', 'הר', 'הַר'], ['elephant', 'פיל', 'פִּיל']],
    [['ring', 'טבעת', 'טַבַּעַת'], ['needle', 'מחט', 'מַחַט'], ['strawberry', 'תות', 'תּוּת'], ['ant', 'נמלה', 'נְמָלָה'], ['button', 'כפתור', 'כַּפְתּוֹר']],
  ),
  ...contrast(
    'feeling',
    ['נעים', 'לא נעים'],
    [['hug', 'חיבוק', 'חִיבּוּק'], ['peace', 'שלווה', 'שַׁלְוָוה'], ['caress', 'ליטוף', 'לִיטּוּף'], ['smile', 'חיוך', 'חִיּוּךְ'], ['kiss', 'נשיקה', 'נְשִׁיקָה']],
    [['grief', 'צער', 'צַעַר'], ['fear', 'פחד', 'פַּחַד'], ['anger', 'כעס', 'כַּעַס'], ['shame', 'בושה', 'בּוּשָׁה'], ['wound', 'פצע', 'פֶּצַע']],
  ),
]

export const probeWordPath = (id: string) => `probe/${id}`

export const seedSemanticProbeItems: readonly SemanticProbeItem[] = semanticProbeSources.map(
  ({ spoken: _, ...item }) => ({ ...item, audioUrl: audioUrl(probeWordPath(item.id)) }),
)

export const seedDiagnosticUnitIds: readonly string[] = [
  'shlosha-shkalim', 'hamesh-dakot', 'ani-eese', 'hu-yelekh', 'lemale', 'hi-yeshena', 'shlosh-habanot', 'ani-makir',
]

export const seedSpellingCheckUnitIds: readonly string[] = [
  'tokhnit', 'simha', 'amiti', 'tsohorayim', 'mispar', 'leihanot', 'reayon', 'ezor', 'memad', 'miyad',
  'alay', 'hakol', 'shlosha-kisaot', 'shiva-beoktober',
]

export const seedSpeakingChecksL1: readonly string[] = [
  'ספרו מה אתם תעשו מחר, ומה יעשה מישהו שגר איתכם.',
  'סכמו קנייה או אירוע: כמה היה מכל דבר, כמה זה עלה ובאיזה תאריך.',
  'הסבירו לשוכר חדש מה חובת השוכר ומה חובת המשכיר.',
  'הציגו את העבודה שלכם פעם בשתי דקות, פעם בדקה וחצי ופעם בדקה. במקום ״כאילו״ או ״אממ״, הפסקה קצרה.',
]
