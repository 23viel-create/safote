import type { LanguagePack, ProbePassage } from '../../../engine/types'
import { stripStress } from '../../../engine/stress'
import { verifyLexicalCoverage } from '../../../engine/verifier'
import type { SemanticProbeItem } from '../../types'
import { audioUrl } from './audioPaths'
import { knownLemmas } from './wordForms'

type ProbeSource = Pick<ProbePassage, 'id' | 'title' | 'paragraphs' | 'comprehensionQuestions'>

/**
 * Stories for measuring only, without stress marks, as ordinary print has none. They must never
 * appear in practice.
 */
export const probeSources: readonly ProbeSource[] = [
  {
    id: 'probe-three-dogs',
    title: 'Сусідка з трьома собаками',
    paragraphs: [
      'Моя сусідка Ірина має трьох собак. Щоранку вона йде з ними в парк, і ввечері теж. У неділю пішов великий дощ. Собаки стояли біля дверей і чекали, але Ірина сказала: «Сьогодні ми вдома».',
      'За годину хтось подзвонив. Це був хлопчик із другого поверху. «У мене немає собаки, — сказав він, — але є велика парасолька». Вони пішли в парк усі разом.',
      'Тепер хлопчик приходить щодня, навіть коли немає дощу.',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-three-dogs-1',
        prompt: 'מה היה לילד, שעזר להם לצאת?',
        expectedConcepts: [['парасолька', 'парасольку', 'מטרייה', 'מטריה', 'המטרייה']],
        modelAnswer: 'У хло́пчика була́ вели́ка парасо́лька.',
      },
      {
        id: 'probe-three-dogs-2',
        prompt: 'לאן הם הולכים יחד, וכל כמה זמן הילד בא עכשיו?',
        expectedConcepts: [
          ['парк', 'פארק', 'לפארק'],
          ['щодня', 'כל יום', 'בכל יום', 'יום יום'],
        ],
        modelAnswer: 'Вони́ йдуть у парк. Тепе́р він прихо́дить щодня́.',
      },
    ],
  },
  {
    id: 'probe-two-tickets',
    title: 'Два квитки',
    paragraphs: [
      'Андрій купив два квитки в кіно: для себе й для Олі. Він чекав біля входу пів години, але Оля не прийшла. Телефон її мовчав.',
      'Андрій дав другий квиток старому чоловікові, який стояв поруч. Разом вони дивилися фільм і сміялися. Чоловік сказав, що не був у кіно двадцять років.',
      'Увечері Оля написала: «Де ти? Я чекаю в театрі!» Андрій подивився на свій квиток і все зрозумів.',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-two-tickets-1',
        prompt: 'למי אנדריי נתן את הכרטיס השני?',
        expectedConcepts: [['чоловік', 'чоловікові', 'старий', 'זקן', 'איש זקן', 'לאיש', 'גבר', 'לזקן']],
        modelAnswer: 'Він дав квито́к старо́му чолові́кові.',
      },
      {
        id: 'probe-two-tickets-2',
        prompt: 'איפה אוליה חיכתה?',
        expectedConcepts: [['театр', 'театрі', 'תיאטרון', 'בתיאטרון', 'התיאטרון']],
        modelAnswer: 'О́ля чека́ла в теа́трі.',
      },
    ],
  },
  {
    id: 'probe-new-teacher',
    title: 'Новий учитель',
    paragraphs: [
      'Першого вересня в нашу школу прийшов новий учитель. Він був високий, серйозний і весь час мовчав. Діти трохи боялися його.',
      'На першому уроці він поставив на стіл гітару й сказав: «Сьогодні ми будемо слухати». Він грав цілу годину, і ніхто не говорив.',
      'Після уроку ми запитали, що він викладає. «Математику, — відповів він. — Але спершу треба навчитися слухати».',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-new-teacher-1',
        prompt: 'מה המורה עשה בשיעור הראשון?',
        expectedConcepts: [['грав', 'гітара', 'гітару', 'ניגן', 'גיטרה', 'בגיטרה', 'מנגן']],
        modelAnswer: 'Він грав на гіта́рі.',
      },
      {
        id: 'probe-new-teacher-2',
        prompt: 'איזה מקצוע הוא מלמד?',
        expectedConcepts: [['математика', 'математику', 'מתמטיקה', 'חשבון']],
        modelAnswer: 'Він виклада́є матема́тику.',
      },
    ],
  },
  {
    id: 'probe-letter-from-the-sea',
    title: 'Лист із моря',
    paragraphs: [
      'Улітку ми відпочивали біля моря. Одного ранку моя донька знайшла у воді пляшку, а в ній був папір. На папері хтось написав: «Мене звати Марко. Мені сім років. Я живу в Одесі. Напиши мені!»',
      'Донька написала довгий лист і чекала цілий місяць. Нарешті прийшла відповідь. Але Марко мав уже сорок сім років. Він кинув пляшку в море, коли був маленький.',
      'Тепер вони друзі, і Марко щороку пише їй листа.',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-letter-from-the-sea-1',
        prompt: 'מה הבת מצאה, ומה היה בפנים?',
        expectedConcepts: [
          ['пляшка', 'пляшку', 'בקבוק'],
          ['папір', 'лист', 'נייר', 'מכתב', 'פתק', 'דף'],
        ],
        modelAnswer: 'Вона́ знайшла́ пля́шку, а в ній був папі́р.',
      },
      {
        id: 'probe-letter-from-the-sea-2',
        prompt: 'בן כמה מרקו היום?',
        expectedConcepts: [['47', 'сорок сім', 'ארבעים ושבע', 'בן 47']],
        modelAnswer: 'Йому́ вже со́рок сім ро́ків.',
      },
    ],
  },
  {
    id: 'probe-baker',
    title: 'Хліб для пані Марії',
    paragraphs: [
      'Тарас починає роботу о третій ночі. Коли місто ще спить, він уже робить хліб. Першою до нього приходить пані Марія. Їй вісімдесят років, і вона погано спить.',
      'Щоранку Тарас дає їй теплий хліб, а вона розповідає йому новини з вулиці. Минулої зими вона не приходила три дні. Тарас зачинив магазин і пішов до неї з хлібом.',
      'Пані Марія була хвора, але вдома було тепло: усі сусіди вже сиділи в неї на кухні.',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-baker-1',
        prompt: 'מה מריה נותנת לטאראס בתמורה ללחם?',
        expectedConcepts: [['новини', 'розповідає', 'חדשות', 'סיפורים', 'מספרת', 'רכילות']],
        modelAnswer: 'Вона́ розповіда́є йому́ нови́ни.',
      },
      {
        id: 'probe-baker-2',
        prompt: 'למה היא לא באה שלושה ימים, ומי כבר היה אצלה?',
        expectedConcepts: [
          ['хвора', 'חולה', 'חלתה'],
          ['сусіди', 'שכנים', 'השכנים'],
        ],
        modelAnswer: 'Вона́ була́ хво́ра, а в не́ї вже були́ сусі́ди.',
      },
    ],
  },
  {
    id: 'probe-keys',
    title: 'Де ключі?',
    paragraphs: [
      'Ми з чоловіком повернулися додому пізно вночі. Біля дверей я зрозуміла, що ключів немає. Ми шукали їх у сумках, у валізі, навіть у взутті.',
      'Сусіди спали, телефон не працював. Ми сіли на підлогу й почали їсти торт, який купили для мами. Було холодно, але чомусь ми довго сміялися.',
      'О шостій ранку прийшла сусідка й запитала: «А чому ви сидите тут? Ключі у дверях!»',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-keys-1',
        prompt: 'איפה היו המפתחות?',
        expectedConcepts: [['двері', 'дверях', 'у дверях', 'דלת', 'בדלת']],
        modelAnswer: 'Ключі́ були́ у две́рях.',
      },
      {
        id: 'probe-keys-2',
        prompt: 'מה הם עשו בזמן שחיכו?',
        expectedConcepts: [['торт', 'їли', 'сміялися', 'עוגה', 'אכלו', 'צחקו']],
        modelAnswer: 'Вони́ ї́ли торт і смія́лися.',
      },
    ],
  },
  {
    id: 'probe-grandfather-phone',
    title: 'Дідусь і телефон',
    paragraphs: [
      'Дідусь довго не хотів телефону. «Кому треба, той прийде», — казав він. На день народження ми все ж купили йому телефон.',
      'Спочатку він лежав у шафі. Потім дідусь навчився робити фотографії. Тепер він фотографує все: яблука в саду, сніданок, сусідського кота.',
      'Учора відкрилася його перша виставка в міській бібліотеці. Прийшло багато людей. А телефон дідуся мовчав, бо він знову забув його вдома.',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-grandfather-phone-1',
        prompt: 'מה סבא עושה עם הטלפון?',
        expectedConcepts: [['фотографує', 'фотографії', 'מצלם', 'תמונות', 'צילום', 'צילומים']],
        modelAnswer: 'Він фотографу́є все.',
      },
      {
        id: 'probe-grandfather-phone-2',
        prompt: 'איפה הייתה התערוכה, ואיפה היה הטלפון?',
        expectedConcepts: [
          ['бібліотека', 'бібліотеці', 'ספרייה', 'בספרייה', 'בספריה'],
          ['вдома', 'дім', 'בבית', 'בית'],
        ],
        modelAnswer: 'Ви́ставка була́ в бібліоте́ці, а телефо́н — удо́ма.',
      },
    ],
  },
  {
    id: 'probe-swimming',
    title: 'Галина вчиться плавати',
    paragraphs: [
      'Галині шістдесят років, і вона ніколи не вміла плавати. Навесні вона прийшла на курс у басейн. У групі були самі діти.',
      'Перші два тижні вона стояла у воді й тримала вчителя за руку. Діти допомагали їй і казали: «Не бійтеся, пані Галино!» У червні вона вже плавала сама.',
      'Улітку Галина поїхала до моря з онуками. Онуки стояли на березі, бо вода була холодна. А бабуся вже плавала далеко.',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-swimming-1',
        prompt: 'מי למד יחד עם גלינה בקבוצה?',
        expectedConcepts: [['діти', 'дітьми', 'ילדים', 'הילדים']],
        modelAnswer: 'З не́ю вчи́лися ді́ти.',
      },
      {
        id: 'probe-swimming-2',
        prompt: 'למה הנכדים נשארו על החוף?',
        expectedConcepts: [['холодна', 'холодно', 'קר', 'קרים', 'קרה', 'היה קר']],
        modelAnswer: 'Бо вода́ була́ холо́дна.',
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

type ProbeWord = readonly [id: string, stressed: string]

const contrast = (
  contrastId: string,
  categories: readonly [string, string],
  first: readonly ProbeWord[],
  second: readonly ProbeWord[],
) =>
  [first, second].flatMap((words, answer) =>
    words.map(([id, stressed]) => ({
      id, contrastId, stressed, categories, answer: answer as 0 | 1,
    })),
  )

/** Common words judged on three contrasts. None of them is practiced anywhere. */
export const semanticProbeSources = [
  ...contrast(
    'living',
    ['חי', 'לא חי'],
    [['horse', 'кінь'], ['sheep', 'вівця́'], ['frog', 'жа́ба'], ['dolphin', 'дельфі́н'], ['butterfly', 'мете́лик']],
    [['mirror', 'дзе́ркало'], ['hammer', 'молото́к'], ['pen', 'ру́чка'], ['plate', 'блю́дце'], ['wall', 'стіна́']],
  ),
  ...contrast(
    'size',
    ['גדול מאדם', 'קטן מאדם'],
    [['elephant', 'слон'], ['ship', 'корабе́ль'], ['airplane', 'літа́к'], ['bridge', 'міст'], ['bus', 'авто́бус']],
    [['needle', 'го́лка'], ['coin', 'моне́та'], ['spoon', 'ло́жка'], ['finger', 'па́лець'], ['ring', 'пе́рстень']],
  ),
  ...contrast(
    'feeling',
    ['נעים', 'לא נעים'],
    [['holiday', 'свя́то'], ['cheerful', 'весе́лий'], ['smile', 'у́смішка'], ['success', 'у́спіх'], ['hug', 'обі́йми']],
    [['angry', 'злий'], ['pain', 'біль'], ['sad', 'сумни́й'], ['dangerous', 'небезпе́чний'], ['fear', 'страх']],
  ),
]

export const probeWordPath = (id: string) => `probe/${id}`

export const seedSemanticProbeItems: readonly SemanticProbeItem[] = semanticProbeSources.map(
  ({ stressed, ...item }) => ({
    ...item,
    text: stripStress(stressed),
    audioUrl: audioUrl(probeWordPath(item.id)),
  }),
)

export const seedDiagnosticUnitIds: readonly string[] = [
  'kava', 'voda', 'khlib', 'dyakuyu', 'misto', 'druh', 'knyzhka', 'dobryi-den',
]

export const seedSpellingCheckUnitIds: readonly string[] = [
  'kava', 'voda', 'khlib', 'dyakuyu', 'misto', 'druh', 'knyzhka', 'moloko', 'syohodni', 'nich',
  'ruka', 'borshch', 'dim', 'richka',
]

export const seedSpeakingChecksL1: readonly string[] = [
  'ספרו מי אתם, איפה אתם גרים ובמה אתם עובדים.',
  'הזמינו קפה ועוגה בבית קפה, שאלו כמה זה עולה, והודו.',
  'ספרו מה עשיתם אתמול ומה תעשו מחר.',
  'פנו לשכן חדש בשמו, ברכו אותו, והציעו לו עזרה.',
]
