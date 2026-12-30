import { breathsOf, tokensOf } from '../segmenter'
import { moraeOf } from '../sounds'

/**
 * Marks where the voice drops: the last high beat of the first word in each breath that has a
 * drop. It is higher than what follows, not longer. A drop inside the reading of a kanji marks
 * that kanji.
 */
export function markBeats(text: string): string {
  const drops = new Map<number, number>()
  for (const breath of breathsOf(text)) {
    const word = breath.find(({ reading, isAttached }) => !isAttached && reading.includes("'"))
    if (word) drops.set(word.index, moraeOf(word.reading).findIndex(({ isDrop }) => isDrop))
  }
  return tokensOf(text)
    .map(({ surface, rubyParts, ruby }, index) => {
      const drop = drops.get(index)
      if (drop === undefined) return surface
      const parts = rubyParts ?? [{ text: surface, ...(ruby && { ruby }) }]
      let beat = 0
      let isMarked = false
      return parts
        .map((part) => {
          // A small sign belongs to the beat before it.
          const signs = (part.ruby ?? part.text).match(/.[ゃゅょぁぃぅぇぉャュョァィゥェォ]?/gu)!
          const at = drop - beat
          beat += signs.length
          if (isMarked || at >= signs.length) return part.text
          isMarked = true
          if (part.ruby) return `*${part.text}*`
          return `${signs.slice(0, at).join('')}*${signs[at]}*${signs.slice(at + 1).join('')}`
        })
        .join('')
    })
    .join('')
}
