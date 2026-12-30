import manifest from './audioManifest.json'
import { clipFile } from '../../clipFile'
import type { ClipInfo } from '../../types'
import { tokenizeChinese } from '../segmenter'
import { wordTable } from './wordTable'

export interface AudioManifest {
  readonly clips: Readonly<Record<string, ClipInfo & { readonly path: string }>>
  /** Phrase `[startMs, endMs]` by passage id. */
  readonly passageTimings: Readonly<Record<string, readonly (readonly number[])[]>>
}

/** Which file belongs to which clip, and who speaks in it. */
export const audioManifest = manifest as unknown as AudioManifest

const ROOT = '/audio/he-zh/'

/** @param id Clip id, such as `words/dian4nao3`. */
export const audioUrl = (id: string) => `${ROOT}${audioManifest.clips[id]?.path ?? `${clipFile(id)}.mp3`}`

const infoByUrl = new Map(
  Object.values(audioManifest.clips).map(({ path, ...info }) => [ROOT + path, info]),
)

export const clipInfo = (url: string): ClipInfo | null => infoByUrl.get(url) ?? null

/** File name for a text: its pinyin, so that what sounds the same shares a clip. */
export function textSlug(text: string): string {
  return tokenizeChinese(text)
    .map((word) => {
      const entry = wordTable.get(word)
      if (!entry) throw new Error(`"${word}" in "${text}" is not in the word table`)
      return entry.numbered.replaceAll('_', '-')
    })
    .join('-')
}
