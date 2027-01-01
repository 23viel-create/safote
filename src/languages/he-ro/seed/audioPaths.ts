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

const ROOT = '/audio/he-ro/'

/** @param id Clip id, such as `words/o-cafea`. */
export const audioUrl = (id: string) => `${ROOT}${audioManifest.clips[id]?.path ?? `${clipFile(id)}.mp3`}`

const infoByUrl = new Map(
  Object.values(audioManifest.clips).map(({ path, ...info }) => [ROOT + path, info]),
)

export const clipInfo = (url: string): ClipInfo | null => infoByUrl.get(url) ?? null

/** Letters with a mark, and the question mark. The digit keeps apart `casă` and `casa`, `rău` and `râu`. */
const LETTER_CODES: Readonly<Record<string, string>> = {
  ă: 'a1', â: 'a2', î: 'i1', ș: 's1', ț: 't1',
  // Only where the stress is the subject: `cópii`, `copíi`.
  ó: 'o2', í: 'i2',
  // A question is the same words with another melody.
  '?': '-q',
}

/** File name for a text. */
export const textSlug = (text: string) =>
  [...text.toLowerCase()]
    .map((char) => LETTER_CODES[char] ?? (/[a-z0-9]/.test(char) ? char : /[\s'’-]/.test(char) ? '-' : ''))
    .join('')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
