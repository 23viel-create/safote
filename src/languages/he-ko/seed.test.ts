import { describe, expect, it } from 'vitest'
import { countCharacters } from '../../engine/cjkReading'
import { getLanguagePack, getSeedPack } from '../allPacks'
import { explainWord } from './explain'
import { exchangeSources, patternSources } from './seed/patternSources'
import { phrasesOf } from './seed/passageText'
import { lexiconSources } from './seed/lexiconSources'
import { markBeats } from './seed/prosody'
import { SPEAKERS } from './seed/seedHvpt'
import { blockSlots } from './seed/seedLexicon'
import { blockOf, heardOf, print } from './sounds'
import { analyze, tokenizeKorean } from './words'

const pack = getLanguagePack('he-ko')
const seed = getSeedPack('he-ko')
const units = seed.createUnits(new Date('2026-01-01T08:00:00.000Z'))
const { symbols, groups } = pack.scriptSystem

/** Every string of a value. */
const stringsIn = (value: unknown): string[] =>
  typeof value === 'string'
    ? [value]
    : value && typeof value === 'object' && !(value instanceof Set)
      ? Object.values(value).flatMap(stringsIn)
      : []

describe('sounds', () => {
  it.each([
    ['한국어', '한구거', 'קישור'],
    ['학교', '학꾜', 'מתיחה'],
    ['합니다', '함니다', 'אפיון'],
    ['축하', '추카', 'נשיפה'],
    ['좋아요', '조아요', 'ה׳ נופלת'],
    ['같이', '가치', 'חנכוך'],
    ['논리', '놀리', 'נזילות'],
    ['읽다', '익따', 'סיום כפול · מתיחה'],
    ['읽고', '일꼬', 'סיום כפול · מתיחה'],
    ['옷', '옫', 'סיום סגור'],
  ])('%s is said %s', (text, spoken, noteL1) => {
    expect(heardOf(text)).toMatchObject({ standard: text, spoken: `[${spoken}]`, noteL1 })
  })

  it.each([
    ['깻잎', '깬닙'], ['서울역', '서울력'], ['십육', '심뉵'], ['없어요', '업써요'], ['많다', '만타'], ['회의', '회이'],
    ['어떻게', '어떠케'], ['국물', '궁물'], ['학년', '항년'], ['맛없다', '마덥따'], ['할‿수 있어요', '할쑤 이써요'],
    ['어려울 것 같아요', '어려울껃 가타요'], ['몇‿년생', '면년생'],
  ])('%s is said %s', (text, spoken) => {
    expect(heardOf(text).spoken).toBe(`[${spoken}]`)
  })

  it('says so when nothing changes, and never prints a mark', () => {
    expect(heardOf('나무')).toEqual({ spoken: '[나무]', soundL1: heardOf('나무').soundL1, noteL1: 'נשמע כמו שכתוב' })
    expect(print("물'고기 두‿잔 깻+잎 맛|없다")).toBe('물고기 두 잔 깻잎 맛없다')
  })

  it('writes loose lips and the three kinds of consonants differently', () => {
    const soundsOf = (...texts: string[]) => new Set(texts.map((text) => heardOf(text).soundL1))
    expect(soundsOf('달', '딸', '탈').size).toBe(3)
    expect(soundsOf('어디', '오디').size).toBe(2)
    expect(soundsOf('글', '굴').size).toBe(2)
    // These two have merged.
    expect(soundsOf('개', '게').size).toBe(1)
  })

  it('raises the voice at once after an aspirated or tense consonant, and otherwise on the second syllable', () => {
    expect(markBeats('커피를 마셔요.')).toBe('*커*피를 마*셔*요.')
  })
})

describe('words', () => {
  it('takes particles off only where they fit', () => {
    expect(analyze('학교에서는')).toMatchObject({ lemma: '학교', isNoun: true })
    expect(analyze('집을')?.lemma).toBe('집')
    expect(analyze('집를')).toBeNull()
    expect(analyze('서울로')?.lemma).toBe('서울')
    expect(analyze('먹었어요')?.lemma).toBe('먹다')
  })

  it('explains every word of every story', () => {
    for (const { id } of seed.passages) {
      for (const { text } of phrasesOf(id)) {
        for (const word of tokenizeKorean(text)) expect(explainWord(word), `${word} in ${id}`).not.toBeNull()
      }
    }
    expect(explainWord('학교에서')!.partsL1).toMatch(/^\{학교\} .+ \+ \{에서\} /)
  })
})

