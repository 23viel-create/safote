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

const ROOT = '/audio/he-fr/'

/** @param id Clip id, such as `words/le-cafe`. */
export const audioUrl = (id: string) => `${ROOT}${audioManifest.clips[id]?.path ?? `${clipFile(id)}.mp3`}`

const infoByUrl = new Map(
  Object.values(audioManifest.clips).map(({ path, ...info }) => [ROOT + path, info]),
)

export const clipInfo = (url: string): ClipInfo | null => infoByUrl.get(url) ?? null

/** Letters with a mark. The digit keeps apart what differs only in the mark, as `du` and `dû`. */
const LETTER_CODES: Readonly<Record<string, string>> = {
  à: 'a1', â: 'a2', é: 'e1', è: 'e2', ê: 'e3', ë: 'e4', î: 'i2', ï: 'i4', ô: 'o2', ù: 'u1',
  û: 'u2', ç: 'c1', œ: 'oe', "'": '-',
}

/** File name for a text. */
export const textSlug = (text: string) =>
  [...text.toLowerCase()]
    .map((char) => LETTER_CODES[char] ?? (/[a-z0-9]/.test(char) ? char : /[\s-]/.test(char) ? '-' : ''))
    .join('')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
