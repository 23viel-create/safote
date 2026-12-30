import 'fake-indexeddb/auto'
import Dexie from 'dexie'
import { beforeEach, describe, expect, it } from 'vitest'
import { createFoundationProgress, markFoundationSkippedKnown, recordFoundationDrillResult } from '../engine/foundations'
import { recordHvptAnswer } from '../engine/hvpt'
import { buildDailyPlan } from '../engine/conductor'
import {
  createLetterProgress,
  markLetterIntroduced,
  markLettersTestedOut,
  recordLetterAttempt,
} from '../engine/letters'
import { computeProgressionSnapshot } from '../engine/levels'
import { applyPatternReview, createPatternProgress, markPatternIntroduced } from '../engine/patterns'
import type {
  AssessmentRecord,
  DailySessionLog,
  LexicalUnit,
  ReadingPassage,
  WeeklyTransferProbe,
} from '../engine/types'
import type { LanguagePack } from '../engine/types'
import { recordScriptRecall } from '../engine/transliteration'
import { getLanguagePack, getSeedPack } from '../languages/allPacks'
import { languages, loadPack } from '../languages'
import { audioCacheName, audioPackUrl, createOfflineAudio } from './offlineAudio'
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

describe('foundation cards', () => {
  const now = new Date('2026-01-04T08:00:00.000Z')

  it('survive reopening, and are kept apart by pair even with the same id', async () => {
    const mastered = recordFoundationDrillResult(
      createFoundationProgress('silent-e', 'he-en', now),
      0.9,
      now,
    )
    const known = markFoundationSkippedKnown(createFoundationProgress('silent-e', 'he-xx', now), now)
    await storage.foundations.putMany([mastered, known])

    const reopened = createWebStorage(`test-db-${dbCount - 1}`)
    await reopened.init()
    expect(await reopened.foundations.list('he-en')).toEqual([mastered])
    expect(await reopened.foundations.get('he-xx', 'silent-e')).toEqual(known)
    await reopened.foundations.delete('he-en', 'silent-e')
    expect(await reopened.foundations.list('he-xx')).toEqual([known])
  })

  it('get their table in a database from version 2, whose data stays', async () => {
    const old = new Dexie('upgrade-test-2')
    old.version(1).stores({
      lexicalUnits: '[pairId+id], pairId',
      passages: '[pairId+id], pairId',
      probes: '[pairId+weekNumber], pairId',
      sessionLogs: '[pairId+id], pairId',
      settings: 'key',
    })
    old.version(2).stores({ patterns: '[pairId+id], pairId' })
    const pattern = markPatternIntroduced(createPatternProgress('p1', 'he-en'), now)
    await old.table('patterns').put(pattern)
    await old.table('sessionLogs').put({ ...log('he-en'), levelBefore: 2.4 })
    await old.table('lexicalUnits').put(unit('he-en', 'u1', 'house'))
    old.close()

    const upgraded = createWebStorage('upgrade-test-2')
    await upgraded.init()
    expect(await upgraded.patterns.list('he-en')).toEqual([pattern])
    expect(await upgraded.sessionLogs.list('he-en')).toEqual([{ ...log('he-en'), levelBefore: 2.4 }])
    expect(await upgraded.lexicalUnits.list('he-en')).toHaveLength(1)
    expect(await upgraded.foundations.list('he-en')).toEqual([])
    await upgraded.foundations.put(createFoundationProgress('silent-e', 'he-en', now))
    expect(await upgraded.foundations.list('he-en')).toHaveLength(1)
  })
})

