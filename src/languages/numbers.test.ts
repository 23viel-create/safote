import { describe, expect, it } from 'vitest'
import { createFoundationProgress, recordFoundationDrillResult } from '../engine/foundations'
import { createLetterProgress } from '../engine/letters'
import { computeProgressionSnapshot } from '../engine/levels'
import { createPatternProgress } from '../engine/patterns'
import { getLanguagePack, getSeedPack } from './allPacks'

const NOW = new Date('2026-03-01T08:00:00.000Z')

/** Milestone 5.5b added numbers to packs that people already use. */
describe.each(['he-en', 'he-ar', 'he-ru', 'he-fr'])('numbers added to %s', (pairId) => {
  const pack = getLanguagePack(pairId)
  const seed = getSeedPack(pairId)
  const units = seed.createUnits(NOW)
  const card = seed.foundations.find(({ relatedTags }) => relatedTags.includes('trap:number'))!
  const addedPatterns = card.relatedTags.flatMap((tag) => tag.startsWith('pattern:') ? tag.slice(8) : [])
  const addedPairs = seed.hvpt.pairs.filter(({ id }) => id.startsWith('number-'))
  const isAddedUnit = ({ transferTrapTag }: { transferTrapTag?: string }) => transferTrapTag === 'number'

  it('has words in tiers 1 and 2, two patterns, and one card that links to them', () => {
    const added = units.filter(isAddedUnit)
    expect(new Set(added.map(({ tier }) => tier))).toEqual(new Set([1, 2]))
    expect(added.every(({ introducedAtIso }) => introducedAtIso === null)).toBe(true)
    expect(addedPatterns).toHaveLength(2)
    for (const id of addedPatterns) expect(seed.patterns.some((pattern) => pattern.id === id)).toBe(true)
    for (const { id } of addedPairs) expect(card.relatedTags).toContain(`sound:${id}`)
  })

  // Levels count what was done, not a share of the pack, so more content takes nothing away.
  it.each([0.3, 0.6, 1])('leaves every level as it was, with %d of the older content done', (share) => {
    const part = <T,>(items: readonly T[]) => items.slice(0, Math.ceil(items.length * share))
    const iso = NOW.toISOString()
    const isNumeral = new Set(pack.scriptSystem.groups.filter((g) => g.isNumerals).map((g) => g.id))
    const oldCards = seed.foundations.filter((entry) => entry !== card)
    const oldSymbols = pack.scriptSystem.symbols.filter(({ groupId }) => !isNumeral.has(groupId))
    const oldPatterns = seed.patterns.filter(({ id }) => !addedPatterns.includes(id))
    const doneUnits = new Set(part(units.filter((unit) => !isAddedUnit(unit))).map(({ id }) => id))
    // Without the cap that ties one track to the others, which would hide a difference.
    const tracks = pack.tracks.map((track) => ({ ...track, lookaheadPolicy: 'unbounded' as const }))
    const levels = (withNumbers: boolean) =>
      computeProgressionSnapshot({
        pack: withNumbers
          ? { ...pack, tracks }
          : { ...pack, tracks, scriptSystem: { ...pack.scriptSystem, symbols: oldSymbols } },
        foundationCards: withNumbers ? seed.foundations : oldCards,
        foundations: part(oldCards).map(({ id }) =>
          recordFoundationDrillResult(createFoundationProgress(id, pairId, NOW), 1, NOW),
        ),
        letters: part(oldSymbols).map(({ id }) => ({
          ...createLetterProgress(id, pairId, NOW),
          status: 'mastered' as const,
        })),
        assessment: null,
        hvptStats: Object.fromEntries(
          part(seed.hvpt.pairs.filter((pair) => !addedPairs.includes(pair))).map(({ id }) => [
            id,
            { attempts: 40, correct: 40 },
          ]),
        ),
        units: units
          .filter((unit) => withNumbers || !isAddedUnit(unit))
          .map((unit) => (doneUnits.has(unit.id) ? { ...unit, firstAutomatedIso: iso } : unit)),
        patterns: part(oldPatterns).map(({ id }) => ({
          ...createPatternProgress(id, pairId),
          firstAutomatedIso: iso,
        })),
        passages: seed.passages,
        probes: [],
        sessions: [],
        now: NOW,
      }).tracks.map(({ id, currentLevel }) => [id, currentLevel])
    expect(levels(true)).toEqual(levels(false))
    if (share === 1) expect(levels(true)).toMatchObject([['letters_sounds', 10], ['vocabulary', 30], ['patterns', 30], {}, {}])
  })
})
