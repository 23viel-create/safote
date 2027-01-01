import { describe, expect, it } from 'vitest'
import { findRelatedFoundationId } from '../../engine/foundations'
import { splitSentences } from '../../engine/prosody'
import { getLanguagePack, getSeedPack } from '../allPacks'
import { explainWord, soundNote } from './explain'
import { audioJobs } from './seed/audioJobs'
import { audioManifest } from './seed/audioPaths'
import { lexiconSources } from './seed/lexiconSources'
import { markBeats } from './seed/prosody'
import { heardIn, voiced, written } from './seed/spokenText'
import { soundOf } from './sounds'
import { printed } from './stress'
import { markStress } from './stressMarks'
import { printedSyllables, stressedSyllable } from './syllables'

/** Only what is special about Italian. `packContract.test.ts` holds it to the shared rules. */

const pack = getLanguagePack('he-it')
const seed = getSeedPack('he-it')
const { symbols, groups } = pack.scriptSystem
const units = seed.createUnits(new Date('2026-01-01T08:00:00.000Z'))

describe('words of a text', () => {
  it('part at an apostrophe, and amounts and times stay whole', () => {
    expect(pack.tokenize("L'amico paga 1.500,50 alle 19:45. Un po' d'acqua?")).toEqual([
      "L'", 'amico', 'paga', '1.500,50', 'alle', '19:45', 'Un', "po'", "d'", 'acqua',
    ])
  })

  it('lead to their dictionary form, without guesses for short ones', () => {
    const lemmas = (text: string) => pack.tokenize(text).map((token) => pack.lemmatize(token))
    expect(lemmas('Siamo andati, mangiavano')).toEqual(['essere', 'andare', 'mangiare'])
    expect(lemmas('stazioni biglietti')).toEqual(['stazione', 'biglietto'])
    expect(lemmas('orsi')).toEqual(['orsi'])
  })

  it('tell every joined preposition apart', () => {
    for (const word of ['al', 'alla', 'dal', 'dalla', 'del', 'della', 'dello', 'nel', 'nella', 'nello', 'sul', 'sulla', 'dagli', 'sugli']) {
      expect(pack.lemmatize(word)).toBe(word)
      expect(units.some(({ text }) => text === word), word).toBe(true)
    }
  })
})

describe('sounds', () => {
  it.each([
    ['pala', 'פָּא-לָה'], ['palla', 'פַּל-לָה'], ['fato', 'פָא-טוֹ'], ['fatto', 'פַט-טוֹ'], ['casa', 'קָא-זָה'], ['cassa', 'קַס-סָה'],
    ['nonno', 'נוֹנ-נוֹ'], ['cappuccino', 'קַפּ-פּוּצ׳-צִ׳י-נוֹ'],
    ['chiave', 'קְיָא-בֶה'], ['ciao', 'צָ׳א-אוֹ'], ['spaghetti', 'סְפַּא-גֶט-טִי'], ['gelato', 'גֶ׳-לָא-טוֹ'],
    ['pesce', 'פֶּשׁ-שֶׁה'], ['pesca', 'פֶּס-קָה'], ['figlio', 'פִיל-לְיוֹ'], ['bagno', 'בַּנ-נְיוֹ'], ['grazie', 'גְרַצ-צְיֶה'],
    ['zaino', 'דזַי-נוֹ'], ['acqua', 'אַק-קְווָה'], ['uomo', 'אוּוֹ-מוֹ'], ["l'amico", 'לַא-מִי-קוֹ'], ["ce l'ho", 'צֶ׳ה לוֹ'],
    ['stasera', 'סְטַא-סֶ-רָה'],
  ])('%s', (text, soundL1) => {
    expect(soundOf(text).normalize()).toBe(soundL1.normalize())
  })

  it.each([
    ['telefono', 'te-LE-fo-no'], ['macchina', 'MAC-chi-na'], ['città', 'cit-TÀ'], ['cappuccino', 'cap-puc-CI-no'], ['mio', 'MI-o'],
    ['famiglia', 'fa-MI-glia'], ['pasta', 'PA-sta'], ['aiuto', 'a-IU-to'], ['farmacia', 'far-ma-CI-a'], ['Napoli', 'NA-po-li'],
  ])('puts the stress of %s where it is said', (word, expected) => {
    const at = stressedSyllable(word)
    expect(printedSyllables(word).map((part, i) => (i === at ? part.toUpperCase() : part)).join('-')).toBe(expected)
  })

  it('double a consonant between words only where a source asks for it', () => {
    expect(soundOf('a+casa')).toBe('אַק-קָא-זָה')
    expect(soundOf('a casa')).toBe('אָה קָא-זָה')
    expect(heardIn('Torno a+casa.')).toMatchObject({ standard: 'Torno a casa.', spoken: 'Torno a ccasa.' })
    expect(heardIn('Torno a+casa.').noteL1).toContain('בצפון')
    expect(heardIn('Torno a casa.').noteL1).toBeUndefined()
    expect(['a+casa', 'è+bello', 'ho+fame', 'tre+caffè'].map(voiced)).toEqual(['accasa', 'ebbello', 'offame', 'treccaffè'])
  })
})

