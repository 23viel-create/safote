import { describe, expect, it } from 'vitest'
import { findRelatedFoundationId } from '../../engine/foundations'
import { splitSentences } from '../../engine/prosody'
import { getLanguagePack, getSeedPack } from '../allPacks'
import { audioJobs } from './seed/audioJobs'
import { audioManifest } from './seed/audioPaths'
import { lexiconSources } from './seed/lexiconSources'
import { exchangeSources, patternSources, teachingOrder } from './seed/patternSources'
import { dialectOf } from './seed/seedHvpt'
import { heardIn, said, written } from './seed/spokenText'
import { soundOf } from './sounds'
import { markedWords, withDots } from './spelling'

/** Only what is special about German. `packContract.test.ts` holds it to the shared rules. */

const pack = getLanguagePack('he-de')
const seed = getSeedPack('he-de')
const units = seed.createUnits(new Date('2026-01-01T08:00:00.000Z'))
const { symbols, groups } = pack.scriptSystem
const dialectOfClip = (url: string) => seed.clipInfo!(url)!.dialect

describe('words of a text', () => {
  it('keep amounts, times and short forms in one piece', () => {
    expect(pack.tokenize('Um 19:30 kostet’s 1.500,50 auf’m Markt, ’ne Menge!')).toEqual([
      'Um', '19:30', 'kostet’s', '1.500,50', 'auf’m', 'Markt', '’ne', 'Menge',
    ])
  })

  it('lead to their dictionary form, and an unknown word is never guessed', () => {
    const lemmas = (text: string) => pack.tokenize(text).map((token) => pack.lemmatize(token))
    expect(lemmas('Er ging nach Hause')).toEqual(['er', 'gehen', 'nach', 'Haus'])
    expect(lemmas('Elefanten')).toEqual(['elefanten'])
  })

  it('are the same words in Swiss spelling', () => {
    expect(pack.lemmatize('weiss')).toBe(pack.lemmatize('weiß'))
    expect(pack.lemmatize('Strasse')).toBe(pack.lemmatize('Straße'))
    expect(pack.lemmatize('Wasser')).toBe('Wasser')
  })
})

describe('sounds', () => {
  it.each([
    ['schon', 'שׁוֹן'], ['schön', 'שׁוֹ׳ן'], ['Mütter', 'מוּ׳טַא'], ['ich', 'אִיח׳'], ['Bach', 'בַּאח'], ['Kuchen', 'קוּחֶן'],
    ['Küchen', 'קוּ׳חֶ׳ן'], ['Mädchen', 'מֶטְחֶ׳ן'], ['Tag', 'טַאק'], ['Tage', 'טַאגֶה'], ['Hund', 'הוּנְט'], ['Hunde', 'הוּנְדֶה'],
    ['Wasser', 'בַאסַא'], ['wir', 'בִיאַ'], ['rot', 'רוֹט'], ['Zeit', 'צַיט'], ['vier', 'פִיאַ'], ['Sonne', 'זוֹנֶה'],
    ['sprechen', 'שְׁפְּרֶחֶ׳ן'], ['verstehen', 'פֶאַשְׁטֶהאֶן'], ['Fenster', 'פֶנְסְטַא'], ['Straße', 'שְׁטְרַאסֶה'],
  ])('%s', (text, soundL1) => {
    expect(soundOf(text).normalize()).toBe(soundL1.normalize())
  })

  it('end twenty differently in Austria', () => {
    expect(soundOf('zwanzig')).toMatch(/ח׳$/)
    expect(soundOf('zwanzig', 'de_at')).toMatch(/ק$/)
  })
})

