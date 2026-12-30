import manifest from './audioManifest.json'
import { clipFile } from '../../clipFile'
import type { ClipInfo } from '../../types'
import { fidelLetter } from '../sounds'

export interface AudioManifest {
  readonly clips: Readonly<Record<string, ClipInfo & { readonly path: string }>>
  /** Phrase `[startMs, endMs]` by passage id. */
  readonly passageTimings: Readonly<Record<string, readonly (readonly number[])[]>>
}

/** Which file belongs to which clip, and who speaks in it. */
export const audioManifest = manifest as unknown as AudioManifest

const ROOT = '/audio/he-am/'

/** @param id Clip id, such as `words/selam`. */
export const audioUrl = (id: string) => `${ROOT}${audioManifest.clips[id]?.path ?? `${clipFile(id)}.mp3`}`

const infoByUrl = new Map(
  Object.values(audioManifest.clips).map(({ path, ...info }) => [ROOT + path, info]),
)

export const clipInfo = (url: string): ClipInfo | null => infoByUrl.get(url) ?? null

/** A name of its own for every row, also for rows that sound alike. */
const ROW_CODES: Readonly<Record<string, string>> = {
  ሀ: 'h', ለ: 'l', ሐ: 'hh', መ: 'm', ሠ: 'sz', ረ: 'r', ሰ: 's', ሸ: 'sh', ቀ: 'q', ቈ: 'qw', በ: 'b',
  ቨ: 'v', ተ: 't', ቸ: 'c', ኀ: 'x', ኈ: 'xw', ነ: 'n', ኘ: 'ny', አ: 'a', ከ: 'k', ኰ: 'kw', ኸ: 'kh',
  ወ: 'w', ዐ: 'aa', ዘ: 'z', ዠ: 'zh', የ: 'y', ደ: 'd', ጀ: 'j', ገ: 'g', ጐ: 'gw', ጠ: 'tt', ጨ: 'cc',
  ጰ: 'pp', ጸ: 'ts', ፀ: 'tz', ፈ: 'f', ፐ: 'p',
}

/** File name for a text: the row and the order of every letter, as `s1l4m6` for `ሰላም`. */
export const textSlug = (text: string) =>
  [...text]
    .map((char) => {
      const letter = fidelLetter(char)
      if (letter) return `${ROW_CODES[letter.row]}${letter.order}`
      if (char === '+') return 'long'
      if (char === '#') return 'alt'
      return /\s/.test(char) ? '-' : ''
    })
    .join('')
