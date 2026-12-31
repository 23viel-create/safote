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

const ROOT = '/audio/he-tl/'

/** @param id Clip id, such as `words/umaga`. */
export const audioUrl = (id: string) => `${ROOT}${audioManifest.clips[id]?.path ?? `${clipFile(id)}.mp3`}`

const infoByUrl = new Map(
  Object.values(audioManifest.clips).map(({ path, ...info }) => [ROOT + path, info]),
)

export const clipInfo = (url: string): ClipInfo | null => infoByUrl.get(url) ?? null

/** The marks, each with its digit: `basa` with an acute and with a circumflex are two clips. */
const MARK_CODES: Readonly<Record<string, string>> = { '\u0301': '1', '\u0300': '2', '\u0302': '3', '\u0303': '4' }

/** File name for a text. */
export const textSlug = (text: string) =>
  [...text.toLowerCase().normalize('NFD')]
    .map((char) => MARK_CODES[char] ?? (/[a-z0-9]/.test(char) ? char : /[\s-]/.test(char) ? '-' : ''))
    .join('')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
