import { describe, expect, it } from 'vitest'
import { findRelatedFoundationId } from '../../engine/foundations'
import { splitSentences } from '../../engine/prosody'
import { getLanguagePack, getSeedPack } from '../allPacks'
import { countSigns, tokenizeThai } from './segmenter'
import { audioJobs } from './seed/audioJobs'
import { foundationSources } from './seed/foundationSources'
import { lexiconSources } from './seed/lexiconSources'
import { passageSources } from './seed/passageSources'
import { exchangeSources, patternSources, teachingOrder } from './seed/patternSources'
import { probeSources } from './seed/probeSources'
import { markBeats } from './seed/prosody'
import { heardIn, print, voiced } from './seed/thaiText'
import { wordTable } from './seed/wordTable'
import { heardWord, parseSyllable, slugOf, syllablesOf } from './sounds'

/** Only what is special about Thai. `packContract.test.ts` holds it to the shared rules. */

const pack = getLanguagePack('he-th')
const seed = getSeedPack('he-th')
const { symbols, groups } = pack.scriptSystem
const sentences = [
  ...passageSources.flatMap(({ text, title }) => [title, ...text.trim().split('\n').filter(Boolean).map((line) => line.split(' | ')[0]!)]),
  ...probeSources.flatMap(({ paragraphs, title }) => [title, ...paragraphs]),
  ...lexiconSources.map(({ example }) => example),
  ...exchangeSources.flatMap(({ call, reply }) => [call, reply]),
  ...patternSources.flatMap(({ intro, imitations }) => [intro.chunks.join(' '), ...imitations.map(({ sentence }) => sentence)]),
]

describe('tone, length and class', () => {
  it.each([
    ['คา', 'mid'], ['ข่า', 'low'], ['ค่า', 'falling'], ['ค้า', 'high'], ['ขา', 'rising'],
    ['มา', 'mid'], ['หมา', 'rising'], ['ม้า', 'high'], ['ใกล้', 'falling'], ['ไกล', 'mid'],
    ['พัก', 'high'], ['ภาค', 'falling'], ['หก', 'low'], ['เด็ก', 'low'], ['ค่ะ', 'falling'], ['คะ', 'high'],
    ['อยู่', 'low'], ['อยาก', 'low'], ['โต๊ะ', 'high'], ['ตั๋ว', 'rising'],
  ])('%s is %s', (syllable, tone) => {
    expect(parseSyllable(syllable).tone).toBe(tone)
  })

  it('tell short vowels from long ones, also where the spelling hides it', () => {
    const lengths = (word: string) => syllablesOf(wordTable.get(word)!.reading).map(({ isLong }) => isLong)
    expect(['เขา', 'ขาว', 'ปัน', 'ปาน', 'ดับ', 'ดาบ'].flatMap(lengths)).toEqual([false, true, false, true, false, true])
    expect(['น้ำ', 'เก้า', 'ต้อง', 'เงิน'].flatMap(lengths)).toEqual([true, true, false, false])
  })

  it('read a vowel that jumps over a syllable', () => {
    expect(syllablesOf(wordTable.get('แมลง')!.reading).map(({ vowel }) => vowel)).toEqual(['a', 'x'])
  })

  it('mark the breath that Hebrew does not hear', () => {
    const sound = (word: string) => heardWord({ surface: word, reading: word }).soundL1!.normalize()
    expect([sound('ไก่'), sound('ไข่')]).toEqual(['קַי', 'קהַי'])
    expect([sound('ตำ'), sound('ทำ'), sound('ดำ')]).toEqual(['טַם', 'טהַם', 'דַם'])
    expect(sound('งาน')).toBe('נגַאן')
  })
})

describe('a page without spaces', () => {
  it('comes apart into the words of its source', () => {
    const marks = /[“”[\]_…?!,]/g
    for (const source of sentences) {
      const words = source.split(/ +/).map((word) => word.split('=')[0]!.replace(marks, '')).filter((word) => word && word !== '/')
      expect(tokenizeThai(print(source)), source).toEqual(words)
    }
  })

  it('keeps an unknown word whole, and numbers too', () => {
    expect(tokenizeThai('ผมไปฮานอย 8:30')).toEqual(['ผม', 'ไป', 'ฮานอย', '8:30'])
  })

  it('has a space only where a reader breathes, and after every clause', () => {
    for (const { id, phrases } of seed.passages) {
      expect(phrases.at(-1)!.endsSentence, id).toBe(true)
      for (const { text } of phrases.slice(0, -1)) expect(text, id).toMatch(/\S $/)
      expect(phrases.at(-1)!.text, id).toMatch(/\S$/)
      expect(splitSentences(phrases, pack.sentenceRules).length, id).toBe(phrases.filter(({ endsSentence }) => endsSentence).length)
    }
  })

  it('is measured in all its signs', () => {
    expect(countSigns('ที่นี่ “ดี”')).toBe(8)
  })

  it('has one beat in each breath, and never on a light word when there is another', () => {
    expect(markBeats('สวัสดีครับ ห้องน้ำอยู่ที่ไหน')).toBe('สวัส*ดี*ครับ ห้องน้ำอยู่ที่*ไหน*')
  })
})

