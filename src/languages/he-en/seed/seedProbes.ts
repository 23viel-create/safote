import type { LanguagePack, ProbePassage } from '../../../engine/types'
import { verifyLexicalCoverage } from '../../../engine/verifier'
import type { SemanticProbeItem } from '../../types'
import { seedBaselineKnownLemmas } from './seedBaselineKnownLemmas'

type ProbeSource = Pick<ProbePassage, 'id' | 'title' | 'paragraphs' | 'comprehensionQuestions'>

/**
 * Texts for measuring only. They must never appear in practice, and all use everyday
 * vocabulary at a similar length, so that speeds can be compared from probe to probe.
 */
const sources: readonly ProbeSource[] = [
  {
    id: 'probe-second-floor',
    title: 'The Second Floor',
    paragraphs: [
      'Last spring my sister moved to a new apartment. On her first night there she came home late. It was dark, it was raining, and every door looked the same. She tried her key again and again, but it did not work. Then the door opened, and an old man looked out at her. He was wearing only one shoe.',
      '"I think you want the third floor," he said. "This is the second."',
      'My sister wanted to run away. But the man smiled and asked if she was hungry. He had cooked too much rice, as he did every evening. His wife was dead, and he still cooked for two.',
      'So she put her wet coat on a chair, and they ate together in his small kitchen. He told her which shop had good bread and which family had a noisy dog.',
      'Now she eats with him every Sunday. She brings the bread, and he cooks the rice. "The best thing I did that year," she says, "was to forget how to count."',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-second-floor-1',
        prompt: 'למה המפתח של האחות לא עבד, ומי פתח לה את הדלת?',
        expectedConcepts: [
          ['wrong', 'second', 'third', 'not her', 'floor', 'different', 'other'],
          ['man', 'old', 'neighbour', 'neighbor'],
        ],
        modelAnswer: 'She was on the wrong floor, and an old man opened the door.',
      },
      {
        id: 'probe-second-floor-2',
        prompt: 'מה הם עושים היום בכל יום ראשון? מה היא מביאה, ומה הוא מבשל?',
        expectedConcepts: [
          ['eat', 'dinner', 'lunch', 'food', 'meal', 'together'],
          ['bread'],
          ['rice'],
        ],
        modelAnswer: 'They eat together. She brings bread, and he cooks rice.',
      },
    ],
  },
  {
    id: 'probe-wrong-clock',
    title: 'The Clock in the Window',
    paragraphs: [
      'My uncle has a small shop near the station. In the window there is a big old clock, and it is always wrong. It shows ten past four all day and all night. People often stop to tell him about it. "Thank you," he says, "I know."',
      'For years I thought he was just lazy. Then, one winter evening, I helped him close the shop, and I asked him why he never changed the clock. He sat down and smiled.',
      '"Many years ago," he said, "a young woman walked in to tell me that my clock was wrong. I promised to look at it the next day. She returned the next day, and it was still wrong. She laughed at me. She returned every day for two weeks, and then I asked her to dinner."',
      'That young woman is my aunt. They have three children now.',
      '"With a good clock in my window," he said, "she would walk past, like everyone else. Sometimes it helps to have a small mistake that people can see."',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-wrong-clock-1',
        prompt: 'מה הבעיה בשעון שבחלון, ומה אנשים עושים בגללו?',
        expectedConcepts: [
          ['wrong', 'not right', 'not work', 'broken', 'break', 'ten past four', 'stop', 'mistake'],
          ['tell', 'say', 'talk', 'speak', 'come', 'enter', 'walk in'],
        ],
        modelAnswer: 'It is always wrong, and people stop to tell him about it.',
      },
      {
        id: 'probe-wrong-clock-2',
        prompt: 'מי נכנסה לחנות לפני שנים, לאן הדוד הזמין אותה, ומה קרה ביניהם מאז?',
        expectedConcepts: [
          ['woman', 'aunt', 'girl', 'wife', 'lady'],
          ['dinner', 'eat', 'restaurant', 'date'],
          ['child', 'marry', 'married', 'family', 'wife', 'husband', 'together', 'aunt'],
        ],
        modelAnswer: 'A young woman. He asked her to dinner, and now they have three children.',
      },
    ],
  },
  {
    id: 'probe-long-walk',
    title: 'The Long Walk',
    paragraphs: [
      'Two years ago I lost my job. I was angry and afraid, and I did not want to talk to anyone. Every morning I took my son to school in the car, and then I went home and sat in front of the television.',
      'One day the car did not start, so we walked. It was almost an hour by the river. At first my son was not happy. Then he began to ask questions. Why is the water brown? Where do birds sleep? Do fish drink? I did not know, so in the evening we read about it together.',
      'The next day the car was fine, but he wanted to walk again. We walked all that summer and all winter, in sun and in rain. I learned the names of many birds. I also learned that my son is very funny.',
      'Later I found a new job. I work in a school now, and I teach children about rivers and trees. We still walk, but my son is tall and fast these days, and he has to wait for me.',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-long-walk-1',
        prompt: 'למה הם הלכו ברגל בפעם הראשונה, ולאורך מה הלכו?',
        expectedConcepts: [
          ['car', 'not start', 'broken'],
          ['river', 'water'],
        ],
        modelAnswer: 'The car did not start, so they walked by the river.',
      },
      {
        id: 'probe-long-walk-2',
        prompt: 'על מה שאל הבן בדרך? איפה האב עובד היום, ומה הוא עושה שם?',
        expectedConcepts: [
          ['bird', 'fish', 'water', 'river', 'animal'],
          ['school'],
          ['teach', 'teacher', 'child', 'student'],
        ],
        modelAnswer: 'He asked about birds and fish. The father works in a school and teaches children.',
      },
    ],
  },
]

export const buildSeedProbePassages = (pack: LanguagePack): ProbePassage[] =>
  sources.map((source) => {
    const text = source.paragraphs.join('\n')
    return {
      ...source,
      unitCount: pack.tokenize(text).length,
      verifiedCoverage: verifyLexicalCoverage(text, seedBaselineKnownLemmas, pack, 'fluency')
        .coverageRatio,
    }
  })

const contrast = (
  id: string,
  categories: readonly [string, string],
  first: string,
  second: string,
): SemanticProbeItem[] =>
  [first, second].flatMap((list, answer) =>
    list.split(' ').map((text) => ({
      id: `${id}-${text}`,
      contrastId: id,
      text,
      categories,
      answer: answer as 0 | 1,
    })),
  )

/**
 * Common words judged on three contrasts. The same two labels serve ten words each, so the
 * reaction time reflects access to the word rather than reading new labels.
 */
export const seedSemanticProbeItems: readonly SemanticProbeItem[] = [
  ...contrast('living', ['חי', 'לא חי'], 'dog baby horse driver bird', 'chair key bottle clock shoe'),
  ...contrast(
    'size',
    ['גדול מאדם', 'קטן מאדם'],
    'mountain airport train church bridge',
    'egg ticket cup finger letter',
  ),
  ...contrast(
    'feeling',
    ['נעים', 'לא נעים'],
    'happy smile friendly beautiful enjoy',
    'angry sick hate sad dangerous',
  ),
]

/** Audible trap words for the diagnostic: half presumed known, half not, without neighbours. */
export const seedDiagnosticUnitIds: readonly string[] = [
  'leave',
  'quiet',
  'whole',
  'dessert',
  'through',
  'bite',
  'lose',
  'affect',
]
