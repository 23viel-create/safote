import { describe, expect, it } from 'vitest'
import { findRelatedFoundationId } from '../../engine/foundations'
import { splitSentences } from '../../engine/prosody'
import { getLanguagePack, getSeedPack } from '../allPacks'
import { explainWord, soundNote } from './explain'
import { audioJobs } from './seed/audioJobs'
import { audioManifest } from './seed/audioPaths'
import { lexiconSources } from './seed/lexiconSources'
import { exchangeSources, patternSources } from './seed/patternSources'
import { dialectOf } from './seed/seedHvpt'
import { heardIn, linked, said, written } from './seed/spokenText'
import { soundOf } from './sounds'
import { stressedSyllable, syllablesOf } from './syllables'

/** Only what is special about Portuguese. `packContract.test.ts` holds it to the shared rules. */

const pack = getLanguagePack('he-pt')
const seed = getSeedPack('he-pt')
const { symbols, groups } = pack.scriptSystem
const units = seed.createUnits(new Date('2026-01-01T08:00:00.000Z'))
const dialectOfClip = (url: string) => seed.clipInfo!(url)!.dialect

describe('words of a text', () => {
  it('keep amounts, times and joined pronouns in one piece', () => {
    expect(pack.tokenize('São 1.500,50 às 19:45, ou às 8h. Dá-me!')).toEqual(['São', '1.500,50', 'às', '19:45', 'ou', 'às', '8h', 'Dá-me'])
  })

  it('lead to their dictionary form, without guesses for short ones', () => {
    const lemmas = (text: string) => pack.tokenize(text).map((token) => pack.lemmatize(token))
    expect(lemmas('Eles eram pequenos')).toEqual(['ele', 'ser', 'pequeno'])
    expect(lemmas('compramos chegavam viagens')).toEqual(['comprar', 'chegar', 'viagem'])
    expect(lemmas('ursos')).toEqual(['ursos'])
  })

  it('tell the contractions apart', () => {
    for (const word of ['do', 'da', 'no', 'na', 'pelo', 'pela', 'ao', 'à']) {
      expect(pack.lemmatize(word)).toBe(word)
      expect(units.some(({ text }) => text === word), word).toBe(true)
    }
  })
})

describe('sounds', () => {
  it.each([
    ['pão', 'פַּאוּ~'], ['bom', 'בּוֹ~'], ['falam', 'פַאלַאוּ~'], ['também', 'טַא~בֵּי~'],
    ['dia', 'דְזִ׳יאָה'], ['noite', 'נוֹיצִ׳י'], ['carro', 'קַאחוּ'], ['caro', 'קַארוּ'], ['chave', 'שַׁאבִי'],
    ['peixe', 'פֵּישִׁי'], ['exemplo', 'אֶזֶ~פְּלוּ'], ['próximo', 'פְּרוֹסִימוּ'], ['táxi', 'טַאקְסִי'],
    ['às‿oito', 'אַזוֹיטוּ'], ['minha‿avó', 'מִינְיַאבוֹ'],
  ])('%s in Brazil', (text, soundL1) => {
    expect(soundOf(text).normalize()).toBe(soundL1.normalize())
  })

  it.each([
    ['pequeno', 'פּ(אְ)קֶנוּ'], ['dia', 'דִיאָה'], ['fixe', 'פִישׁ(אְ)'], ['estou', '(אְ)שְׁטוֹ'], ['telemóvel', 'ט(אְ)ל(אְ)מוֹבֶל'],
  ])('%s in Portugal', (text, soundL1) => {
    expect(soundOf(text, 'pt_pt').normalize()).toBe(soundL1.normalize())
  })

  it('never close a vowel that goes through the nose with a consonant', () => {
    for (const word of ['pão', 'bom', 'sim', 'um', 'falam', 'canto']) expect(soundOf(word), word).not.toMatch(/[מםנן]/)
  })

  it.each([
    ['fala', 'FA-la'], ['falar', 'fa-LAR'], ['falam', 'FA-lam'], ['Brasil', 'Bra-SIL'], ['café', 'ca-FÉ'],
    ['família', 'fa-MÍ-lia'], ['aqui', 'a-QUI'], ['coração', 'co-ra-ÇÃO'], ['sair', 'sa-IR'], ['ônibus', 'Ô-ni-bus'],
  ])('puts the stress of %s where the rules say', (word, expected) => {
    const at = stressedSyllable(word)
    expect(syllablesOf(word).map((part, i) => (i === at ? part.toUpperCase() : part)).join('-')).toBe(expected)
  })

  it('say whether a vowel is open, and what letters do not give away', () => {
    expect(explainWord('avó')!.heard!.noteL1).toContain('[פתוחה]')
    expect(explainWord('avô')!.heard!.noteL1).toContain('[סגורה]')
    expect(soundNote('chave')).toContain('שׁ׳')
    expect(soundNote('exemplo')).toContain('ז׳')
    expect(soundNote('táxi')).toContain('קס')
  })
})

