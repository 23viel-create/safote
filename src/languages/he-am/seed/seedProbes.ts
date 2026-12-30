import type { LanguagePack, ProbePassage } from '../../../engine/types'
import { verifyLexicalCoverage } from '../../../engine/verifier'
import type { SemanticProbeItem } from '../../types'
import { audioUrl } from './audioPaths'
import { knownLemmas } from './wordForms'

type ProbeSource = Pick<ProbePassage, 'id' | 'title' | 'paragraphs' | 'comprehensionQuestions'>

/** Stories for measuring only, as ordinary print has them. They must never appear in practice. */
export const probeSources: readonly ProbeSource[] = [
  {
    id: 'probe-red-door',
    title: 'ቀዩ በር',
    paragraphs: [
      'በሰፈራችን ሁሉም በሮች ነጭ ናቸው። የእማማ አበበች በር ግን ቀይ ነው። ሰዎች ሁልጊዜ “ለምን ቀይ?” ይላሉ።',
      'አንድ ቀን እኔም ጠየቅኩ። እማማ አበበች ፈገግ አሉ። “ባሌ ሌሊት ሌሊት ይሠራ ነበር” አሉ። “ጠዋት በጣም ይደክመው ነበር። ሁለት ጊዜ ወደ ጎረቤት ቤት ገባ!”',
      'ስለዚህ በሩን ቀይ ቀለም ቀቡ። አሁን ባላቸው ሥራ የላቸውም። በሩ ግን አሁንም ቀይ ነው።',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-red-door-1',
        prompt: 'מתי בעלה של אמאמא אבבץ׳ עבד?',
        expectedConcepts: [['ሌሊት', 'בלילה', 'לילה', 'בלילות', 'כל לילה']],
        modelAnswer: 'ሌሊት ሌሊት ይሠራ ነበር።',
      },
      {
        id: 'probe-red-door-2',
        prompt: 'למה הדלת אדומה?',
        expectedConcepts: [['ጎረቤት', 'ጎረቤት ቤት', 'שכנים', 'שכן', 'נכנס לשכנים', 'נכנס לבית של השכנים', 'טעה בבית', 'התבלבל', 'שלא יתבלבל', 'שיזהה', 'שיזהה את הבית', 'לבית הלא נכון']],
        modelAnswer: 'ባላቸው ወደ ጎረቤት ቤት ይገባ ነበር።',
      },
    ],
  },
  {
    id: 'probe-glasses',
    title: 'የአያቴ መነጽር',
    paragraphs: [
      'አያቴ መነጽራቸውን አጡ። ክፍላቸው ውስጥ ፈለጉ፣ ወጥ ቤት ውስጥም ፈለጉ። መነጽሩ የለም።',
      'እናቴን ጠሩ፣ እናቴም እኔን ጠራችኝ። ሦስታችን ከሰዓት በሙሉ ፈለግን። ማታ ደክሞን ተቀመጥን።',
      'ትንሿ እህቴ ከትምህርት ቤት መጣች። አያቴን አየችና ሳቀች። “አያቴ፣ መነጽርዎ ራስዎ ላይ ነው!” አለች።',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-glasses-1',
        prompt: 'מה חיפשו?',
        expectedConcepts: [['መነጽር', 'משקפיים', 'את המשקפיים', 'המשקפיים', 'משקפים']],
        modelAnswer: 'የአያቴን መነጽር።',
      },
      {
        id: 'probe-glasses-2',
        prompt: 'איפה זה היה?',
        expectedConcepts: [['ራስ', 'ራሳቸው ላይ', 'ראש', 'על הראש', 'בראש', 'על הראש שלו', 'על הראש שלה']],
        modelAnswer: 'ራሳቸው ላይ ነበር።',
      },
    ],
  },
  {
    id: 'probe-wrong-bus',
    title: 'የተሳሳተ አውቶቡስ',
    paragraphs: [
      'ሳሙኤል አዲስ ሥራ ለመጀመር ወደ ሃይፋ ይሄዳል። ጠዋት ዘግይቷል፣ ስለዚህ ያየው የመጀመሪያው አውቶቡስ ውስጥ ገባ።',
      'ከአንድ ሰዓት በኋላ በመስኮት አየ። ባሕር የለም፣ በረሃ ብቻ ነው። “ይቅርታ፣ ይህ አውቶቡስ ወደ ሃይፋ ይሄዳል?” ብሎ ጠየቀ። “አይሄድም። ወደ ኤይላት ነው” አለች አጠገቡ የተቀመጠች ሴት።',
      'ሳሙኤል ሁሉን ነገራት። ሴትዮዋ ሳቀች። “ኤይላት ውስጥ ምግብ ቤት አለኝ። ሠራተኛም እፈልጋለሁ” አለች።',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-wrong-bus-1',
        prompt: 'לאן סמואל רצה להגיע?',
        expectedConcepts: [['ሃይፋ', 'חיפה', 'לחיפה']],
        modelAnswer: 'ወደ ሃይፋ።',
      },
      {
        id: 'probe-wrong-bus-2',
        prompt: 'מה האישה הציעה לו בעצם?',
        expectedConcepts: [['ሥራ', 'ሠራተኛ', 'ምግብ ቤት', 'עבודה', 'לעבוד', 'עבודה במסעדה', 'מסעדה', 'לעבוד אצלה', 'במסעדה']],
        modelAnswer: 'ምግብ ቤቷ ውስጥ ሥራ።',
      },
    ],
  },
  {
    id: 'probe-blue-coat',
    title: 'ሰማያዊው ኮት',
    paragraphs: [
      'ሩት አሮጌ ኮት ገበያ ላይ ገዛች። ኮቱ ሰማያዊ እና በጣም ርካሽ ነበር።',
      'ቤት ውስጥ ኪሱ ውስጥ አንድ ወረቀት አገኘች። ወረቀቱ ላይ ስልክ ቁጥር እና “ደውልልኝ” የሚል ቃል ነበር። ሩት ደወለች።',
      'አንድ ሽማግሌ ሰው መለሱ። “ይህን ወረቀት ከአርባ ዓመት በፊት ጻፍኩት” አሉ። “ለአንዲት ልጅ ነበር። ግን ኮቷ ውስጥ እንዳለ አልነገርኳትም።”',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-blue-coat-1',
        prompt: 'מה רות מצאה בכיס?',
        expectedConcepts: [['ወረቀት', 'ስልክ ቁጥር', 'פתק', 'נייר', 'מספר טלפון', 'פתק עם מספר', 'דף']],
        modelAnswer: 'አንድ ወረቀት።',
      },
      {
        id: 'probe-blue-coat-2',
        prompt: 'למה אף אחד לא התקשר ארבעים שנה?',
        expectedConcepts: [['አልነገራትም', 'አልነገርኳትም', 'לא סיפר לה', 'לא אמר לה', 'הוא לא אמר', 'היא לא ידעה', 'לא ידעה', 'לא סיפר', 'לא אמר']],
        modelAnswer: 'ለልጅቷ አልነገራትም።',
      },
    ],
  },
  {
    id: 'probe-singing-driver',
    title: 'የሚዘፍነው ሹፌር',
    paragraphs: [
      'በአራት ቁጥር አውቶቡስ ውስጥ ሹፌሩ ይዘፍናል። ድምፁ ቆንጆ አይደለም፣ ግን ሰዎች ይወዱታል።',
      'አንድ ሰኞ አውቶቡሱ ውስጥ ዝምታ ነበር። አዲስ ሹፌር ነበር። ሰዎች እርስ በርስ ተያዩ። አንዲት ሴት ቀስ ብላ መዝፈን ጀመረች። ከዚያ አንድ ልጅ፣ ከዚያ ሁሉም ዘፈኑ።',
      'ማክሰኞ የድሮው ሹፌር ተመለሰ። ጉሮሮውን አሞት ነበር። “ትናንት ምን ሆነ?” አለ። “አዲሱ ሹፌር እዚህ መሥራት ይፈልጋል!”',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-singing-driver-1',
        prompt: 'למה הנהג הקבוע לא בא ביום שני?',
        expectedConcepts: [['ጉሮሮ', 'አሞት', 'גרון', 'כאב גרון', 'כאב לו הגרון', 'היה חולה', 'חולה']],
        modelAnswer: 'ጉሮሮውን አሞት ነበር።',
      },
      {
        id: 'probe-singing-driver-2',
        prompt: 'מה עשו הנוסעים בלעדיו?',
        expectedConcepts: [['ዘፈኑ', 'שרו', 'שרו בעצמם', 'שרו ביחד', 'התחילו לשיר', 'לשיר', 'כולם שרו']],
        modelAnswer: 'ሁሉም ዘፈኑ።',
      },
    ],
  },
  {
    id: 'probe-garden',
    title: 'የጎረቤቶች አትክልት ቦታ',
    paragraphs: [
      'በሕንጻዎቹ መካከል ባዶ ቦታ ነበር። ማንም አይጠቀምበትም ነበር። አንድ ቀን አቶ መኮንን እዚያ ቲማቲም ተከሉ።',
      'በመጀመሪያ ጎረቤቶቹ ሳቁ። ከአንድ ወር በኋላ ግን ቲማቲሙ ቀይ እና ትልቅ ነበር። አቶ መኮንን ለሁሉም ሰጡ።',
      'በሚቀጥለው ዓመት ስምንት ቤተሰቦች አብረው ተከሉ። አሁን ሰዎች ስም ለስም ይተዋወቃሉ። “ቲማቲሙ ለምግብ ብቻ አልነበረም” ይላሉ አቶ መኮንን።',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-garden-1',
        prompt: 'מה מר מקונן שתל?',
        expectedConcepts: [['ቲማቲም', 'עגבניות', 'עגבנייה', 'עגבניה']],
        modelAnswer: 'ቲማቲም ተከሉ።',
      },
      {
        id: 'probe-garden-2',
        prompt: 'מה השתנה בין השכנים?',
        expectedConcepts: [['ይተዋወቃሉ', 'አብረው', 'מכירים', 'הם מכירים', 'התחילו להכיר', 'מכירים זה את זה', 'יודעים את השמות', 'שותלים ביחד', 'ביחד', 'יחד']],
        modelAnswer: 'አሁን ሰዎች ይተዋወቃሉ።',
      },
    ],
  },
  {
    id: 'probe-first-snow',
    title: 'የመጀመሪያው በረዶ',
    paragraphs: [
      'ኢየሩሳሌም ውስጥ በረዶ ወረደ። ትምህርት ቤት የለም፣ ሥራ የለም። ልጆች ሁሉ ውጭ ናቸው።',
      'አባባ ተሰማ ግን መስኮት አጠገብ ቆመዋል። በረዶ አይተው አያውቁም። “ነጭ ነው፣ እንደ ጨው” አሉ። የልጅ ልጃቸው ኮት ሰጠቻቸው። “ኑ፣ እንውጣ!”',
      'አባባ ተሰማ በረዶውን በእጃቸው ያዙ። ትንሽ ቀመሱ። “ጨው አይደለም” አሉና ሳቁ። ሰማንያ ሁለት ዓመታቸው ነው፣ ግን ያን ቀን ልጅ ነበሩ።',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-first-snow-1',
        prompt: 'למה אבאבא טסמה דמה בהתחלה את השלג?',
        expectedConcepts: [['ጨው', 'מלח', 'למלח', 'כמו מלח']],
        modelAnswer: 'እንደ ጨው።',
      },
      {
        id: 'probe-first-snow-2',
        prompt: 'מה הוא עשה כשיצא?',
        expectedConcepts: [['ቀመሱ', 'ያዙ', 'טעם', 'טעם את השלג', 'החזיק', 'תפס', 'לקח ביד', 'טעם שלג', 'החזיק שלג']],
        modelAnswer: 'በረዶውን ያዙ፣ ቀመሱም።',
      },
    ],
  },
  {
    id: 'probe-night-nurse',
    title: 'የሌሊት ነርስ',
    paragraphs: [
      'ሊያ ሆስፒታል ውስጥ ሌሊት ትሠራለች። ጠዋት ሁሉም ሲነሱ እሷ ትተኛለች። አውቶቡስ ውስጥ በየቀኑ አንድ ወጣት ታያለች። እሱም ሁልጊዜ ይተኛል።',
      'አንድ ሳምንት ወጣቱ አልመጣም። ሊያ አሰበች፦ ሥራ ለወጠ? ሐሙስ ሌሊት ግን አንድ አዲስ ሕመምተኛ ገባ። እግሩ ተሰብሮ ነበር።',
      '“አንቺን አውቅሻለሁ” አለ። “አውቶቡስ ውስጥ ሁልጊዜ ትተኛለሽ!”',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-night-nurse-1',
        prompt: 'למה הצעיר לא היה באוטובוס?',
        expectedConcepts: [['እግሩ', 'ተሰብሮ', 'רגל', 'רגל שבורה', 'שבר רגל', 'שבר את הרגל', 'נשברה לו הרגל', 'בית חולים', 'היה בבית חולים']],
        modelAnswer: 'እግሩ ተሰብሮ ነበር።',
      },
      {
        id: 'probe-night-nurse-2',
        prompt: 'מה מצחיק במה שהוא אומר בסוף?',
        expectedConcepts: [['ትተኛለሽ', 'ሁልጊዜ ትተኛለሽ', 'היא ישנה', 'גם היא ישנה', 'שהיא ישנה', 'שניהם ישנים', 'ישנה תמיד', 'תמיד ישנה', 'היא תמיד ישנה', 'ישנה באוטובוס']],
        modelAnswer: 'እሷም ሁልጊዜ ትተኛለች።',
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

type ProbeWord = readonly [id: string, text: string]

const contrast = (
  contrastId: string,
  categories: readonly [string, string],
  first: readonly ProbeWord[],
  second: readonly ProbeWord[],
) =>
  [first, second].flatMap((words, answer) =>
    words.map(([id, text]) => ({ id, contrastId, text, categories, answer: answer as 0 | 1 })),
  )

/** Common words judged on three contrasts. None of them is practiced anywhere. */
export const semanticProbeSources = [
  ...contrast(
    'living',
    ['חי', 'לא חי'],
    [['horse', 'ፈረስ'], ['bird', 'ወፍ'], ['sheep', 'በግ'], ['lion', 'አንበሳ'], ['mouse', 'አይጥ']],
    [['spoon', 'ማንኪያ'], ['pencil', 'እርሳስ'], ['wall', 'ግድግዳ'], ['hammer', 'መዶሻ'], ['soap', 'ሳሙና']],
  ),
  ...contrast(
    'size',
    ['גדול מאדם', 'קטן מאדם'],
    [['ship', 'መርከብ'], ['forest', 'ጫካ'], ['mountain', 'ተራራ'], ['bridge', 'ድልድይ'], ['elephant', 'ዝሆን']],
    [['ring', 'ቀለበት'], ['needle', 'መርፌ'], ['ant', 'ጉንዳን'], ['coin', 'ሳንቲም'], ['fingernail', 'ጥፍር']],
  ),
  ...contrast(
    'feeling',
    ['נעים', 'לא נעים'],
    [['love', 'ፍቅር'], ['rest', 'ዕረፍት'], ['gift', 'ስጦታ'], ['play', 'ጨዋታ'], ['victory', 'ድል']],
    [['fear', 'ፍርሃት'], ['anger', 'ቁጣ'], ['wound', 'ቁስል'], ['danger', 'አደጋ'], ['hatred', 'ጥላቻ']],
  ),
]

export const probeWordPath = (id: string) => `probe/${id}`

export const seedSemanticProbeItems: readonly SemanticProbeItem[] = semanticProbeSources.map(
  (item) => ({ ...item, audioUrl: audioUrl(probeWordPath(item.id)) }),
)

export const seedDiagnosticUnitIds: readonly string[] = [
  'selam', 'beet', 'wiha', 'bunna', 'innat', 'tillik', 'zare', 'dabbo',
]

export const seedSpellingCheckUnitIds: readonly string[] = [
  'selam', 'tiru', 'suq', 'qulf', 'metsihaf', 'terepeza', 'sira', 'tsehay', 'bunna', 'lij',
  'tewat', 'metfo', 'konjo', 'ayn',
]

export const seedSpeakingChecksL1: readonly string[] = [
  'ספרו על הבוקר שלכם: מה אתם שותים, מה יש בבית ולאן אתם הולכים.',
  'ספרו על המשפחה או על חבר טוב: מי הם, איפה הם גרים ומה הם עושים.',
  'ספרו מה עשיתם אתמול, מהבוקר ועד הערב.',
  'הזמינו מישהו לקפה: מתי, איפה, ומי עוד יבוא.',
]
