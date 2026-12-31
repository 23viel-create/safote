import type { HvptPack } from '../../types'
import { audioUrl, textSlug } from './audioPaths'

/**
 * Two voices, each also a little higher and faster. Every pair here was measured, and the voices do
 * keep its two words apart. What they say alike is no pair: `batà` and `báta`, `tubó` and `tubò`,
 * `búhay` and `buháy` (see NOTES.md).
 */
export const seedHvpt: HvptPack = {
  pairs: [
    { id: 'stress-bukas', words: ['búkas', 'bukás'], meaningsL1: ['מחר', 'פתוח'] },
    { id: 'stress-pito', words: ['píto', 'pitó'], meaningsL1: ['משרוקית', 'שבע'] },
    { id: 'stress-basa', words: ['bása', 'basâ'], meaningsL1: ['קריאה', 'רטוב'] },
    { id: 'stress-aso', words: ['áso', 'asó'], meaningsL1: ['כלב', 'עשן'] },
    { id: 'stress-tubo', words: ['túbo', 'tubó'], meaningsL1: ['צינור', 'קנה סוכר'] },
    { id: 'stress-kita', words: ['kíta', 'kitá'], meaningsL1: ['הכנסה, שכר', 'אני אותך'] },
    { id: 'stress-gabi', words: ['gábi', 'gabí'], meaningsL1: ['טארו (ירק שורש)', 'לילה'] },
    { id: 'stress-baba', words: ['babà', 'babâ'], meaningsL1: ['סנטר', 'ירידה'] },
    { id: 'ng-ngayon', words: ['ngayón', 'náyon'], meaningsL1: ['עכשיו', 'כפר'], noteL1: 'ב-{ng} קצה הלשון נח למטה. ב-{n} הוא נוגע מאחורי השיניים.' },
    { id: 'ng-ngiti', words: ['ngitî', 'nitó'], meaningsL1: ['חיוך', 'של זה'] },
    { id: 'verb-kumain', words: ['kumáin', 'kináin'], meaningsL1: ['אכל משהו', 'אכל את הדבר'] },
    { id: 'verb-kakain', words: ['kakáin', 'kumakáin'], meaningsL1: ['יאכל', 'אוכל עכשיו'] },
    { id: 'we-tayo-kami', words: ['Káin na táyo!', 'Kakáin na kamí.'], meaningsL1: ['כולל אותך', 'בלעדיך'] },
    { id: 'linker-maganda', words: ['magandáng báhay', 'malakíng báhay'], meaningsL1: ['בית יפה', 'בית גדול'] },
    { id: 'number-14-40', words: ['labing-ápat', 'apatnapû'], meaningsL1: ['14', '40'] },
    { id: 'number-20-50', words: ['bénte', 'singkuwénta'], meaningsL1: ['20', '50'] },
    { id: 'number-12-20', words: ['labindalawá', 'dalawampû'], meaningsL1: ['12', '20'] },
  ],
  speakerIds: ['fil-m', 'fil-f', 'fil-m2', 'fil-f2'],
  audioUrl: (word, speakerId) => audioUrl(hvptPath(word, speakerId)),
}

export const hvptClips = seedHvpt.pairs.flatMap(({ words }) =>
  words.flatMap((word) => seedHvpt.speakerIds.map((speakerId) => ({ word, speakerId }))),
)

export function hvptPath(word: string, speakerId: string) {
  return `hvpt/${textSlug(word)}_${speakerId}`
}
