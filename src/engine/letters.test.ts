import { describe, expect, it } from 'vitest'
import {
  type LetterDrill,
  basicSymbolIds,
  buildLetterCheck,
  buildLetterPracticeQueue,
  createLetterProgress,
  letterMasteryRatio,
  markLetterIntroduced,
  markLettersTestedOut,
  parseMarkedWord,
  recordLetterAttempt,
} from './letters'
import { computeProgressionSnapshot } from './levels'
import { START, daysAfterStart } from './testFixtures'
import { TEST_PACK, TEST_SCRIPT } from './testPack'
import type { LanguagePack, LetterProgress } from './types'

const NOW = daysAfterStart(1)
const PAIR = 'xx-yy'
const fresh = (id: string) => createLetterProgress(id, PAIR, START)
const introduced = (id: string) => markLetterIntroduced(fresh(id), START)
const answered = (progress: LetterProgress, ...outcomes: boolean[]) =>
  outcomes.reduce((current, isCorrect) => recordLetterAttempt(current, isCorrect, NOW), progress)
const mastered = (id: string) => answered(introduced(id), true, true, true, true)
/** Deterministic, and different for every call. */
const seeded = (seed = 7) => () => (seed = (seed * 16807) % 2147483647) / 2147483647
const queue = (progress: LetterProgress[], options = {}) =>
  buildLetterPracticeQueue(TEST_SCRIPT, progress, { random: seeded(), ...options })
const kinds = (drills: LetterDrill[]) => drills.map(({ kind }) => kind)

describe('transitions', () => {
  it('introduces a symbol once, without counting an answer', () => {
    const progress = introduced('b')
    expect(progress).toMatchObject({ status: 'introduced', attempts: 0, recentOutcomes: [] })
    expect(markLetterIntroduced(progress, NOW)).toBe(progress)
  })

  it('refuses answers before the introduction', () => {
    expect(() => recordLetterAttempt(fresh('b'), true, NOW)).toThrow(/Errorless Intro/)
  })

  it('masters a symbol only with enough answers and enough of them right', () => {
    expect(answered(introduced('b'), true, true, true).status).toBe('introduced')
    expect(mastered('b')).toMatchObject({ status: 'mastered', attempts: 4, correctCount: 4 })
    expect(answered(introduced('b'), true, true, true, false).status).toBe('introduced')
    // Four of the latest five.
    expect(answered(introduced('b'), true, true, true, false, true).status).toBe('mastered')
    // Early mistakes do not follow the learner around.
    expect(answered(introduced('b'), false, false, false, true, true, true, true).status).toBe('mastered')
  })

  it('never takes mastery back', () => {
    expect(answered(mastered('b'), false, false, false, false)).toMatchObject({
      status: 'mastered',
      attempts: 8,
      correctCount: 4,
    })
  })

  it('tests out whatever is not done yet, and leaves the rest as it is', () => {
    const progress = [mastered('b'), answered(introduced('d'), false)]
    const changed = markLettersTestedOut(['b', 'd', 'c'], progress, PAIR, NOW)
    expect(changed.map(({ id, status }) => [id, status])).toEqual([
      ['d', 'tested_out'],
      ['c', 'tested_out'],
    ])
    // Practice stays on record, and later answers do not change the status.
    expect(changed[0]!.attempts).toBe(1)
    expect(answered(changed[1]!, false, false).status).toBe('tested_out')
    expect(markLettersTestedOut(['c', 'd'], changed, PAIR, NOW)).toEqual([])
  })

  it('fills a tile completely only when the symbol is done', () => {
    expect(letterMasteryRatio(undefined)).toBe(0)
    expect(letterMasteryRatio(introduced('b'))).toBe(0)
    expect(letterMasteryRatio(answered(introduced('b'), true, true))).toBe(0.5)
    expect(letterMasteryRatio(answered(introduced('b'), true, true, true, false))).toBe(0.75)
    expect(letterMasteryRatio(mastered('b'))).toBe(1)
  })
})

describe('parseMarkedWord', () => {
  it('finds the symbol in the word', () => {
    expect(parseMarkedWord('ri[c]e')).toEqual({ before: 'ri', symbol: 'c', after: 'e' })
    expect(() => parseMarkedWord('rice')).toThrow()
  })
})

