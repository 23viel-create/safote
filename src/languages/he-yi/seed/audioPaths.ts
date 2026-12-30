import manifest from './audioManifest.json'
import { clipFile } from '../../clipFile'
import type { ClipInfo } from '../../types'
import { phonesOf } from '../sounds'
import { WORD } from '../letters'
import { markedWord } from './wordForms'

export interface AudioManifest {
  readonly clips: Readonly<Record<string, ClipInfo & { readonly path: string }>>
  /** Phrase `[startMs, endMs]` by passage id. */
  readonly passageTimings: Readonly<Record<string, readonly (readonly number[])[]>>
}

/** Which file belongs to which clip, and who speaks in it. */
export const audioManifest = manifest as unknown as AudioManifest

const ROOT = '/audio/he-yi/'

/** @param id Clip id, such as `words/broyt`. */
export const audioUrl = (id: string) => `${ROOT}${audioManifest.clips[id]?.path ?? `${clipFile(id)}.mp3`}`

const infoByUrl = new Map(
  Object.values(audioManifest.clips).map(({ path, ...info }) => [ROOT + path, info]),
)

export const clipInfo = (url: string): ClipInfo | null => infoByUrl.get(url) ?? null

/** File name for a text: its sounds in the standard, as `dos-hoyz` for `דאָס הויז`. */
export const textSlug = (text: string) =>
  (text.match(WORD) ?? [])
    .map((word) => phonesOf(markedWord(word)).map(({ sound }) => sound).join(''))
    .join('-')
