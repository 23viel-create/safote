import { textSlug } from './audioPaths'
import { type FoundationSource, build, example, hear, said } from './foundationSourceTypes'
import { sentenceCards } from './foundationSourcesSentences'

const soundCards: readonly FoundationSource[] = [
  {
    id: 'semitic-bridge',
    trackId: 'letters_sounds',
    targetTrackLevel: 1,
    titleL1: 'הגשר השמי: כמה אמהרית כבר יש לכם',
    summaryL1: 'שורשים, בניינים, זכר ונקבה: המנגנון מוכר. רק הצלילים והסדר זזו.',
    relatedTags: ['trap:cognate'],
    explanationBlocks: [
      {
        ruleL1: 'עשרות מילים הן אחיות של מילים עבריות. ש׳ נעשתה {ሰ}, ח׳ וע׳ כמעט נעלמו, צ׳ וט׳ וק׳ קיבלו פיצוץ.',
        examples: [example('ሰላም', 'שלום'), example('ቤት', 'בית'), example('ዓይን', 'עין'), example('ስም', 'שם')],
      },
      {
        ruleL1: 'גם כאן פועל בנוי משורש ותבנית, ותוספת קטנה משנה את התפקיד: שבר, נשבר.',
        examples: [example('ሰበረ', 'שבר'), example('ተሰበረ', 'נשבר'), example('ሰማ', 'שמע')],
      },
      {
        ruleL1: 'יש זכר ונקבה, אבל רק לאנשים זה באמת קבוע. חפץ הוא לרוב זכר, וחפץ קטן או חביב יכול להיות נקבה.',
        examples: [example('እሱ ሐኪም ነው', 'הוא רופא'), example('እሷ ሐኪም ናት', 'היא רופאה')],
      },
    ],
    hebrewContrastL1: 'הדמיון עוזר לזכור מילים, לא לבנות משפטים. הסדר הפוך, ועליו יש כרטיס נפרד.',
    drills: [
      hear('ሰላም', ['ሰላም', 'ሰማይ']),
      hear('ዓይን', ['አፍ', 'ዓይን']),
      build('לב', '___', ['ልጅ', 'ልብ', 'ራስ'], 'ልብ'),
      build('הספלון נשבר', 'ስኒው ___', ['ሰበረ', 'ሰማ', 'ተሰበረ'], 'ተሰበረ'),
      build('היא מורה', 'እሷ አስተማሪ ___', ['ነው', 'ናት', 'ነኝ'], 'ናት'),
    ],
  },
  {
    id: 'fidel-logic',
    trackId: 'letters_sounds',
    targetTrackLevel: 2,
    titleL1: 'הפידל הוא נוסחה, לא 231 ציורים',
    summaryL1: 'כל סימן הוא עיצור ותנועה. מזהים את העיצור לפי הגוף, ואת התנועה לפי מה שקרה לרגל.',
    relatedTags: [],
    explanationBlocks: [
      {
        ruleL1: 'שבעה סדרים לכל עיצור, תמיד באותה שורה: {ለ ሉ ሊ ላ ሌ ል ሎ}. קו באמצע מימין הוא אוּ, קו למטה אִי, טבעת למטה אֵ.',
        examples: [said('[ቡ]ና', 'קפה'), said('መ[ኪ]ና', 'מכונית'), said('[ቤ]ት', 'בית')],
      },
      {
        ruleL1: 'סדר 4, אַ, משנה רגליים לפי המשפחה: בלי רגליים צומחת אחת, רגל אחת נכפפת, ובשתיים או שלוש הימנית מתארכת.',
        examples: [said('[ማ]ር', 'דבש'), said('[ታ]ሪክ', 'סיפור'), said('ሰ[ላ]ም', 'שלום'), said('በ[ጣ]ም', 'מאוד')],
      },
      {
        ruleL1: 'סדר 6 הוא היחיד בלי צליל קבוע: פעם אִ קצרצרה ופעם כלום. בתחילת מילה יש תנועה, בסוף אין.',
        examples: [said('[ም]ግብ', 'אוכל'), said('ሰላ[ም]', 'שלום'), said('[ት]ልቅ', 'גדול')],
      },
    ],
    hebrewContrastL1: 'חשבו על ניקוד שנדבק לאות והפך לחלק ממנה. מי שקורא עברית מנוקדת כבר מכיר את הרעיון.',
    drills: [
      hear('ቤት', ['ቤት', 'ቡና']),
      hear('ማን', ['ምን', 'ማን']),
      hear('ታሪክ', ['ተራ', 'ታሪክ']),
      build('בית: בֵּ ואז ת׳', '___', ['ባት', 'ቤት', 'ቡት'], 'ቤት'),
      build('שלום: סֶ, לַ, ם', '___', ['ሰሌም', 'ሱላም', 'ሰላም'], 'ሰላም'),
    ],
  },
  {
    id: 'five-ejectives',
    trackId: 'letters_sounds',
    targetTrackLevel: 3,
    titleL1: 'חמישה עיצורים שמתפוצצים בלי ריאות',
    summaryL1: '{ጠ ቀ ጸ ጨ ጰ}: גרון סגור, פקיעה, ואין רוח. בלי זה ״בא״ נשמע ״הרביץ״.',
    relatedTags: ['trap:ejective', 'sound:ej-t', 'sound:ej-k', 'sound:ej-s', 'sound:ej-ch', 'sound:ej-p', 'sound:ej-t-mid'],
    explanationBlocks: [
      {
        ruleL1: 'שלושה צעדים: עוצרים נשימה כמו לפני הרמת משהו כבד, סוגרים את הלשון, ופותחים אותה לפני הגרון. נשמעת פקיעה יבשה.',
        examples: [said('[ጠ]ራ', 'קרא לו'), said('[ቀ]ን', 'יום'), said('[ጾ]ም', 'צום')],
      },
      {
        ruleL1: 'בדיקה: נייר דק מול הפה. ב-{ተ} הוא זז, ב-{ጠ} הוא כמעט לא זז.',
        examples: [said('[ተ]ራ', 'תור'), said('[ጠ]ራ', 'קרא לו')],
      },
      {
        ruleL1: 'גם אחרי תנועה: התנועה שאחרי פיצוץ מתחילה בבת אחת, חדה יותר.',
        examples: [said('መ[ጣ]', 'בא'), said('መ[ታ]', 'הרביץ'), said('በ[ጣ]ም', 'מאוד')],
      },
    ],
    hebrewContrastL1: 'בעברית ט׳ ות׳, ק׳ וכ׳ הן אותו צליל. הכתב שלנו זוכר את ההבדל, והאמהרית עדיין שומעת אותו.',
    drills: [
      hear('ጠራ', ['ተራ', 'ጠራ']),
      hear('ሰም', ['ሰም', 'ጾም']),
      hear('መጣ', ['መታ', 'መጣ']),
      build('חנות', '___', ['ሱክ', 'ሱቅ', 'ሱግ'], 'ሱቅ'),
      build('בוקר', '___', ['ተዋት', 'ደዋት', 'ጠዋት'], 'ጠዋት'),
    ],
  },
  {
    id: 'long-letters',
    trackId: 'letters_sounds',
    targetTrackLevel: 4,
    titleL1: 'עיצור ארוך: ההבדל שהכתב מסתיר',
    summaryL1: '{አለ} היא ״יש״ או ״אמר״. רק אורך הל׳ מבדיל, ואף סימן לא מסגיר אותו.',
    relatedTags: [
      'trap:gemination', 'sound:gem-ale', 'sound:gem-gena', 'sound:gem-lega', 'sound:gem-sefi',
      'sound:gem-wana', 'sound:gem-shifta', 'sound:gem-yisemal',
    ],
    explanationBlocks: [
      {
        ruleL1: 'חוק ראשון: בעיצור נמשך, כמו ל׳, נ׳ או ס׳, הלשון פשוט נשארת במקום בערך פי שניים.',
        examples: [said('ቡ[ና]', 'קפה'), said('ት[ል]ቅ', 'גדול'), said('እ[ሱ]', 'הוא')],
      },
      {
        ruleL1: 'חוק שני: בעיצור סוגר, כמו ב׳, ד׳ או ט׳, שומעים שקט קצר לפני הפתיחה.',
        examples: [said('ዳ[ቦ]', 'לחם'), said('መ[ጣ]', 'בא'), said('ሰ[በ]ረ', 'שבר')],
      },
      {
        ruleL1: 'חוק שלישי: התנועה שלפני עיצור ארוך מתקצרת, ולפעמים נוספת אחריו הברה.',
        examples: [said('አ[ለ]', 'יש'), said('አ[ለ]#', 'אמר'), said('አ[ም]ስት', 'חמש')],
      },
    ],
    hebrewContrastL1: 'זה הדגש החזק, זה של ״שִבֵּר״ לעומת ״שָבַר״. בעברית של היום כבר לא שומעים אותו. כאן כן, והסימן מעל האות ייעלם אחרי כמה פגישות.',
    drills: [
      hear('ዳቦ', ['ዳቦ', 'ደህና']),
      hear('ቡና', ['በር', 'ቡና']),
      build('יש קפה', 'ቡና ___', ['ነው', 'አለ', 'የለም'], 'አለ'),
      build('המיטה רחבה', 'አልጋው ___ ነው', ['ሰማይ', 'ሰፊ', 'ሩቅ'], 'ሰፊ'),
      build('עדיין לא', '___ ነው', ['ዋና', 'በጣም', 'ገና'], 'ገና'),
    ],
  },
  {
    id: 'twin-letters',
    trackId: 'letters_sounds',
    targetTrackLevel: 5,
    titleL1: 'חמש אותיות כפולות: זוכרים מילה, לא אות',
    summaryL1: '{ሐ ኀ ዐ ሠ ፀ} נשמעות כמו {ሀ አ ሰ ጸ}. גם דוברים מתבלבלים, וזה בסדר.',
    relatedTags: ['trap:fidel_variant'],
    explanationBlocks: [
      {
        ruleL1: 'פעם אלה היו צלילים אחרים, כמו ח׳, ע׳ ושׂ׳. הצליל נעלם והכתיב נשאר. לכן {ሰላም} ו-{ሠላም} הן אותה מילה.',
        examples: [example('መጽ[ሐ]ፍ', 'ספר'), example('[ሥ]ራ', 'עבודה'), example('[ፀ]ሐይ', 'שמש')],
      },
      {
        ruleL1: 'העברית עוזרת: איפה שאצלנו ח׳ או ע׳, יש הרבה פעמים {ሐ} או {ዐ}.',
        examples: [example('[ሐ]ሙስ', 'חמישי'), example('[ዓ]ይን', 'עין'), example('[ሐ]ኪም', 'רופא (חכם)')],
      },
      {
        ruleL1: 'מה שכן משנה: {ሀ} מול {አ}, {ተ} מול {ጠ}, {ከ} מול {ቀ}, {ሰ} מול {ጸ}. אלה צלילים שונים ומילים שונות.',
        examples: [example('[ሰ]ም', 'שעווה'), example('[ጾ]ም', 'צום')],
      },
    ],
    hebrewContrastL1: 'בדיוק כמו ״קר״ ו״כר״: מי שכותב בשגיאה מובן, ומי שקורא מזהה את המילה השלמה. באפליקציה נקבל את שני הכתיבים, ורק נזכיר את המקובל.',
    drills: [
      build('ספר, בכתיב המקובל', '___', ['መጽአፍ', 'መጽሐፍ', 'መጥሐፍ'], 'መጽሐፍ'),
      build('עבודה, בכתיב המקובל', '___', ['ጽራ', 'ሽራ', 'ሥራ'], 'ሥራ'),
      build('יום חמישי', '___', ['አሙስ', 'ሐሙስ', 'ሐሙጽ'], 'ሐሙስ'),
      hear('ፀሐይ', ['ሻይ', 'ፀሐይ']),
      hear('ሥራ', ['ሥራ', 'ራስ']),
    ],
  },
]

/** The 13 cards in teaching order: sound and script first, then sentences and people. */
export const foundationSources: readonly FoundationSource[] = [...soundCards, ...sentenceCards]

/** Without the brackets around what matters. */
export const withoutMarks = (text: string) => text.replace(/[[\]]/g, '')

export const foundationAudioPath = (target: string) => `foundations/${textSlug(withoutMarks(target))}`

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
