import { countCharacters } from '../../../engine/cjkReading'
import type { LanguagePack, ProbePassage } from '../../../engine/types'
import { verifyLexicalCoverage } from '../../../engine/verifier'
import type { SemanticProbeItem } from '../../types'
import { audioUrl } from './audioPaths'
import { slugOf } from '../sounds'
import { probeSources } from './probeSources'
import { knownLemmas } from './wordTable'

/** Stories for measuring only, printed as in a book, with no help beside them. */
export const buildSeedProbePassages = (pack: LanguagePack): ProbePassage[] =>
  probeSources.map((source) => {
    const text = source.paragraphs.join('\n')
    return {
      ...source,
      unitCount: countCharacters(text),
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
    [['tiger', '호랑이'], ['monkey', '원숭이'], ['rabbit', '토끼'], ['elephant', '코끼리'], ['bear', '곰']],
    [['spoon', '숟가락'], ['pencil', '연필'], ['wall', '벽'], ['hammer', '망치'], ['shelf', '선반']],
  ),
  ...contrast(
    'size',
    ['גדול מאדם', 'קטן מאדם'],
    [['airplane', '비행기'], ['forest', '숲'], ['church', '교회'], ['tower', '탑'], ['truck', '트럭']],
    [['ring', '반지'], ['needle', '바늘'], ['strawberry', '딸기'], ['button', '단추'], ['ant', '개미']],
  ),
  ...contrast(
    'feeling',
    ['נעים', 'לא נעים'],
    [['joy', '기쁨'], ['peace', '평화'], ['smile', '미소'], ['happiness', '행복'], ['praise', '칭찬']],
    [['grief', '슬픔'], ['danger', '위험'], ['fear', '공포'], ['anger', '분노'], ['wound', '상처']],
  ),
]

export const probeWordPath = (id: string) => `probe/${id}`

export const seedSemanticProbeItems: readonly SemanticProbeItem[] = semanticProbeSources.map(
  (item) => ({ ...item, audioUrl: audioUrl(probeWordPath(item.id)) }),
)

const idsOf = (texts: string): string[] => texts.split(', ').map(slugOf)

export const seedDiagnosticUnitIds: readonly string[] = idsOf('안녕하세요, 감사합니다, 물, 밥, 사람, 집, 오늘, 천 원')

export const seedSpellingCheckUnitIds: readonly string[] = idsOf(
  '한국어, 학교, 식당, 좋다, 많다, 같이, 읽다, 없다, 꽃, 앞, 밖, 저녁, 음식, 어디',
)

export const seedSpeakingChecksL1: readonly string[] = [
  'הציגו את עצמכם: שם, מאיפה באתם ואיפה אתם גרים. בלי ״אתה״ ובלי ״אני״ מיותר.',
  'היכנסו לבית קפה: הזמינו שני דברים עם מונה נכון, ושאלו כמה זה עולה.',
  'ספרו מה עשיתם אתמול: מתי, איפה ועם מי.',
  'עמית מזמין אתכם לשבת ואתם לא יכולים. סרבו בלי המילה ״לא״, והציעו זמן אחר.',
]