describe('pack', () => {
  it('has no Latin letters in anything a learner reads', () => {
    const read = [
      ...stringsIn(seed.patterns.map(({ id: _, intro, exchange, drills, imitations, ...rest }) => [
        rest,
        intro.chunks, intro.meaningL1, intro.heard,
        exchange && [exchange.call, exchange.callL1, exchange.callHeard, exchange.reply, exchange.replyL1, exchange.replyHeard],
        drills.map(({ cueL1, frame, tiles }) => [cueL1, frame, tiles]),
        imitations.map(({ sentence, questionL1, options, heard }) => [sentence, questionL1, options, heard]),
      ])),
      ...seed.foundations.flatMap((card) => [
        card.titleL1, card.summaryL1, card.hebrewContrastL1,
        ...card.explanationBlocks.flatMap(({ ruleL1, examples }) => [ruleL1, ...examples.flatMap((e) => [e.target, e.glossL1])]),
      ]),
      ...lexiconSources.flatMap(({ text, heard, meaningL1, tipL1, example }) => [text, ...stringsIn(heard), meaningL1, tipL1, example]),
      ...seed.passages.flatMap(({ title, phrases }) => [title, ...phrases.flatMap((p) => [p.text, p.glossL1, ...stringsIn(p.heard)])]),
      ...seed.probePassages.flatMap(({ title, paragraphs }) => [title, ...paragraphs]),
      ...symbols.flatMap(({ glyph, nameL1, hebrewContrastL1 }) => [glyph, nameL1, hebrewContrastL1]),
      ...pack.stages.flatMap(({ titleL1, summaryL1 }) => [titleL1, summaryL1]),
      ...stringsIn(pack.uiCopy),
    ]
    expect(read.length).toBeGreaterThan(3000)
    expect(read.filter((text) => /\p{Script=Latin}/u.test(text))).toEqual([])
  })

  it('has what the milestone asks for', () => {
    expect(groups.map(({ id }) => symbols.filter(({ groupId }) => groupId === id).length)).toEqual([10, 14, 8, 8])
    expect(units.length).toBeGreaterThanOrEqual(220)
    expect(seed.patterns.length).toBeGreaterThanOrEqual(30)
    expect([exchangeSources.length, patternSources.length]).toEqual([16, 20])
    expect(seed.foundations).toHaveLength(13)
    expect(seed.passages).toHaveLength(10)
    expect(seed.probePassages).toHaveLength(8)
    expect(new Set(SPEAKERS).size).toBe(4)
    for (const { id, unitCount } of seed.passages) {
      expect(unitCount, id).toBeGreaterThanOrEqual(150)
      expect(unitCount, id).toBeLessThanOrEqual(230)
    }
  })

  it('never asks an ear to tell 애 from 에', () => {
    const merged = (word: string) => [...word].map((sign) => {
      const { onset, vowel, coda } = blockOf(sign === ' ' ? '아' : sign)
      return onset + (vowel === 'ㅔ' ? 'ㅐ' : vowel) + coda
    }).join()
    for (const { id, words: [first, second] } of seed.hvpt.pairs) expect(merged(first), id).not.toBe(merged(second))
  })

  it('never counts with a bare number, never adds 들 to a count, and never teaches 당신 as an answer', () => {
    const answers = [...seed.patterns, ...seed.foundations].flatMap(({ drills }) =>
      drills.flatMap((drill) => ('acceptedVariants' in drill ? drill.acceptedVariants.flat() : [])),
    )
    expect(answers.filter((answer) => answer.includes('당신') || /(명|잔|권|개|마리)들/.test(answer))).toEqual([])
    const said = [...exchangeSources.flatMap(({ call, reply }) => [call, reply]), ...lexiconSources.map(({ example }) => example)]
    expect(said.filter((text) => /당신|수고하세요/.test(text))).toEqual([])
    // Each number of the lexicon comes with what it counts.
    for (const { text, trap } of lexiconSources) if (trap === 'counter') expect(text).toMatch(/^\S+ \S+$/)
  })

  it('leaves out one block that has two rivals or more, and never a space', () => {
    for (const entry of lexiconSources) {
      const { slots, rivals } = blockSlots(entry)
      expect([...slots].filter((sign) => sign === '_'), entry.text).toHaveLength(1)
      expect([...slots].filter((sign) => sign === ' ').length).toBe([...entry.text].filter((sign) => sign === ' ').length)
      expect(rivals.length, entry.text).toBeGreaterThanOrEqual(2)
      expect(rivals).not.toContain([...entry.text][[...slots].indexOf('_')])
    }
  })

  it('counts syllables, without spaces and punctuation', () => {
    expect(countCharacters('커피 두 잔, 주세요!')).toBe(7)
    expect(pack).toMatchObject({ readingSpeedUnit: 'cpm', spacingAid: 'none', scriptPolicy: 'native_only' })
  })
})