describe('long words', () => {
  it('come apart at a middle dot, never at a hyphen', () => {
    expect(withDots('Krankenversicherungskarte')).toBe('Kranken·versicherungs·karte')
    expect(withDots('der Hauptbahnhof')).toBe('der Haupt·bahnhof')
  })

  it('stay whole when their parts would mislead', () => {
    for (const word of ['Löwenzahn', 'Ausflug', 'Feierabend']) expect(withDots(word)).toBe(word)
  })

  it('show the dots only to the ear', () => {
    for (const { text } of units) expect(text).not.toContain('·')
    expect(seed.catalog['der-hauptbahnhof']!.heard!.spoken).toContain('Haupt·bahnhof')
    expect(JSON.stringify(audioJobs, (key, value) => (key === 'path' || key === 'dialect' ? undefined : value))).not.toMatch(/[·_=|]/)
  })

  it('have marks that spell the word itself', () => {
    for (const [word, marks] of markedWords) expect(marks.replace(/[|'·]/g, ''), word).toBe(word)
  })
})

describe('what is written and what is said', () => {
  it('come from one source', () => {
    const source = 'Hast_du=Haste mal eine=’ne Minute?'
    expect(written(source)).toBe('Hast du mal eine Minute?')
    expect(said(source)).toBe('Haste mal ’ne Minute?')
    expect(heardIn(source)).toMatchObject({ standard: 'Hast du mal eine Minute?', spoken: 'Haste mal ’ne Minute?' })
  })
})

describe('letters', () => {
  it('are 36 entries in four groups, and the first two come first', () => {
    expect(symbols).toHaveLength(36)
    expect(groups.map(({ id }) => symbols.filter(({ groupId }) => groupId === id).length)).toEqual([6, 12, 10, 8])
  })
})

describe('the three countries', () => {
  it('have voices of their own', () => {
    for (const { speakerId, dialect } of Object.values(audioManifest.clips)) expect(dialect).toBe(dialectOf(speakerId!))
    for (const { id, dialect } of lexiconSources) {
      expect(dialectOfClip(seed.catalog[id]!.audioUrl!), id).toBe(dialect ?? 'de_de')
    }
  })

  it('are told apart in five of the 21 sound pairs', () => {
    const regions = seed.hvpt.pairs.filter((pair) => pair.regions)
    expect(seed.hvpt.pairs).toHaveLength(21)
    expect(regions.map(({ regions }) => regions!.map(({ speakerIds }) => dialectOf(speakerIds[0]!)))).toEqual([
      ['de_de', 'de_at'], ['de_de', 'de_at'], ['de_at', 'de_ch'], ['de_de', 'de_at'], ['de_de', 'de_ch'],
    ])
  })

  it('share the stories eight to one to one', () => {
    const abroad = seed.passages.map(({ audioUrl, fromStage }) => [dialectOfClip(audioUrl), fromStage]).filter(([dialect]) => dialect !== 'de_de')
    expect(seed.passages).toHaveLength(10)
    expect(abroad).toEqual([['de_at', 7], ['de_ch', 9]])
  })

  it('write Swiss texts without ß, and ask the learner to speak the German of Germany', () => {
    const swiss = seed.passages.find(({ audioUrl }) => dialectOfClip(audioUrl) === 'de_ch')!
    expect(swiss.phrases.map(({ text }) => text).join(' ')).not.toContain('ß')
    for (const { id, dialect, tier } of exchangeSources) if (dialect) expect(tier, id).toBe(3)
  })
})

describe('content', () => {
  it('gives every noun its article', () => {
    const bare = lexiconSources.filter(({ text }) => /^\p{Lu}\p{L}+$/u.test(text)).map(({ text }) => text)
    // Greetings and other whole utterances.
    for (const text of bare) {
      expect(['Sie', 'Hallo', 'Tschüss', 'Danke', 'Bitte', 'Entschuldigung', 'Mahlzeit', 'Servus', 'Grüezi', 'Merci', 'Genau', 'Stimmt']).toContain(text)
    }
  })

  it('teaches word order in the order in which everyone learns it', () => {
    const at = (id: string) => teachingOrder.indexOf(id)
    const ladder = ['subject-verb-object', 'modal-bracket', 'time-first', 'weil-at-the-end'].map(at)
    expect(ladder).not.toContain(-1)
    expect(ladder).toEqual([...ladder].sort((a, b) => a - b))
    expect([...teachingOrder].sort()).toEqual([...patternSources, ...exchangeSources].map(({ id }) => id).sort())
  })

  it('has a card for every trap and every pattern', () => {
    expect(seed.foundations).toHaveLength(13)
    const tags = new Set(seed.foundations.flatMap(({ relatedTags }) => relatedTags))
    for (const tag of pack.trapTags) expect(tags, tag).toContain(`trap:${tag}`)
    for (const { id } of seed.patterns) expect(tags, id).toContain(`pattern:${id}`)
    expect(findRelatedFoundationId({ kind: 'sound', contrastId: 'umlaut-schoen' }, seed.foundations)).toBe('six-sound-gates')
  })

  it('has stories of 160 to 210 words', () => {
    for (const { id, phrases } of seed.passages) {
      const count = phrases.flatMap(({ text }) => text.split(' ')).length
      expect(count, id).toBeGreaterThanOrEqual(160)
      expect(count, id).toBeLessThanOrEqual(210)
      expect(splitSentences(phrases).length, id).toBeGreaterThanOrEqual(19)
    }
  })

  it('prints probes plainly, without what only the ear needs', () => {
    expect(seed.probePassages).toHaveLength(8)
    expect(seed.semanticProbeItems).toHaveLength(30)
    for (const { paragraphs } of seed.probePassages) expect(paragraphs.join(' ')).not.toMatch(/[·=_[\]{}]/)
  })
})