describe('letters and levels from checks', () => {
  const now = new Date('2026-01-04T08:00:00.000Z')
  const symbol = (pairId: string, id = 'c') =>
    recordLetterAttempt(markLetterIntroduced(createLetterProgress(id, pairId, now), now), true, now)
  const record = (pairId: string, level: number): AssessmentRecord => ({
    pairId,
    floors: { vocabulary: { level, earnedScore: 2.5, assessedAtIso: now.toISOString() } },
    failedJump: { nextStage: 3, atIso: now.toISOString(), remainingTracks: ['speaking'] },
  })

  it('survive reopening, and are kept apart by pair even with the same id', async () => {
    expect(await storage.trackFloors.get('he-en')).toBeNull()
    const tested = markLettersTestedOut(['c', 'd'], [], 'he-xx', now)
    await storage.letters.putMany([symbol('he-en'), ...tested])
    await storage.trackFloors.put(record('he-en', 6))
    await storage.trackFloors.put(record('he-xx', 9))
    await storage.trackFloors.put(record('he-en', 7))

    const reopened = createWebStorage(`test-db-${dbCount - 1}`)
    await reopened.init()
    expect(await reopened.letters.list('he-en')).toEqual([symbol('he-en')])
    expect(await reopened.letters.list('he-xx')).toEqual(tested)
    expect(await reopened.trackFloors.get('he-en')).toEqual(record('he-en', 7))
    expect(await reopened.trackFloors.get('he-xx')).toEqual(record('he-xx', 9))
  })

  it('get their tables in a database from version 3, whose data stays', async () => {
    const old = new Dexie('upgrade-test-3')
    old.version(1).stores({
      lexicalUnits: '[pairId+id], pairId',
      passages: '[pairId+id], pairId',
      probes: '[pairId+weekNumber], pairId',
      sessionLogs: '[pairId+id], pairId',
      settings: 'key',
    })
    old.version(2).stores({ patterns: '[pairId+id], pairId' })
    old.version(3).stores({ foundations: '[pairId+id], pairId' })
    const pattern = markPatternIntroduced(createPatternProgress('p1', 'he-en'), now)
    const card = markFoundationSkippedKnown(createFoundationProgress('silent-e', 'he-en', now), now)
    await old.table('patterns').put(pattern)
    await old.table('foundations').put(card)
    await old.table('sessionLogs').put(log('he-en'))
    await old.table('probes').put(probe('he-en', 0))
    await old.table('lexicalUnits').put(unit('he-en', 'u1', 'house'))
    await old.table('settings').put({ key: 'he-en:pacerSpeed', value: 180 })
    old.close()

    const upgraded = createWebStorage('upgrade-test-3')
    await upgraded.init()
    expect(await upgraded.patterns.list('he-en')).toEqual([pattern])
    expect(await upgraded.foundations.list('he-en')).toEqual([card])
    expect(await upgraded.sessionLogs.list('he-en')).toEqual([log('he-en')])
    expect(await upgraded.probes.list('he-en')).toEqual([probe('he-en', 0)])
    expect(await upgraded.lexicalUnits.list('he-en')).toEqual([unit('he-en', 'u1', 'house')])
    expect(await upgraded.settings.get('he-en:pacerSpeed')).toBe(180)
    expect(await upgraded.letters.list('he-en')).toEqual([])
    expect(await upgraded.trackFloors.get('he-en')).toBeNull()
    await upgraded.letters.put(symbol('he-en'))
    await upgraded.trackFloors.put(record('he-en', 6))
    expect(await upgraded.letters.get('he-en', 'c')).toEqual(symbol('he-en'))
    expect(await upgraded.trackFloors.get('he-en')).toEqual(record('he-en', 6))
  })
})

