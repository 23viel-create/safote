import 'fake-indexeddb/auto'
import Dexie from 'dexie'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createFoundationProgress, recordFoundationDrillResult } from '../engine/foundations'
import { applyActiveReview, markUnitIntroduced } from '../engine/fsrs'
import { createLetterProgress } from '../engine/letters'
import { applyPatternReview, createPatternProgress, markPatternIntroduced } from '../engine/patterns'
import { getLanguagePack, getSeedPack } from '../languages/allPacks'
import { createBackup } from './backup'
import { AI_KEY_SETTING, createWebStorage } from './webDb'

const NOW = new Date('2026-05-01T08:00:00.000Z')
const iso = NOW.toISOString()
const PAIRS = ['he-ar', 'he-en', 'he-ru', 'he-zh', 'he-ja'].sort()

let names = 0
const createDevice = async () => {
  const dbName = `backup-${names++}`
  const storage = createWebStorage(dbName)
  await storage.init()
  const files: { name: string; content: string }[] = []
  const backup = createBackup(storage, (name, content) => files.push({ name, content }))
  const exported = async () => {
    await backup.exportFile(NOW)
    return files.at(-1)!.content
  }
  return { storage, backup, files, exported, dbName }
}
type Device = Awaited<ReturnType<typeof createDevice>>

async function practice({ storage }: Device) {
  for (const pairId of PAIRS) {
    const pack = getLanguagePack(pairId)
    const seed = getSeedPack(pairId)
    const [first, ...others] = seed.createUnits(NOW)
    const introduced = first!.introducedAtIso ? first! : markUnitIntroduced(first!, NOW)
    const reviewed = applyActiveReview(introduced, 'good', {
      now: NOW,
      rtMs: 900,
      isCorrect: true,
      thresholds: pack.thresholds,
    })
    await storage.lexicalUnits.putMany([reviewed, ...others])
    const pattern = markPatternIntroduced(createPatternProgress(seed.patterns[0]!.id, pairId), NOW)
    await storage.patterns.put(applyPatternReview(pattern, 'good', { now: NOW, isCorrect: true }))
    const card = createFoundationProgress(seed.foundations[0]!.id, pairId, NOW)
    await storage.foundations.put(recordFoundationDrillResult(card, 0.9, NOW))
    await storage.letters.put(createLetterProgress(pack.scriptSystem.symbols[0]!.id, pairId, NOW))
    await storage.trackFloors.put({
      pairId,
      floors: { reading: { level: 3, earnedScore: 1.5, assessedAtIso: iso } },
      failedJump: { nextStage: 4, atIso: iso, remainingTracks: ['speaking'] },
    })
    await storage.passages.putMany(seed.passages)
    await storage.sessionLogs.put({
      id: 's1', pairId, dateIso: iso, mode: 'full', completedBlocks: ['reading'], durationSec: 60,
    })
    await storage.hvptAccuracy.put(pairId, { x: { attempts: 3, correct: 2 } })
    await storage.settings.set(`${pairId}:pacerSpeed`, 120)
    await storage.settings.set(`${pairId}:probeExposures`, { p: iso })
    await storage.settings.set(`${pairId}:isOnboarded`, true)
  }
  await storage.settings.set('theme', 'dark')
  await storage.settings.set(AI_KEY_SETTING, 'secret-key')
}

let device: Device
beforeEach(async () => {
  vi.spyOn(console, 'warn').mockImplementation(() => {})
  device = await createDevice()
  await practice(device)
})

/** The file after a change to its content. */
const changed = async (change: (file: any) => void) => {
  const file = JSON.parse(await device.exported())
  change(file)
  return new Blob([JSON.stringify(file)])
}

describe('round trip', () => {
  it('brings every table of every language to another device', async () => {
    const content = await device.exported()
    expect(device.files[0]!.name).toBe('safote-backup-2026-05-01.json')
    const other = await createDevice()
    const preview = await other.backup.inspect(new Blob([content]))
    await preview.restore()
    expect(await other.storage.snapshot()).toEqual(await device.storage.snapshot())
    const snapshot = await other.storage.snapshot()
    expect(Object.entries(snapshot).filter(([, records]) => records.length === 0)).toEqual([['probes', []]])
  })

  it('covers every table of the database', async () => {
    const db = await new Dexie(device.dbName).open()
    const names = db.tables.map(({ name }) => name).sort()
    db.close()
    expect(Object.keys(JSON.parse(await device.exported()).tables).sort()).toEqual(names)
    expect(Object.keys(await device.storage.snapshot()).sort()).toEqual(names)
  })

  it('replaces what was there, but nothing before it is confirmed', async () => {
    const content = await device.exported()
    await device.storage.settings.set('theme', 'light')
    await device.storage.sessionLogs.put({
      id: 'later', pairId: 'he-en', dateIso: iso, mode: 'micro', completedBlocks: [], durationSec: 1,
    })
    const preview = await device.backup.inspect(new Blob([content]))
    const sessionsOf = (summary: typeof preview.inFile) =>
      summary.languages.map(({ pairId, sessions }) => [pairId, sessions])
    expect(sessionsOf(preview.inFile)).toEqual(PAIRS.map((pairId) => [pairId, 1]))
    expect(sessionsOf(preview.onDevice)).toEqual([['he-ar', 1], ['he-en', 2], ['he-ja', 1], ['he-ru', 1], ['he-zh', 1]])
    expect(preview.inFile.languages[1]).toMatchObject({ wordsStarted: 1, patternsStarted: 1, cards: 1, letters: 1 })
    expect(preview.exportedAtIso).toBe(iso)
    expect(await device.storage.settings.get('theme')).toBe('light')
    expect(await device.storage.sessionLogs.list('he-en')).toHaveLength(2)
    await preview.restore()
    expect(await device.storage.settings.get('theme')).toBe('dark')
    expect(await device.storage.sessionLogs.list('he-en')).toHaveLength(1)
  })
})

