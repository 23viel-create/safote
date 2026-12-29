import { describe, expect, it } from 'vitest'
import { makeUnit } from './testFixtures'
import {
  SCRIPT_RECALLS_FOR_CUTOFF,
  isReadable,
  markRoot,
  phraseScriptPhase,
  recallModeOf,
  recordScriptRecall,
  scriptPhaseOf,
  scriptView,
} from './transliteration'
import type { LexicalUnit, ScriptSymbol } from './types'

const FADE = 'audio_first_transliteration_fade'
const hit = (unit: LexicalUnit, mode: 'audio' | 'script', isCorrect = true) =>
  recordScriptRecall(FADE, unit, { mode, isCorrect })
const heard = () => hit(makeUnit(), 'audio')

describe('the three phases', () => {
  it('go from transliteration to script to a permanent cutoff', () => {
    const met = makeUnit({ stage: 'target_i_plus_1' })
    expect(scriptPhaseOf(FADE, met)).toBe('transliteration')
    // Meeting a word, or answering before it is known, does not bring in its script.
    expect(hit(met, 'audio')).toBe(met)

    let unit = heard()
    expect(unit.nativeScriptRecalls).toBe(0)
    expect(scriptPhaseOf(FADE, unit)).toBe('native_script')

    for (let i = 1; i < SCRIPT_RECALLS_FOR_CUTOFF; i++) {
      unit = hit(unit, 'script')
      expect(scriptPhaseOf(FADE, unit)).toBe('native_script')
    }
    unit = hit(unit, 'script')
    expect(unit.nativeScriptRecalls).toBe(3)
    expect(scriptPhaseOf(FADE, unit)).toBe('locked')
  })

  it('stay locked after misses, more answers and a lapse', () => {
    const locked = makeUnit({ nativeScriptRecalls: 3 })
    expect(hit(locked, 'script', false)).toBe(locked)
    expect(hit(locked, 'script')).toBe(locked)
    expect(hit(locked, 'audio')).toBe(locked)
    expect(scriptPhaseOf(FADE, makeUnit({ nativeScriptRecalls: 3, stage: 'declarative' }))).toBe('locked')
  })

  it('count only correct recalls from the script itself', () => {
    const unit = heard()
    expect(hit(unit, 'audio')).toBe(unit)
    expect(hit(unit, 'script', false)).toBe(unit)
  })

  it('do not exist where the script is known from the start', () => {
    const unit = makeUnit()
    expect(scriptPhaseOf('native_only', unit)).toBe('locked')
    expect(recordScriptRecall('native_only', unit, { mode: 'script', isCorrect: true })).toBe(unit)
    for (const moment of ['intro', 'recall', 'reveal'] as const) {
      expect(scriptView('native_only', 'locked', moment)).toEqual({
        showsScript: true,
        transliteration: 'none',
        highlightsRoot: false,
      })
    }
  })
})

describe('what is in view', () => {
  it.each(['transliteration', 'native_script', 'locked'] as const)(
    'hides the transliteration and the root during recall (%s)',
    (phase) => {
      expect(scriptView(FADE, phase, 'recall')).toMatchObject({
        transliteration: 'none',
        highlightsRoot: false,
      })
    },
  )

  it('shows, then offers, then locks the transliteration', () => {
    expect(scriptView(FADE, 'transliteration', 'intro')).toEqual({
      showsScript: false,
      transliteration: 'shown',
      highlightsRoot: false,
    })
    expect(scriptView(FADE, 'native_script', 'reveal')).toEqual({
      showsScript: true,
      transliteration: 'offered',
      highlightsRoot: true,
    })
    expect(scriptView(FADE, 'locked', 'reveal').transliteration).toBe('locked')
  })

  it('follows the least known word of a phrase', () => {
    const [none, open, locked] = [{}, { nativeScriptRecalls: 1 }, { nativeScriptRecalls: 3 }]
    expect(phraseScriptPhase(FADE, [])).toBe('transliteration')
    expect(phraseScriptPhase(FADE, [none, none])).toBe('transliteration')
    expect(phraseScriptPhase(FADE, [none, locked])).toBe('native_script')
    expect(phraseScriptPhase(FADE, [open, locked])).toBe('native_script')
    expect(phraseScriptPhase(FADE, [locked, locked])).toBe('locked')
    expect(phraseScriptPhase('native_only', [])).toBe('locked')
  })
})

describe('testing from the script', () => {
  const symbol = (id: string, glyph: string, variants?: string[]) =>
    ({ id, glyph, variants }) as unknown as ScriptSymbol
  const script = { symbols: [symbol('ba', 'ب'), symbol('alif', 'ا', ['أ'])] }
  const known = (...ids: string[]) => ids.map((id) => ({ id, status: 'introduced' as const }))

  it('waits until every letter was met, in any of its spellings', () => {
    expect(isReadable('أب', script, known('ba'))).toBe(false)
    expect(isReadable('أبّ!', script, known('ba', 'alif'))).toBe(true)
    expect(isReadable('ب', script, [{ id: 'ba', status: 'unseen' }])).toBe(false)
    expect(isReadable('بت', script, known('ba', 'alif'))).toBe(false)
  })

  it('waits until the word is known by ear', () => {
    const letters = known('ba', 'alif')
    expect(recallModeOf(FADE, makeUnit({ text: 'باب' }), script, letters)).toBe('audio')
    const unit = makeUnit({ text: 'باب', nativeScriptRecalls: 0 })
    expect(recallModeOf(FADE, unit, script, letters)).toBe('script')
    expect(recallModeOf(FADE, unit, script, [])).toBe('audio')
    expect(recallModeOf('native_only', makeUnit(), script, [])).toBe('script')
  })
})

describe('markRoot', () => {
  const roots = (word: string, letters: string[]) =>
    markRoot(word, letters).flatMap(({ text, isRoot }) => (isRoot ? text : []))

  it('finds the root in order, around prefixes and long vowels', () => {
    expect(markRoot('مكتب', ['ك', 'ت', 'ب'])).toEqual([
      { text: 'م', isRoot: false },
      { text: 'كتب', isRoot: true },
    ])
    expect(roots('كتاب', ['ك', 'ت', 'ب'])).toEqual(['كت', 'ب'])
  })

  it('keeps marks with their letter, and the word whole', () => {
    expect(roots('سكّر', ['س', 'ك', 'ر'])).toEqual(['سكّر'])
    for (const word of ['سكّر', 'مكتب', 'بيت']) {
      expect(markRoot(word, ['ك', 'ب']).map(({ text }) => text).join('')).toBe(word)
    }
  })

  it('passes over a weak letter, and marks nothing without a root', () => {
    expect(roots('قال', ['ق', 'و', 'ل'])).toEqual(['ق', 'ل'])
    expect(markRoot('بيت')).toEqual([{ text: 'بيت', isRoot: false }])
  })
})
