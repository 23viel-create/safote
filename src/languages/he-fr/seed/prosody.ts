import { markedText } from './silent'

const VOWELS = /[aeiouyàâéèêëîïôûùœ]+/gi

/**
 * French has one beat per group of words, on its last syllable that is heard. An `e` at the very
 * end is not heard, so in `la table` the beat is on `ta`.
 */
function markLastBeat(group: string): string {
  const { silentIndices } = markedText(group)
  const last = /[\p{L}'-]+(?=\P{L}*$)/u.exec(group)
  if (!last) return group
  const start = last.index
  const word = last[0]
  // The letters that count: up to the last one that is heard, and without a silent `e`.
  let end = word.length
  while (end > 0 && silentIndices.includes(start + end - 1)) end--
  if (/ent$/.test(word) && silentIndices.includes(start + word.length - 3)) end = word.length - 3
  const vowels = [...word.slice(0, end).matchAll(VOWELS)]
  if (vowels.length > 1 && /(?:^|[^aeiouyéèêœ])e$/i.test(word.slice(0, end))) vowels.pop()
  const beat = vowels.at(-1)
  if (!beat) return group
  const before = vowels.at(-2)
  const from = before ? Math.max(before.index + before[0].length, beat.index - 1) : 0
  return `${group.slice(0, start + from)}*${group.slice(start + from, start + word.length)}*${group.slice(start + word.length)}`
}

/** Marks the beats of a phrase for imitation: one before every pause. */
export const markBeats = (text: string): string =>
  text
    .split(/(?<=[,.!?:;»…]\s)/u)
    .map(markLastBeat)
    .join('')
