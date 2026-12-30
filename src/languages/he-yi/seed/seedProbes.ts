import type { LanguagePack, ProbePassage } from '../../../engine/types'
import { verifyLexicalCoverage } from '../../../engine/verifier'
import type { SemanticProbeItem } from '../../types'
import { composeLetters } from '../letters'
import { audioUrl } from './audioPaths'
import { knownLemmas } from './wordForms'

type ProbeSource = Pick<ProbePassage, 'id' | 'title' | 'paragraphs' | 'comprehensionQuestions'>

/** Stories for measuring only, as ordinary print has them. They must never appear in practice. */
export const probeSources: readonly ProbeSource[] = [
  {
    id: 'probe-red-door',
    title: 'די רויטע טיר',
    paragraphs: [
      'אין אונדזער גאַס זענען אַלע טירן ווײַס. נאָר די טיר פֿון דער אַלטער שׂרה איז רויט. מענטשן פֿרעגן זי: „פֿאַר וואָס רויט?”',
      '„מײַן מאַן האָט געאַרבעט בײַ נאַכט,” זאָגט זי. „ער איז געקומען אַהיים מיד, און צוויי מאָל איז ער אַרײַן צום שכן.”',
      'האָט זי געקויפֿט רויטע פֿאַרב. הײַנט אַרבעט ער שוין נישט. אָבער די טיר איז נאָך רויט.',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-red-door-1',
        prompt: 'מתי הבעל של שרה עבד?',
        expectedConcepts: [['נאַכט', 'בײַ נאַכט', 'לילה', 'בלילה', 'בלילות']],
        modelAnswer: 'ער האָט געאַרבעט בײַ נאַכט.',
      },
      {
        id: 'probe-red-door-2',
        prompt: 'למה הדלת אדומה?',
        expectedConcepts: [['שכן', 'צום שכן', 'שכנים', 'לשכן', 'נכנס לשכן', 'נכנס לשכנים', 'טעה', 'טעה בדלת', 'התבלבל', 'שלא יתבלבל', 'שיזהה', 'לזהות', 'שיזהה את הבית']],
        modelAnswer: 'ער איז צוויי מאָל אַרײַן צום שכן.',
      },
    ],
  },
  {
    id: 'probe-glasses',
    title: 'דער זיידע זוכט',
    paragraphs: [
      'דער זיידע זוכט זײַנע ברילן. ער זוכט אויפֿן טיש, אונטערן בעט און אין קיך. די ברילן זענען נישטאָ.',
      'די באָבע העלפֿט אים זוכן. דערנאָך קומט די מאַמע, און אויך זי זוכט. אַ גאַנצע שעה זוכן זיי.',
      'דאָס קליינע מיידל קומט אַהיים. זי קוקט אויפֿן זיידן און לאַכט. „זיידע,” זאָגט זי, „די ברילן זענען אויף דײַן קאָפּ!”',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-glasses-1',
        prompt: 'מה סבא מחפש?',
        expectedConcepts: [['ברילן', 'משקפיים', 'את המשקפיים', 'המשקפיים', 'משקפים']],
        modelAnswer: 'ער זוכט זײַנע ברילן.',
      },
      {
        id: 'probe-glasses-2',
        prompt: 'איפה זה היה?',
        expectedConcepts: [['קאָפּ', 'אויפֿן קאָפּ', 'ראש', 'על הראש', 'על הראש שלו', 'בראש']],
        modelAnswer: 'אויף זײַן קאָפּ.',
      },
    ],
  },
  {
    id: 'probe-wrong-bus',
    title: 'אַ נײַע אַרבעט',
    paragraphs: [
      'שמואל האָט אַ נײַע אַרבעט אין חיפֿה. ער שטייט אויף שפּעט, לויפֿט אויף דער גאַס און גייט אַרײַן אינעם ערשטן אויטאָבוס.',
      'נאָך אַ שעה קוקט ער דורכן פֿענצטער. ער זעט נישט קיין ים, נאָר זאַמד. „פֿאָרט מען קיין חיפֿה?” פֿרעגט ער. „ניין, קיין אילת!”',
      'אַ פֿרוי לאַכט. „איך האָב דאָרטן אַ קיך,” זאָגט זי, „און איך זוך אַ מענטש צו דער אַרבעט.”',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-wrong-bus-1',
        prompt: 'לאן שמואל רצה להגיע?',
        expectedConcepts: [['חיפֿה', 'חיפה', 'לחיפה']],
        modelAnswer: 'קיין חיפֿה.',
      },
      {
        id: 'probe-wrong-bus-2',
        prompt: 'מה האישה מציעה לו בעצם?',
        expectedConcepts: [['אַרבעט', 'קיך', 'עבודה', 'לעבוד', 'עבודה במטבח', 'במטבח', 'לעבוד אצלה', 'עבודה חדשה', 'משרה']],
        modelAnswer: 'אַן אַרבעט אין איר קיך.',
      },
    ],
  },
  {
    id: 'probe-blue-coat',
    title: 'דער בלויער מאַנטל',
    paragraphs: [
      'רות האָט געקויפֿט אַן אַלטן מאַנטל אין מאַרק. דער מאַנטל איז געווען בלוי און שיין, און האָט געקאָסט צוואַנציק שקל.',
      'אין דער היים האָט זי געפֿונען אין קעשענע אַ צעטל. דאָרטן איז געשטאַנען אַ נומער און דרײַ ווערטער: „רוף מיך אָן.” האָט זי אָנגערופֿן.',
      'אַן אַלטער מאַן האָט געענטפֿערט. „איך האָב עס געשריבן מיט פֿערציק יאָר צוריק,” האָט ער געזאָגט. „פֿאַר אַ מיידל. נאָר געזאָגט האָב איך איר נישט.”',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-blue-coat-1',
        prompt: 'מה רות מצאה בכיס?',
        expectedConcepts: [['צעטל', 'נומער', 'פתק', 'נייר', 'מספר', 'מספר טלפון', 'פתק עם מספר', 'דף']],
        modelAnswer: 'אַ צעטל מיט אַ נומער.',
      },
      {
        id: 'probe-blue-coat-2',
        prompt: 'למה אף אחד לא התקשר ארבעים שנה?',
        expectedConcepts: [['נישט געזאָגט', 'לא אמר לה', 'הוא לא אמר לה', 'לא סיפר לה', 'הוא לא סיפר', 'הוא לא אמר', 'היא לא ידעה', 'לא ידעה', 'לא אמר', 'לא סיפר']],
        modelAnswer: 'ער האָט איר נישט געזאָגט.',
      },
    ],
  },
  {
    id: 'probe-singing-driver',
    title: 'דער שאָפֿער וואָס זינגט',
    paragraphs: [
      'אין אויטאָבוס נומער פֿיר זינגט דער שאָפֿער. ער זינגט נישט זייער שיין, אָבער די מענטשן האָבן אים ליב.',
      'איין מאָנטיק איז געווען שטיל. עס איז געקומען אַ נײַער שאָפֿער. די מענטשן האָבן געקוקט איינער אויפֿן אַנדערן. האָט אַן אַלטע פֿרוי אָנגעהויבן צו זינגען, און באַלד האָבן אַלע געזונגען.',
      'דינסטיק איז ער צוריקגעקומען. דער האַלדז האָט אים וויי געטאָן. „גוט,” האָט ער געזאָגט, „איצט קען איך פֿאָרן און הערן!”',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-singing-driver-1',
        prompt: 'למה הנהג הקבוע לא בא ביום שני?',
        expectedConcepts: [['האַלדז', 'וויי', 'גרון', 'כאב גרון', 'כאב לו הגרון', 'הגרון', 'היה חולה', 'חולה']],
        modelAnswer: 'דער האַלדז האָט אים וויי געטאָן.',
      },
      {
        id: 'probe-singing-driver-2',
        prompt: 'מה עשו הנוסעים בלעדיו?',
        expectedConcepts: [['געזונגען', 'זינגען', 'שרו', 'לשיר', 'התחילו לשיר', 'כולם שרו', 'שרו בעצמם', 'שרו ביחד']],
        modelAnswer: 'זיי האָבן אַליין געזונגען.',
      },
    ],
  },
  {
    id: 'probe-garden',
    title: 'אַ גאָרטן צווישן הײַזער',
    paragraphs: [
      'צווישן די הײַזער איז געווען אַ ליידיק שטיקל ערד. קיינער האָט עס נישט געדאַרפֿט. איין טאָג האָט הער לעווי געפֿלאַנצט דאָרטן טאָמאַטן.',
      'די שכנים האָבן געלאַכט. נאָר אין זומער זענען די טאָמאַטן געווען רויט און גוט, און הער לעווי האָט געגעבן יעדן.',
      'דאָס יאָר האָבן שוין אַכט משפּחות געפֿלאַנצט צוזאַמען. איצט ווייסט יעדער ווי דער שכן הייסט. „פֿאַר די טאָמאַטן אַליין,” זאָגט ער, „האָב איך עס נישט געטאָן.”',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-garden-1',
        prompt: 'מה מר לוי שתל?',
        expectedConcepts: [['טאָמאַטן', 'עגבניות', 'עגבנייה', 'עגבניה']],
        modelAnswer: 'ער האָט געפֿלאַנצט טאָמאַטן.',
      },
      {
        id: 'probe-garden-2',
        prompt: 'מה השתנה בין השכנים?',
        expectedConcepts: [['ווייסט', 'צוזאַמען', 'הייסט', 'מכירים', 'הם מכירים', 'מכירים זה את זה', 'התחילו להכיר', 'יודעים את השמות', 'יודעים איך קוראים', 'ביחד', 'יחד', 'שותלים ביחד']],
        modelAnswer: 'איצט ווייסט יעדער ווי דער שכן הייסט.',
      },
    ],
  },
  {
    id: 'probe-first-snow',
    title: 'דער ערשטער שניי',
    paragraphs: [
      'אין ירושלים איז געפֿאַלן אַ שניי. די שולן זענען צו, און אַלע קינדער זענען אין דרויסן.',
      'נאָר דער אַלטער אַבֿרהם שטייט בײַם פֿענצטער. ער איז געבוירן אין אַ וואַרעם לאַנד, און האָט נאָך קיין מאָל נישט געזען קיין שניי. „ווײַס ווי זאַלץ,” זאָגט ער. זײַן אייניקל גיט אים אַ מאַנטל: „קום, זיידע!”',
      'אַבֿרהם נעמט אַ ביסל שניי אין דער האַנט און פּרוּווט. „ניין, נישט קיין זאַלץ,” לאַכט ער. ער איז צוויי און אַכציק יאָר אַלט, נאָר הײַנט איז ער אַ קינד.',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-first-snow-1',
        prompt: 'למה אברהם משווה את השלג?',
        expectedConcepts: [['זאַלץ', 'מלח', 'למלח', 'כמו מלח']],
        modelAnswer: 'ווי זאַלץ.',
      },
      {
        id: 'probe-first-snow-2',
        prompt: 'מה הוא עושה כשהוא יוצא?',
        expectedConcepts: [['פּרוּווט', 'נעמט', 'טועם', 'הוא טועם', 'טועם את השלג', 'טועם שלג', 'לוקח שלג', 'לוקח שלג ביד', 'לוקח ביד', 'אוכל שלג']],
        modelAnswer: 'ער פּרוּווט דעם שניי.',
      },
    ],
  },
  {
    id: 'probe-night-nurse',
    title: 'די קראַנקן־שוועסטער',
    paragraphs: [
      'לאה אַרבעט בײַ נאַכט אין שפּיטאָל. אין דער פֿרי, ווען אַלע שטייען אויף, פֿאָרט זי אַהיים שלאָפֿן. אין אויטאָבוס זעט זי יעדן טאָג אַ יונגן מאַן. ער שלאָפֿט תּמיד.',
      'איין וואָך איז ער נישט געקומען. לאה האָט געטראַכט: האָט ער אַ נײַע אַרבעט? דאָנערשטיק בײַ נאַכט האָט מען אים געבראַכט אין שפּיטאָל מיט אַ געבראָכענעם פֿוס.',
      '„איך קען אײַך!” האָט ער געזאָגט. „איר זענט די פֿרוי וואָס שלאָפֿט תּמיד אין אויטאָבוס!”',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-night-nurse-1',
        prompt: 'למה הצעיר לא היה באוטובוס?',
        expectedConcepts: [['פֿוס', 'געבראָכענעם', 'רגל', 'רגל שבורה', 'שבר רגל', 'שבר את הרגל', 'נשברה לו הרגל', 'בית חולים', 'היה בבית חולים']],
        modelAnswer: 'ער האָט געהאַט אַ געבראָכענעם פֿוס.',
      },
      {
        id: 'probe-night-nurse-2',
        prompt: 'מה מצחיק במה שהוא אומר בסוף?',
        expectedConcepts: [['שלאָפֿט', 'זי שלאָפֿט', 'היא ישנה', 'גם היא ישנה', 'שניהם ישנים', 'תמיד ישנה', 'ישנה תמיד', 'שהיא ישנה', 'היא תמיד ישנה', 'שגם היא ישנה', 'ישנה באוטובוס']],
        modelAnswer: 'אויך זי שלאָפֿט תּמיד.',
      },
    ],
  },
]

