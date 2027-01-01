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

const ROOT = '/audio/he-de/'

/** @param id Clip id, such as `words/der-kaffee`. */
export const audioUrl = (id: string) => `${ROOT}${audioManifest.clips[id]?.path ?? `${clipFile(id)}.mp3`}`

const infoByUrl = new Map(
  Object.values(audioManifest.clips).map(({ path, ...info }) => [ROOT + path, info]),
)

export const clipInfo = (url: string): ClipInfo | null => infoByUrl.get(url) ?? null

const LETTER_CODES: Readonly<Record<string, string>> = { ä: 'ae', ö: 'oe', ü: 'ue', ß: 'ss', é: 'e' }

/** A name for files and records: plain letters, so that it never has to be escaped. */
export const textSlug = (text: string) =>
  [...text.toLowerCase()]
    .map((char) => LETTER_CODES[char] ?? (/[a-z0-9]/.test(char) ? char : /[\s-]/.test(char) ? '-' : ''))
    .join('')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
