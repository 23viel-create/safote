import { tokensOf } from '../segmenter'
import { syllablesOf } from '../sounds'
import { wordTable } from './wordTable'

/** Words that lean on their neighbours and carry no beat of their own. */
const LIGHT_WORDS = new Set(
  'ครับ ค่ะ คะ นะคะ นะครับ นะ ไหม หรือยัง แล้ว เลย หรอก สิ ล่ะ หน่อย ก็ ว่า ที่ และ แต่ ของ ผม ฉัน คุณ เขา เธอ มัน เรา จะ กำลัง อยู่ นี้ นั้น ด้วย เด้อ'.split(' '),
)

/**
 * Marks the one beat of each breath. In Thai it falls on the last syllable of the last word that
 * carries meaning; the syllables before it are shorter, and all keep their tones.
 */
export function markBeats(text: string): string {
  const tokens = tokensOf(text)
  const breaths: number[][] = [[]]
  tokens.forEach(({ surface }, i) => {
    if (wordTable.has(surface)) breaths.at(-1)!.push(i)
    else if (surface === ' ') breaths.push([])
  })
  const beats = new Set(
    breaths.flatMap((breath) =>
      breath.length === 0 ? [] : [breath.findLast((i) => !LIGHT_WORDS.has(tokens[i]!.surface)) ?? breath.at(-1)!],
    ),
  )
  return tokens
    .map(({ surface }, i) => {
      if (!beats.has(i)) return surface
      const last = syllablesOf(wordTable.get(surface)!.reading).at(-1)!.text
      // Where the spelling hides its last syllable, the whole word is marked.
      const at = surface.endsWith(last) ? surface.length - last.length : 0
      return `${surface.slice(0, at)}*${surface.slice(at)}*`
    })
    .join('')
}