export const buildSeedProbePassages = (pack: LanguagePack): ProbePassage[] =>
  probeSources.map((source) => {
    const paragraphs = source.paragraphs.map(composeLetters)
    const text = paragraphs.join('\n')
    return {
      ...source,
      title: composeLetters(source.title),
      paragraphs,
      comprehensionQuestions: source.comprehensionQuestions.map((question) => ({
        ...question,
        modelAnswer: composeLetters(question.modelAnswer),
      })),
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
    words.map(([id, text]) => ({
      id,
      contrastId,
      text: composeLetters(text),
      categories,
      answer: answer as 0 | 1,
    })),
  )

/** Common words judged on three contrasts. None of them is practiced anywhere. */
export const semanticProbeSources = [
  ...contrast(
    'living',
    ['חי', 'לא חי'],
    [['horse', 'פֿערד'], ['bird', 'פֿויגל'], ['cow', 'קו'], ['bear', 'בער'], ['mouse', 'מויז']],
    [['spoon', 'לעפֿל'], ['stick', 'שטעקן'], ['wall', 'וואַנט'], ['hammer', 'האַמער'], ['soap', 'זייף']],
  ),
  ...contrast(
    'size',
    ['גדול מאדם', 'קטן מאדם'],
    [['ship', 'שיף'], ['forest', 'וואַלד'], ['mountain', 'באַרג'], ['bridge', 'בריק'], ['tower', 'טורעם']],
    [['ring', 'רינג'], ['needle', 'נאָדל'], ['fly', 'פֿליג'], ['button', 'קנעפּל'], ['nut', 'נוס']],
  ),
  ...contrast(
    'feeling',
    ['נעים', 'לא נעים'],
    [['joy', 'פֿרייד'], ['rest', 'רו'], ['luck', 'גליק'], ['dream', 'חלום'], ['kiss', 'קוש']],
    [['fear', 'שרעק'], ['anger', 'כּעס'], ['pain', 'ווייטיק'], ['danger', 'סכּנה'], ['hatred', 'שׂינאה']],
  ),
]

/** How the voices are to read the few of them that are spelled as in Hebrew. */
export const probeSounds: Readonly<Record<string, string>> = {
  bird: 'פֿוי~גל', mouse: 'מוי^ז', dream: 'כאָלעם', anger: 'קאַאַס', danger: "סאַ'קאָנע", hatred: 'סינע',
}

export const probeWordPath = (id: string) => `probe/${id}`

export const seedSemanticProbeItems: readonly SemanticProbeItem[] = semanticProbeSources.map(
  (item) => ({ ...item, audioUrl: audioUrl(probeWordPath(item.id)) }),
)

export const seedDiagnosticUnitIds: readonly string[] = [
  'vos', 'broyt', 'haynt', 'shlofn', 'shabes', 'mishpokhe', 'farshteyn', 'takhles',
]

export const seedSpellingCheckUnitIds: readonly string[] = [
  'vos', 'vaser', 'haynt', 'shoyn', 'sheyn', 'redn', 'koyfn', 'fleysh', 'kind', 'hoyz',
  'zogn', 'nekhtn', 'morgn', 'aheym',
]

export const seedSpeakingChecksL1: readonly string[] = [
  'ספרו על היום שלכם: מה אתם אוכלים, לאן אתם הולכים ומה אתם קונים.',
  'ספרו על המשפחה או על חבר טוב: מי הם, איפה הם גרים ומה הם עושים.',
  'ספרו מה עשיתם אתמול, מהבוקר ועד הערב.',
  'הזמינו מישהו לשבת: מתי לבוא, מה אוכלים, ומי עוד יהיה.',
]
