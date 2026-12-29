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