describe('switching the active pair', () => {
  const now = new Date('2026-01-06T08:00:00.000Z')
  const heEn = getLanguagePack('he-en')
  const { foundations: foundationCards } = getSeedPack('he-en')
  /** A second language without letters at first, to show that each pack uses its own scale. */
  const mockPack: LanguagePack = {
    ...heEn,
    pairId: 'he-xx',
    stages: heEn.stages.map((stage) => ({
      ...stage,
      requiredTrackLevels: {
        ...stage.requiredTrackLevels,
        letters_sounds: 0,
        vocabulary: 0,
        reading: 0,
        speaking: 0,
      },
    })),
  }

  /** What the app loads for a workspace. */
  const open = async (pack: LanguagePack) => {
    const { pairId } = pack
    const data = {
      pack,
      now,
      foundationCards,
      foundations: await storage.foundations.list(pairId),
      letters: await storage.letters.list(pairId),
      assessment: await storage.trackFloors.get(pairId),
      units: await storage.lexicalUnits.list(pairId),
      patterns: await storage.patterns.list(pairId),
      probes: await storage.probes.list(pairId),
      sessions: await storage.sessionLogs.list(pairId),
      hvptStats: await storage.hvptAccuracy.get(pairId),
      passages: await storage.passages.list(pairId),
    }
    const progression = computeProgressionSnapshot(data)
    return { progression, plan: buildDailyPlan({ ...data, progression }) }
  }
  const master = (pairId: string, id: string) =>
    recordFoundationDrillResult(createFoundationProgress(id, pairId, now), 1, now)
  const cardsOf = (trackId: string, count: number) =>
    foundationCards.filter((card) => card.trackId === trackId).slice(0, count)

  it('gives completely independent stages and plans', async () => {
    const emptyMock = await open(mockPack)
    expect(emptyMock.progression).toMatchObject({ currentStage: 1, progressToNext: 0 })

    // Progress in one language only.
    const iso = now.toISOString()
    await storage.lexicalUnits.putMany(
      Array.from({ length: 6 }, (_, i) => ({
        ...unit('he-en', `u${i}`, 'house'),
        firstAutomatedIso: iso,
      })),
    )
    await storage.foundations.putMany(
      [...cardsOf('letters_sounds', 3), ...cardsOf('patterns', 2)].map(({ id }) =>
        master('he-en', id),
      ),
    )
    await storage.probes.put(probe('he-en', 0))
    await storage.sessionLogs.put({ ...log('he-en'), stageBefore: 1 })
    await storage.hvptAccuracy.put('he-en', { 'live-leave': { attempts: 10, correct: 1 } })

    const english = await open(heEn)
    expect(english.progression).toMatchObject({ pairId: 'he-en', currentStage: 2, nextStage: 3 })
    expect(await open(mockPack)).toEqual(emptyMock)

    // And then in the other: the first one does not move.
    await storage.foundations.putMany(
      cardsOf('patterns', 5).map(({ id }) => master('he-xx', id)),
    )
    const mock = await open(mockPack)
    expect(mock.progression).toMatchObject({ pairId: 'he-xx', currentStage: 3, nextStage: 4 })
    expect(await open(heEn)).toEqual(english)

    // Letters and a level from a check in one of them stay there as well.
    await storage.letters.putMany(markLettersTestedOut(['a', 'b'], [], 'he-xx', now))
    await storage.trackFloors.put({
      pairId: 'he-xx',
      floors: { speaking: { level: 9, earnedScore: 0, assessedAtIso: iso } },
      failedJump: { nextStage: 4, atIso: iso, remainingTracks: ['patterns'] },
    })
    const { tracks } = (await open(mockPack)).progression
    expect(tracks.find(({ id }) => id === 'speaking')).toMatchObject({ score: 9 })
    expect(await open(heEn)).toEqual(english)
  })
})

