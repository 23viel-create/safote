import { breathsOf, tokensOf } from '../segmenter'
import { syllablesOf } from '../sounds'

/** Words that lean on their neighbours and carry no beat of their own. */
const LIGHT_WORDS = new Set([...'的了吗吧呢啊啦着过得也很在是我你他她它我们他们你们这那个'].concat('这个', '那个', '我们', '他们', '你们'))

/**
 * Marks one beat in each breath: the last full tone of the last word that carries meaning. The
 * rest of a breath is lighter, but every syllable keeps its tone.
 */
export function markBeats(text: string): string {
  const beats = new Map<number, number>()
  for (const breath of breathsOf(text)) {
    const word = breath.findLast(({ surface }) => !LIGHT_WORDS.has(surface)) ?? breath.at(-1)!
    beats.set(word.index, syllablesOf(word.numbered).findLastIndex(({ tone }) => tone !== 5))
  }
  return tokensOf(text)
    .map(({ surface }, index) => {
      const at = beats.get(index) ?? -1
      return at === -1 ? surface : `${surface.slice(0, at)}*${surface[at]}*${surface.slice(at + 1)}`
    })
    .join('')
}
