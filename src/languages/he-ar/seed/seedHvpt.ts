import type { HvptPack } from '../../types'
import { audioUrl } from './audioPaths'

/** Pairs in transcription-like ids, because clip names have to be plain ASCII. */
export const hvptWordIds: Readonly<Record<string, string>> = {
  سار: 'sar-light', صار: 'sar-heavy',
  سيف: 'sef-light', صيف: 'sef-heavy',
  تين: 'tin-light', طين: 'tin-heavy',
  دار: 'dar-light', ضار: 'dar-heavy',
  حال: 'hal-deep', خال: 'hal-rough',
  عمل: 'amal-ayn', أمل: 'amal-hamza',
}

/** Four voices from Jordan and Lebanon: the closest that is available to local speech. */
export const seedHvpt: HvptPack = {
  pairs: [
    { id: 'sin-sad', words: ['سار', 'صار'] },
    { id: 'sayf-sad', words: ['سيف', 'صيف'] },
    { id: 'ta-tah', words: ['تين', 'طين'] },
    { id: 'dal-dad', words: ['دار', 'ضار'] },
    { id: 'ha-kha', words: ['حال', 'خال'] },
    { id: 'ayn-hamza', words: ['عمل', 'أمل'] },
  ],
  speakerIds: ['jo-f1', 'jo-m1', 'lb-f1', 'lb-m1'],
  audioUrl: (word, speakerId) => audioUrl(hvptPath(word, speakerId)),
}

export function hvptPath(word: string, speakerId: string) {
  return `hvpt/${hvptWordIds[word]}_${speakerId}`
}

/** One word as four communities say it. Written the same everywhere: قلب, heart. */
export const qalbVariants = [
  { dialect: 'madani', soundL1: 'אַלְבּ', whereL1: 'בעיר: ירושלים, יפו, חיפה, נצרת' },
  { dialect: 'rural', soundL1: 'כַּלְבּ', whereL1: 'בחלק מהכפרים, בעיקר במשולש' },
  { dialect: 'druze', soundL1: 'קַלְבּ', whereL1: 'אצל הדרוזים, ק׳ עמוקה מהגרון' },
  { dialect: 'bedouin', soundL1: 'גַלְבּ', whereL1: 'אצל הבדואים, כמו ג׳ רגילה בעברית' },
] as const

export const qalbPath = (dialect: string) => `hvpt/qalb-${dialect}`

/** One known word as another community says it. `heard` spells the sound for the voice. */
export const dialectWords = [
  { id: 'qahwe-druze', heard: 'قَهوة', dialect: 'druze' },
  { id: 'qahwe-rural', heard: 'كَهوة', dialect: 'rural' },
  { id: 'qahwe-bedouin', heard: 'جَهوة', dialect: 'bedouin' },
  { id: 'kifak-rural', heard: 'تشيفَك', dialect: 'rural' },
  { id: 'suq-druze', heard: 'سوق', dialect: 'druze' },
] as const

export const dialectPath = (id: string) => `hvpt/${id}`