describe('switching between he-en, he-ar, he-ru, he-fr, he-es, he-zh, he-ja, he-am, he-yi and he-he', () => {
  const now = new Date('2026-01-06T08:00:00.000Z')
  const iso = now.toISOString()
  const PAIRS = ['he-en', 'he-ar', 'he-ru', 'he-fr', 'he-es', 'he-zh', 'he-ja', 'he-am', 'he-yi', 'he-he'] as const

  /** Everything that is stored about a language, and what the app makes of it. */
  const open = async (pairId: string) => {
    const pack = getLanguagePack(pairId)
    const { foundations: foundationCards } = getSeedPack(pairId)
    const rows = {
      units: await storage.lexicalUnits.list(pairId),
      letters: await storage.letters.list(pairId),
      patterns: await storage.patterns.list(pairId),
      foundations: await storage.foundations.list(pairId),
      probes: await storage.probes.list(pairId),
      sessions: await storage.sessionLogs.list(pairId),
      passages: await storage.passages.list(pairId),
      hvptStats: await storage.hvptAccuracy.get(pairId),
      assessment: await storage.trackFloors.get(pairId),
    }
    const data = { ...rows, pack, now, foundationCards }
    const progression = computeProgressionSnapshot(data)
    return { rows, progression, plan: buildDailyPlan({ ...data, progression }) }
  }

  const seedPair = async (pairId: string) => {
    const seed = getSeedPack(pairId)
    await storage.lexicalUnits.putMany(seed.createUnits(now))
    await storage.patterns.putMany(seed.patterns.map(({ id }) => createPatternProgress(id, pairId)))
    await storage.passages.putMany([...seed.passages])
  }

  /** Some progress of every kind, enough to change the stage and the plan. */
  const practise = async (pairId: string, level: number) => {
    const { foundations, passages, hvpt } = getSeedPack(pairId)
    const { symbols } = getLanguagePack(pairId).scriptSystem
    const { units, patterns } = (await open(pairId)).rows
    await storage.lexicalUnits.putMany(
      units.slice(0, 12).map((unit) => ({
        ...unit,
        introducedAtIso: iso,
        stage: 'automated' as const,
        firstAutomatedIso: iso,
      })),
    )
    // The newest content of the last tier lives by the same rules.
    await storage.lexicalUnits.putMany(
      units.slice(-3).map((unit) => ({ ...unit, introducedAtIso: iso })),
    )
    await storage.patterns.putMany([
      applyPatternReview(markPatternIntroduced(patterns[0]!, now), 'good', { now, isCorrect: true }),
      markPatternIntroduced(patterns.at(-1)!, now),
    ])
    await storage.letters.putMany(
      markLettersTestedOut(symbols.slice(0, 5).map(({ id }) => id), [], pairId, now),
    )
    await storage.foundations.putMany(
      foundations
        .slice(0, 4)
        .map(({ id }) => recordFoundationDrillResult(createFoundationProgress(id, pairId, now), 1, now)),
    )
    await storage.probes.put(probe(pairId, 0))
    await storage.sessionLogs.put({ ...log(pairId), completedBlocks: [`passage:${passages[0]!.id}`] })
    await storage.hvptAccuracy.put(pairId, { [hvpt.pairs[0]!.id]: { attempts: 9, correct: 4 } })
    await storage.trackFloors.put({
      pairId,
      floors: Object.fromEntries(
        ['letters_sounds', 'vocabulary', 'patterns', 'speaking'].map((id) => [
          id,
          { level, earnedScore: 0, assessedAtIso: iso },
        ]),
      ),
      failedJump: null,
    })
  }

  it('leaves the other languages exactly as they were, whichever is practised', async () => {
    for (const pairId of PAIRS) await seedPair(pairId)
    const before = new Map<string, Awaited<ReturnType<typeof open>>>()
    for (const pairId of PAIRS) before.set(pairId, await open(pairId))
    for (const pairId of PAIRS) {
      expect(before.get(pairId)!.progression).toMatchObject({ pairId, currentStage: 1 })
    }
    expect(PAIRS.map((pairId) => before.get(pairId)!.rows.units.length)).toEqual([221, 215, 216, 215, 222, 241, 242, 260, 241, 230])

    // One language after the other, each time with all the rest compared row by row.
    const LEVELS = [['he-ar', 5], ['he-ru', 4], ['he-fr', 4], ['he-es', 4], ['he-zh', 4], ['he-ja', 4], ['he-am', 4], ['he-yi', 4], ['he-he', 4], ['he-en', 3]] as const
    for (const [pairId, level] of LEVELS) {
      await practise(pairId, level)
      for (const other of PAIRS) {
        const now = await open(other)
        if (other === pairId) expect(now).not.toEqual(before.get(other))
        else expect(now, `${other} after ${pairId}`).toEqual(before.get(other))
        before.set(other, now)
      }
    }
    const { progression: arabic } = before.get('he-ar')!
    // Reading is not needed for the first Arabic stages.
    expect(arabic.currentStage).toBe(3)
    expect(arabic.tracks.find(({ id }) => id === 'reading')!.currentLevel).toBe(0)

    // And every row says where it belongs.
    for (const [pairId, { rows }] of before) {
      const { hvptStats: _, assessment, ...lists } = rows
      expect(assessment!.pairId).toBe(pairId)
      for (const [name, list] of Object.entries(lists)) {
        expect(list.length, name).toBeGreaterThan(0)
        expect(list.every((row) => row.pairId === pairId), name).toBe(true)
      }
    }
  })

  it('opens a language from its lazily loaded pack exactly as from the full list', async () => {
    for (const pairId of PAIRS) {
      const { pack, seed } = await loadPack(pairId)
      expect(pack).toBe(getLanguagePack(pairId))
      expect(seed).toBe(getSeedPack(pairId))
    }
    // Loading writes nothing: rows appear only for the language that is used.
    await seedPair('he-he')
    expect((await open('he-he')).rows.units).toHaveLength(230)
    for (const pairId of PAIRS.slice(0, -1)) {
      expect((await open(pairId)).rows.units, pairId).toEqual([])
    }
  })

  it('keeps the audio of each language in a folder and a cache of its own', () => {
    const caches = PAIRS.map(audioCacheName)
    expect(caches).toEqual([
      'audio-he-en', 'audio-he-ar', 'audio-he-ru', 'audio-he-fr', 'audio-he-es', 'audio-he-zh',
      'audio-he-ja', 'audio-he-am', 'audio-he-yi', 'audio-he-he',
    ])
    expect(new Set(PAIRS.map(audioPackUrl)).size).toBe(PAIRS.length)
    for (const pairId of PAIRS) {
      const { passages, hvpt } = getSeedPack(pairId)
      const urls = [
        ...passages.map(({ audioUrl }) => audioUrl),
        ...hvpt.pairs.map(({ words }) => hvpt.audioUrl(words[0], hvpt.speakerIds[0]!)),
      ]
      for (const url of urls) expect(url.startsWith(`/audio/${pairId}/`), url).toBe(true)
    }
  })

  it('saves every language for use offline, each verified in its own cache', async () => {
    expect(languages.map(({ pairId }) => pairId)).toEqual(PAIRS)
    const wordClips = (pairId: string) =>
      Object.values(getSeedPack(pairId).catalog).map(({ audioUrl }) => audioUrl).slice(0, 20)
    const stores = new Map<string, Map<string, Response>>()
    const pathOf = (key: RequestInfo | URL) => (key instanceof Request ? key.url : String(key))
    let isOffline = false
    const create = () =>
      createOfflineAudio({
        caches: {
          open: async (name) => {
            const entries = stores.get(name) ?? new Map<string, Response>()
            stores.set(name, entries)
            return {
              keys: async () => [...entries.keys()].map((path) => ({ url: `https://app.test${path}` })),
              match: async (key: RequestInfo | URL) => entries.get(pathOf(key))?.clone(),
              put: async (key: RequestInfo | URL, value: Response) => void entries.set(pathOf(key), value),
              delete: async (key: RequestInfo | URL) => entries.delete(pathOf(key)),
            } as unknown as Cache
          },
          delete: async (name) => stores.delete(name),
        },
        fetch: async (input) => {
          if (isOffline) throw new TypeError('Failed to fetch')
          const pairId = PAIRS.find((id) => audioPackUrl(id) === input)
          return pairId
            ? Response.json(Object.fromEntries(wordClips(pairId).map((url) => [url, ['h', 5, 1]])))
            : new Response('sound')
        },
        isSavingData: () => false,
        keepStorage: async () => true,
        retryPausesMs: [1],
      })
    await create().downloadAll(PAIRS)
    for (const pairId of PAIRS) {
      const clips = [...stores.get(audioCacheName(pairId))!.keys()].filter((path) => path.endsWith('.mp3'))
      expect(clips.sort(), pairId).toEqual(wordClips(pairId).sort())
    }
    isOffline = true
    const later = create()
    await later.look(PAIRS)
    expect(PAIRS.map((pairId) => later.getStatus(pairId).state)).toEqual(PAIRS.map(() => 'ready'))
  })

  it('keeps the fade of a transliteration, and the latency of a reply, over a restart', async () => {
    await seedPair('he-ar')
    const { units, patterns } = (await open('he-ar')).rows
    let word: LexicalUnit = { ...units[0]!, introducedAtIso: iso, stage: 'declarative' }
    for (const mode of ['audio', 'script', 'script', 'script'] as const) {
      word = recordScriptRecall('audio_first_transliteration_fade', word, { isCorrect: true, mode })
    }
    await storage.lexicalUnits.put(word)
    await storage.patterns.put({ ...patterns[0]!, latencyTargetMs: 1600, bestLatencyMs: 900 })

    storage = createWebStorage(`test-db-${dbCount - 1}`)
    await storage.init()
    const { rows } = await open('he-ar')
    expect(rows.units.find(({ id }) => id === word.id)!.nativeScriptRecalls).toBe(3)
    expect(rows.patterns.find(({ id }) => id === patterns[0]!.id)).toMatchObject({
      latencyTargetMs: 1600,
      bestLatencyMs: 900,
    })
  })
})
