import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import { recordHvptAnswer } from '../engine/hvpt'
import type {
  DailySessionLog,
  LexicalUnit,
  ReadingPassage,
  WeeklyTransferProbe,
} from '../engine/types'
import type { StorageService } from './types'
import { createWebStorage } from './webDb'

const unit = (pairId: string, id: string, text: string): LexicalUnit => ({
  id,
  pairId,
  text,
  glossL1: 'gloss',
  introducedAtIso: null,
  fsrs: {
    difficulty: 5,
    stability: 1,
    activeStability: 1,
    lastReviewIso: '2026-01-04T08:00:00.000Z',
    reps: 1,
    lapses: 0,
  },
  recentRtMs: [],
  recentOutcomes: [true],
  meanRtMs: null,
  cvrt: null,
  stage: 'target_i_plus_1',
  firstAutomatedIso: null,
})

const passage = (pairId: string): ReadingPassage => ({
  id: 'p1',
  pairId,
  title: `passage ${pairId}`,
  unitCount: 2,
  verifiedCoverage: 0.98,
  audioUrl: '/audio/p1.mp3',
  phrases: [{ text: 'a b', glossL1: 'gloss', prosodyMarkup: 'a B', startMs: 0, endMs: 500, unitIds: ['u1'] }],
  shadowingSentenceIndices: [0],
  speakingPromptL1: 'prompt',
  speakingCues: ['cue'],
  comprehensionQuestions: [],
})

const probe = (pairId: string, weekNumber: number): WeeklyTransferProbe => ({
  pairId,
  weekNumber,
  dateIso: '2026-01-04T08:00:00.000Z',
  passageId: 'p',
  isPassageUnseen: true,
  unseenReadingSpeed: 140,
  readingSpeedUnit: 'wpm',
  comprehensionRatio: 0.85,
  semanticMeanRtMs: 800,
  semanticCvrt: 0.3,
  prunedSpeechRateSpm: 150,
  meanLengthOfRun: 5,
  midClausePausesPerMin: 8,
})

const log = (pairId: string): DailySessionLog => ({
  id: 's1',
  pairId,
  dateIso: '2026-01-04T08:00:00.000Z',
  mode: 'receptive_only',
  completedBlocks: ['reading'],
  durationSec: 300,
})

let storage: StorageService
let dbCount = 0

beforeEach(async () => {
  storage = createWebStorage(`test-db-${dbCount++}`)
  await storage.init()
})

describe('webStorage CRUD', () => {
  it('creates, reads, replaces and deletes a lexical unit', async () => {
    const original = unit('he-en', 'u1', 'house')
    await storage.lexicalUnits.put(original)
    expect(await storage.lexicalUnits.get('he-en', 'u1')).toEqual(original)

    const updated: LexicalUnit = {
      ...original,
      fsrs: { ...original.fsrs, reps: 2 },
      stage: 'declarative',
    }
    await storage.lexicalUnits.put(updated)
    expect(await storage.lexicalUnits.list('he-en')).toEqual([updated])

    await storage.lexicalUnits.delete('he-en', 'u1')
    expect(await storage.lexicalUnits.get('he-en', 'u1')).toBeUndefined()
  })

  it('writes nothing when one record of putMany is invalid', async () => {
    const invalid = { ...unit('he-en', 'u2', 'bad'), id: undefined } as unknown as LexicalUnit
    await expect(
      storage.lexicalUnits.putMany([unit('he-en', 'u1', 'house'), invalid]),
    ).rejects.toThrow()
    expect(await storage.lexicalUnits.list('he-en')).toEqual([])
  })

  it('lists probes in week order', async () => {
    await storage.probes.putMany([probe('he-en', 10), probe('he-en', 2)])
    expect((await storage.probes.list('he-en')).map((p) => p.weekNumber)).toEqual([2, 10])
  })

  it('round-trips settings', async () => {
    await storage.settings.set('activePairId', 'he-en')
    expect(await storage.settings.get<string>('activePairId')).toBe('he-en')
    await storage.settings.delete('activePairId')
    expect(await storage.settings.get('activePairId')).toBeUndefined()
  })
})

describe('HVPT accuracy', () => {
  it('starts empty, survives reopening the database, and is kept per language pair', async () => {
    expect(await storage.hvptAccuracy.get('he-en')).toEqual({})
    const first = recordHvptAnswer({}, 'live-leave', false)
    await storage.hvptAccuracy.put('he-en', first)
    await storage.hvptAccuracy.put('he-en', recordHvptAnswer(first, 'live-leave', true))

    const reopened = createWebStorage(`test-db-${dbCount - 1}`)
    await reopened.init()
    expect(await reopened.hvptAccuracy.get('he-en')).toEqual({
      'live-leave': { attempts: 2, correct: 1 },
    })
    expect(await reopened.hvptAccuracy.get('he-es')).toEqual({})
  })
})

describe('webStorage pairId isolation', () => {
  it('keeps lexical units with the same id apart', async () => {
    const english = unit('he-en', 'u1', 'house')
    const spanish = unit('he-es', 'u1', 'casa')
    const spanishOnly = unit('he-es', 'u2', 'perro')
    await storage.lexicalUnits.putMany([english, spanish, spanishOnly])

    expect(await storage.lexicalUnits.list('he-en')).toEqual([english])
    expect(await storage.lexicalUnits.list('he-es')).toEqual([spanish, spanishOnly])
    expect(await storage.lexicalUnits.get('he-en', 'u2')).toBeUndefined()

    await storage.lexicalUnits.delete('he-en', 'u1')
    expect(await storage.lexicalUnits.list('he-en')).toEqual([])
    expect(await storage.lexicalUnits.get('he-es', 'u1')).toEqual(spanish)
  })

  it('keeps passages, probes and session logs apart', async () => {
    for (const pairId of ['he-en', 'he-es']) {
      await storage.passages.put(passage(pairId))
      await storage.probes.put(probe(pairId, 1))
      await storage.sessionLogs.put(log(pairId))
    }
    for (const pairId of ['he-en', 'he-es']) {
      expect(await storage.passages.list(pairId)).toEqual([passage(pairId)])
      expect(await storage.probes.list(pairId)).toEqual([probe(pairId, 1)])
      expect(await storage.sessionLogs.list(pairId)).toEqual([log(pairId)])
    }
  })
})
