import { countCharacters } from '../../../engine/cjkReading'
import type { LanguagePack, ProbePassage } from '../../../engine/types'
import { verifyLexicalCoverage } from '../../../engine/verifier'
import type { SemanticProbeItem } from '../../types'
import { audioUrl } from './audioPaths'
import { print } from './chineseText'
import { probeSources } from './probeSources'
import { knownWords } from './wordTable'

/** Stories for measuring only, printed as in a book: no spaces and no pinyin. */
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
    [['tiger', '老虎'], ['monkey', '猴子'], ['rabbit', '兔子'], ['elephant', '大象'], ['panda', '熊猫']],
    [['spoon', '勺子'], ['pencil', '铅笔'], ['wall', '墙'], ['hammer', '锤子'], ['wardrobe', '衣柜']],
  ),
  ...contrast(
    'size',
    ['גדול מאדם', 'קטן מאדם'],
    [['ship', '轮船'], ['forest', '森林'], ['castle', '城堡'], ['church', '教堂'], ['tower', '塔']],
    [['ring', '戒指'], ['needle', '针'], ['strawberry', '草莓'], ['nail', '钉子'], ['ant', '蚂蚁']],
  ),
  ...contrast(
    'feeling',
    ['נעים', 'לא נעים'],
    [['joy', '喜悦'], ['peace', '和平'], ['hug', '拥抱'], ['happiness', '幸福'], ['gentleness', '温柔']],
    [['grief', '悲伤'], ['danger', '危险'], ['fear', '害怕'], ['anger', '愤怒'], ['wound', '受伤']],
  ),
]

export const probeWordPath = (id: string) => `probe/${id}`

export const seedSemanticProbeItems: readonly SemanticProbeItem[] = semanticProbeSources.map(
  (item) => ({ ...item, audioUrl: audioUrl(probeWordPath(item.id)) }),
)

export const seedDiagnosticUnitIds: readonly string[] = [
  'ni3-hao3', 'xie4xie5', 'shui3', 'cha2', 'ren2', 'lao3shi1', 'jin1tian1', 'zhong1guo2',
]

export const seedSpellingCheckUnitIds: readonly string[] = [
  'mai3', 'mai4', 'ma1ma5', 'hao3', 'ta1', 'he1', 'chi1', 'shuo1', 'huo3che1', 'shou3ji1', 'dian4nao3',
  'ming2tian1', 'bei1', 'ren2',
]

export const seedSpeakingChecksL1: readonly string[] = [
  'ספרו מי אתם, מאיפה אתם ובמה אתם עובדים.',
  'היכנסו לבית קפה: ברכו, הזמינו שתי כוסות, ושאלו כמה זה עולה.',
  'ספרו מה עשיתם אתמול: מתי, איפה, ומה הספקתם לסיים.',
  'עמית מזמין אתכם למחר ואתם לא יכולים. סרבו בעדינות, והציעו זמן אחר.',
]
