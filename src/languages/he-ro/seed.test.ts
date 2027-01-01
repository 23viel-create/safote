import { readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { findRelatedFoundationId } from '../../engine/foundations'
import { splitSentences } from '../../engine/prosody'
import { getLanguagePack, getSeedPack } from '../allPacks'
import { explainWord, soundNote } from './explain'
import { audioJobs } from './seed/audioJobs'
import { textSlug } from './seed/audioPaths'
import { lexiconSources } from './seed/lexiconSources'
import { markBeats } from './seed/prosody'
import { heardIn, voiced, written } from './seed/spokenText'
import { soundOf } from './sounds'
import { markStress, printedSyllables, stressedSyllable } from './stress'
import { ACUTE } from './syllables'

/** Only what is special about Romanian. `packContract.test.ts` holds it to the shared rules. */

const pack = getLanguagePack('he-ro')
const seed = getSeedPack('he-ro')
const { symbols, groups } = pack.scriptSystem
const FOLDER = 'src/languages/he-ro'

describe('letters', () => {
  it('have a comma below and never a cedilla, in every file of the pack', () => {
    for (const folder of [FOLDER, `${FOLDER}/seed`]) {
      for (const name of readdirSync(folder).filter((file) => /\.(ts|md|json)$/.test(file))) {
        expect(readFileSync(`${folder}/${name}`, 'utf8').normalize('NFC'), name).not.toMatch(/[\u015e\u015f\u0162\u0163]/)
      }
    }
    expect(JSON.stringify(seed.passages)).toMatch(/[\u0219\u021b]/)
  })

  it('with an old cedilla are still understood when they come from outside', () => {
    expect(pack.tokenize('\u015fapte pre\u0163').join(' ')).toBe('șapte preț')
  })

  it('that differ only in a mark make different files', () => {
    const words = ['casă', 'casa', 'rău', 'râu', 'în', 'in', 'fata', 'fața', 'cópii', 'copíi']
    expect(new Set(words.map(textSlug)).size).toBe(words.length)
  })
})

describe('words of a text', () => {
  const lemmas = (text: string) => pack.tokenize(text).map((token) => pack.lemmatize(token))

  it('part at a hyphen, and amounts and times stay whole', () => {
    expect(pack.tokenize('N-am văzut-o la 19:45, costă 1.500,50 lei.')).toEqual(['N', 'am', 'văzut', 'o', 'la', '19:45', 'costă', '1.500,50', 'lei'])
  })

  it('lead to their dictionary form through an ending and a changing root', () => {
    expect(lemmas('cărți mese flori')).toEqual(['carte', 'masă', 'floare'])
    expect(lemmas('scaunului trenurilor')).toEqual(['scaun', 'tren'])
    expect(lemmas('meargă vorbească')).toEqual(['merg', 'vorbesc'])
    expect(lemmas('urs')).toEqual(['urs'])
  })
})

describe('sounds', () => {
  it.each([
    ['casă', 'קָא-סְה'], ['casa', 'קָא-סָה'], ['păr', 'פְּהר'], ['râu', 'רִי*אוּ'], ['în', 'אִי*ן'], ['român', 'רוֹ-מִי*ן'],
    ['lup', 'לוּפּ'], ['lupi', "לוּפּ'"], ['lupii', 'לוּ-פִּי'], ['copiii', 'קוֹ-פִּי-אִי'], ['fac', 'פַק'], ['faci', 'פַצ׳'], ['litri', 'לִי-טְרִי'],
    ['eu', 'יֶאוּ'], ['el', 'יֶל'], ['ea', 'יָה'], ['este', 'יֶס-טֶה'],
    ['ceapă', 'צָ׳א-פְּה'], ['cioban', 'צ׳וֹ-בַּן'], ['cheie', 'קֶ-יֶה'], ['ghid', 'גִיד'], ['noapte', 'נוֹאַפּ-טֶה'], ['seară', 'סְיָא-רְה'],
    ['n-am', 'נַם'], ['ți-am', 'צְיַם'], ['mi-e', 'מְיֶה'], ["omu'", 'אוֹ-מוּ'], ['taxi', 'טָא-קסִי'], ['scuzați-mă', "סְקוּ-זַצ'-מְה"],
  ])('%s', (text, soundL1) => {
    expect(soundOf(text).normalize()).toBe(soundL1.normalize())
  })

  it.each([
    ['scaunul', 'SCA-u-nul'], ['scaunele', 'SCA-u-ne-le'], ['cafea', 'ca-FEA'], ['cafeaua', 'ca-FEA-ua'], ['cartea', 'CAR-tea'],
    ['copii', 'co-PII'], ['copiilor', 'co-PII-lor'], ['prieteni', 'pri-e-TENI'], ['sâmbătă', 'SÂM-bă-tă'], ['farmacie', 'far-ma-CI-e'],
    ['trenurile', 'TRE-nu-ri-le'], ['băiatului', 'bă-IA-tu-lui'], ['fetei', 'FE-tei'],
  ])('puts the stress of %s where it is said', (word, expected) => {
    const at = stressedSyllable(word)
    expect(printedSyllables(word).map((part, i) => (i === at ? part.toUpperCase() : part)).join('-')).toBe(expected)
  })

  it('show a stress mark only in the folded layer and where it is the subject', () => {
    expect(markStress('Omul e pe scaun')).toBe('Ómul e pe scáun')
    const texts = [
      ...lexiconSources.flatMap(({ text, example }) => [text, example]),
      ...seed.passages.flatMap(({ phrases }) => phrases.map(({ text }) => text)),
      ...seed.probePassages.flatMap(({ paragraphs }) => paragraphs),
      ...seed.patterns.flatMap(({ intro, imitations }) => [...intro.chunks, ...imitations.map(({ sentence }) => sentence)]),
    ]
    for (const text of texts) expect(text.normalize('NFD')).not.toContain(ACUTE)
    expect(markBeats('Omul e în parc')).toBe('*O*mul e în *parc*')
  })
})

describe('fast speech', () => {
  it('is heard and explained, and the screen keeps the full form', () => {
    const source = "Filmul=Filmu' pe=pă care l-am văzut"
    expect(written(source)).toBe('Filmul pe care l-am văzut')
    expect(voiced(source)).toBe('Filmu pă care l-am văzut')
    expect(heardIn(source)).toMatchObject({ standard: 'Filmul pe care l-am văzut', spoken: "Fílmu' pă cáre l-am văzút" })
    expect(heardIn('Omul e bun').standard).toBeUndefined()
    expect(JSON.stringify(seed.passages.map(({ phrases }) => phrases.map(({ text }) => text)))).not.toMatch(/=|u'/)
  })
})

describe('what a tap explains', () => {
  it('names the trap of the letters', () => {
    expect(soundNote('cheie')).toContain('ק׳')
    expect(soundNote('lupi')).toContain('לחישה')
    expect(soundNote('este')).toContain('י׳')
    expect(explainWord('n-am')!.glossL1).toContain('אין לי')
    expect(explainWord('văzut-o')!.heard).toEqual({ spoken: 'văzút-o', soundL1: 'בְה-זוּ-טוֹ' })
  })

  it('knows every word of the stories', () => {
    const words = seed.passages.flatMap(({ phrases }) => phrases.flatMap(({ text }) => text.match(/[\p{L}]+(?:-[\p{L}]+)*/gu) ?? []))
    expect([...new Set(words)].filter((word) => !explainWord(word))).toEqual([])
  })
})

describe('content', () => {
  const tip = (id: string) => seed.catalog[id]!.tipL1

  it('has 36 entries of letters in four groups, and a card for every trap, pattern and sound pair', () => {
    expect(symbols).toHaveLength(36)
    expect(groups).toHaveLength(4)
    const tags = new Set(seed.foundations.flatMap(({ relatedTags }) => relatedTags))
    for (const tag of pack.trapTags) expect(tags, tag).toContain(`trap:${tag}`)
    for (const { id } of seed.patterns) expect(tags, id).toContain(`pattern:${id}`)
    for (const { id } of symbols) expect(tags, id).toContain(`letter:${id}`)
    for (const { id } of seed.hvpt.pairs) expect(tags, id).toContain(`sound:${id}`)
    expect(findRelatedFoundationId({ kind: 'sound', contrastId: 'i-lup' }, seed.foundations)).toBe('whispered-i')
  })

  it('teaches neuter nouns in pairs', () => {
    for (const { trap, text, example } of lexiconSources.filter(({ trap }) => trap === 'neuter')) {
      const isAdjective = !/^un /.test(text)
      expect(isAdjective || /două/.test(`${text} ${example}`) || /două/.test(tip(lexiconSources.find((entry) => entry.text === text)!.id)), `${trap} ${text}`).toBe(true)
    }
  })

  it('never puts `pe` before a thing, nor the article after a bare preposition', () => {
    const texts = [
      ...lexiconSources.map(({ example }) => example),
      ...seed.passages.flatMap(({ phrases }) => phrases.map(({ text }) => text)),
      ...seed.patterns.flatMap(({ imitations }) => imitations.map(({ sentence }) => sentence)),
    ].join('\n')
    expect(texts).not.toMatch(/(?:citesc|caut|vizit\w+) pe (?:cart|chei|Bucure)/i)
    expect(texts).not.toMatch(/\bîn parcul[.,!?\n]/)
    expect(texts).not.toMatch(/sunteți obosiți/i)
  })

  it('warns where a word is a false friend', () => {
    expect(tip('o-librarie')).toContain('{bibliotecă}')
    expect(tip('un-prezervativ')).toContain('{conservant}')
    expect(tip('a-realiza')).toContain('{a-și da seama}')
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
  })
})

describe('recordings', () => {
  it('give the voices no signs, and tell copies from children', () => {
    expect(JSON.stringify(audioJobs)).not.toMatch(/"text":"[^"]*[=[\]{}]/)
    expect(JSON.stringify(audioJobs).normalize('NFD')).not.toContain(ACUTE)
    expect(audioJobs.hvpt.filter(({ text }) => text === 'coopii' || text === 'copiii')).toHaveLength(8)
  })
})
