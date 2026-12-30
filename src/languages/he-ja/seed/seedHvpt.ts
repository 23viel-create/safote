import type { HvptPack } from '../../types'
import { audioUrl, textSlug } from './audioPaths'

/**
 * A woman and a man, each at two paces and two pitches. A long vowel of the fast voice is hardly
 * longer than a short one of the slow voice, so only the proportions within a word can tell.
 */
export const SPEAKERS = ['ja-f1', 'ja-m1', 'ja-f1-slow', 'ja-m1-fast'] as const

/**
 * Length, held breath, a nasal beat, melody and numbers. Words that differ in length are shown in
 * kana, where the difference can be seen; those that differ in melody are shown in kanji. A drop
 * after the last beat can only be heard on what follows, hence `がある`.
 * The meaning stands below each: furigana does not show where the voice drops.
 */
export const seedHvpt: HvptPack = {
  pairs: [
    { id: 'long-obasan', words: ['おばさん', 'おばあさん'], meaningsL1: ['דודה', 'סבתא'] },
    { id: 'long-ojisan', words: ['おじさん', 'おじいさん'], meaningsL1: ['דוד', 'סבא'] },
    { id: 'long-biru', words: ['ビル', 'ビール'], meaningsL1: ['בניין', 'בירה'] },
    { id: 'long-koko', words: ['ここ', 'こうこう'], meaningsL1: ['כאן', 'תיכון'] },
    { id: 'long-kuro', words: ['くろ', 'くうろ'], meaningsL1: ['שחור', 'נתיב אוויר'] },
    { id: 'pause-kitte', words: ['きて', 'きって'], meaningsL1: ['בוא', 'בול דואר'] },
    { id: 'pause-ikka', words: ['いか', 'いっか'], meaningsL1: ['פחות מזה', 'משפחה שלמה'] },
    { id: 'pause-sakka', words: ['さか', 'さっか'], meaningsL1: ['עלייה בדרך', 'סופר'] },
    { id: 'pause-otto', words: ['おと', 'おっと'], meaningsL1: ['צליל', 'בעלי'] },
    { id: 'nasal-kinen', words: ['きねん', 'きんえん'], meaningsL1: ['זיכרון', 'אסור לעשן'] },
    { id: 'pitch-ame', words: ['雨は好き', '飴は好き'], meaningsL1: ['גשם', 'סוכרייה'] },
    { id: 'pitch-hashi-chopsticks', words: ['箸がある', '橋がある'], meaningsL1: ['מקלות אכילה', 'גשר'] },
    { id: 'pitch-hashi-edge', words: ['橋がある', '端がある'], meaningsL1: ['גשר', 'קצה'] },
    { id: 'pitch-kaki', words: ['牡蠣がある', '柿がある'], meaningsL1: ['צדפה', 'אפרסמון'] },
    { id: 'day-4-8', words: ['よっか', 'ようか'], meaningsL1: ['הרביעי בחודש', 'השמיני בחודש'] },
    { id: 'number-1-7', words: ['いち', 'しち'], meaningsL1: ['אחת', 'שבע'] },
    { id: 'number-300-600', words: ['さんびゃく', 'ろっぴゃく'], meaningsL1: ['שלוש מאות', 'שש מאות'] },
    { id: 'number-3-6', words: ['みっつ', 'むっつ'], meaningsL1: ['שלושה', 'שישה'] },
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
