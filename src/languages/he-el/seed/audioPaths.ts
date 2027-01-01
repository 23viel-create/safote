import manifest from './audioManifest.json'
import { clipFile } from '../../clipFile'
import type { ClipInfo } from '../../types'

export interface AudioManifest {
  readonly clips: Readonly<Record<string, ClipInfo & { readonly path: string }>>
  /** Phrase `[startMs, endMs]` by passage id. */
  readonly passageTimings: Readonly<Record<string, readonly (readonly number[])[]>>
}

/** Which file belongs to which clip, and who speaks in it. */
export const audioManifest = manifest as unknown as AudioManifest

const ROOT = '/audio/he-el/'

/** @param id Clip id, such as `words/il-caffe`. */
export const audioUrl = (id: string) => `${ROOT}${audioManifest.clips[id]?.path ?? `${clipFile(id)}.mp3`}`

const infoByUrl = new Map(
  Object.values(audioManifest.clips).map(({ path, ...info }) => [ROOT + path, info]),
)

export const clipInfo = (url: string): ClipInfo | null => infoByUrl.get(url) ?? null

/**
 * Greek letters in plain ones, each of the five ways to write `i` with its own. An accent adds `1`,
 * which keeps `πότε` and `ποτέ` apart, and dots add `2`.
 */
const LETTER_CODES: Readonly<Record<string, string>> = {
  α: 'a', β: 'v', γ: 'g', δ: 'd', ε: 'e', ζ: 'z', η: 'h', θ: 'th', ι: 'i', κ: 'k', λ: 'l', μ: 'm', ν: 'n', ξ: 'ks',
  ο: 'o', π: 'p', ρ: 'r', σ: 's', ς: 's', τ: 't', υ: 'u', φ: 'f', χ: 'ch', ψ: 'ps', ω: 'w',
  ά: 'a1', έ: 'e1', ή: 'h1', ί: 'i1', ό: 'o1', ύ: 'u1', ώ: 'w1', ϊ: 'i2', ϋ: 'u2', ΐ: 'i12', ΰ: 'u12',
  // A question is the same words with another melody.
  ';': '-q',
}

/** File name and record name for a text. */
export const textSlug = (text: string) =>
  [...text.normalize('NFC').toLowerCase()]
    .map((char) => LETTER_CODES[char] ?? (/[a-z0-9]/.test(char) ? char : /[\s'’+-]/.test(char) ? '-' : ''))
    .join('')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
