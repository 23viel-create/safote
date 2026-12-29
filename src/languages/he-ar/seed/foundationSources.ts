import type {
  FoundationBlock,
  FoundationBuildItem,
  FoundationCard,
  FoundationExample,
  SoundPickItem,
} from '../../types'
import { textSlug } from './audioPaths'

/** `clip` names a recording that is not simply this text in the voice of the city. */
interface ExampleSource extends Omit<FoundationExample, 'audioUrl'> {
  clip?: string
}

interface FoundationSource extends Omit<FoundationCard, 'order' | 'explanationBlocks' | 'drills'> {
  explanationBlocks: readonly (Omit<FoundationBlock, 'examples'> & {
    examples: readonly ExampleSource[]
  })[]
  drills: readonly (
    | (Omit<SoundPickItem, 'id' | 'audioUrl'> & { clip?: string })
    | Omit<FoundationBuildItem, 'id'>
  )[]
}

type DrillSource = FoundationSource['drills'][number]

const hear = (word: string, options: readonly string[], clip?: string): DrillSource => ({
  type: 'sound_pick',
  promptL1: 'איזו מילה שמעתם?',
  word,
  options,
  answer: options.indexOf(word),
  clip,
})

const build = (
  cueL1: string,
  frame: string,
  tiles: readonly string[],
  ...answer: string[]
): DrillSource => ({ type: 'slot_build', cueL1, frame, tiles, acceptedVariants: [answer] })

const change = (
  cueL1: string,
  source: string,
  frame: string,
  tiles: readonly string[],
  ...answer: string[]
): DrillSource => ({ type: 'transform', cueL1, source, frame, tiles, acceptedVariants: [answer] })

/** Clips of قلب as four communities say it; also listed in `seedHvpt.ts`. */
const qalb = (dialect: string) => `hvpt/qalb-${dialect}`

