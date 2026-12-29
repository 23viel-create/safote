import 'fake-indexeddb/auto'
import Dexie from 'dexie'
import { beforeEach, describe, expect, it } from 'vitest'
import { recordHvptAnswer } from '../engine/hvpt'
import { buildDailyPlan } from '../engine/conductor'
import { computeLevelSnapshot } from '../engine/levels'
import { applyPatternReview, createPatternProgress, markPatternIntroduced } from '../engine/patterns'
import type {
  DailySessionLog,
  LexicalUnit,
  ReadingPassage,
  WeeklyTransferProbe,
} from '../engine/types'
import type { LanguagePack } from '../engine/types'
import { getLanguagePack } from '../languages'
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

describe('sentence patterns', () => {
  const now = new Date('2026-01-04T08:00:00.000Z')

  it('are kept apart by pair, even with the same id', async () => {
    const english = createPatternProgress('p1', 'he-en')
    const arabic = createPatternProgress('p1', 'he-xx')
    await storage.patterns.putMany([english, arabic])
    const practiced = applyPatternReview(markPatternIntroduced(english, now), 'good', {
      now,
      isCorrect: true,
    })
    await storage.patterns.put(practiced)
    expect(await storage.patterns.list('he-en')).toEqual([practiced])
    expect(await storage.patterns.list('he-xx')).toEqual([arabic])
    await storage.patterns.delete('he-en', 'p1')
    expect(await storage.patterns.get('he-xx', 'p1')).toEqual(arabic)
  })

  it('get their table in a database from the first version, whose data stays', async () => {
    const old = new Dexie('upgrade-test')
    old.version(1).stores({
      lexicalUnits: '[pairId+id], pairId',
      passages: '[pairId+id], pairId',
      probes: '[pairId+weekNumber], pairId',
      sessionLogs: '[pairId+id], pairId',
      settings: 'key',
    })
    await old.table('lexicalUnits').put(unit('he-en', 'u1', 'house'))
    await old.table('probes').put(probe('he-en', 0))
    await old.table('settings').put({ key: 'theme', value: 'dark' })
    old.close()

    const upgraded = createWebStorage('upgrade-test')
    await upgraded.init()
    expect(await upgraded.lexicalUnits.list('he-en')).toEqual([unit('he-en', 'u1', 'house')])
    expect(await upgraded.probes.list('he-en')).toEqual([probe('he-en', 0)])
    expect(await upgraded.settings.get('theme')).toBe('dark')
    expect(await upgraded.patterns.list('he-en')).toEqual([])
    await upgraded.patterns.put(createPatternProgress('p1', 'he-en'))
    expect(await upgraded.patterns.list('he-en')).toHaveLength(1)
  })
})

describe('switching the active pair', () => {
  const now = new Date('2026-01-06T08:00:00.000Z')
  const heEn = getLanguagePack('he-en')
  /** A second language with easier gates, to show that each pack uses its own scale. */
  const mockPack: LanguagePack = {
    ...heEn,
    pairId: 'he-xx',
    levelScale: heEn.levelScale.map((level) => ({
      ...level,
      minReadingSpeed: level.minReadingSpeed && level.minReadingSpeed / 2,
    })),
  }

  /** What the app loads for a workspace. */
  const open = async (pack: LanguagePack) => {
    const { pairId } = pack
    const data = {
      pack,
      now,
      units: await storage.lexicalUnits.list(pairId),
      patterns: await storage.patterns.list(pairId),
      probes: await storage.probes.list(pairId),
      sessions: await storage.sessionLogs.list(pairId),
    }
    const levelSnapshot = computeLevelSnapshot(data)
    const plan = buildDailyPlan({
      ...data,
      levelSnapshot,
      hvptStats: await storage.hvptAccuracy.get(pairId),
      passages: await storage.passages.list(pairId),
    })
    return { levelSnapshot, plan }
  }

  it('gives completely independent levels and plans', async () => {
    const emptyMock = await open(mockPack)
    expect(emptyMock.levelSnapshot).toMatchObject({ currentLevel: 0, progressInLevel: 0 })

    // Progress in one language only.
    const iso = now.toISOString()
    await storage.lexicalUnits.putMany(
      Array.from({ length: 6 }, (_, i) => ({
        ...unit('he-en', `u${i}`, 'house'),
        firstAutomatedIso: iso,
      })),
    )
    await storage.patterns.putMany([
      ...['p1', 'p2'].map((id) => ({
        ...createPatternProgress(id, 'he-en'),
        introducedAtIso: iso,
        firstAutomatedIso: iso,
      })),
    ])
    await storage.probes.put(probe('he-en', 0))
    await storage.passages.put({ ...passage('he-en'), verifiedCoverage: 1 })
    await storage.sessionLogs.put({ ...log('he-en'), levelBefore: 0 })
    await storage.hvptAccuracy.put('he-en', { 'live-leave': { attempts: 10, correct: 1 } })

    const english = await open(heEn)
    expect(english.levelSnapshot).toMatchObject({ pairId: 'he-en', currentLevel: 2, nextLevel: 3 })
    expect(await open(mockPack)).toEqual(emptyMock)

    // And then in the other: the first one does not move.
    await storage.probes.put({ ...probe('he-xx', 0), unseenReadingSpeed: 36 })
    const mock = await open(mockPack)
    expect(mock.levelSnapshot).toMatchObject({ pairId: 'he-xx', currentLevel: 1, nextLevel: 2 })
    expect(await open(heEn)).toEqual(english)
  })
})
