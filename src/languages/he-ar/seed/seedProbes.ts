import type { LanguagePack, ProbePassage } from '../../../engine/types'
import { verifyLexicalCoverage } from '../../../engine/verifier'
import type { SemanticProbeItem } from '../../types'
import { audioUrl } from './audioPaths'
import { knownLemmas } from './wordForms'

type ProbeSource = Pick<ProbePassage, 'id' | 'title' | 'paragraphs' | 'comprehensionQuestions'>

/** Unvoweled stories for measuring only. They must never appear in practice. */
export const probeSources: readonly ProbeSource[] = [
  {
    id: 'probe-the-cat',
    title: 'بسة الجيران',
    paragraphs: [
      'عند جيراننا بسة بيضا اسمها ياسمين. كل يوم الصبح بتيجي عنا وبتشرب حليب.',
      'يوم واحد ما إجتش. دورنا عليها بكل الشارع، وسألنا كل الناس. المسا رحنا عند الجيران، وهم كمان كانوا زعلانين.',
      'بعدين سمعنا صوت صغير من تحت السيارة. ياسمين كانت هناك، ومعها أربع بسات صغار!',
      'هلأ عنا كمان بسة، واسمها قهوة.',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-the-cat-1',
        prompt: 'איפה מצאו את החתולה, ומי היה איתה?',
        expectedConcepts: [
          ['سيارة', 'מכונית', 'המכונית', 'למכונית', 'רכב', 'אוטו', 'האוטו', 'לאוטו'],
          ['صغار', 'أربع', 'גורים', 'ארבעה', 'קטנים', 'חתולים'],
        ],
        modelAnswer: 'كانت تحت السيارة، ومعها أربع بسات صغار.',
      },
      {
        id: 'probe-the-cat-2',
        prompt: 'מה יש עכשיו בבית של המספר, ואיך קוראים לה?',
        expectedConcepts: [
          ['بسة', 'חתולה', 'חתול', 'גורה', 'גור'],
          ['قهوة', 'קפה', 'קהווה'],
        ],
        modelAnswer: 'عندهم بسة اسمها قهوة.',
      },
    ],
  },
  {
    id: 'probe-rain-in-the-market',
    title: 'مطر بالسوق',
    paragraphs: [
      'يوم الخميس رحت مع إمي عالسوق. كان بدنا نشتري خضرة وفواكه للعيد.',
      'فجأة نزل مطر قوي، وكل الناس ركضت. دخلنا عند خياط كبير بالعمر. عمل لنا شاي، وحكى لنا عن السوق زمان.',
      'لما وقف المطر، إمي شافت عنده فستان أحمر حلو. اشترت الفستان، ونسيت الخضرة!',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-rain-in-the-market-1',
        prompt: 'למה הם נכנסו אל החייט, ומה הוא הכין להם?',
        expectedConcepts: [
          ['مطر', 'גשם', 'הגשם'],
          ['شاي', 'תה'],
        ],
        modelAnswer: 'نزل مطر قوي، والخياط عمل لهم شاي.',
      },
      {
        id: 'probe-rain-in-the-market-2',
        prompt: 'מה האם קנתה, ומה היא שכחה?',
        expectedConcepts: [
          ['فستان', 'שמלה', 'השמלה'],
          ['خضرة', 'ירקות', 'הירקות', 'ירק'],
        ],
        modelAnswer: 'اشترت فستان، ونسيت الخضرة.',
      },
    ],
  },
  {
    id: 'probe-grandfathers-phone',
    title: 'تلفون سيدي',
    paragraphs: [
      'سيدي عمره تمانين سنة، واشترى تلفون جديد. كل يوم بسألني: كيف ببعت صورة؟',
      'مبارح بعت صورة لكل العيلة: صورة إجره! كلنا ضحكنا، وستي قالت: حلوة كتير، بس وين وجهك؟',
      'اليوم بعت صورة تانية: هو وستي بالجنينة، ومعهم شاي. هاي أحلى صورة عنا بالبيت.',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-grandfathers-phone-1',
        prompt: 'מה היה בתמונה הראשונה ששלח?',
        expectedConcepts: [['إجره', 'רגל', 'הרגל', 'רגלו', 'כף רגל', 'רגליים']],
        modelAnswer: 'بعت صورة إجره.',
      },
      {
        id: 'probe-grandfathers-phone-2',
        prompt: 'מי נמצא בתמונה השנייה, ואיפה?',
        expectedConcepts: [
          ['ستي', 'סבתא', 'וסבתא', 'הסבתא'],
          ['جنينة', 'גינה', 'בגינה', 'גן', 'בגן'],
        ],
        modelAnswer: 'هو وستي بالجنينة.',
      },
    ],
  },
  {
    id: 'probe-wrong-number',
    title: 'الرقم الغلط',
    paragraphs: [
      'كل يوم سبت الساعة تسعة بيرن تلفوني. ست كبيرة بالعمر بتسأل: كيفك يا رامي؟ أنا مش رامي. أول مرة قلت لها: الرقم غلط، وهي سكرت بسرعة.',
      'المرة التانية حكينا شوي. عرفت إنها ساكنة لحالها بعكا، وابنها رامي مسافر من زمان.',
      'هلأ أنا بستنى يوم السبت. ولما بيرن التلفون، بقول: أهلا خالتي، معك مش رامي!',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-wrong-number-1',
        prompt: 'מי מתקשר בכל שבת, ואת מי היא מחפשת?',
        expectedConcepts: [
          ['ست', 'خالتي', 'אישה', 'אישה מבוגרת', 'זקנה', 'קשישה', 'אימא', 'מבוגרת'],
          ['رامي', 'ابنها', 'ראמי', 'את ראמי', 'רמי', 'הבן', 'הבן שלה', 'את הבן שלה', 'בנה'],
        ],
        modelAnswer: 'ست كبيرة، وبدها ابنها رامي.',
      },
      {
        id: 'probe-wrong-number-2',
        prompt: 'מה המספר עושה עכשיו בשבת?',
        expectedConcepts: [['بستنى', 'بحكي', 'מחכה', 'מחכה לה', 'מחכה לשיחה', 'מדבר', 'מדבר איתה', 'עונה', 'עונה לה']],
        modelAnswer: 'بستنى التلفون، وبحكي معها.',
      },
    ],
  },
  {
    id: 'probe-lemon-tree',
    title: 'شجرة الليمون',
    paragraphs: [
      'قدام بيتنا كان في شجرة ليمون كبيرة. سيدي زرعها زمان، وكل الحارة كانت تاخد منها ليمون.',
      'بالشتا وقعت الشجرة من الهوا القوي. أبوي ما حكى ولا كلمة كل اليوم.',
      'تاني يوم الصبح شفنا قدام الباب عشر شجرات صغار. كل جار جاب وحدة. أبوي زرعهم كلهم، وهلأ عنا بستان.',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-lemon-tree-1',
        prompt: 'מה קרה לעץ בחורף?',
        expectedConcepts: [['وقعت', 'الهوا', 'נפל', 'הרוח', 'רוח', 'קרס', 'נעקר']],
        modelAnswer: 'وقعت من الهوا القوي.',
      },
      {
        id: 'probe-lemon-tree-2',
        prompt: 'מה השכנים הביאו, ומה יש לפני הבית עכשיו?',
        expectedConcepts: [
          ['شجرات', 'شجرة', 'עצים', 'עץ', 'שתילים', 'עצים קטנים'],
          ['بستان', 'בוסתן', 'פרדס', 'מטע', 'עשרה עצים', 'גן'],
        ],
        modelAnswer: 'جابوا شجرات صغار، وهلأ في بستان.',
      },
    ],
  },
  {
    id: 'probe-night-driver',
    title: 'سواق الليل',
    paragraphs: [
      'أبو علي سواق تاكسي بالليل من عشرين سنة. بيقول إن الناس بالليل بتحكي أكتر.',
      'مرة ركب معه شاب وما حكى إشي. أبو علي سأله: لوين؟ قال الشاب: عالمستشفى، بسرعة، مرتي بتولد!',
      'وصلوا بعشر دقايق، وأبو علي ما أخد منه مصاري. بعد سنة وصلت رسالة: اليوم عيد ميلاد ابننا، واسمه علي.',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-night-driver-1',
        prompt: 'לאן הצעיר היה צריך להגיע, ולמה?',
        expectedConcepts: [
          ['المستشفى', 'عالمستشفى', 'בית חולים', 'לבית חולים', 'בית החולים', 'לבית החולים'],
          ['بتولد', 'مرته', 'יולדת', 'לידה', 'אשתו', 'אשתו יולדת', 'ילדה'],
        ],
        modelAnswer: 'عالمستشفى، لأن مرته بتولد.',
      },
      {
        id: 'probe-night-driver-2',
        prompt: 'איך קראו לתינוק?',
        expectedConcepts: [['علي', 'עלי', 'על שמו', 'כמו הנהג', 'כמו השם של הנהג']],
        modelAnswer: 'اسمه علي.',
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
    [['horse', 'حصان'], ['cow', 'بقرة'], ['bird', 'عصفور'], ['child', 'طفل'], ['camel', 'جمل']],
    [['chair', 'كرسي'], ['table', 'طاولة'], ['pen', 'قلم'], ['window', 'شباك'], ['bed', 'سرير']],
  ),
  ...contrast(
    'size',
    ['גדול מאדם', 'קטן מאדם'],
    [['mountain', 'جبل'], ['airport', 'مطار'], ['train', 'قطار'], ['school', 'مدرسة'], ['sea', 'بحر']],
    [['egg', 'بيضة'], ['spoon', 'معلقة'], ['finger', 'إصبع'], ['apple', 'تفاحة'], ['ring', 'خاتم']],
  ),
  ...contrast(
    'feeling',
    ['נעים', 'לא נעים'],
    [['happy', 'مبسوط'], ['beautiful', 'جميل'], ['comfortable', 'مريح'], ['love', 'حب'], ['gift', 'هدية']],
    [['angry', 'معصب'], ['sick', 'مريض'], ['sad', 'حزين'], ['dangerous', 'خطر'], ['noise', 'دوشة']],
  ),
]

export const probeWordPath = (id: string) => `probe/${id}`

export const seedSemanticProbeItems: readonly SemanticProbeItem[] = semanticProbeSources.map(
  (item) => ({ ...item, audioUrl: audioUrl(probeWordPath(item.id)) }),
)

export const seedDiagnosticUnitIds: readonly string[] = [
  'bet', 'khubz', 'ktab', 'ahwe', 'shughul', 'madine', 'mawed', 'share',
]

export const seedSpellingCheckUnitIds: readonly string[] = [
  'bet', 'bab', 'khubz', 'ktab', 'maktab', 'shughul', 'halib', 'madine', 'lahm', 'share', 'def',
  'helu', 'bukra', 'kharif',
]

export const seedSpeakingChecksL1: readonly string[] = [
  'ברכו שכן בבוקר, שאלו מה שלומו, וספרו לו מה אתם עושים היום.',
  'הזמינו משהו בבית קפה, בקשו שינוי קטן, ובסוף את החשבון.',
  'ספרו איפה אתם גרים, במה אתם עובדים, ומה אתם אוהבים לעשות.',
  'סרבו בנימוס להזמנה, הסבירו למה, והציעו זמן אחר.',
]
