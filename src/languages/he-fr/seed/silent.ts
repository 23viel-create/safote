import { type SilentText, parseSilentMarkup } from '../../../engine/orthography'

/** Joins two words of which the first gives its last letter to the second: `les‿amis`. */
export const LIAISON = '‿'

/**
 * French puts a space before `? ! : ;` and inside `« »`. As a no-break space it keeps the sign
 * on the line of its word. Only for display: the voices are given plain spaces.
 */
export const keepSigns = (text: string) =>
  text.replace(/ (?=[?!:;»])/g, '\u00a0').replace(/(?<=«) /g, '\u00a0')

/** Letters at the end of a word that are normally not heard. */
const SILENT_END = /[stdpxz]+$/

/** Words whose last consonant is heard after all, one way or another. */
const SOUNDED = new Set(
  ['six', 'dix', 'huit', 'sept', 'bus', 'ours', 'sens', 'fils', 'gaz', 'net', 'direct', 'stop', 'lucas', 'hélas', 'mars', 'hiver'],
)

/** Where something else is silent as well. */
const EXTRA: Readonly<Record<string, string>> = {
  monsieur: 'monsieu(r)',
  œufs: 'œu(f)s',
  vingt: 'vin(g)t',
  sept: 'se(p)t',
  compte: 'com(p)te',
  fils: 'fi(l)s',
  gentil: 'genti(l)',
  jouer: 'joue(r)',
  crier: 'crie(r)',
}

const vowelGroups = (word: string) => word.match(/[aeiouyàâéèêëîïôûùœ]+/g)?.length ?? 0

/** Positions of the silent letters in one word without marks. */
function silentIn(word: string): number[] {
  const lower = word.toLowerCase()
  const silent = new Set(parseSilentMarkup(EXTRA[lower] ?? lower).silentIndices)
  for (let i = 0; i < lower.length; i++) {
    if (lower[i] === 'h' && !'cgps'.includes(lower[i - 1] ?? '-')) silent.add(i)
  }
  if (!SOUNDED.has(lower)) {
    const end = SILENT_END.exec(lower)
    // A letter alone, as `t` in `t'es`, is always heard.
    if (end && end.index > 0) for (let i = end.index; i < lower.length; i++) silent.add(i)
    const stem = lower.replace(SILENT_END, '')
    // The ending of a verb such as `parler`. In a short word such as `mer` it is heard.
    if (stem.endsWith('er') && vowelGroups(stem) > 1) silent.add(stem.length - 1)
  }
  return [...silent].sort((a, b) => a - b)
}

const WORD = /[\p{L}()]+‿?/gu

/**
 * The text as print has it, and which of its letters are not heard. The rules find most of
 * them; round brackets add others, and `‿` makes the last letter of a word heard.
 */
export function markedText(marked: string): SilentText {
  const silentIndices: number[] = []
  let text = ''
  let from = 0
  for (const match of marked.matchAll(WORD)) {
    text += marked.slice(from, match.index)
    from = match.index + match[0].length
    const isLinked = match[0].endsWith(LIAISON)
    const word = parseSilentMarkup(match[0].replace(LIAISON, ''))
    const silent = new Set([...word.silentIndices, ...silentIn(word.text)])
    if (isLinked) silent.delete(word.text.length - 1)
    silentIndices.push(...[...silent].sort((a, b) => a - b).map((i) => text.length + i))
    text += word.text
    if (isLinked && from < marked.length) text += ' '
  }
  return { text: text + marked.slice(from), silentIndices }
}