describe('practice queue', () => {
  it('introduces new symbols before any drill, a few at a time', () => {
    const drills = queue([], { groupId: 'basic' })
    expect(drills).toHaveLength(12)
    expect(kinds(drills).slice(0, 4)).toEqual(Array(4).fill('letter_intro'))
    expect(kinds(drills).slice(4)).not.toContain('letter_intro')
    expect([...new Set(drills.map(({ symbolId }) => symbolId))]).toEqual(['b', 'd', 'c', 'p'])
  })

  it('starts with what is weakest, then what is new, and comes back to old ones last', () => {
    const progress = [mastered('b'), answered(introduced('m'), true, true), answered(introduced('q'), false)]
    const order = [...new Set(queue(progress, { groupId: 'basic' }).map(({ symbolId }) => symbolId))]
    // New ones are introduced first; the weak ones open the drills.
    expect(order).toEqual(['d', 'c', 'q', 'm'])
    const drills = queue(progress, { groupId: 'basic' }).filter(({ kind }) => kind !== 'letter_intro')
    expect(drills[0]!.symbolId).toBe('q')
  })

  it('offers easily confused symbols first', () => {
    for (const drill of queue([introduced('b')], { symbolId: 'b', limit: 12 })) {
      if (drill.kind !== 'sound_to_letter' && drill.kind !== 'case_form_match') continue
      const ids = drill.options.map(({ symbolId }) => symbolId)
      expect(ids).toHaveLength(4)
      expect(ids).toEqual(expect.arrayContaining(['b', 'd', 'p']))
      expect(new Set(drill.options.map(({ glyph }) => glyph)).size).toBe(4)
      expect(drill.options[drill.answer]!.symbolId).toBe('b')
    }
  })

  it('counts confusion in both directions', () => {
    const [drill] = queue([introduced('d')], { symbolId: 'd', limit: 1 })
    expect(drill!.kind === 'sound_to_letter' && drill!.options.map((o) => o.symbolId)).toContain('b')
  })

  it('never offers a symbol that would be just as right', () => {
    for (let seed = 1; seed < 20; seed++) {
      const [drill] = queue([introduced('m')], { symbolId: 'm', limit: 1, random: seeded(seed) })
      expect(drill!.kind === 'sound_to_letter' && drill!.options.map((o) => o.symbolId)).not.toContain('p')
    }
  })

  it('hides the symbol of the word that is heard, and goes through all its sounds', () => {
    const heard = queue([introduced('c')], { symbolId: 'c', limit: 12 }).flatMap((drill) =>
      drill.kind === 'sound_to_letter' ? [drill] : [],
    )
    expect(heard.map(({ audioUrl }) => audioUrl)).toEqual(['/[c]at', '/[c]ity', '/[c]up', '/ri[c]e'])
    for (const { word, options, answer } of heard) expect(options[answer]!.glyph).toBe(word.symbol)
  })

  it('asks which sound it is only where there is more than one', () => {
    expect(kinds(queue([introduced('b')], { symbolId: 'b' }))).not.toContain('letter_role_spot')
    const spots = queue([introduced('c')], { symbolId: 'c', limit: 6 }).flatMap((drill) =>
      drill.kind === 'letter_role_spot' ? [drill] : [],
    )
    expect(spots.map(({ roleOptions, answer }) => [roleOptions, answer])).toEqual([
      [[0, 1], 0],
      [[0, 1], 1],
    ])
  })

  it('matches forms both ways, including forms by position', () => {
    const shown = queue([introduced('q')], { symbolId: 'q', limit: 12 }).flatMap((drill) =>
      drill.kind === 'case_form_match' ? [[drill.shown, drill.options[drill.answer]!.glyph]] : [],
    )
    expect(shown).toEqual([
      ['Q', 'q'],
      ['q', 'Q'],
      ['Q', 'q-m'],
      ['q-m', 'Q'],
      ['Q', 'q-e'],
      ['q-e', 'Q'],
    ])
  })

  it('has no form matching in a group without a prompt for it', () => {
    expect(new Set(kinds(queue([introduced('sh')], { groupId: 'pairs' })))).toEqual(
      new Set(['sound_to_letter']),
    )
  })

  it('stays within the limit and handles an empty selection', () => {
    expect(queue([], { limit: 5 })).toHaveLength(5)
    expect(queue([], { groupId: 'missing' })).toEqual([])
  })
})

describe('check', () => {
  it('draws different symbols, and only by ear', () => {
    const drills = buildLetterCheck(TEST_SCRIPT, 5, seeded())
    expect(new Set(drills.map(({ symbolId }) => symbolId)).size).toBe(5)
    expect(new Set(kinds(drills))).toEqual(new Set(['sound_to_letter']))
  })
})

describe('contribution to the letters track', () => {
  const pack: LanguagePack = {
    ...TEST_PACK,
    tracks: TEST_PACK.tracks.map((track) =>
      track.id === 'letters_sounds'
        ? { ...track, levelSources: [...track.levelSources, { kind: 'letters', levelsPerItem: 0.5 }] }
        : track,
    ),
  }
  const levelWith = (letters: LetterProgress[]) =>
    computeProgressionSnapshot({
      pack,
      foundationCards: [],
      foundations: [],
      letters,
      assessment: null,
      hvptStats: { weak: { attempts: 20, correct: 20 } },
      units: [],
      patterns: [],
      passages: [],
      sessions: [],
      probes: [],
      now: NOW,
    }).tracks.find(({ id }) => id === 'letters_sounds')!

  it('adds up with sounds, and counts mastered and tested-out symbols alike', () => {
    expect(levelWith([]).score).toBe(1)
    expect(levelWith([introduced('b')]).score).toBe(1)
    const both = [mastered('b'), ...markLettersTestedOut(['c', 'd'], [], PAIR, NOW)]
    expect(levelWith(both)).toMatchObject({ score: 2.5, currentLevel: 2 })
  })

  it('never falls after wrong answers', () => {
    const before = levelWith([mastered('b'), mastered('d')])
    const after = levelWith([answered(mastered('b'), false, false, false), mastered('d')])
    expect(after.score).toBe(before.score)
  })

  it('ignores other pairs and unknown symbols', () => {
    const foreign = markLettersTestedOut(basicSymbolIds(TEST_SCRIPT), [], 'xx-zz', NOW)
    expect(levelWith([...foreign, ...markLettersTestedOut(['zz'], [], PAIR, NOW)]).score).toBe(1)
  })
})

