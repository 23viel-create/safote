import type { HvptPack } from '../../types'
import { audioUrl, textSlug } from './audioPaths'

/**
 * Three people, and one of them again lower and slower. Pitch tells the plain consonants from the
 * aspirated ones, so it has to be judged within a voice: the low tone of a woman is higher than
 * the high tone of a man.
 */
export const SPEAKERS = ['ko-f1', 'ko-m1', 'ko-m2', 'ko-f1-slow'] as const

/** 애 and 에 are not here, and must not be: they sound the same in Seoul today. */
export const seedHvpt: HvptPack = {
  pairs: [
    { id: 'k-lenis-fortis', words: ['기', '끼'], meaningsL1: ['אנרגיה', 'ארוחה (במניין)'] },
    { id: 'k-lenis-aspirated', words: ['기', '키'], meaningsL1: ['אנרגיה', 'גובה של אדם'] },
    { id: 't-lenis-fortis', words: ['달', '딸'], meaningsL1: ['ירח', 'בת'] },
    { id: 't-lenis-aspirated', words: ['달', '탈'], meaningsL1: ['ירח', 'מסכה'] },
    { id: 'p-lenis-fortis', words: ['불', '뿔'], meaningsL1: ['אש', 'קרן של חיה'] },
    { id: 'p-lenis-aspirated', words: ['불', '풀'], meaningsL1: ['אש', 'דשא'] },
    { id: 'j-lenis-fortis', words: ['자다', '짜다'], meaningsL1: ['לישון', 'מלוח'] },
    { id: 'j-lenis-aspirated', words: ['자다', '차다'], meaningsL1: ['לישון', 'קר (למגע)'] },
    { id: 's-lenis-fortis', words: ['살', '쌀'], meaningsL1: ['בשר הגוף', 'אורז לא מבושל'] },
    { id: 'si-lenis-fortis', words: ['시', '씨'], meaningsL1: ['שיר, פואמה', 'זרע'] },
    { id: 'lips-coffee', words: ['커피', '오빠'], meaningsL1: ['קפה: שפתיים רפויות', 'אח גדול: שפתיים מעוגלות'] },
    { id: 'lips-where', words: ['어디', '오디'], meaningsL1: ['איפה', 'תות עץ'] },
    { id: 'lips-food', words: ['음식', '우유'], meaningsL1: ['אוכל: שפתיים פרושות', 'חלב: שפתיים מעוגלות'] },
    { id: 'lips-text', words: ['글', '굴'], meaningsL1: ['כתיבה, טקסט', 'צדפה'] },
    { id: 'read-forms', words: ['읽다', '읽고'], meaningsL1: ['לקרוא: נשמעת ק׳', 'לקרוא ו־: נשמעת ל׳'] },
    { id: 'number-10-7', words: ['십', '칠'], meaningsL1: ['עשר', 'שבע'] },
    { id: 'number-3-4', words: ['삼', '사'], meaningsL1: ['שלוש', 'ארבע'] },
    { id: 'hour-3-4', words: ['세 시', '네 시'], meaningsL1: ['השעה שלוש', 'השעה ארבע'] },
  ],
  speakerIds: SPEAKERS,
  audioUrl: (word, speakerId) => audioUrl(hvptPath(word, speakerId)),
}

/** Every word with every voice, once: some words are in two pairs. */
export const hvptClips = [...new Set(seedHvpt.pairs.flatMap(({ words }) => words))].flatMap((word) =>
  SPEAKERS.map((speakerId) => ({ word, speakerId })),
)

export function hvptPath(word: string, speakerId: string) {
  return `hvpt/${textSlug(word)}_${speakerId}`
}