describe('the AI key', () => {
  it('is never in the file, and stays on the device', async () => {
    const content = await device.exported()
    expect(content).not.toContain('secret-key')
    await (await device.backup.inspect(new Blob([content]))).restore()
    expect(await device.storage.settings.get(AI_KEY_SETTING)).toBe('secret-key')
  })

  it('is not taken from a file', async () => {
    const file = await changed(({ tables }) =>
      tables.settings.push({ key: AI_KEY_SETTING, value: 'planted' }),
    )
    await (await device.backup.inspect(file)).restore()
    expect(await device.storage.settings.get(AI_KEY_SETTING)).toBe('secret-key')
    const other = await createDevice()
    await (await other.backup.inspect(file)).restore()
    expect(await other.storage.settings.get(AI_KEY_SETTING)).toBeUndefined()
  })
})

describe('files with a fault', () => {
  const cases: [string, (file: any) => void, string][] = [
    ['another format', (f) => (f.format = 'x'), 'not_backup'],
    ['a later layout', (f) => (f.formatVersion = 2), 'newer_version (format 2, schema 4)'],
    ['a later database', (f) => (f.schemaVersion = 5), 'newer_version (format 1, schema 5)'],
    ['no version', (f) => delete f.schemaVersion, 'damaged (version)'],
    ['a bad date', (f) => (f.exportedAtIso = 'today'), 'damaged (exportedAtIso)'],
    ['no tables', (f) => (f.tables = []), 'damaged (tables)'],
    ['a missing table', (f) => delete f.tables.letters, 'damaged (letters)'],
    ['a missing field', (f) => delete f.tables.lexicalUnits[0].fsrs.reps, 'damaged (lexicalUnits[0].fsrs.reps)'],
    ['a wrong type', (f) => (f.tables.patterns[1].recentOutcomes = 'yes'), 'damaged (patterns[1].recentOutcomes)'],
    ['an unknown stage', (f) => (f.tables.lexicalUnits[2].stage = 'expert'), 'damaged (lexicalUnits[2].stage)'],
    ['a ratio in percent', (f) => (f.tables.foundations[0].bestAccuracy = 90), 'damaged (foundations[0].bestAccuracy)'],
    ['a record twice', (f) => f.tables.letters.push(f.tables.letters[0]), 'damaged (letters[5]: duplicate)'],
    ['no language', (f) => (f.tables.sessionLogs[0].pairId = ''), 'damaged (sessionLogs[0].pairId)'],
    [
      'a check of a story without its answer',
      (f) => (f.tables.passages[0].comprehensionQuestions = [{ id: 'q', prompt: '?', type: 'locate_sentence' }]),
      'damaged (passages[0].comprehensionQuestions[0].correctSentenceIndex)',
    ],
    [
      'an unknown check',
      (f) => (f.tables.passages[0].comprehensionQuestions = [{ id: 'q', prompt: '?', type: 'essay' }]),
      'damaged (passages[0].comprehensionQuestions[0].type)',
    ],
    ['audio from elsewhere', (f) => (f.tables.passages[0].audioUrl = 'https://x.test/a.mp3'), 'damaged (passages[0].audioUrl)'],
    [
      'a long letter that is no position',
      (f) => (f.tables.passages[0].phrases[0].geminateIndices = ['x']),
      'damaged (passages[0].phrases[0].geminateIndices[0])',
    ],
    [
      'a bad setting',
      (f) => (f.tables.settings.find((s: any) => s.key === 'he-en:pacerSpeed').value = 'fast'),
      'damaged (he-en:pacerSpeed)',
    ],
  ]
  it.each(cases)('refuses %s and changes nothing', async (_, change, code) => {
    const before = await device.storage.snapshot()
    await expect(device.backup.inspect(await changed(change))).rejects.toMatchObject({ code })
    expect(await device.storage.snapshot()).toEqual(before)
  })

  it('refuses what is cut off or is not JSON, without quoting it', async () => {
    const content = await device.exported()
    for (const text of [content.slice(0, -20), '', 'hello', 'null', '[]']) {
      const failure = device.backup.inspect(new Blob([text]))
      await expect(failure).rejects.toMatchObject({ code: expect.stringMatching(/^not_(json|backup)$/) })
    }
  })

  it('rolls everything back when writing fails midway', async () => {
    const before = await device.storage.snapshot()
    const broken = structuredClone(before)
    broken.sessionLogs.push(broken.sessionLogs[0]!)
    await expect(device.storage.replaceAll(broken)).rejects.toThrow()
    expect(await device.storage.snapshot()).toEqual(before)
  })
})
