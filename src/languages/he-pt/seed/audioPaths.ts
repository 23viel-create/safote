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

const ROOT = '/audio/he-pt/'

/** @param id Clip id, such as `words/o-cafe`. */
export const audioUrl = (id: string) => `${ROOT}${audioManifest.clips[id]?.path ?? `${clipFile(id)}.mp3`}`

const infoByUrl = new Map(
  Object.values(audioManifest.clips).map(({ path, ...info }) => [ROOT + path, info]),
)

export const clipInfo = (url: string): ClipInfo | null => infoByUrl.get(url) ?? null

/** Letters with a mark. The digit keeps apart what differs only in the mark, as `avó` and `avô`. */
const LETTER_CODES: Readonly<Record<string, string>> = {
  á: 'a1', à: 'a2', ã: 'a3', â: 'a4', é: 'e1', ê: 'e4', í: 'i1', ó: 'o1', õ: 'o3', ô: 'o4', ú: 'u1', ç: 'c1',
}

/** File name for a text. */
export const textSlug = (text: string) =>
  [...text.toLowerCase()]
    .map((char) => LETTER_CODES[char] ?? (/[a-z0-9]/.test(char) ? char : /[\s-]/.test(char) ? '-' : ''))
    .join('')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
