import type { HvptPack, HvptRegion } from '../../types'
import type { Dialect } from '../sounds'
import { audioUrl, textSlug } from './audioPaths'

const ALL_GERMANY = ['de-f', 'de-m', 'de-f-low', 'de-m-high']
/** For the question where someone is from, only the two people of each country as they speak. */
const GERMANY: HvptRegion = { labelL1: 'גרמניה', speakerIds: ['de-f', 'de-m'] }
const AUSTRIA: HvptRegion = { labelL1: 'אוסטריה', speakerIds: ['at-f', 'at-m'] }
const SWITZERLAND: HvptRegion = { labelL1: 'שווייץ', speakerIds: ['ch-f', 'ch-m'] }

/** Which variety each voice speaks. */
export const dialectOf = (speakerId: string): Dialect =>
  speakerId.startsWith('at-') ? 'de_at' : speakerId.startsWith('ch-') ? 'de_ch' : 'de_de'

/** Sixteen pairs in Germany, and five that tell the three countries apart. */
export const seedHvpt: HvptPack = {
  pairs: [
    { id: 'umlaut-schoen', words: ['schon', 'schön'], meaningsL1: ['כבר', 'יפה'], noteL1: 'הלשון לא זזה. ב-{schön} היא של אֶ, והשפתיים של אוֹ.' },
    { id: 'umlaut-muetter', words: ['Mutter', 'Mütter'], meaningsL1: ['אמא', 'אמהות'] },
    { id: 'umlaut-schwuel', words: ['schwul', 'schwül'], meaningsL1: ['הומו', 'לח ומחניק'], noteL1: 'על מזג האוויר מדברים רק עם שתי נקודות.' },
    { id: 'umlaut-wuerden', words: ['wurden', 'würden'], meaningsL1: ['נעשו', 'היו (רוצים)'] },
    { id: 'ch-kuechen', words: ['Kuchen', 'Küchen'], meaningsL1: ['עוגה', 'מטבחים'], noteL1: 'משתנות שתיים: התנועה, וגם הח׳ שאחריה.' },
    { id: 'ch-bach-ich', words: ['Bach', 'ich'], meaningsL1: ['נחל', 'אני'], noteL1: 'ח׳ מהגרון, וח׳ רכה מקדמת הפה.' },
    { id: 'long-staat', words: ['Staat', 'Stadt'], meaningsL1: ['מדינה', 'עיר'] },
    { id: 'long-miete', words: ['Miete', 'Mitte'], meaningsL1: ['שכר דירה', 'אמצע'] },
    { id: 'long-huete', words: ['Hüte', 'Hütte'], meaningsL1: ['כובעים', 'בקתה'] },
    { id: 'ei-ie-wein', words: ['Wein', 'Wien'], meaningsL1: ['יין', 'וינה'] },
    { id: 'end-hunde', words: ['Hund', 'Hunde'], meaningsL1: ['כלב', 'כלבים'] },
    { id: 'number-14-40', words: ['vierzehn', 'vierzig'], meaningsL1: ['14', '40'] },
    { id: 'number-13-30', words: ['dreizehn', 'dreißig'], meaningsL1: ['13', '30'] },
    { id: 'number-60-70', words: ['sechzig', 'siebzig'], meaningsL1: ['60', '70'] },
    { id: 'street-willste', words: ['Willst du', 'Willste'], meaningsL1: ['רוצה? (ברור)', 'רוצה? (ברחוב)'] },
    { id: 'street-hab-ne', words: ['Ich habe eine Frage', 'Ich hab ’ne Frage'], meaningsL1: ['יש לי שאלה (ברור)', 'יש לי שאלה (ברחוב)'] },
    { id: 'region-zwanzig', words: ['zwanzig', 'zwanzig'], regions: [GERMANY, AUSTRIA], noteL1: '{-ig} בסוף: ח׳ רכה בגרמניה, ק׳ באוסטריה.' },
    { id: 'region-guten-tag', words: ['Guten Tag', 'Grüß Gott'], regions: [GERMANY, AUSTRIA], noteL1: 'שתיהן ״שלום״ לזר.' },
    { id: 'region-grueezi', words: ['Grüß Gott', 'Grüezi'], regions: [AUSTRIA, SWITZERLAND], noteL1: 'ב-{Grüezi} שומעים גם {ü} וגם {e}.' },
    { id: 'region-potatoes', words: ['Kartoffeln und Tomaten', 'Erdäpfel und Paradeiser'], regions: [GERMANY, AUSTRIA], noteL1: 'אותם ירקות. באוסטריה העגבנייה באה מגן עדן.' },
    { id: 'region-velo', words: ['Ich habe ein Fahrrad', 'Ich habe ein Velo'], regions: [GERMANY, SWITZERLAND], noteL1: '{Velo} מצרפתית.' },
  ],
  speakerIds: ALL_GERMANY,
  audioUrl: (word, speakerId) => audioUrl(hvptPath(word, speakerId)),
}

/** Every word with every voice that says it. */
export const hvptClips = seedHvpt.pairs
  .flatMap(({ words, regions }) =>
    words.flatMap((word, i) =>
      (regions?.[i]?.speakerIds ?? seedHvpt.speakerIds).map((speakerId) => ({ word, speakerId })),
    ),
  )
  // `Grüß Gott` stands in two pairs.
  .filter(({ word, speakerId }, i, all) => all.findIndex((other) => other.word === word && other.speakerId === speakerId) === i)

export function hvptPath(word: string, speakerId: string) {
  return `hvpt/${textSlug(word)}_${speakerId}`
}
