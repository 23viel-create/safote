import { describe, expect, it } from 'vitest'
import { getLanguagePack } from '../languages/allPacks'
import { verifyLexicalCoverage } from './verifier'

const pack = getLanguagePack('he-en')
const known = (...lemmas: string[]) => new Set(lemmas)

/** Text of `total` words of which `knownCount` are known. */
const mixedText = (knownCount: number, total: number) =>
  [...Array(knownCount).fill('house'), ...Array(total - knownCount).fill('zebra')].join(' ')

describe('he-en lemmatization in coverage', () => {
  it.each([
    ['houses', 'house'],
    ['went', 'go'],
    ['running', 'run'],
    ["don't", 'do'],
  ])('counts "%s" as known through "%s"', (form, lemma) => {
    expect(pack.lemmatize(form)).toBe(lemma)
    expect(verifyLexicalCoverage(form, known(lemma), pack, 'fluency').coverageRatio).toBe(1)
  })
})

describe('coverage bands', () => {
  it.each([
    [949, 1000, 0.949, 'too_hard'],
    [95, 100, 0.95, 'i_plus_1'],
    [979, 1000, 0.979, 'i_plus_1'],
    [98, 100, 0.98, 'fluency'],
    [100, 100, 1, 'fluency'],
  ])('%d of %d known (%d) is %s', (knownCount, total, ratio, band) => {
    const text = mixedText(knownCount, total)
    const fluency = verifyLexicalCoverage(text, known('house'), pack, 'fluency')
    const iPlusOne = verifyLexicalCoverage(text, known('house'), pack, 'i_plus_1')
    expect(fluency).toMatchObject({
      totalCountedTokens: total,
      knownTokenCount: knownCount,
      coverageRatio: ratio,
      classifiedBand: band,
      passesTargetBand: band === 'fluency',
    })
    expect(iPlusOne.passesTargetBand).toBe(band === 'i_plus_1')
  })

  it('never passes text with nothing to count', () => {
    for (const text of ['', '1 2 3']) {
      expect(verifyLexicalCoverage(text, known(), pack, 'fluency')).toMatchObject({
        totalCountedTokens: 0, coverageRatio: 0, passesTargetBand: false,
      })
    }
  })
})

describe('unknown lemmas', () => {
  it('merges inflected forms and sorts by frequency, then reading order', () => {
    const report = verifyLexicalCoverage(
      'A tiger met zebras. The zebra saw two lions, and a lion saw the zebra.',
      known('a', 'the', 'and', 'meet', 'see', 'two'),
      pack,
      'fluency',
    )
    expect(report.unknownLemmas).toEqual(['zebra', 'lion', 'tiger'])
  })
})

describe('token filtering', () => {
  it('leaves numbers out of the count', () => {
    const report = verifyLexicalCoverage('2 houses in 1999', known('house', 'in'), pack, 'fluency')
    expect(report).toMatchObject({ totalCountedTokens: 2, coverageRatio: 1 })
  })

  it('skips unknown mid-sentence names only when asked', () => {
    const lemmas = known('i', 'see', 'today')
    const text = 'I saw Miriam today.'
    expect(verifyLexicalCoverage(text, lemmas, pack, 'fluency').unknownLemmas).toEqual(['miriam'])
    expect(
      verifyLexicalCoverage(text, lemmas, pack, 'fluency', { skipProperNouns: true }),
    ).toMatchObject({ totalCountedTokens: 3, unknownLemmas: [] })
  })

  it('still counts unknown words that open a sentence or quotation', () => {
    const report = verifyLexicalCoverage(
      'Zebras run. Tigers run. I said, "Lions run."',
      known('run', 'i', 'say'),
      pack,
      'fluency',
      { skipProperNouns: true },
    )
    expect(report.unknownLemmas).toEqual(['zebra', 'tiger', 'lion'])
  })
})