/** The 12 cards in teaching order: ear and manners first, script later. */
export const foundationSources: readonly FoundationSource[] = [
  {
    id: 'dialect-map',
    trackId: 'letters_sounds',
    targetTrackLevel: 1,
    titleL1: 'איזו ערבית לומדים כאן',
    summaryL1: 'מדברים עירונית, ומקשיבים לכולם.',
    relatedTags: ['trap:qaf'],
    explanationBlocks: [
      {
        ruleL1: 'אתם תדברו בניב העירוני, המדני, של ירושלים, יפו, חיפה ונצרת. מבינים אותו בכל הארץ, והוא נשמע ניטרלי.',
        examples: [
          { target: 'شو بدّك؟', glossL1: 'מה אתה רוצה?' },
          { target: 'إيش بتشتغل؟', glossL1: 'במה אתה עובד?' },
        ],
      },
      {
        ruleL1: 'בכפרים, אצל הדרוזים ואצל הבדואים חלק מהצלילים שונים. הסימן הכי ברור הוא {ق}. את אלה צריך להבין, לא לחקות.',
        examples: [
          { target: '[ق]لب', glossL1: 'לב, בעיר', clip: qalb('madani') },
          { target: '[ق]لب', glossL1: 'לב, אצל הדרוזים', soundL1: 'קַלְבּ', clip: qalb('druze') },
          { target: '[ق]لب', glossL1: 'לב, אצל הבדואים', soundL1: 'גַלְבּ', clip: qalb('bedouin') },
        ],
      },
      {
        ruleL1: 'ברחוב מתערבבות גם מילים מעברית. זה טבעי, וזה לא הניב שמתרגלים.',
        examples: [{ target: 'بعد [الرمزور]', glossL1: 'אחרי הרמזור' }],
      },
    ],
    hebrewContrastL1: 'רבים לומדים בבית הספר ערבית ספרותית ואז לא מבינים ברחוב. כאן מתחילים מהרחוב, והכתובה תבוא אחר כך.',
    drills: [
      build('מה אתה רוצה?', '___ بدّك؟', ['مين', 'شو', 'وين'], 'شو'),
      build('במה אתה עובד?', '___ بتشتغل؟', ['وين', 'إيش', 'بكرا'], 'إيش'),
      build('יש לי משהו קטן', 'عندي ___ صغير', ['شو', 'إشي', 'إيش'], 'إشي'),
      hear('قهوة', ['قهوة', 'خبز']),
      build('הוא מוכשר כמוך', 'هو شاطر ___', ['زيّك', 'عندك', 'معك'], 'زيّك'),
    ],
  },
  {
    id: 'emphatics',
    trackId: 'letters_sounds',
    targetTrackLevel: 2,
    titleL1: 'העיצורים הנחציים',
    summaryL1: 'ארבעה עיצורים כבדים שמכהים את התנועה שלידם.',
    relatedTags: ['sound:sin-sad', 'sound:sayf-sad', 'sound:ta-tah', 'sound:dal-dad', 'trap:emphatic'],
    explanationBlocks: [
      {
        ruleL1: 'ב-{ص}, {ض}, {ط} ו-{ظ} קצה הלשון נשאר במקום, וגב הלשון עולה לאחור. חלל הפה גדל, והצליל נעשה עמוק.',
        examples: [
          { target: '[ص]يف', glossL1: 'קיץ' },
          { target: '[ط]ين', glossL1: 'בוץ' },
          { target: '[ض]يف', glossL1: 'אורח' },
        ],
      },
      {
        ruleL1: 'הקשיבו לתנועה ולא לעיצור: ליד {س} היא בהירה, קרובה ל״אֶ״. ליד {ص} היא כהה, קרובה ל״אוֹ״.',
        examples: [
          { target: '[س]ار', glossL1: 'הלך' },
          { target: '[ص]ار', glossL1: 'קרה, נעשה' },
        ],
      },
      {
        ruleL1: 'הכובד מתפשט לכל ההברה, ולפעמים לכל המילה.',
        examples: [{ target: 'م[ص]اري', glossL1: 'כסף' }],
      },
    ],
    hebrewContrastL1: 'בעברית ט ו-ת נשמעות אותו דבר, ו-צ היא ״טס״. לכן האוזן מתעלמת מהכובד, וצריך לאמן אותה מחדש.',
    drills: [
      hear('صيف', ['سيف', 'صيف']),
      hear('سار', ['سار', 'صار']),
      hear('طين', ['تين', 'طين']),
      hear('دار', ['دار', 'ضار']),
      hear('صار', ['سار', 'صار']),
      hear('تين', ['تين', 'طين']),
    ],
  },
  {
    id: 'pharyngeals',
    trackId: 'letters_sounds',
    targetTrackLevel: 3,
    titleL1: 'הגרון חוזר לעבוד',
    summaryL1: '{ح} מול {خ}, ו-{ع} מול {أ}: ארבעה צלילים, ארבע מילים שונות.',
    relatedTags: ['sound:ha-kha', 'sound:ayn-hamza', 'trap:pharyngeal'],
    explanationBlocks: [
      {
        ruleL1: '{ح} היא נשיפה חמה מעומק הגרון, כמו לאדות משקפיים. {خ} מגרדת, והיא ה-ח הישראלית הרגילה.',
        examples: [
          { target: '[ح]ال', glossL1: 'מצב' },
          { target: '[خ]ال', glossL1: 'דוד, אח של האם' },
        ],
      },
      {
        ruleL1: '{ع} היא כיווץ של הגרון עם קול. {أ} היא רק עצירה קצרה, כמו א.',
        examples: [
          { target: '[ع]مل', glossL1: 'מעשה, עבודה' },
          { target: '[أ]مل', glossL1: 'תקווה' },
        ],
      },
      {
        ruleL1: 'שתיהן חשובות גם באמצע מילה ובסופה.',
        examples: [
          { target: 'شار[ع]', glossL1: 'רחוב' },
          { target: 'ل[ح]م', glossL1: 'בשר' },
        ],
      },
    ],
    hebrewContrastL1: 'סבים וסבתות מיוצאי ארצות ערב הבחינו גם בעברית בין ח ל-כ ובין ע ל-א. הצלילים האלה מוכרים מהבית או מהתפילה.',
    drills: [
      hear('حال', ['حال', 'خال']),
      hear('أمل', ['عمل', 'أمل']),
      hear('خال', ['حال', 'خال']),
      hear('عمل', ['عمل', 'أمل']),
      hear('لحم', ['لحم', 'خبز']),
    ],
  },
  {
    id: 'echo-root',
    trackId: 'patterns',
    targetTrackLevel: 1,
    titleL1: 'כלל ההד: עונים באותו שורש',
    summaryL1: 'איך יודעים מה עונים לברכה, גם כשלא למדתם אותה.',
    relatedTags: [
      'pattern:call-marhaba', 'pattern:call-sabah', 'pattern:call-salam', 'pattern:call-afiye',
      'pattern:call-ideyk', 'pattern:call-salame', 'pattern:call-naiman', 'pattern:call-mabruk',
      'pattern:call-tsharrafna', 'pattern:call-sahten', 'pattern:call-dayme', 'pattern:call-biddak',
    ],
    explanationBlocks: [
      {
        ruleL1: 'ברכה היא חצי משפט, והצד השני חייב להשלים אותה. בדרך כלל התשובה לוקחת את השורש ששמעתם ומחזירה אותו עם {الله}.',
        examples: [
          { target: 'الله يعطيك ال[عافي]ة', glossL1: 'שייתן לך כוח' },
          { target: 'الله ي[عافي]ك', glossL1: 'שייתן גם לך בריאות' },
        ],
      },
      {
        ruleL1: 'לפעמים מגדילים את הברכה: שלום הופך לשניים, ובוקר טוב לבוקר של אור.',
        examples: [
          { target: 'مرحب[تين]', glossL1: 'שלום כפול' },
          { target: 'صباح [النور]', glossL1: 'בוקר אור' },
        ],
      },
      {
        ruleL1: 'ויש כמה תשובות קבועות שפשוט זוכרים.',
        examples: [{ target: 'على قلبك', glossL1: 'על ליבך, אחרי בתיאבון' }],
      },
    ],
    hebrewContrastL1: 'בעברית ״תודה״ סוגרת הכול. כאן {شكرا} במקום תשובה לברכה נשמעת קרירה מעט.',
    drills: [
      build('עונים ל-בוקר טוב', 'صباح الخير! ___ النور', ['مساء', 'صباح', 'سلام'], 'صباح'),
      build('עונים ל-מזל טוב', 'مبروك! الله ___ فيك', ['يسلمك', 'يعافيك', 'يبارك'], 'يبارك'),
      build('עונים למי שבירך על כוח', 'الله يعطيك العافية! الله ___', ['يعافيك', 'يبارك', 'صحتين'], 'يعافيك'),
      build('עונים ל-ברוך שובך', 'الحمد لله عالسلامة! الله ___', ['يعافيك', 'يسلمك', 'مبروك'], 'يسلمك'),
      build('עונים ל-שלום עליכם', 'السلام عليكم! ___ السلام', ['وعليكم', 'مرحبا', 'صباح'], 'وعليكم'),
    ],
  },
  {
    id: 'dugri-musayara',
    trackId: 'patterns',
    targetTrackLevel: 2,
    titleL1: 'דוגרי מול מוסאירה',
    summaryL1: 'איך מבקשים בלי להישמע תוקפניים, ולמי קוראים אבו.',
    relatedTags: ['pattern:soft-request', 'pattern:address-titles', 'pattern:allah-markers'],
    explanationBlocks: [
      {
        ruleL1: 'מוסאירה היא התחשבות: עוטפים את הבקשה כדי לשמור על כבוד שני הצדדים. קודם ברכה, אחר כך {لو سمحت}, ואז {ممكن}.',
        examples: [{ target: 'يعطيك العافية، [لو سمحت] ممكن قهوة؟', glossL1: 'שיהיה לך כוח, אפשר קפה בבקשה?' }],
      },
      {
        ruleL1: 'פונים בתואר לפי גיל ומין, לא בשם פרטי.',
        examples: [
          { target: 'يا [عمو]', glossL1: 'לאיש מבוגר' },
          { target: 'يا [خالتو]', glossL1: 'לאישה מבוגרת' },
          { target: 'يا [أخوي]', glossL1: 'לגבר בן גילכם' },
        ],
      },
      {
        ruleL1: 'הכוניה היא כינוי של כבוד על שם הבן הבכור: אבו או אם, ואז השם.',
        examples: [
          { target: '[أبو] سمير', glossL1: 'אבא של סמיר' },
          { target: '[إم] سمير', glossL1: 'אימא של סמיר' },
        ],
      },
    ],
    hebrewContrastL1: 'דוגרי ישראלי נחשב כנות. בערבית אותה ישירות עלולה להישמע כמו פקודה, גם אם התכוונתם לטוב.',
    drills: [
      build('סליחה (לגבר), אפשר מים?', '___ ممكن ميّ؟', ['بدّي', 'لو سمحت', 'هات'], 'لو سمحت'),
      build('שלום, לאישה מבוגרת', 'مرحبا يا ___', ['عمو', 'خالتو', 'أخوي'], 'خالتو'),
      build('בוקר טוב, אבא של סמיר', 'صباح الخير يا ___ سمير', ['ابن', 'أبو', 'إم'], 'أبو'),
      change('רככו את הבקשה', 'بدّي قهوة.', 'لو سمحت ___ قهوة؟', ['بدّك', 'ممكن', 'لازم'], 'ممكن'),
      build('ברכה למי שעובד', 'يعطيك ___', ['مبروك', 'العافية', 'صحتين'], 'العافية'),
    ],
  },
  {
    id: 'face-saving',
    trackId: 'patterns',
    targetTrackLevel: 3,
    titleL1: 'לסרב בלי לפגוע, ו-{تفضّل}',
    summaryL1: 'שלושה צעדים ל״לא״ מכבד, ומילה אחת לכל הזמנה.',
    relatedTags: ['pattern:soft-refusal', 'pattern:tfaddal'],
    explanationBlocks: [
      {
        ruleL1: 'מסרבים בשלושה צעדים: תודה, הלוואי, וסיבה מבחוץ. הסיבה לא תלויה בכם, ולכן אף אחד לא נפגע.',
        examples: [
          { target: '[يسلمو]', glossL1: 'תודה' },
          { target: 'والله [يا ريت]', glossL1: 'באמת הלוואי' },
          { target: 'بس [عندي موعد]', glossL1: 'אבל יש לי פגישה' },
        ],
      },
      {
        ruleL1: 'סוגרים בפתח לפעם הבאה. {إن شاء الله} כאן היא לפעמים גם ״לא״ עדין.',
        examples: [{ target: '[إن شاء الله] مرة تانية', glossL1: 'בפעם אחרת, בעזרת השם' }],
      },
      {
        ruleL1: 'כשמזמינים, מגישים או מפנים דרך אומרים {تفضّل}. לאישה מוסיפים אִי, ולכמה אנשים אוּ.',
        examples: [
          { target: 'تفضّل', glossL1: 'בבקשה, לגבר' },
          { target: 'تفضّل[ي]', glossL1: 'בבקשה, לאישה' },
          { target: 'تفضّل[وا]', glossL1: 'בבקשה, לכמה אנשים' },
        ],
      },
    ],
    hebrewContrastL1: 'מארח יציע שוב גם אחרי ״לא״ ראשון. זה לא לחץ אלא נימוס, ומצפים שתסרבו פעם או פעמיים לפני שתסכימו.',
    drills: [
      build('תודה, הלוואי, אבל יש לי עבודה', '___ يا ريت، بس عندي شغل', ['لا،', 'يسلمو،', 'خلص،'], 'يسلمو،'),
      build('בפעם אחרת, בעזרת השם', '___ مرة تانية', ['الحمد لله', 'إن شاء الله', 'ما شاء الله'], 'إن شاء الله'),
      change('עכשיו לאישה', 'تفضّل، اشرب قهوة.', '___ اشربي قهوة', ['تفضّل،', 'تفضّلي،', 'تفضّلوا،'], 'تفضّلي،'),
      change('עכשיו לכמה אנשים', 'تفضّل، الباب مفتوح.', '___ الباب مفتوح', ['تفضّلي،', 'تفضّلوا،', 'تفضّل،'], 'تفضّلوا،'),
      build('באמת הלוואי, אבל אני עייף', 'والله يا ريت، ___ أنا تعبان', ['كمان', 'بس', 'يلّا'], 'بس'),
    ],
  },
  {
    id: 'false-friends',
    trackId: 'patterns',
    targetTrackLevel: 5,
    titleL1: 'חמישה עשר חברים מדומים',
    summaryL1: 'מילים שנשמעות עברית, ואומרות משהו אחר.',
    relatedTags: ['trap:false_friend'],
    explanationBlocks: [
      {
        ruleL1: 'אוכל ובית. {لبن} הוא יוגורט ולא צבע, ו-{عمّ} הוא דוד.',
        examples: [
          { target: 'لحم', glossL1: 'בשר, לא לחם' },
          { target: 'لبن', glossL1: 'יוגורט, לא לבן' },
          { target: 'عمّ', glossL1: 'דוד, לא עם' },
          { target: 'فرح', glossL1: 'שמחה, לא פרח' },
        ],
      },
      {
        ruleL1: 'מקום, זמן ואנשים.',
        examples: [
          { target: 'مدينة', glossL1: 'עיר, לא מדינה' },
          { target: 'مكتب', glossL1: 'משרד, לא מכתב' },
          { target: 'نهار', glossL1: 'יום, לא נהר' },
          { target: 'خريف', glossL1: 'סתיו, לא חריף' },
          { target: 'شاطر', glossL1: 'מוכשר, לא שוטר' },
          { target: 'خبر', glossL1: 'ידיעה, לא חבר' },
        ],
      },
      {
        ruleL1: 'פעולות ורעיונות.',
        examples: [
          { target: 'سفر', glossL1: 'נסיעה, לא ספר' },
          { target: 'حكى', glossL1: 'דיבר, לא חיכה' },
          { target: 'يرتاح', glossL1: 'לנוח, לא לרתוח' },
          { target: 'أمر', glossL1: 'הוראה, לא אמר' },
          { target: 'عبد', glossL1: 'סגד, לא עבד במשרד' },
        ],
      },
    ],
    hebrewContrastL1: 'הדמיון בין השפות עוזר ברוב המקרים. את החמש עשרה האלה כדאי לשים בצד, כי בהן הניחוש מטעה.',
    drills: [
      build('אני רוצה לחם', 'بدّي ___', ['لحم', 'خبز', 'لبن'], 'خبز'),
      build('אני במשרד', 'أنا ___', ['بالمدينة', 'بالمكتب', 'بالكتاب'], 'بالمكتب'),
      build('זה ספר טוב', 'هاد ___ حلو', ['سفر', 'كتاب', 'خبر'], 'كتاب'),
      build('הוא עבד אתמול במשרד', '___ مبارح بالمكتب', ['عبد', 'اشتغل', 'حكى'], 'اشتغل'),
      build('האוכל חריף', 'الأكل ___', ['خريف', 'حارّ', 'حلو'], 'حارّ'),
      hear('خريف', ['حارّ', 'خريف']),
    ],
  },
  {
    id: 'verb-frame',
    trackId: 'patterns',
    targetTrackLevel: 8,
    titleL1: 'שלד הפועל המדובר',
    summaryL1: 'שלושה כלים קטנים שמספיקים לרוב השיחות.',
    relatedTags: ['pattern:b-present', 'pattern:ma-sh', 'pattern:biddi', 'pattern:andi-construct'],
    explanationBlocks: [
      {
        ruleL1: 'להווה ולהרגלים מוסיפים {بـ} לפני הפועל. גם עתיד קרוב: {بشوفك بكرا}.',
        examples: [
          { target: '[ب]كتب', glossL1: 'אני כותב' },
          { target: '[بت]كتب', glossL1: 'אתה כותב, היא כותבת' },
          { target: '[بن]كتب', glossL1: 'אנחנו כותבים' },
        ],
      },
      {
        ruleL1: 'רוצים עם {بدّ} וסיומת. אחריה הפועל בא בלי {بـ}.',
        examples: [
          { target: '[بدّي] أرتاح', glossL1: 'אני רוצה לנוח' },
          { target: '[بدّك] تشرب؟', glossL1: 'אתה רוצה לשתות?' },
        ],
      },
      {
        ruleL1: 'שוללים משני הצדדים: {ما} לפני, ו-{ش} בסוף.',
        examples: [
          { target: '[ما] بعرف[ش]', glossL1: 'אני לא יודע' },
          { target: '[ما] بدّي[ش]', glossL1: 'אני לא רוצה' },
          { target: '[ما] عندي[ش]', glossL1: 'אין לי' },
        ],
      },
    ],
    hebrewContrastL1: 'בעברית אומרים ״אני לא יודע״ בשתי מילים לפני הפועל. כאן השלילה עוטפת אותו, והגוף כבר בתוך הפועל.',
    drills: [
      change('שללו', 'بعرف.', 'ما ___', ['بعرف', 'بعرفش', 'بدّيش'], 'بعرفش'),
      build('אני רוצה לנוח', '___ أرتاح', ['بدّك', 'بدّي', 'عندي'], 'بدّي'),
      change('עכשיו אנחנו', 'بكتب كتاب.', '___ كتاب', ['بتكتب', 'بنكتب', 'بيكتب'], 'بنكتب'),
      change('שללו', 'عندي وقت.', 'ما ___ وقت', ['بدّيش', 'عنديش', 'عندك'], 'عنديش'),
      build('אתה רוצה לשתות משהו?', '___ تشرب إشي؟', ['بدّي', 'بدّك', 'بدّه'], 'بدّك'),
    ],
  },
  {
    id: 'semitic-transfer',
    trackId: 'patterns',
    targetTrackLevel: 11,
    titleL1: 'מה העברית כבר נתנה לכם',
    summaryL1: 'שורשים, משקלים והחלפות צלילים שפותחים מאות מילים.',
    relatedTags: ['pattern:root-families'],
    explanationBlocks: [
      {
        ruleL1: 'שלוש אותיות שורש ותבנית סביבן, בדיוק כמו בעברית. מקום מתחיל לרוב ב-{مـ}.',
        examples: [
          { target: '[كتب]', glossL1: 'כתב' },
          { target: 'م[كتب]', glossL1: 'מקום שכותבים בו: משרד' },
          { target: '[كت]ا[ب]', glossL1: 'ספר' },
        ],
      },
      {
        ruleL1: 'יש החלפות קבועות: ש עברית היא לעיתים קרובות {س}, ו-ז היא לפעמים {د}.',
        examples: [
          { target: '[س]لام', glossL1: 'שלום' },
          { target: '[د]هب', glossL1: 'זהב' },
          { target: 'را[س]', glossL1: 'ראש' },
        ],
      },
      {
        ruleL1: 'גם הבניינים מקבילים: אות כפולה כמו פיעל, ו-{اشتغل} בנוי כמו התפעל.',
        examples: [
          { target: 'خلّص', glossL1: 'סיים' },
          { target: 'اشتغل', glossL1: 'עבד' },
        ],
      },
    ],
    hebrewContrastL1: 'זה היתרון הגדול שלכם על פני דובר אנגלית. נחשו לפי השורש, ובדקו מול ההקשר.',
    drills: [
      build('הוא במקום שבו כותבים', 'هو ___', ['بكتاب', 'بالمكتب', 'بكتب'], 'بالمكتب'),
      build('יש לי עבודה', 'عندي ___', ['بشتغل', 'شغل', 'كتاب'], 'شغل'),
      build('כואב לי הראש', 'عندي وجع ___', ['ناس', 'راس', 'سلام'], 'راس'),
      build('אני עובד מחר', '___ بكرا', ['شغل', 'بشتغل', 'اشتغل'], 'بشتغل'),
      build('זה הספר שלי', 'هاد ___', ['مكتبي', 'كتابي', 'بكتب'], 'كتابي'),
    ],
  },
  {
    id: 'skeleton-dots',
    trackId: 'letters_sounds',
    targetTrackLevel: 5,
    titleL1: 'שלד ונקודות',
    summaryL1: 'שש משפחות של צורות, ושש אותיות שלא מתחברות הלאה.',
    relatedTags: [],
    explanationBlocks: [
      {
        ruleL1: 'הרבה אותיות חולקות גוף אחד, ורק הנקודות מבדילות. לומדים גוף אחד, ומקבלים כמה אותיות.',
        examples: [
          { target: '[ب]يت', glossL1: 'בית' },
          { target: '[ت]ين', glossL1: 'תאנים' },
          { target: '[ن]اس', glossL1: 'אנשים' },
        ],
      },
      {
        ruleL1: 'האותיות מתחברות, ולכן צורתן משתנה: בתחילת מילה, באמצע ובסוף. הגוף מתקצר, והנקודות נשארות.',
        examples: [
          { target: '[ع]ربي', glossL1: 'ערבי, ערבית' },
          { target: 'شار[ع]', glossL1: 'רחוב' },
        ],
      },
      {
        ruleL1: 'שש אותיות לא נותנות יד לאות שמשמאלן: {ا}, {د}, {ذ}, {ر}, {ز}, {و}. אחריהן יש רווח קטן בתוך המילה.',
        examples: [
          { target: '[دار]', glossL1: 'בית, חמולה' },
          { target: '[و]لد', glossL1: 'ילד' },
        ],
      },
    ],
    hebrewContrastL1: 'גם בעברית יש אותיות סופיות. כאן זה קורה כמעט לכל אות, אבל תמיד לפי אותו היגיון.',
    drills: [
      hear('بيت', ['بيت', 'زيت']),
      hear('زيت', ['بيت', 'زيت']),
      hear('ناس', ['ناس', 'راس']),
      hear('راس', ['ناس', 'راس']),
      build('השלימו: בית', 'هاد ___', ['بنت', 'بيت', 'زيت'], 'بيت'),
    ],
  },
  {
    id: 'unvoweled-reading',
    trackId: 'patterns',
    targetTrackLevel: 14,
    titleL1: 'לקרוא בלי תנועות',
    summaryL1: 'איך השורש משלים את מה שלא כתוב.',
    relatedTags: [],
    explanationBlocks: [
      {
        ruleL1: 'כמו בעברית בלי ניקוד, התנועות הקצרות לא כתובות. רק {ا}, {و} ו-{ي} מסמנות תנועות ארוכות.',
        examples: [
          { target: 'ك[ا]س', glossL1: 'כוס' },
          { target: 'ن[و]ر', glossL1: 'אור' },
        ],
      },
      {
        ruleL1: 'מוצאים קודם את שלוש אותיות השורש, ואז את מה שנוסף מסביב.',
        examples: [
          { target: 'بت[كتب]', glossL1: 'את כותבת, אתה כותב' },
          { target: 'الم[كتب]', glossL1: 'המשרד' },
          { target: '[شغل]ك', glossL1: 'העבודה שלך' },
        ],
      },
      {
        ruleL1: 'שדה מעל אות מכפילה אותה. לרוב לא כותבים אותה, וההקשר מספיק.',
        examples: [{ target: 'س[كّ]ر', glossL1: 'סוכר' }],
      },
    ],
    hebrewContrastL1: 'אתם כבר עושים את זה כל יום: ״ספר״ בעברית הוא חמש מילים שונות, ואף אחד לא מתבלבל.',
    drills: [
      build('העבודה שלך במשרד?', '___ بالمكتب؟', ['كتابك', 'شغلك', 'بشتغل'], 'شغلك'),
      build('היא כותבת ספר', '___ كتاب', ['بكتب', 'بتكتب', 'مكتب'], 'بتكتب'),
      build('הסוכר בתוך הקפה', '___ بالقهوة', ['الشغل', 'السكّر', 'الكتاب'], 'السكّر'),
      build('המשרד סגור', '___ مسكّر', ['الكتاب', 'المكتب', 'السكّر'], 'المكتب'),
      build('הבית גדול', '___ كبير', ['الباب', 'البيت', 'الزيت'], 'البيت'),
    ],
  },
  {
    id: 'etymological-spelling',
    trackId: 'letters_sounds',
    targetTrackLevel: 7,
    titleL1: 'כותבים {قلب}, אומרים אַלְבּ',
    summaryL1: 'הכתיב שומר על המקור, ומגשר אל הערבית הכתובה.',
    relatedTags: [],
    explanationBlocks: [
      {
        ruleL1: 'הכתיב לא משתנה לפי הניב. כל קהילה קוראת את אותה {ق} בדרך שלה, וכך כולם מבינים את אותו שלט.',
        examples: [
          { target: '[ق]لب', glossL1: 'לב, בעיר', clip: qalb('madani') },
          { target: '[ق]لب', glossL1: 'לב, בכפרים במשולש', soundL1: 'כַּלְבּ', clip: qalb('rural') },
          { target: '[ق]لب', glossL1: 'לב, אצל הדרוזים', soundL1: 'קַלְבּ', clip: qalb('druze') },
          { target: '[ق]لب', glossL1: 'לב, אצל הבדואים', soundL1: 'גַלְבּ', clip: qalb('bedouin') },
        ],
      },
      {
        ruleL1: 'גם {ث} ו-{ذ} נשארות בכתב, ונשמעות ת, ד, ס או ז.',
        examples: [
          { target: '[ث]وم', glossL1: 'שום' },
          { target: '[ذ]هب', glossL1: 'זהב' },
        ],
      },
      {
        ruleL1: 'בחדשות ובשלטים אומרים את כל הצלילים כמו שהם כתובים. מי שמכיר את הכתיב כבר בחצי הדרך לשם.',
        examples: [{ target: 'م[ق]هى', glossL1: 'בית קפה, על שלט' }],
      },
    ],
    hebrewContrastL1: 'כך גם בעברית: כותבים ״קול״ ו״כל״ אחרת, ושומעים אותו דבר.',
    drills: [
      {
        type: 'sound_pick',
        promptL1: 'איפה אומרים כך {قلب}?',
        word: 'قلب',
        options: ['أهل المدينة', 'الدروز'],
        answer: 0,
        clip: qalb('madani'),
      },
      {
        type: 'sound_pick',
        promptL1: 'ואיפה אומרים כך {قلب}?',
        word: 'قلب',
        options: ['البدو', 'الدروز'],
        answer: 0,
        clip: qalb('bedouin'),
      },
      {
        type: 'sound_pick',
        promptL1: 'וכך?',
        word: 'قلب',
        options: ['البدو', 'أهل القرى'],
        answer: 1,
        clip: qalb('rural'),
      },
      hear('قهوة', ['قهوة', 'خبز']),
      build('אני רוצה קפה', 'بدّي ___', ['قلب', 'قهوة', 'قمر'], 'قهوة'),
    ],
  },
]

/** What is read aloud: the text without the marks around the part to notice. */
export const spokenText = (target: string) => target.replace(/[[\]]/g, '')

/** The same word or sentence shares one clip wherever it appears. */
export const foundationAudioPath = (text: string, clip?: string) =>
  clip ?? `foundations/${textSlug(spokenText(text))}`

/** Every text that needs a clip of its own, once. */
export const foundationAudioTexts: readonly string[] = [
  ...new Set(
    foundationSources
      .flatMap(({ explanationBlocks, drills }) => [
        ...explanationBlocks.flatMap(({ examples }) =>
          examples.flatMap(({ target, clip }) => (clip ? [] : target)),
        ),
        ...drills.flatMap((drill) =>
          drill.type === 'sound_pick' && !drill.clip ? drill.word : [],
        ),
      ])
      .map(spokenText),
  ),
]
