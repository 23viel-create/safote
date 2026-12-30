import type { HvptPack } from '../../types'
import { audioUrl } from './audioPaths'
import { numberPairs } from './numberSources'

/** High variability: all six voices, across four accents. Numbers have two voices a pair. */
export const seedHvpt: HvptPack = {
  pairs: [
    { id: 'beat-bit', words: ['beat', 'bit'] },
    { id: 'bad-bed', words: ['bad', 'bed'] },
    { id: 'west-vest', words: ['west', 'vest'] },
    { id: 'live-leave', words: ['live', 'leave'] },
    { id: 'sheep-ship', words: ['sheep', 'ship'] },
    { id: 'think-sink', words: ['think', 'sink'] },
    ...numberPairs,
  ],
  speakerIds: ['us-m1', 'us-f1', 'gb-m1', 'gb-f1', 'au-m1', 'ca-f1'],
  audioUrl: (word, speakerId) => audioUrl(`hvpt/${word}_${speakerId}`),
}
