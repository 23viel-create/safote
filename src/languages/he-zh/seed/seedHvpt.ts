import type { HvptPack } from '../../types'
import { audioUrl, textSlug } from './audioPaths'

/**
 * Two women and two men for single words, so that a tone is learned and not one person's voice.
 * The fifth voice, `zh-m2`, reads sentences and stories only: it cuts a word that stands alone so
 * short that its level tone falls.
 */
export const SPEAKERS = ['zh-f1', 'zh-m1', 'zh-f2', 'zh-m3'] as const

/**
 * Single tones, pairs of tones, sounds that pinyin hides, statement against question, and
 * numbers. The question pairs train an ear that expects a question to rise as in Hebrew.
 */
export const seedHvpt: HvptPack = {
  pairs: [
    { id: 'tone-1-4', words: ['妈', '骂'] },
    { id: 'tone-2-3', words: ['麻', '马'] },
    { id: 'tone-1-2', words: ['妈', '麻'] },
    { id: 'tone-3-4', words: ['买', '卖'] },
    { id: 'tone-1-2-tang', words: ['汤', '糖'] },
    { id: 'tones-41-33', words: ['睡觉', '水饺'] },
    { id: 'tones-31-32', words: ['老师', '美国'] },
    { id: 'tones-33-23', words: ['水果', '牛奶'] },
    { id: 'tones-23-31', words: ['牛奶', '老师'] },
    { id: 'tones-14-24', words: ['工作', '学校'] },
    { id: 'air-b-p', words: ['爸', '怕'] },
    { id: 'air-z-c', words: ['在', '菜'] },
    { id: 'sound-q-zh', words: ['去', '住'] },
    { id: 'sound-sh-s', words: ['是', '四'] },
    { id: 'sound-iu-u', words: ['六', '路'] },
    { id: 'sound-ui-u', words: ['水', '书'] },
    { id: 'question-mang', words: ['他忙。', '他忙吗？'] },
    { id: 'question-re', words: ['今天热。', '今天热吗？'] },
    { id: 'number-4-10', words: ['四', '十'] },
    { id: 'number-14-40', words: ['十四', '四十'] },
    { id: 'number-2-2', words: ['二', '两'] },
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
