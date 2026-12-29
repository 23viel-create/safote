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
    id: 'probe-cat-in-the-museum',
    title: 'Кот в музее',
    paragraphs: [
      'В нашем музее живёт кот. Его зовут Пушкин. Он большой, старый и очень спокойный.',
      'Каждое утро Пушкин сидит у двери и смотрит на людей. Дети его любят. Они приходят в музей и сначала спрашивают: «Где кот?»',
      'Вчера кота не было. Мы смотрели везде: на кухне, в саду, под столом. Вечером я открыл свою сумку. Там спал Пушкин! А мой хлеб он уже съел.',
      'Сегодня он снова на работе. Теперь я всегда закрываю сумку.',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-cat-in-the-museum-1',
        prompt: 'איפה מצאו את החתול?',
        expectedConcepts: [['сумка', 'сумке', 'сумку', 'תיק', 'בתיק', 'התיק', 'בתוך התיק']],
        modelAnswer: 'Кот спал в су́мке.',
      },
      {
        id: 'probe-cat-in-the-museum-2',
        prompt: 'מה הילדים שואלים קודם כול, ומה החתול אכל?',
        expectedConcepts: [
          ['где', 'кот', 'איפה', 'חתול', 'החתול'],
          ['хлеб', 'לחם', 'הלחם'],
        ],
        modelAnswer: 'Де́ти спра́шивают, где кот. Он съел хлеб.',
      },
    ],
  },
  {
    id: 'probe-grandmothers-computer',
    title: 'Бабушка и компьютер',
    paragraphs: [
      'Моей бабушке восемьдесят лет. На день рождения мы купили ей компьютер. Сначала она сказала: «Зачем? У меня есть телефон и книги».',
      'Но через неделю она уже писала мне каждый день. Потом она нашла в интернете старую подругу. Они не виделись сорок лет! Теперь они каждый вечер пьют чай вместе: одна в Москве, другая в Хайфе.',
      'Вчера я позвонил бабушке. «Извини, — сказала она. — У меня нет времени. У нас концерт!»',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-grandmothers-computer-1',
        prompt: 'את מי סבתא מצאה באינטרנט?',
        expectedConcepts: [['подруга', 'подругу', 'חברה', 'חברה ישנה', 'החברה', 'ידידה', 'חברת ילדות']],
        modelAnswer: 'Она́ нашла́ ста́рую подру́гу.',
      },
      {
        id: 'probe-grandmothers-computer-2',
        prompt: 'מה שתי הנשים עושות יחד בכל ערב?',
        expectedConcepts: [['чай', 'תה']],
        modelAnswer: 'Они́ вме́сте пьют чай.',
      },
    ],
  },
  {
    id: 'probe-the-umbrella',
    title: 'Старый зонт',
    paragraphs: [
      'В субботу мы поехали к реке. Утром было тепло, и мы не взяли зонт. Мы сидели у воды, ели салат и слушали музыку.',
      'Вдруг пошёл дождь. Мы побежали к автобусу, но автобус уже уехал. Рядом был маленький магазин. Мужчина в магазине дал нам чай и старый зонт.',
      '«Сколько стоит зонт?» — спросили мы. «Ничего, — сказал он. — Но в субботу он мне нужен».',
      'Теперь мы каждую субботу ездим к реке. И всегда берём зонт.',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-the-umbrella-1',
        prompt: 'למה הם רצו?',
        expectedConcepts: [
          ['дождь', 'автобус', 'автобусу', 'גשם', 'הגשם', 'בגלל הגשם', 'אוטובוס', 'לאוטובוס'],
        ],
        modelAnswer: 'Пошёл дождь, и они́ побежа́ли к авто́бусу.',
      },
      {
        id: 'probe-the-umbrella-2',
        prompt: 'מה הגבר בחנות נתן להם?',
        expectedConcepts: [
          ['чай', 'תה'],
          ['зонт', 'מטרייה', 'מטריה', 'המטרייה'],
        ],
        modelAnswer: 'Он дал им чай и ста́рый зонт.',
      },
    ],
  },
  {
    id: 'probe-first-day',
    title: 'Первый день',
    paragraphs: [
      'Сегодня мой первый день на новой работе. Я встал рано, выпил кофе и пошёл на автобус. Всё было хорошо.',
      'В большой комнате сидели люди. «Здравствуйте! — сказал я. — Я новый врач». Все посмотрели на меня. «Очень хорошо, — сказала одна женщина. — Но здесь банк. Врачи работают рядом».',
      'Я извинился и пошёл к двери. «Подождите! — сказал мужчина. — У меня болит голова. Вы можете помочь?» Так я нашёл первого пациента.',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-first-day-1',
        prompt: 'לאן הוא נכנס בטעות?',
        expectedConcepts: [['банк', 'בנק', 'לבנק', 'הבנק']],
        modelAnswer: 'Он пришёл в банк.',
      },
      {
        id: 'probe-first-day-2',
        prompt: 'מי היה המטופל הראשון, ומה כאב לו?',
        expectedConcepts: [
          ['мужчина', 'גבר', 'הגבר', 'איש', 'לקוח', 'מישהו מהבנק'],
          ['голова', 'ראש', 'הראש', 'כאב ראש'],
        ],
        modelAnswer: 'Мужчи́на из ба́нка. У него́ боле́ла голова́.',
      },
    ],
  },
  {
    id: 'probe-one-glove',
    title: 'Одна перчатка',
    paragraphs: [
      'Зимой я потерял перчатку. Я искал её везде: дома, в машине, на работе. Вторая осталась на столе: жалко было выбросить.',
      'Через неделю в нашем доме появилось объявление: «Найдена одна перчатка. Квартира семь». Я поднялся на третий этаж и позвонил в дверь.',
      'Дверь открыл старый мужчина. «Это ваша? — спросил он. — А я уже начал вязать к ней пару!»',
      'Теперь у меня три перчатки и новый друг.',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-one-glove-1',
        prompt: 'איך הוא מצא את הכפפה?',
        expectedConcepts: [['объявление', 'сосед', 'квартира', 'מודעה', 'המודעה', 'דרך מודעה', 'שלט', 'שכן', 'אצל שכן']],
        modelAnswer: 'Он уви́дел объявле́ние.',
      },
      {
        id: 'probe-one-glove-2',
        prompt: 'מה האיש הזקן התחיל לעשות, וכמה כפפות יש למספר עכשיו?',
        expectedConcepts: [
          ['вязать', 'пару', 'לסרוג', 'סרג', 'סריגה', 'כפפה שנייה'],
          ['три', '3', 'שלוש', 'שלוש כפפות'],
        ],
        modelAnswer: 'Он на́чал вяза́ть втору́ю. Тепе́рь их три.',
      },
    ],
  },
  {
    id: 'probe-bread-at-the-door',
    title: 'Хлеб у двери',
    paragraphs: [
      'Мой отец тридцать лет работал пекарем. Он вставал в три часа ночи, когда весь город ещё спал.',
      'Прошлой осенью он ушёл с работы. «Наконец буду спать до девяти!» — говорил он. Но каждую ночь в три часа он открывал глаза и шёл на кухню.',
      'Теперь он печёт хлеб для соседей. Утром у каждой двери в нашем доме лежит тёплый хлеб. Никто не просил, но никто и не против.',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-bread-at-the-door-1',
        prompt: 'במה אבא עבד, ומתי הוא היה קם?',
        expectedConcepts: [
          ['пекарь', 'пекарем', 'אופה', 'מאפייה', 'במאפייה'],
          ['три', 'ночи', '3', 'שלוש', 'בשלוש', 'בלילה'],
        ],
        modelAnswer: 'Он был пе́карем и встава́л в три часа́ но́чи.',
      },
      {
        id: 'probe-bread-at-the-door-2',
        prompt: 'מה השכנים מוצאים בבוקר ליד הדלת?',
        expectedConcepts: [['хлеб', 'לחם', 'לחם חם', 'הלחם']],
        modelAnswer: 'У две́ри лежи́т тёплый хлеб.',
      },
    ],
  },
  {
    id: 'probe-old-photograph',
    title: 'Чужая фотография',
    paragraphs: [
      'На рынке я купила старую рамку. Внутри была фотография: девушка с велосипедом, а за ней море.',
      'Я показала фотографию в интернете. Через два дня мне написала женщина из Канады: «Это моя мама! Где вы её нашли?»',
      'Я отправила ей фотографию по почте. А рамку она попросила оставить себе. Теперь в ней другой снимок: мама этой женщины, уже старая, держит в руках письмо от меня.',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-old-photograph-1',
        prompt: 'מי כתבה לה, ומי הייתה הבחורה בתמונה?',
        expectedConcepts: [
          ['женщина', 'канады', 'канада', 'אישה', 'מישהי', 'אישה מקנדה', 'קנדה', 'מקנדה'],
          ['мама', 'אימא', 'אמא', 'אימא שלה', 'אמא שלה', 'האימא'],
        ],
        modelAnswer: 'Ей написа́ла же́нщина из Кана́ды. На фотогра́фии была́ её ма́ма.',
      },
      {
        id: 'probe-old-photograph-2',
        prompt: 'מה מחזיקה האישה בתמונה החדשה?',
        expectedConcepts: [['письмо', 'מכתב', 'את המכתב', 'המכתב']],
        modelAnswer: 'Она́ де́ржит письмо́.',
      },
    ],
  },
  {
    id: 'probe-chess-in-the-park',
    title: 'Партия в парке',
    paragraphs: [
      'В нашем парке каждый день играют в шахматы. Чаще всех выигрывает Борис. Ему девяносто лет, и он никуда не торопится.',
      'Однажды к нему подошла девочка лет десяти. «Можно с вами сыграть?» — спросила она. Все засмеялись. Через сорок минут уже никто не смеялся: Борис проиграл.',
      'Он долго смотрел на доску, потом встал и пожал ей руку. «Приходи завтра, — сказал он. — Мне нужен учитель».',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-chess-in-the-park-1',
        prompt: 'מי ניצח במשחק?',
        expectedConcepts: [['девочка', 'ילדה', 'הילדה', 'ילדה בת עשר', 'בת עשר']],
        modelAnswer: 'Вы́играла де́вочка.',
      },
      {
        id: 'probe-chess-in-the-park-2',
        prompt: 'מה בוריס ביקש ממנה, ולמה?',
        expectedConcepts: [
          ['завтра', 'приходи', 'прийти', 'לבוא', 'לחזור', 'מחר', 'לבוא מחר'],
          ['учитель', 'מורה', 'ללמוד', 'ללמד', 'שתלמד אותו', 'ללמוד ממנה'],
        ],
        modelAnswer: 'Он попроси́л её прийти́ за́втра: ему́ ну́жен учи́тель.',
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
    [['horse', 'ло́шадь'], ['cow', 'коро́ва'], ['bird', 'пти́ца'], ['child', 'ребёнок'], ['fish', 'ры́ба']],
    [['chair', 'стул'], ['wardrobe', 'шкаф'], ['pen', 'ру́чка'], ['bed', 'крова́ть'], ['wall', 'стена́']],
  ),
  ...contrast(
    'size',
    ['גדול מאדם', 'קטן מאדם'],
    [['mountain', 'гора́'], ['airplane', 'самолёт'], ['train', 'по́езд'], ['bridge', 'мост'], ['forest', 'лес']],
    [['egg', 'яйцо́'], ['spoon', 'ло́жка'], ['finger', 'па́лец'], ['apple', 'я́блоко'], ['ring', 'кольцо́']],
  ),
  ...contrast(
    'feeling',
    ['נעים', 'לא נעים'],
    [['holiday', 'пра́здник'], ['cheerful', 'весёлый'], ['smile', 'улы́бка'], ['love', 'любо́вь'], ['joy', 'ра́дость']],
    [['angry', 'злой'], ['sick', 'больно́й'], ['sad', 'гру́стный'], ['dangerous', 'опа́сный'], ['fear', 'страх']],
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
  'kofe', 'khorosho', 'moloko', 'spasibo', 'gorod', 'khleb', 'drug', 'zdravstvuyte',
]

export const seedSpellingCheckUnitIds: readonly string[] = [
  'khorosho', 'moloko', 'spasibo', 'gorod', 'khleb', 'drug', 'segodnya', 'sobaka', 'voda',
  'golova', 'okno', 'semya', 'vstrecha', 'reka',
]

export const seedSpeakingChecksL1: readonly string[] = [
  'ספרו מי אתם, איפה אתם גרים ובמה אתם עובדים.',
  'הזמינו משהו בבית קפה, בקשו שינוי קטן, ובסוף את החשבון.',
  'ספרו מה עשיתם אתמול, מהבוקר עד הערב.',
  'סרבו בנימוס להזמנה, הסבירו למה, והציעו זמן אחר.',
]