describe('what is written and what is said', () => {
  it('come from one source', () => {
    const source = 'เอา ถุง ไหม / ขอบคุณ ครับ=คับ'
    expect(print(source)).toBe('เอาถุงไหม ขอบคุณครับ')
    expect(voiced(source)).toBe('เอาถุงมั้ย ขอบคุณคับ')
    expect(heardIn(source)).toMatchObject({ standard: 'เอาถุงไหม ขอบคุณครับ', spoken: 'เอาถุงมั้ย ขอบคุณคับ' })
  })
})

describe('content', () => {
  it('has no Latin letters anywhere', () => {
    const shown = [
      ...sentences,
      ...wordTable.keys(),
      ...[...wordTable.values()].map(({ glossL1 }) => glossL1),
      ...lexiconSources.flatMap(({ text, tipL1, heard }) => [text, tipL1, JSON.stringify(Object.values(heard))]),
      ...foundationSources.flatMap(({ titleL1, summaryL1, hebrewContrastL1, explanationBlocks, drills }) => [
        titleL1, summaryL1, hebrewContrastL1,
        ...explanationBlocks.flatMap(({ ruleL1, examples }) => [ruleL1, ...examples.flatMap(({ target, glossL1 }) => [target, glossL1])]),
        ...drills.map((drill) => JSON.stringify(Object.values(drill).filter((value) => value !== drill.type))),
      ]),
      ...symbols.flatMap(({ glyph, nameL1, hebrewContrastL1 }) => [glyph, nameL1, hebrewContrastL1]),
      ...seed.passages.map(({ speakingPromptL1 }) => speakingPromptL1),
      ...pack.stages.flatMap(({ titleL1, summaryL1 }) => [titleL1, summaryL1]),
    ]
    for (const text of shown) expect(text).not.toMatch(/[A-Za-z]/)
  })

  it('never puts the falling ending of women after the softener', () => {
    for (const source of sentences) expect(print(source)).not.toMatch(/นะค่ะ|ไหมค่ะ|สิค่ะ/)
  })

  it('lets men and women speak for themselves', () => {
    for (const { path, text, speakerId } of [...audioJobs.words, ...audioJobs.patterns, ...audioJobs.foundations, ...audioJobs.hvpt]) {
      if (/ครับ|คับ/.test(text)) expect(speakerId, path).toMatch(/^th-m/)
      if (/ค่ะ|คะ/.test(text)) expect(speakerId, path).toMatch(/^th-f/)
    }
  })

  it('names clips by what they sound like', () => {
    expect(slugOf('คา')).not.toBe(slugOf('ขา'))
    expect(slugOf('ไท')).toBe(slugOf('ไทย'))
  })

  it('has 40 letters in four groups', () => {
    expect(symbols).toHaveLength(40)
    expect(groups).toHaveLength(4)
  })

  it('has a card for every trap and every pattern', () => {
    expect(seed.foundations).toHaveLength(14)
    const tags = new Set(seed.foundations.flatMap(({ relatedTags }) => relatedTags))
    for (const tag of pack.trapTags) expect(tags, tag).toContain(`trap:${tag}`)
    for (const { id } of seed.patterns) expect(tags, id).toContain(`pattern:${id}`)
    expect([...teachingOrder].sort()).toEqual([...patternSources, ...exchangeSources].map(({ id }) => id).sort())
    expect(findRelatedFoundationId({ kind: 'sound', contrastId: 'particle-kha' }, seed.foundations)).toBe('polite-particles')
  })

  it('has stories of 150 to 230 syllables', () => {
    for (const { id, phrases } of seed.passages) {
      const words = phrases.flatMap(({ tokens }) => tokens!.flatMap(({ surface }) => wordTable.get(surface) ?? []))
      const count = words.flatMap(({ reading }) => syllablesOf(reading)).length
      expect(count, id).toBeGreaterThanOrEqual(150)
      expect(count, id).toBeLessThanOrEqual(230)
    }
  })
})
