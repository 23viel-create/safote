import { describe, expect, it } from 'vitest'
import { getLanguagePack, getSeedPack } from '../allPacks'
import { explainWord, partsOfWord } from './explain'
import { exchangeSources, patternSources } from './seed/patternSources'
import { foundationSources } from './seed/foundationSources'
import { lexiconSources } from './seed/lexiconSources'
import { letterAudioWords } from './seed/seedLetters'
import { passageSources } from './seed/passageSources'
import { linesOf } from './seed/passageText'
import { markBeats } from './seed/prosody'
import { seedHvpt } from './seed/seedHvpt'
import { probeSources, semanticProbeSources } from './seed/seedProbes'
import { mark, missingWords } from './seed/wordForms'
import { soundOf } from './sounds'
import { plain, stressedSyllable, syllablesOf } from './tuldik'
import { voiceText } from './voice'

const pack = getLanguagePack('he-tl')
const seed = getSeedPack('he-tl')

const fill = (frame: string, answer: readonly string[]) => {
  let slot = 0
  return frame.replace(/___/g, () => answer[slot++]!)
}
const practice = [
  ...passageSources.flatMap(({ id, title, speakingCues }) => [title, ...speakingCues, ...linesOf(id).map(([text]) => text)]),
  ...exchangeSources.flatMap(({ call, reply }) => [call, reply]),
  ...patternSources.flatMap(({ intro, drills, imitations }) => [
    intro.chunks.join(' '),
    ...drills.map(({ frame, acceptedVariants }) => fill(frame, acceptedVariants[0]!)),
    ...imitations.map(({ sentence }) => sentence),
  ]),
  ...foundationSources.flatMap(({ explanationBlocks }) =>
    explanationBlocks.flatMap(({ examples }) => examples.map(({ spoken }) => spoken)),
  ),
  ...lexiconSources.flatMap(({ marked, example }) => [marked, example]),
  ...letterAudioWords,
  ...seedHvpt.pairs.flatMap(({ words }) => words),
]
const probes = [
  ...probeSources.flatMap(({ title, paragraphs }) => [title, ...paragraphs]),
  ...semanticProbeSources.map(({ text }) => text),
]

describe('marks and sounds', () => {
  it.each([
    ['bása', 'BA-sa'], ['bukás', 'bu-KAS'], ['batà', 'BA-ta'], ['basâ', 'ba-SA'], ['babáe', 'ba-BA-e'],
    ['ngayón', 'nga-YON'], ['kutsára', 'ku-TSA-ra'], ['magtrabáho', 'mag-tra-BA-ho'], ['umíinóm', 'u-mi-i-NOM'],
  ])('%s: a grave accent stops the end and leaves the stress before it', (marked, expected) => {
    const at = stressedSyllable(marked)
    expect(syllablesOf(plain(marked)).map((part, i) => (i === at ? part.toUpperCase() : part)).join('-')).toBe(expected)
  })

  it.each([
    ['opò', 'א֫וֹפּוֹʔ'], ['ngípin', 'נגִֿ֫יפִּין'], ['ng', 'נַאנגֿ'], ['kutsára', 'קוּצ׳ַ֫ארָה'], ['siyémpre', 'שֶׁ֫מְפְּרֶה'],
  ])('%s in Hebrew letters', (marked, soundL1) => {
    expect(soundOf(marked).normalize()).toBe(soundL1.normalize())
  })

  it('has every word of every text in the table, with its stress', () => {
    expect([...new Set([...practice, ...probes].flatMap(missingWords))]).toEqual([])
    const words = [...practice, ...probes].flatMap((text) => mark(text).match(/[\p{L}\p{M}]+/gu) ?? [])
    // Apart from English words of one syllable, and the first half of a word with a hyphen.
    const unmarked = new Set(words.filter((word) => syllablesOf(word).length > 1 && plain(word) === word))
    expect([...unmarked].filter((word) => !/[\u05ab]/.test(soundOf(word)) && !/^(jeep|phone|late|male|closed|charge|book|nagpo|labing)$/i.test(word))).toEqual([])
  })

  it('never shows a mark in what is read, and always in the layer of what is heard', () => {
    for (const { text } of [...seed.passages.flatMap(({ phrases }) => phrases), ...seed.createUnits(new Date(0))]) {
      expect(text).toBe(plain(text))
    }
    for (const { phrases } of seed.passages) for (const { text, heard } of phrases) expect(plain(heard!.spoken)).toBe(text)
    for (const { paragraphs } of seed.probePassages) expect(plain(paragraphs.join())).toBe(paragraphs.join())
    expect(markBeats('magandáng umága')).toBe('magan*dang* u*ma*ga')
  })

  it('gives the voices no mark, and another spelling only where the stress would be lost', () => {
    expect([voiceText('búkas'), voiceText('bukás'), voiceText('pitó')]).toEqual(['buukas', 'bukaas', 'pi-toh'])
    expect(voiceText('Áalis kamí búkas.')).toBe('Aalis kami bukas.')
    for (const { words } of seed.hvpt.pairs) expect(voiceText(words[0])).not.toBe(voiceText(words[1]))
  })
})

describe('roots', () => {
  it.each([
    ['kinakain', 'k[in][a]kain'], ['niluto', '[ni]luto'], ['kakainin', '[ka]kain[in]'], ['ibinigay', '[i]b[in]igay'],
    ['tiningnan', 't[in]ingn[an]'], ['nagtatrabaho', '[nag][ta]trabaho'], ['na-late', '[na]late'],
  ])('%s is %s', (word, split) => {
    expect(partsOfWord(word)).toContain(`{${split}}`)
  })

  it('finds one root behind all forms, also with a linker', () => {
    const lemmas = pack.tokenize('Kumain kinain kakainin magandang kaibigang').map(pack.lemmatize)
    expect(lemmas).toEqual(['kain', 'kain', 'kain', 'maganda', 'kaibigan'])
    expect(explainWord('batang')?.heard?.spoken).toBe('bátang')
    expect(explainWord('bahay')?.partsL1).toBeUndefined()
  })
})

describe('sentences', () => {
  it('starts with the predicate: nobody says "ay"', () => {
    expect([...practice, ...probes].filter((text) => pack.tokenize(text.toLowerCase()).includes('ay'))).toEqual([])
  })

  it('teaches the thing in focus before the one who acts', () => {
    const order = seed.patterns.map(({ id }) => id)
    expect(order.indexOf('thing-first')).toBeLessThan(order.indexOf('actor-first'))
  })

  it('keeps English out of the stories until stage 10', () => {
    const early = passageSources.filter(({ fromStage }) => fromStage < 10).flatMap(({ id }) => linesOf(id).map(([text]) => text))
    expect(early.filter((text) => /\b(?:nag|mag|na|i)-(?:order|send|text|late|check|book|chat)\b/i.test(text))).toEqual([])
  })
})