describe('letters shaped by their position', () => {
  const form = (labelL1: string, glyph: string) => ({ labelL1, glyph })
  const [first] = TEST_SCRIPT.symbols
  const letter = (id: string, order: number) => ({
    ...first!,
    id,
    order,
    glyph: id,
    secondaryGlyph: undefined,
    confusableWith: [],
    forms: [form('alone', id), form('start', `${id}-`), form('end', `-${id}`)],
  })
  const script = { ...TEST_SCRIPT, symbols: ['p', 'q', 'r'].map(letter) }

  it('matches the letter alone with a connected form, among the same form of others', () => {
    const progress = script.symbols.map(({ id }) => introduced(id))
    const drills = Array.from({ length: 10 }, (_, i) =>
      buildLetterPracticeQueue(script, progress, { random: seeded(i + 1) }),
    )
      .flat()
      .filter((drill) => drill.kind === 'case_form_match')
    expect(drills.length).toBeGreaterThan(0)
    for (const { symbolId, shown, options, answer } of drills) {
      const { forms } = script.symbols.find(({ id }) => id === symbolId)!
      const glyphs: string[] = forms.map(({ glyph }) => glyph)
      expect(glyphs).toContain(shown)
      expect(glyphs).toContain(options[answer]!.glyph)
      expect(options[answer]!.glyph).not.toBe(shown)
      const shape = ({ glyph }: { glyph: string }) => glyph.replace(/\w/, '?')
      expect(new Set(options.map(shape)).size).toBe(1)
    }
  })
})

describe('letters that change their shape in italics', () => {
  const [first] = TEST_SCRIPT.symbols
  const letter = (id: string, order: number, isTrap: boolean) => ({
    ...first!,
    id,
    order,
    glyph: id.toUpperCase(),
    secondaryGlyph: id,
    confusableWith: [],
    forms: [
      { labelL1: 'capital', glyph: id.toUpperCase() },
      { labelL1: 'small', glyph: id },
      { labelL1: 'italic', glyph: id, isItalic: true, isTrap },
    ],
  })
  const symbols = ['p', 'q', 'r', 's'].map((id, i) => letter(id, i, id < 'r'))
  const script = { ...TEST_SCRIPT, symbols }
  const matches = Array.from({ length: 12 }, (_, i) =>
    buildLetterPracticeQueue(script, symbols.map(({ id }) => introduced(id)), { random: seeded(i + 1) }),
  )
    .flat()
    .filter((drill) => drill.kind === 'case_form_match')
  const isItalicMatch = ({ isShownItalic, options }: (typeof matches)[number]) =>
    Boolean(isShownItalic) || options.some(({ isItalic }) => isItalic)

  it('matches print with italics for the traps only', () => {
    const italic = matches.filter(isItalicMatch)
    expect(new Set(italic.map(({ symbolId }) => symbolId))).toEqual(new Set(['p', 'q']))
    for (const { isShownItalic, options } of italic) {
      // One side is upright and the other is not, or the answer would be a copy of the question.
      for (const { isItalic } of options) expect(Boolean(isItalic)).toBe(!isShownItalic)
    }
  })

  it('goes on matching capitals with small letters for the others', () => {
    const upright = matches.filter((drill) => !isItalicMatch(drill))
    expect(upright.some(({ symbolId }) => symbolId === 'r' || symbolId === 's')).toBe(true)
    for (const { shown, options, answer } of upright) {
      expect(options[answer]!.glyph).not.toBe(shown)
      expect(options[answer]!.glyph.toLowerCase()).toBe(shown.toLowerCase())
    }
  })
})

describe('look-alikes of one word', () => {
  it('come before the forms of other symbols, and keep one right answer', () => {
    const [symbol, ...others] = TEST_SCRIPT.symbols
    const rivals = ['1', '2', '3']
    const withRivals = { ...symbol!, roles: symbol!.roles.map((role) => ({ ...role, moreWords: [], rivals })) }
    const script = { ...TEST_SCRIPT, symbols: [withRivals, ...others] }
    const drills = buildLetterPracticeQueue(script, [introduced(symbol!.id)], { random: seeded() })
    const choices = drills.flatMap((drill) => (drill.kind === 'sound_to_letter' && drill.symbolId === symbol!.id ? [drill] : []))
    expect(choices.length).toBeGreaterThan(0)
    for (const { options, answer, word } of choices) {
      expect(options[answer]!.glyph).toBe(word.symbol)
      expect(options.map(({ glyph }) => glyph).sort()).toEqual([...rivals, word.symbol].sort())
    }
  })
})
