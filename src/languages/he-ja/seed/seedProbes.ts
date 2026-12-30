import { countCharacters } from '../../../engine/cjkReading'
import type { LanguagePack, ProbePassage } from '../../../engine/types'
import { verifyLexicalCoverage } from '../../../engine/verifier'
import type { SemanticProbeItem } from '../../types'
import { audioUrl } from './audioPaths'
import { print } from './japaneseText'
import { probeSources } from './probeSources'
import { knownWords } from './wordTable'

/** Stories for measuring only, printed as in a book: no spaces and no reading above the kanji. */
export const buildSeedProbePassages = (pack: LanguagePack): ProbePassage[] =>
  probeSources.map((source) => {
    const paragraphs = source.paragraphs.map(print)
    const text = paragraphs.join('\n')
    return {
      ...source,
      title: print(source.title),
      paragraphs,
      comprehensionQuestions: source.comprehensionQuestions.map((question) => ({
        ...question,
        expectedConcepts: question.expectedConcepts.map((concepts) => concepts.map(print)),
        modelAnswer: print(question.modelAnswer),
      })),
      unitCount: countCharacters(text),
      verifiedCoverage: verifyLexicalCoverage(text, knownWords, pack, 'fluency').coverageRatio,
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
    [['tiger', '虎'], ['monkey', '猿'], ['rabbit', 'うさぎ'], ['elephant', '象'], ['bear', '熊']],
    [['spoon', 'スプーン'], ['pencil', '鉛筆'], ['wall', '壁'], ['hammer', '金槌'], ['shelf', '棚']],
  ),
  ...contrast(
    'size',
    ['גדול מאדם', 'קטן מאדם'],
    [['ship', '船'], ['forest', '森'], ['castle', '城'], ['church', '教会'], ['tower', '塔']],
    [['ring', '指輪'], ['needle', '針'], ['strawberry', 'いちご'], ['nail', '釘'], ['ant', '蟻']],
  ),
  ...contrast(
    'feeling',
    ['נעים', 'לא נעים'],
    [['joy', '喜び'], ['peace', '平和'], ['smile', '笑顔'], ['happiness', '幸せ'], ['dream', '夢']],
    [['grief', '悲しみ'], ['danger', '危険'], ['fear', '恐怖'], ['anger', '怒り'], ['wound', '怪我']],
  ),
]

export const probeWordPath = (id: string) => `probe/${id}`

export const seedSemanticProbeItems: readonly SemanticProbeItem[] = semanticProbeSources.map(
  (item) => ({ ...item, audioUrl: audioUrl(probeWordPath(item.id)) }),
)

export const seedDiagnosticUnitIds: readonly string[] = [
  'arigatox', 'sumimasen', 'mizu', 'ocha', 'hito', 'sen-sex', 'kyox', 'ichi',
]

export const seedSpellingCheckUnitIds: readonly string[] = [
  'kiqte', 'biru', 'bixru', 'koxkox', 'gaqkox', 'den-sha', 'den-wa', 'tomodachi', 'mizu', 'yama', 'taberu', 'yoqka',
  'yoxka', 'obaxsan',
]

export const seedSpeakingChecksL1: readonly string[] = [
  'הציגו את עצמכם: שם, מאיפה אתם ומה אתם עושים. בלי ״אני״ מיותר.',
  'היכנסו לבית קפה: הזמינו שני דברים, ושאלו כמה זה עולה.',
  'ספרו מה עשיתם אתמול: מתי, איפה ועם מי.',
  'עמית מזמין אתכם למחר ואתם לא יכולים. סרבו בלי המילה ״לא״, והציעו זמן אחר.',
]
