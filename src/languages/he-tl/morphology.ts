import { normalize } from './tuldik'

/**
 * What a verb is made of, worked out from its form and its root: `k[in][a]kain`. Hebrew speakers
 * know roots inside patterns, and this shows them the same thing here.
 */

const PREFIXES = [
  'makapag', 'nakapag', 'nakaka', 'ini', 'nagpa', 'magpa', 'ipinag', 'ipag', 'pinag', 'maka', 'naka', 'paki', 'mag', 'nag', 'pag', 'ika',
  'ma', 'na', 'pa', 'ka', 'ni', 'i',
]
const SUFFIXES = ['han', 'hin', 'nan', 'nin', 'an', 'in']
const VOWEL = /[aeiou]/

type Part = { text: string; isAffix: boolean }

/** A root as it looks when something follows it: `o` turns into `u`, and `d` into `r` between vowels. */
const softened = (root: string) => {
  const forms = new Set([root])
  for (const form of [...forms]) forms.add(form.replace(/o([^aeiou]*)$/, 'u$1'))
  for (const form of [...forms]) forms.add(form.replace(/d$/, 'r'))
  for (const form of [...forms]) forms.add(form.replace(/^d/, 'r'))
  // `bilí` loses a vowel in `bilhín`, `sunod` in `sundan`.
  for (const form of [...forms]) forms.add(form.replace(/[aeiou]([^aeiou]?)$/, '$1'))
  return forms
}

/** A stem that is a root, or a root whose first syllable is said twice, with an infix or without. */
function stemParts(stem: string, roots: ReadonlySet<string>, depth = 0): Part[] | null {
  if (roots.has(stem)) return [{ text: stem, isAffix: false }]
  if (depth > 2) return null
  const onset = stem.match(/^(?:ng|ts|[^aeiou])?/)![0]
  const rest = stem.slice(onset.length)
  for (const infix of ['um', 'in']) {
    if (!rest.startsWith(infix)) continue
    const inner = stemParts(onset + rest.slice(2), roots, depth + 1)
    if (!inner) continue
    // The infix stands behind the first consonant of whatever comes first.
    const [first, ...others] = inner
    return [
      ...(onset ? [{ text: onset, isAffix: false }] : []),
      { text: infix, isAffix: true },
      { text: first!.text.slice(onset.length), isAffix: first!.isAffix },
      ...others,
    ].filter(({ text }) => text !== '')
  }
  const syllable = onset + (rest[0] ?? '')
  // `ta-trabaho` repeats only the first consonant, and in `da-rating` the second `d` is softened.
  const next = stem.slice(syllable.length)
  const isRepeated = next.startsWith(syllable) || (onset !== '' && next.replace(/^([^aeiou])[rl]/, '$1').startsWith(syllable)) || (onset === 'd' && next.startsWith(`r${rest[0]}`))
  if (rest[0] && VOWEL.test(rest[0]) && isRepeated) {
    const inner = stemParts(stem.slice(syllable.length), roots, depth + 1)
    if (inner) return [{ text: syllable, isAffix: true }, ...inner]
  }
  return null
}

export function partsOf(form: string, root: string): Part[] | null {
  const word = normalize(form).replaceAll('-', '')
  const roots = softened(normalize(root))
  for (const suffix of ['', ...SUFFIXES]) {
    if (!word.endsWith(suffix)) continue
    const body = suffix ? word.slice(0, -suffix.length) : word
    for (const prefix of ['', ...PREFIXES]) {
      if (!body.startsWith(prefix)) continue
      const stem = stemParts(body.slice(prefix.length), roots)
      if (!stem) continue
      return [
        ...(prefix ? [{ text: prefix, isAffix: true }] : []),
        ...stem,
        ...(suffix ? [{ text: suffix, isAffix: true }] : []),
      ]
    }
  }
  return null
}

/** `k[in][a]kain`: everything that is not the root in brackets. `null` for a bare root. */
export function rootSplit(form: string, root: string): string | null {
  const parts = partsOf(form, root)
  if (!parts || parts.every(({ isAffix }) => !isAffix)) return null
  return parts.map(({ text, isAffix }) => (isAffix ? `[${text}]` : text)).join('')
}
