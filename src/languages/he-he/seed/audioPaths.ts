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

const ROOT = '/audio/he-he/'

/** @param id Clip id, such as `words/shlosha-shkalim`. */
export const audioUrl = (id: string) => `${ROOT}${audioManifest.clips[id]?.path ?? `${clipFile(id)}.mp3`}`

const infoByUrl = new Map(
  Object.values(audioManifest.clips).map(({ path, ...info }) => [ROOT + path, info]),
)

export const clipInfo = (url: string): ClipInfo | null => infoByUrl.get(url) ?? null

/** One sign for every letter and point, so that `סֵפֶר` and `סַפָּר` get different files. */
const CODES: Readonly<Record<string, string>> = {
  א: 'a', ב: 'b', ג: 'g', ד: 'd', ה: 'h', ו: 'w', ז: 'z', ח: 'x', ט: 'j', י: 'y', כ: 'k', ך: 'k',
  ל: 'l', מ: 'm', ם: 'm', נ: 'n', ן: 'n', ס: 's', ע: 'e', פ: 'p', ף: 'p', צ: 'c', ץ: 'c', ק: 'q',
  ר: 'r', ש: 'v', ת: 't',
  '\u05b0': '0', '\u05b1': '1', '\u05b2': '2', '\u05b3': '3', '\u05b4': '4', '\u05b5': '5',
  '\u05b6': '6', '\u05b7': '7', '\u05b8': '8', '\u05b9': '9', '\u05bb': 'u', '\u05bc': 'o',
  '\u05c1': 'i', '\u05c2': 'f', '\u05c7': '88',
}
const MAX_SLUG = 40

/** A short number for a text, the same on every machine. */
const checksum = (text: string) => {
  let hash = 0x811c9dc5
  for (const char of text) hash = Math.imul(hash ^ char.codePointAt(0)!, 0x01000193) >>> 0
  return hash.toString(36)
}

/** File name for a text. A long one is cut, and a checksum keeps it apart from the others. */
export function textSlug(text: string): string {
  const slug = [...text.normalize('NFD')]
    .map((char) => CODES[char] ?? (/[a-z0-9]/i.test(char) ? char.toLowerCase() : /[\s־–-]/.test(char) ? '-' : ''))
    .join('')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
  return slug.length <= MAX_SLUG ? slug : `${slug.slice(0, MAX_SLUG).replace(/-$/, '')}-${checksum(text)}`
}
