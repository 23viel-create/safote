import type { LanguagePack, ProbePassage } from '../../../engine/types'
import { verifyLexicalCoverage } from '../../../engine/verifier'
import type { SemanticProbeItem } from '../../types'
import { countSigns } from '../segmenter'
import { slugOf } from '../sounds'
import { audioUrl } from './audioPaths'
import { lexiconSources } from './lexiconSources'
import { probeSources } from './probeSources'
import { print } from './thaiText'
import { knownWords } from './wordTable'

/** Stories for measuring only, printed as in a book: no spaces between words. */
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
        expectedConcepts: question.expectedConcepts.map((concepts) =>
          concepts.map((concept) => (/[א-ת]/.test(concept) ? concept : print(concept))),
        ),
        modelAnswer: print(question.modelAnswer),
      })),
      unitCount: countSigns(text),
      verifiedCoverage: verifyLexicalCoverage(text, knownWords, pack, 'fluency').coverageRatio,
    }
  })

const contrast = (
  contrastId: string,
  categories: readonly [string, string],
  first: readonly (readonly [id: string, text: string])[],
  second: readonly (readonly [id: string, text: string])[],
) =>
  [first, second].flatMap((words, answer) =>
    words.map(([id, text]) => ({ id, contrastId, text, categories, answer: answer as 0 | 1 })),
  )

/** Common words judged on three contrasts. None of them is practiced anywhere. */
export const semanticProbeSources = [
  ...contrast(
    'living',
    ['חי', 'לא חי'],
    [['tiger', 'เสือ'], ['monkey', 'ลิง'], ['rabbit', 'กระต่าย'], ['cow', 'วัว'], ['turtle', 'เต่า']],
    [['spoon', 'ช้อน'], ['pencil', 'ดินสอ'], ['wall', 'กำแพง'], ['hammer', 'ค้อน'], ['cupboard', 'ตู้']],
  ),
  ...contrast(
    'size',
    ['גדול מאדם', 'קטן מאדם'],
    [['airplane', 'เครื่องบิน'], ['forest', 'ป่า'], ['castle', 'ปราสาท'], ['building', 'ตึก'], ['bridge', 'สะพาน']],
    [['ring', 'แหวน'], ['needle', 'เข็ม'], ['button', 'กระดุม'], ['nail', 'ตะปู'], ['ant', 'มด']],
  ),
  ...contrast(
    'feeling',
    ['נעים', 'לא נעים'],
    [['happiness', 'ความสุข'], ['hug', 'กอด'], ['prize', 'รางวัล'], ['holiday', 'วันหยุด'], ['present', 'ของขวัญ']],
    [['danger', 'อันตราย'], ['pain', 'เจ็บ'], ['fear', 'กลัว'], ['anger', 'โกรธ'], ['sadness', 'เศร้า']],
  ),
]

export const probeWordPath = (id: string) => `probe/${id}`

export const seedSemanticProbeItems: readonly SemanticProbeItem[] = semanticProbeSources.map(
  (item) => ({ ...item, audioUrl: audioUrl(probeWordPath(item.id)) }),
)

/** Ids of units, named by their words. */
const idsOf = (words: string) =>
  words.split(' ').map((word) => lexiconSources.find(({ text }) => text === word)?.id ?? slugOf(word))

export const seedDiagnosticUnitIds: readonly string[] = idsOf('สวัสดี ขอบคุณ น้ำ กิน คน อร่อย วันนี้ เท่าไหร่')

export const seedSpellingCheckUnitIds: readonly string[] = idsOf(
  'มา ไป ไก่ ไข่ ข้าว บ้าน แม่ ดี ทำ ซื้อ ร้อน หมา ตลาด งาน',
)

export const seedSpeakingChecksL1: readonly string[] = [
  'ספרו מי אתם, מאיפה אתם ובמה אתם עובדים. אל תשכחו סיומת נימוס.',
  'אתם ליד דוכן אוכל: ברכו, הזמינו מנה ושתי כוסות מים, ושאלו כמה זה עולה.',
  'ספרו מה עשיתם אתמול, לפי הסדר: לאן הלכתם, מה קניתם, ומתי חזרתם.',
  'המחיר גבוה מדי, והמוכרת נחמדה. סרבו כך שלא תביכו אותה ולא תתביישו לחזור.',
]
