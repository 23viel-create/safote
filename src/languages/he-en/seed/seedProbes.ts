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
  {
    id: 'probe-yellow-chair',
    title: 'The Yellow Chair',
    paragraphs: [
      'My aunt lives alone in a small house by the sea. In front of the house there is a yellow chair. It is old and it makes a strange noise, but she never throws it away.',
      'When I was a boy, I asked her about it. She told me that it was not her chair. "It is for people who walk by," she said. "The road from the beach is long and hot. Some people need to sit."',
      'And people did sit. Sometimes it was a mother with a tired baby. Sometimes it was an old man with a heavy bag. My aunt brought them cold water, and they told her where they came from.',
      'Last winter a strong wind took the chair away. My aunt was sad for a week. Then, one morning, she opened the door and found three chairs in front of her house. One was blue, one was green, and one was yellow. Nobody ever told her who brought them.',
      '"Now I need a bigger table," she said, and she smiled.',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-yellow-chair-1',
        prompt: 'בשביל מי עומד הכיסא ליד הבית, ומה הדודה מביאה למי שיושב בו?',
        expectedConcepts: [
          ['people', 'person', 'walk', 'tired', 'anyone', 'everyone'],
          ['water', 'drink'],
        ],
        modelAnswer: 'It is for people who walk by, and she brings them water.',
      },
      {
        id: 'probe-yellow-chair-2',
        prompt: 'מה קרה לכיסא בחורף, ומה הדודה מצאה אחר כך ליד הדלת?',
        expectedConcepts: [
          ['wind', 'weather', 'storm', 'away', 'lose', 'gone', 'disappear'],
          ['three', 'new', 'chairs', 'more'],
        ],
        modelAnswer: 'A strong wind took it away, and then she found three chairs.',
      },
    ],
  },
  {
    id: 'probe-two-tickets',
    title: 'Two Tickets',
    paragraphs: [
      'Every spring my brother buys two tickets for one football game. He goes alone, and the seat next to him stays empty.',
      'I thought it was a strange way to spend money, so one day I asked him why. He told me about our father. When my brother was ten, our father took him to his first game. It rained all evening, their team lost, and they ate cold bread and cheese. "It was the best day of my life," my brother said.',
      'Our father is very old now, and he cannot travel. But my brother still buys his ticket. During the game he calls him and holds up the phone. Our father cannot see the game, but he can hear the people sing and shout.',
      'This year I wanted to come too. I asked my brother for the second seat, and he thought about it for a long time. Then he said no. "You can buy a third ticket," he said, "and bring another phone."',
      'So I did. Now our father listens to the game from two sides.',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-two-tickets-1',
        prompt: 'בשביל מי הכרטיס השני, ולמה הוא לא בא למשחק?',
        expectedConcepts: [
          ['father', 'dad'],
          ['old', 'travel', 'sick', 'ill', 'weak', 'age'],
        ],
        modelAnswer: 'It is for their father. He is very old and cannot travel.',
      },
      {
        id: 'probe-two-tickets-2',
        prompt: 'איך האב שומע את המשחק, ומה קנה המספר השנה?',
        expectedConcepts: [
          ['phone', 'call'],
          ['ticket', 'third', 'seat'],
        ],
        modelAnswer: 'My brother calls him and holds up the phone. This year I bought a third ticket.',
      },
    ],
  },
  {
    id: 'probe-bread-at-three',
    title: 'Bread at Three',
    paragraphs: [
      'I am a night person, and I always was. When other people go to bed, I begin to think. For years this was a problem. I was late for every job, and by ten in the morning I only wanted to go home.',
      'One night I could not sleep, so I went out to walk. It was three in the morning and very cold. All the shops were dark, but in one window there was a light. I looked inside and saw a woman who was making bread. She was alone, and she looked tired. She opened the door and said, "If you cannot sleep, you can help me."',
      'I carried heavy bags, I washed boxes, and I made many mistakes. At six she gave me warm bread and a cup of coffee, and we watched the sun come up.',
      'That was five years ago. Now I work there every night. When I walk home in the morning, the street is full of people who are running to work. They look tired and angry. I have warm bread in my bag, and my day is already finished.',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-bread-at-three-1',
        prompt: 'מתי הוא ראה את האור בחלון, ומה הכינה האישה?',
        expectedConcepts: [
          ['night', 'three', 'late', 'dark'],
          ['bread'],
        ],
        modelAnswer: 'It was three at night, and she was making bread.',
      },
      {
        id: 'probe-bread-at-three-2',
        prompt: 'מה הוא עושה היום בלילות, ואיך נראים האנשים שהוא פוגש בדרך הביתה?',
        expectedConcepts: [
          ['work', 'job', 'help', 'bake', 'make'],
          ['tired', 'angry', 'unhappy', 'busy', 'run'],
        ],
        modelAnswer: 'He works there every night. The people look tired and angry.',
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

/** Single everyday words with one clear spelling, so that hearing them is enough. */
export const seedSpellingCheckUnitIds: readonly string[] = [
  'leave',
  'whole',
  'through',
  'hope',
  'lose',
  'quite',
  'friend',
  'choose',
  'clothes',
  'enough',
  'believe',
  'receive',
  'beautiful',
  'island',
  'effect',
  'desert',
]

/** Open enough for any level, and close enough to home to need no preparation. */
export const seedSpeakingChecksL1: readonly string[] = [
  'ספרו על יום רגיל שלכם, מהבוקר עד הלילה, ועל דבר אחד שהייתם רוצים לשנות בו.',
  'ספרו על טיול או נסיעה שאתם זוכרים: לאן, עם מי, ומה קרה שם.',
  'ספרו על אדם שחשוב לכם: איך הכרתם, מה הוא עושה, ולמה אתם אוהבים להיות איתו.',
  'ספרו על דבר חדש שלמדתם: למה התחלתם, מה היה קשה, ומה כבר מצליח לכם.',
]