describe('what is written and what is said', () => {
  const source = 'Você=Cê vai pro trabalho?'

  it('come from one source', () => {
    expect(written(source)).toBe('Você vai pro trabalho?')
    expect(said(source)).toBe('Cê vai pro trabalho?')
    expect(heardIn(source)).toMatchObject({ standard: 'Você vai pro trabalho?', spoken: 'Cê vai pro trabalho?' })
  })

  it('joins words by rule, and has nothing to say where they are the same', () => {
    expect(linked('Vou à praia às oito')).toBe('Vou à praia‿às‿oito')
    expect(heardIn('Vou de táxi.')).toBeUndefined()
    expect(heardIn('Vou de táxi.', 'pt_pt')).toBeDefined()
  })

  it('is recorded as it is said, without signs', () => {
    expect(JSON.stringify(audioJobs)).not.toMatch(/[‿=|]/)
    const intro = audioJobs.patterns.find(({ path }) => path === 'patterns/spoken-to-ta_intro')
    expect(intro?.text).toBe('Tô falando com você.')
  })
})

describe('letters', () => {
  it('are 36 entries in four groups, with four sounds of x', () => {
    expect(symbols).toHaveLength(36)
    expect(groups).toHaveLength(4)
    expect(symbols.filter(({ groupId }) => groupId === 'sounds-of-x')).toHaveLength(4)
  })

  it('play words of Portugal in voices from there, with their own sound', () => {
    const portuguese = symbols.filter(({ id }) => id.startsWith('pt-')).flatMap(({ roles }) => roles)
    expect(portuguese).toHaveLength(3)
    for (const { audioUrl, exampleSoundL1, moreWords = [] } of portuguese) {
      expect(exampleSoundL1).toBeTruthy()
      for (const url of [audioUrl, ...moreWords.map((word) => word.audioUrl)]) expect(dialectOfClip(url)).toBe('pt_pt')
    }
  })
})

describe('the two countries', () => {
  it('have voices of their own, and Brazil has most of the clips', () => {
    const clips = Object.values(audioManifest.clips)
    for (const { speakerId, dialect } of clips) expect(dialect).toBe(dialectOf(speakerId!))
    const share = clips.filter(({ dialect }) => dialect === 'pt_br').length / clips.length
    expect(share).toBeGreaterThan(0.85)
    for (const { id, dialect } of lexiconSources) {
      expect(dialectOfClip(seed.catalog[id]!.audioUrl!), id).toBe(dialect ?? 'pt_br')
    }
  })

  it('are told apart in four sound pairs, and everything else is said in Brazil', () => {
    const regions = seed.hvpt.pairs.filter((pair) => pair.regions)
    expect(regions).toHaveLength(4)
    expect(seed.hvpt.pairs).toHaveLength(20)
    for (const { regions: [first, second] = [] } of regions) {
      expect([first, second].map((region) => region!.speakerIds.map(dialectOf))).toEqual([['pt_br', 'pt_br'], ['pt_pt', 'pt_pt']])
    }
  })

  it('share the stories eight to two, and those of Portugal come from tier 2 on', () => {
    const abroad = seed.passages.filter(({ audioUrl }) => dialectOfClip(audioUrl) === 'pt_pt')
    expect(seed.passages).toHaveLength(10)
    expect(abroad.map(({ fromStage }) => fromStage)).toEqual([8, 10])
    for (const { phrases } of abroad) expect(phrases.every(({ heard }) => heard)).toBe(true)
  })

  it('leave Portugal to the ear until tier 3', () => {
    for (const { id, dialect, tier } of [...patternSources, ...exchangeSources]) if (dialect) expect(tier, id).toBe(3)
    for (const { id, dialect, tier } of lexiconSources) if (dialect) expect(tier, id).toBe(3)
  })
})

describe('content', () => {
  it('has a card for every trap and every pattern', () => {
    expect(seed.foundations).toHaveLength(13)
    const tags = new Set(seed.foundations.flatMap(({ relatedTags }) => relatedTags))
    for (const tag of pack.trapTags) expect(tags, tag).toContain(`trap:${tag}`)
    for (const { id } of seed.patterns) expect(tags, id).toContain(`pattern:${id}`)
    expect(findRelatedFoundationId({ kind: 'sound', contrastId: 'open-avo' }, seed.foundations)).toBe('open-and-closed')
  })

  it('warns where a literal answer would say something else', () => {
    const tip = (id: string) => seed.catalog[id]!.tipL1
    expect(tip('quente')).toContain('{estou com calor}')
    expect(tip('obrigada')).toContain('״לא, תודה״')
    expect(tip('a-rapariga')).toContain('{moça}')
    expect(tip('a-bicha')).toContain('{fila}')
  })

  it('has stories of 160 to 210 words', () => {
    for (const { id, phrases } of seed.passages) {
      const count = phrases.flatMap(({ text }) => text.split(' ')).length
      expect(count, id).toBeGreaterThanOrEqual(160)
      expect(count, id).toBeLessThanOrEqual(210)
      expect(splitSentences(phrases).length, id).toBeGreaterThan(20)
    }
  })

  it('prints probes plainly, without what only the ear needs', () => {
    expect(seed.probePassages).toHaveLength(8)
    expect(seed.semanticProbeItems).toHaveLength(30)
    for (const { paragraphs } of seed.probePassages) expect(paragraphs.join(' ')).not.toMatch(/[‿=~[\]{}]/)
  })
})
