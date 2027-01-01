import { describe, expect, it } from 'vitest'
import { findRelatedFoundationId } from '../../engine/foundations'
import { splitSentences } from '../../engine/prosody'
import { getLanguagePack, getSeedPack } from '../allPacks'
import { explainWord, soundNote } from './explain'
import { audioJobs } from './seed/audioJobs'
import { lexiconSources } from './seed/lexiconSources'
import { markBeats } from './seed/prosody'
import { heardIn, voiced, written } from './seed/spokenText'
import { soundOf } from './sounds'
import { hasAccent, syllablesOf } from './syllables'

/** Only what is special about Greek. `packContract.test.ts` holds it to the shared rules. */

const pack = getLanguagePack('he-el')
const seed = getSeedPack('he-el')
const { symbols, groups } = pack.scriptSystem

const greekTexts = [
  ...lexiconSources.flatMap(({ text, example }) => [text, example]),
  ...seed.passages.flatMap(({ title, phrases }) => [title, ...phrases.map(({ text }) => text)]),
  ...seed.probePassages.flatMap(({ title, paragraphs }) => [title, ...paragraphs]),
  ...seed.patterns.flatMap(({ intro, imitations, exchange }) => [
    ...intro.chunks,
    ...imitations.map(({ sentence }) => sentence),
    ...(exchange ? [exchange.call, exchange.reply] : []),
  ]),
  ...seed.hvpt.pairs.flatMap(({ words }) => words),
]

describe('words of a text', () => {
  it('keep an apostrophe, and amounts and times stay whole', () => {
    expect(pack.tokenize("Μου 'πε: «Τι κάν'ς;» στις 8:30, 1.500,50 ευρώ")).toEqual([
      'Μου', "'πε", 'Τι', "κάν'ς", 'στις', '8:30', '1.500,50', 'ευρώ',
    ])
  })

  it('lead to their dictionary form, without guesses for short ones', () => {
    const lemmas = (text: string) => pack.tokenize(text).map((token) => pack.lemmatize(token))
    expect(lemmas('Θέλουμε ντομάτες')).toEqual(['θέλω', 'ντομάτα'])
    expect(lemmas("Μου 'πε")).toEqual(['μου', 'λέω'])
    expect(lemmas('το αυτοκίνητό μου')).toEqual(['ο', 'αυτοκίνητο', 'μου'])
    expect(lemmas('πότε ποτέ')).toEqual(['πότε', 'ποτέ'])
  })
})

describe('spelling', () => {
  it('has one accent on every word of two syllables and more, in NFC', () => {
    const bare = new Set<string>()
    for (const text of greekTexts) {
      expect(text, text).toBe(text.normalize('NFC'))
      // The Greek question mark looks the same and is another character.
      expect(text, text).not.toMatch(/[\u037e\u0387\u1f00-\u1fff+[\]{}]/)
      for (const word of text.match(/\p{Script=Greek}+/gu) ?? []) {
        if (syllablesOf(word).length > 1 && !hasAccent(word)) bare.add(word)
        if (/σ$/u.test(word) || /ς./u.test(word)) bare.add(word)
      }
    }
    expect([...bare]).toEqual([])
  })

  it('never teaches a noun without its article', () => {
    const nouns = ['καφές', 'σπίτι', 'θάλασσα', 'εισιτήριο', 'φιλοξενία', 'Δευτέρα', 'αυτοκίνητο']
    for (const noun of nouns) {
      expect(lexiconSources.some(({ text }) => text === noun), noun).toBe(false)
      expect(lexiconSources.some(({ text }) => new RegExp(`^(?:ο|η|το) ${noun}$`, 'u').test(text)), noun).toBe(true)
    }
  })

  it('gives a second accent only before a little word', () => {
    for (const text of greekTexts) {
      for (const [, next] of text.matchAll(/\p{L}*[άέήίόύώ]\p{L}*[άέήίόύώ]\p{L}*(?: (\p{L}+))?/gu)) {
        expect(['μου', 'σου', 'μας', 'σας', 'του', 'της', 'τους', 'με', 'την', 'το'], text).toContain(next)
      }
    }
  })
})

describe('sounds', () => {
  it.each([
    ['θέλω', 'תֶ֫׳-לוֹ'], ['δέκα', 'דֶ֫׳-קָה'], ['γάλα', 'רָ֫׳א-לָה'], ['γέρος', 'יֶ֫-רוֹס'], ['χέρι', 'חְיֶ֫-רִי'], ['χαρά', 'חַא-רָ֫ה'],
    ['αύριο', 'אַ֫ב-רִי-אוֹ'], ['αυτός', 'אַפ-ט֫וֹס'], ['ευχαριστώ', 'אֶפ-חַא-רִיס-ט֫וֹ'], ['ευρώ', 'אֶב-ר֫וֹ'],
    ['μπίρα', 'בִּ֫י-רָה'], ['ντομάτα', 'דוֹ-מָ֫א-טָה'], ['πέντε', 'פֶּ֫נ-דֶה'], ['παιδί', 'פֶּ-דִ֫׳י'], ['μαϊμού', 'מַי-מ֫וּ'],
    ['κόσμος', 'ק֫וֹז-מוֹס'], ["μου 'πε", 'מוּ פֶּה'], ['κι εγώ', 'קִי אֶ-ר֫׳וֹ'],
    ['τον+πατέρα', 'טוֹם בַּא-טֶ֫-רָה'], ['τον πατέρα', 'טוֹן פַּא-טֶ֫-רָה'],
  ])('%s', (text, soundL1) => {
    expect(soundOf(text).normalize()).toBe(soundL1.normalize())
  })

  it('put the beat where the accent is', () => {
    expect(markBeats('Τα παιδιά είναι στη θάλασσα')).toBe('Τα παι*διά* είναι στη *θά*λασσα')
    expect(syllablesOf('άνθρωπος')).toEqual(['άν', 'θρω', 'πος'])
  })
})

