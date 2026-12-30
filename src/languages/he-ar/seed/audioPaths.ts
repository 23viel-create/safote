import manifest from './audioManifest.json'
import { clipFile } from '../../clipFile'
import type { ClipInfo } from '../../types'

export interface AudioManifest {
  readonly clips: Readonly<Record<string, ClipInfo & { readonly path: string }>>
  /** Phrase `[startMs, endMs]` by passage id. */
  readonly passageTimings: Readonly<Record<string, readonly (readonly number[])[]>>
}

/**
 * The one place that says which file belongs to which clip, and who speaks in it. To use a human
 * recording, put the file in the audio folder and change the clip's entry in the manifest.
 */
export const audioManifest = manifest as unknown as AudioManifest

const ROOT = '/audio/he-ar/'

/** @param id Clip id, such as `words/bet`. */
export const audioUrl = (id: string) => `${ROOT}${audioManifest.clips[id]?.path ?? `${clipFile(id)}.mp3`}`

const infoByUrl = new Map(
  Object.values(audioManifest.clips).map(({ path, ...info }) => [ROOT + path, info]),
)

export const clipInfo = (url: string): ClipInfo | null => infoByUrl.get(url) ?? null

/** Digits stand for letters that Latin has no single sign for, as in Arabic text messages. */
const LETTER_CODES: Readonly<Record<string, string>> = {
  ا: 'a', أ: '2a', إ: '2i', آ: '2aa', ء: '2', ؤ: '2w', ئ: '2y', ب: 'b', ت: 't', ث: '4', ج: 'j',
  ح: '7', خ: '5', د: 'd', ذ: 'z1', ر: 'r', ز: 'z', س: 's', ش: 'c', ص: '9', ض: 'd1', ط: '6',
  ظ: '61', ع: '3', غ: '31', ف: 'f', ق: 'q', ك: 'k', ل: 'l', م: 'm', ن: 'n', ه: 'h', ة: 'e',
  و: 'w', ي: 'y', ى: 'y1',
}

/** File name for a text. Different spellings get different names. */
export const textSlug = (text: string) =>
  [...text]
    .map((char) => LETTER_CODES[char] ?? (/[\s-]/.test(char) ? '-' : ''))
    .join('')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
