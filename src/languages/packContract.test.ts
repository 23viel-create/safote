import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { automatedWordsGoal } from '../engine/levels'
import { getLanguagePack, getSeedPack } from './allPacks'
import { type AudioJobs, checkPack, clipUrlsOf, stageWithContentOf } from './checkPack'
import { FLAG_IDS, languages } from './index'

/**
 * What every language keeps. Languages are found by their folders, so a new one is held to all
 * of this without a change here; its own test file is only for the rules of that language.
 */
const css = readFileSync('src/index.css', 'utf8')
const jobsOf = import.meta.glob<AudioJobs>('./he-*/seed/audioJobs.ts', { eager: true, import: 'audioJobs' })

interface Manifest {
  clips?: Record<string, { path: string; source: string; speakerId: string; dialect: string; speechEndMs: number }>
  passageTimings: Record<string, readonly (readonly [number, number])[]>
}
const readJson = <T,>(path: string) => JSON.parse(readFileSync(path, 'utf8')) as T

describe('the list of languages', () => {
  it('has every folder with a pack, in a fixed order that no two share', () => {
    const folders = readdirSync('src/languages').filter((name) => /^he-[a-z]{2}$/.test(name))
    expect(languages.map(({ pairId }) => pairId).sort()).toEqual(folders.sort())
    const orders = languages.map(({ order }) => order)
    expect(orders).toEqual([...new Set(orders)].sort((a, b) => a - b))
    expect(languages.slice(0, 10).map(({ pairId }) => pairId)).toEqual([
      'he-en', 'he-ar', 'he-ru', 'he-fr', 'he-es', 'he-zh', 'he-ja', 'he-am', 'he-yi', 'he-he',
    ])
    expect(FLAG_IDS).toHaveLength(21)
  })
})

describe.each(languages.map((info) => [info.pairId, info] as const))('%s', (pairId, info) => {
  const pack = getLanguagePack(pairId)
  const seed = getSeedPack(pairId)
  const jobs = jobsOf[`./${pairId}/seed/audioJobs.ts`]!
  const checked = { info, pack, seed, jobs }

  it.each(Object.entries(checkPack(checked, css)))('has no problem with %s', (_, problems) => {
    expect(problems).toEqual([])
  })

  it('ends at stage 12, which has to be earned in every track', () => {
    expect(stageWithContentOf(checked, 12)).toMatchObject({ currentStage: 12, nextStage: null, blockingTracks: [] })
    const short = (missing: Parameters<typeof stageWithContentOf>[2]) => stageWithContentOf(checked, 12, missing).blockingTracks
    expect(short({ probe: { unseenReadingSpeed: null } })).toEqual(['reading'])
    expect(short({ probe: { meanLengthOfRun: null } })).toEqual(['speaking'])
    expect(short({ patterns: [] })).toEqual(['patterns'])
    expect(short({ units: [] })).toEqual(['vocabulary'])
  })

  it('keeps checks with whole words for speakers of the language', () => {
    const { catalog, precisionChecks, huntedInStories, probePassages, semanticProbeItems } = seed
    const hasWholeWords = Object.values(catalog).some(({ wholeWord }) => wholeWord)
    const isNative = pack.isNativeUpgrade === true
    expect(hasWholeWords).toBe(isNative)
    expect(precisionChecks !== undefined).toBe(isNative)
    expect(huntedInStories !== undefined).toBe(isNative)
    expect(pack.scriptSystem.answersWithWholeWords === true).toBe(isNative)
    expect(probePassages.some(({ nuanceChecks }) => nuanceChecks)).toBe(isNative)
    expect(semanticProbeItems.some(({ categories }) => categories.includes('גדול מאדם'))).toBe(!isNative)
  })

  it('asks for more automated words at every stage, and never for more than the pack has', () => {
    const goals = pack.stages.map((_, i) => automatedWordsGoal(pack, { nextStageDef: pack.stages[i + 1] ?? null }))
    expect(goals).toEqual([...goals].sort((a, b) => a - b))
    expect(goals[0]).toBeLessThan(10)
    expect(goals[11]).toBe(60)
    expect(goals[11]).toBeLessThanOrEqual(seed.createUnits(new Date(0)).length)
    expect(automatedWordsGoal(pack, stageWithContentOf(checked, 12))).toBe(60)
  })

  it('has a recording for all that is said, and none besides', () => {
    const folder = `public/audio/${pairId}`
    const files = readdirSync(folder, { recursive: true, encoding: 'utf8' })
      .map((name) => name.replaceAll('\\', '/'))
      .filter((name) => /\.\w+$/.test(name))
    const missing = [...clipUrlsOf(checked)].filter((url) => !existsSync(`public${url}`))
    expect(missing).toEqual([])
    const { clips, passageTimings } = readJson<Manifest>(`src/languages/${pairId}/seed/audioManifest.json`)
    const lock = readJson<Record<string, string>>(`src/languages/${pairId}/seed/audioLock.json`)
    const asked = Object.values(jobs).flat().map(({ path }) => path).sort()
    expect(files).toHaveLength(asked.length)
    for (const { id, phrases } of seed.passages) {
      expect(passageTimings[id], id).toHaveLength(phrases.length)
      let end = 0
      for (const [start, stop] of passageTimings[id]!) {
        expect(start, id).toBeGreaterThanOrEqual(end)
        expect(stop, id).toBeGreaterThan(start)
        end = stop
      }
    }
    // The first language keeps no record of single clips.
    if (!clips) return expect(Object.keys(lock).sort()).toEqual(asked)
    expect(Object.keys(clips).sort()).toEqual(asked)
    expect(files.sort()).toEqual(Object.values(clips).map(({ path }) => path).sort())
    for (const [id, { source, speakerId, dialect, speechEndMs }] of Object.entries(clips)) {
      expect(['synthetic_placeholder', 'synthetic_voice', 'human_recording'], id).toContain(source)
      expect(speakerId && dialect, id).toBeTruthy()
      if (source === 'human_recording') continue
      expect(lock[id], id).toBeTruthy()
      expect(speechEndMs, id).toBeGreaterThan(0)
    }
  })
})
