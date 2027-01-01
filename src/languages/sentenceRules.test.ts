import { describe, expect, it } from 'vitest'
import type { PhraseChunk } from '../engine/types'
import { sentenceProblems } from './checkPack'

const phrase = (text: string, endsSentence?: boolean): PhraseChunk => ({
  text, endsSentence, glossL1: '', prosodyMarkup: text, startMs: 0, endMs: 1, unitIds: [],
})
const THAI = { sentenceRules: { boundaries: 'marked' } } as const
const job = (...endsSentence: boolean[]) => ({ path: 'passages/a', endsSentence })

describe('the check of how a pack ends its sentences', () => {
  it('accepts marked sentences with a space between them', () => {
    expect(sentenceProblems([phrase('ก '), phrase('ข ', true), phrase('ค', true)], THAI, job(false, true, true))).toEqual([])
  })

  it('finds a story without ends, a missing space and a job that disagrees', () => {
    expect(sentenceProblems([phrase('ก '), phrase('ข')], THAI, job(false, false))).toHaveLength(2)
    expect(sentenceProblems([phrase('ก', true), phrase('ข', true)], THAI, job(true, true))).toEqual([
      'needs a space at the end of the sentence "ก"',
    ])
    expect(sentenceProblems([phrase('ก ', true), phrase('ข', true)], THAI, { path: 'a' })).toHaveLength(1)
  })

  it('finds marks that a pack with punctuation would ignore', () => {
    expect(sentenceProblems([phrase('a.', true), phrase('b.')], {})).toHaveLength(1)
  })
})