describe('the listening layer', () => {
  it('shows the full form of what speech has swallowed', () => {
    expect(heardIn("Μου 'πε ότι θα 'ρθει.")).toMatchObject({ standard: 'Μου είπε ότι θα έρθει.', spoken: "Μου 'πε ότι θα 'ρθει." })
    expect(heardIn("Κι εγώ το 'χω.").standard).toBe('Και εγώ το έχω.')
    expect(heardIn('Θέλω νερό.').standard).toBeUndefined()
  })

  it('joins two words only where a source asks for it, and says that not everybody does', () => {
    expect(heardIn('Ψάχνω τον+πατέρα μου.')).toMatchObject({ standard: 'Ψάχνω τον πατέρα μου.', spoken: 'Ψάχνω τομ μπατέρα μου.' })
    expect(heardIn('τον+καφέ').noteL1).toBeTruthy()
    expect(heardIn('τον καφέ').noteL1).toBeUndefined()
    expect(written('τον+καφέ')).toBe('τον καφέ')
    expect(["τι κάν'ς;", 'τον+πατέρα', 'την+ταβέρνα'].map(voiced)).toEqual(['τι κανς;', 'τομπατέρα', 'τηνταβέρνα'])
  })
})

describe('what a tap explains', () => {
  it('names the trap of the letters', () => {
    expect(soundNote('νύχτα')).toContain('{v}')
    expect(soundNote('αυτός')).toContain('אַבְטָחָה')
    expect(soundNote('γάλα')).toContain('ר׳ גרונית')
    expect(explainWord('Νερό')!.heard).toEqual({ spoken: 'νερό', soundL1: 'נֶ-ר֫וֹ' })
  })
})

describe('content', () => {
  it('has the 36 entries that were asked for, and the twelve plain letters', () => {
    expect(groups).toHaveLength(5)
    expect(symbols.filter(({ groupId }) => groupId !== 'plain')).toHaveLength(36)
    expect(symbols.filter(({ groupId }) => groupId === 'plain')).toHaveLength(12)
    const letters = symbols.flatMap(({ secondaryGlyph }) => secondaryGlyph ?? [])
    expect(letters.sort((a, b) => a.localeCompare(b, 'el')).join('')).toBe('αβγδεζηθικλμνξοπρστυφχψω')
  })

  it('never gives an answer away by its accent', () => {
    for (const { id, roles } of symbols) {
      if (['tonos', 'dialytika'].includes(id)) continue
      const words = roles.flatMap(({ exampleWord, moreWords = [] }) => [exampleWord, ...moreWords.map(({ word }) => word)])
      for (const word of words) expect(hasAccent(/\[(.+)\]/u.exec(word)![1]!), word).toBe(false)
    }
  })

  it('has a card for every trap, and for every pattern and sound pair', () => {
    expect(seed.foundations).toHaveLength(13)
    const tags = new Set(seed.foundations.flatMap(({ relatedTags }) => relatedTags))
    for (const tag of pack.trapTags) expect(tags, tag).toContain(`trap:${tag}`)
    for (const { id } of seed.patterns) expect(tags, id).toContain(`pattern:${id}`)
    for (const { id } of symbols) expect(tags, id).toContain(`letter:${id}`)
    expect(findRelatedFoundationId({ kind: 'sound', contrastId: 'g-r' }, seed.foundations)).toBe('your-own-resh')
  })

  it('asks politely, and warns about what is only for friends', () => {
    const tip = (id: string) => Object.values(seed.catalog).find(({ text }) => text === id)!.tipL1
    expect(tip('Όχι ρε!')).toContain('עלבון')
    expect(tip('δώσε μου')).toContain('{θα ήθελα}')
    expect(tip('το χαρτί')).toContain('{το εισιτήριο}')
    for (const { exchange } of seed.patterns) expect(`${exchange?.call} ${exchange?.reply}`).not.toMatch(/Δώσε|Τι είπες|\bρε\b/u)
  })

  it('has stories of 160 to 210 words, and eight clean probes', () => {
    expect(seed.passages).toHaveLength(10)
    for (const { id, phrases } of seed.passages) {
      const count = phrases.flatMap(({ text }) => text.split(' ')).length
      expect(count, id).toBeGreaterThanOrEqual(160)
      expect(count, id).toBeLessThanOrEqual(210)
      expect(splitSentences(phrases, pack.sentenceRules).length, id).toBeGreaterThan(20)
    }
    expect(seed.probePassages).toHaveLength(8)
    expect(seed.semanticProbeItems).toHaveLength(30)
  })
})

describe('recordings', () => {
  it('give the voices accents, and no signs of ours', () => {
    expect(JSON.stringify(audioJobs)).not.toMatch(/"text":"[^"]*[+[\]{}]/)
    const said = audioJobs.hvpt.map(({ text }) => text)
    for (const word of ['πότε', 'ποτέ', 'νόμος', 'νομός', 'γέρος', 'γερός']) expect(said.filter((text) => text === word)).toHaveLength(4)
  })
})