describe('stress marks', () => {
  it('are a help in the folded layer and never in ordinary text', () => {
    expect(markStress('Il telefono è ancora qui')).toBe('Il telèfono è ancóra qui')
    expect(markStress('cappuccino, mio, due')).toBe('cappuccìno, mio, due')
    expect(printed('ancóra càpitano perché città')).toBe('ancora capitano perché città')
    const texts = [
      ...lexiconSources.flatMap(({ text, example }) => [text, example]),
      ...seed.passages.flatMap(({ phrases }) => phrases.map(({ text }) => text)),
      ...seed.probePassages.flatMap(({ paragraphs }) => paragraphs),
      ...seed.patterns.flatMap(({ intro, imitations }) => [...intro.chunks, ...imitations.map(({ sentence }) => sentence)]),
    ]
    for (const text of texts) {
      expect(text).toBe(printed(text))
      expect(text).toBe(written(text))
    }
  })

  it('are on every long word that is practiced, with the right `e` and `o`', () => {
    const marked = [
      ...lexiconSources.map(({ heard }) => heard.spoken),
      ...seed.passages.flatMap(({ phrases }) => phrases.map(({ heard }) => heard!.spoken)),
    ]
    const bare = marked.flatMap((text) => text.match(/\p{L}+/gu) ?? []).filter((word) => printedSyllables(word).length > 2 && !/[àèéìòóù]/i.test(word))
    expect([...new Set(bare)]).toEqual([])
  })

  it('put the beat of a phrase on the same syllable', () => {
    expect(markBeats('Il telefono è nello zaino')).toBe('Il te*le*fono *è* nello *zai*no')
  })
})

describe('what a tap explains', () => {
  it('names the trap of the letters', () => {
    expect(soundNote('chiave')).toContain('ק׳')
    expect(soundNote('pesce')).toContain('שׁ׳')
    expect(explainWord('tavolo')!.noteL1).toContain('{tàvolo}')
    expect(explainWord('Telefono')!.heard).toEqual({ spoken: 'telèfono', soundL1: 'טֶ-לֶ-פוֹ-נוֹ' })
  })
})

describe('content', () => {
  it('has 36 entries of letters in four groups', () => {
    expect(symbols).toHaveLength(36)
    expect(groups).toHaveLength(4)
  })

  it('has a card for every trap, and for every pattern and sound pair', () => {
    expect(seed.foundations).toHaveLength(13)
    const tags = new Set(seed.foundations.flatMap(({ relatedTags }) => relatedTags))
    for (const tag of pack.trapTags) expect(tags, tag).toContain(`trap:${tag}`)
    for (const { id } of seed.patterns) expect(tags, id).toContain(`pattern:${id}`)
    expect(findRelatedFoundationId({ kind: 'sound', contrastId: 'll-pala' }, seed.foundations)).toBe('lost-dagesh')
  })

  it('asks politely, and warns where a literal answer would say something else', () => {
    const tip = (id: string) => seed.catalog[id]!.tipL1
    expect(tip('ha-senso')).toContain('{fa senso}')
    expect(tip('la-camera')).toContain('{la macchina fotografica}')
    expect(tip('i-parenti')).toContain('{i genitori}')
    expect(tip('prego')).toContain('{per favore}')
    for (const { exchange } of seed.patterns) expect(exchange?.call ?? '').not.toMatch(/\bvoglio\b/i)
  })

  it('has stories of 160 to 210 words, and eight clean probes', () => {
    expect(seed.passages).toHaveLength(10)
    for (const { id, phrases } of seed.passages) {
      const count = phrases.flatMap(({ text }) => text.split(' ')).length
      expect(count, id).toBeGreaterThanOrEqual(160)
      expect(count, id).toBeLessThanOrEqual(210)
      expect(splitSentences(phrases).length, id).toBeGreaterThan(20)
    }
    expect(seed.probePassages).toHaveLength(8)
    expect(seed.semanticProbeItems).toHaveLength(30)
    for (const { paragraphs } of seed.probePassages) expect(paragraphs.join(' ')).not.toMatch(/[+[\]{}]/)
  })
})

describe('recordings', () => {
  it('give the voices no signs, and the marks that tell two words apart', () => {
    expect(JSON.stringify(audioJobs)).not.toMatch(/"text":"[^"]*[+[\]{}]/)
    expect(audioJobs.hvpt.filter(({ text }) => text === 'àncora' || text === 'ancóra')).toHaveLength(8)
  })

  it('let people speak of themselves in their own gender', () => {
    const { clips } = audioManifest
    expect(clips['words/sono-arrivata']!.speakerId).toBe('it-f1')
    expect(clips['words/sono-andato']!.speakerId).toBe('it-m1')
  })
})
