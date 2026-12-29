import { isFoundationDone } from './foundations'
import { type HvptAccuracy, isContrastPassed } from './hvpt'
import { isDialogue, passageBlock } from './passageOrder'
import { isLetterDone } from './letters'
import { countsForReading } from './probe'
import type {
  AssessmentRecord,
  DailySessionLog,
  FoundationCardRef,
  FoundationLessonProgress,
  FsrsState,
  LanguagePack,
  LetterProgress,
  LevelSource,
  LexicalUnit,
  ReadingPassage,
  SentencePatternProgress,
  StageDefinition,
  TrackDefinition,
  TrackFloor,
  TrackId,
  WeeklyTransferProbe,
} from './types'

/**
 * Progress in one language: whole levels on five tracks, and an official stage title that
 * takes all of them together.
 *
 * Levels rest on first-time achievements, best measurements and counts that only grow, so
 * neither time away nor a weak day can lower one.
 */
export interface TrackSnapshot {
  id: TrackId
  /** Whole level that counts now, never above `unlockableCapLevel`. */
  currentLevel: number

  /** Exact, including the part of a level still being earned and the floor from checks. */
  score: number
  /** The part of it that comes from practice alone. */
  earnedScore: number
  /** Level that a check has established; `null` without one. */
  assessedFloorLevel: number | null

  // Stage window: only the part between this stage and the next one.
  /** What the current stage took. */
  prevStageReq: number
  /** What the next stage takes; at the top, what the last one took. 0: not part of it yet. */
  nextStageReq: number
  /** 0–1 between the two. Includes the part of a level still being earned; 1 only when met. */
  windowRatio01: number
  /** Whole levels beyond what the next stage takes. */
  surplusLevels: number
  isBlockingNextStage: boolean

  // Full track.
  maxLevel: number
  /** `currentLevel / maxLevel`. */
  fullRatio01: number
  /** Highest level that can count at the current stage. */
  unlockableCapLevel: number
  isAtLookaheadCap: boolean
  /** Earned levels above the cap. They count as soon as the stage allows. */
  bankedLevels: number
  /** Highest stage whose requirement for this track is met. */
  reachedStage: number
  /** What the level is made of, in language-neutral abbreviations. For Advanced Mode. */
  advancedMetrics: TrackMetric[]
}

export interface TrackMetric {
  kind: LevelSource['kind']
  /** Levels that this source adds, before the track is rounded down. */
  levels: number
  detail: string
}

export interface ProgressionSnapshot {
  pairId: string
  /** 1–12. */
  currentStage: number
  /** `null` at the top. */
  nextStage: number | null
  officialStageDef: StageDefinition
  nextStageDef: StageDefinition | null
  /** 0–1 towards the next stage, averaged over the tracks it asks for; 1 at the top. */
  progressToNext: number
  /** In the pack's order. */
  tracks: TrackSnapshot[]
  /** Tracks that hold the next stage back, the one with the longest way to go first. */
  blockingTracks: TrackId[]
  /** The track furthest up the stages; `null` before anything was earned. */
  strongestTrack: TrackId | null
  /** At the recent pace; `null` with fewer than three sessions or without any gain. */
  estimatedSessionsToNext: number | null
  estimatedWeeksToNext: number | null
}

export interface ProgressionInput {
  pack: LanguagePack
  foundationCards: readonly FoundationCardRef[]
  foundations: readonly FoundationLessonProgress[]
  letters: readonly LetterProgress[]
  hvptStats: HvptAccuracy
  units: readonly LexicalUnit[]
  patterns: readonly SentencePatternProgress[]
  passages: readonly ReadingPassage[]
  sessions: readonly DailySessionLog[]
  probes: readonly WeeklyTransferProbe[]
  /** Levels established by checks; `null` before the first one. */
  assessment: AssessmentRecord | null
  now: Date
}

export const LOOKAHEAD_STAGES = 2
export const MIN_FORECAST_SESSIONS = 3
const MS_PER_DAY = 86_400_000
const FORECAST_WINDOW_MS = 28 * MS_PER_DAY
/** Practice counts for up to half of an item until it is automatic. */
const PRACTICE_SHARE = 0.5
/** Remembered reviews that earn the whole practice share. */
const PRACTICE_REVIEWS = 6

const clamp01 = (value: number) => Math.min(1, Math.max(0, value))
/** Absorbs rounding errors, so that ten tenths make a whole level. */
const wholeLevels = (score: number) => Math.floor(score + 1e-9)

/**
 * 1 once automatic, and up to a half before. Reviews minus lapses never goes down: a lapse
 * adds one to both.
 */
const itemCredit = (item: { firstAutomatedIso: string | null; fsrs: FsrsState }) =>
  item.firstAutomatedIso !== null
    ? 1
    : Math.min(1, (item.fsrs.reps - item.fsrs.lapses) / PRACTICE_REVIEWS) * PRACTICE_SHARE

function scoreItems(
  kind: 'units' | 'patterns',
  items: readonly { firstAutomatedIso: string | null; fsrs: FsrsState }[],
  levelsPerItem: number,
): TrackMetric {
  const automated = items.filter((item) => item.firstAutomatedIso !== null).length
  const credit = items.reduce((sum, item) => sum + itemCredit(item), 0)
  return {
    kind,
    levels: credit * levelsPerItem,
    detail: `auto ${automated}/${items.length} · Σ ${credit.toFixed(1)} × ${levelsPerItem}`,
  }
}

/** Leading steps that were reached. */
const stepsReached = <T>(steps: readonly T[], isReached: (step: T) => boolean): number => {
  const firstOpen = steps.findIndex((step) => !isReached(step))
  return firstOpen < 0 ? steps.length : firstOpen
}

function scoreMeasure(
  kind: 'reading_speed' | 'run_length',
  values: readonly number[],
  steps: readonly number[],
  label: string,
  digits: number,
): TrackMetric {
  const best = values.length > 0 ? Math.max(...values) : null
  const levels = best === null ? 0 : stepsReached(steps, (step) => best >= step)
  const next = steps[levels]
  return {
    kind,
    levels,
    detail: `${label} ${best === null ? '–' : best.toFixed(digits)}${next === undefined ? '' : ` / ≥ ${next}`}`,
  }
}

function scoreSource(source: LevelSource, trackId: TrackId, input: ProgressionInput): TrackMetric {
  const { pack, probes, sessions } = input
  const { kind } = source
  switch (kind) {
    case 'foundations': {
      const cards = input.foundationCards.filter((card) => card.trackId === trackId)
      const statusOf = (id: string) => input.foundations.find((entry) => entry.id === id)
      const done = cards.filter(({ id }) => isFoundationDone(statusOf(id)))
      const mastered = done.filter(({ id }) => statusOf(id)?.status === 'mastered').length
      return {
        kind,
        levels: done.length * source.levelsPerItem,
        detail: `mastered ${mastered} · known/tested ${done.length - mastered} / ${cards.length}`,
      }
    }
    case 'letters': {
      const { symbols } = pack.scriptSystem
      const done = symbols.filter(({ id }) =>
        isLetterDone(input.letters.find((entry) => entry.id === id)),
      ).length
      return {
        kind,
        levels: done * source.levelsPerItem,
        detail: `letters ${done}/${symbols.length} × ${source.levelsPerItem}`,
      }
    }
    case 'sounds': {
      const passed = Object.values(input.hvptStats).filter(isContrastPassed).length
      return { kind, levels: passed * source.levelsPerItem, detail: `HVPT ≥ 80%: ${passed}` }
    }
    case 'units':
      return scoreItems(kind, input.units, source.levelsPerItem)
    case 'patterns':
      return scoreItems(kind, input.patterns, source.levelsPerItem)
    case 'passages': {
      const texts = input.passages.filter((passage) => !isDialogue(passage))
      const read = texts.filter(({ id }) =>
        sessions.some((log) => log.completedBlocks.includes(passageBlock(id))),
      ).length
      return {
        kind,
        levels: read * source.levelsPerItem,
        detail: `texts ${read}/${texts.length}`,
      }
    }
    case 'sessions': {
      const count = sessions.filter((log) =>
        log.completedBlocks.some((block) => source.blocks.includes(block)),
      ).length
      return {
        kind,
        levels: Math.min(source.maxLevels, count * source.levelsPerItem),
        detail: `sessions ${count} × ${source.levelsPerItem}, max ${source.maxLevels}`,
      }
    }
    case 'reading_speed':
      return scoreMeasure(
        kind,
        probes.flatMap((probe) =>
          countsForReading(probe, pack.thresholds) ? probe.unseenReadingSpeed : [],
        ),
        source.steps,
        pack.readingSpeedUnit.toUpperCase(),
        0,
      )
    case 'run_length':
      return scoreMeasure(
        kind,
        probes.flatMap((probe) => probe.meanLengthOfRun ?? []),
        source.steps,
        'MLR',
        1,
      )
    case 'word_access': {
      const results = probes.flatMap(({ semanticMeanRtMs: rtMs, semanticCvrt: cvrt }) =>
        rtMs === null
          ? []
          : {
              rtMs,
              cvrt,
              levels: stepsReached(
                source.steps,
                ({ maxMeanRtMs, maxCvrt }) =>
                  rtMs <= maxMeanRtMs && (maxCvrt === null || (cvrt !== null && cvrt <= maxCvrt)),
              ),
            },
      )
      const top = results.reduce<(typeof results)[number] | null>(
        (best, result) =>
          best === null ||
          result.levels > best.levels ||
          (result.levels === best.levels && result.rtMs < best.rtMs)
            ? result
            : best,
        null,
      )
      const next = source.steps[top?.levels ?? 0]
      const target = next
        ? ` / RT ≤ ${next.maxMeanRtMs} ms${next.maxCvrt === null ? '' : ` · CVRT ≤ ${next.maxCvrt}`}`
        : ''
      return {
        kind,
        levels: top?.levels ?? 0,
        detail: top
          ? `RT ${Math.round(top.rtMs)} ms · CVRT ${top.cvrt?.toFixed(2) ?? '–'}${target}`
          : `RT –${target}`,
      }
    }
  }
}

interface EarnedTrack {
  track: TrackDefinition
  /** Exact, including the part of a level still being earned. */
  score: number
  earnedScore: number
  floor: TrackFloor | undefined
  level: number
  metrics: TrackMetric[]
}

/**
 * The score once a check has shown a higher level than practice had. Practice goes on from
 * the floor and fills what is left of the track evenly, so every step still moves the level,
 * nothing counts twice, and the top is reached exactly when practice alone would reach it.
 */
export function liftToFloor(earned: number, floor: TrackFloor | undefined, maxLevel: number): number {
  if (!floor || floor.earnedScore >= maxLevel) return earned
  const share = Math.max(0, earned - floor.earnedScore) / (maxLevel - floor.earnedScore)
  return Math.max(earned, floor.level + share * (maxLevel - floor.level))
}

function earn(track: TrackDefinition, input: ProgressionInput): EarnedTrack {
  const metrics = track.levelSources.map((source) => scoreSource(source, track.id, input))
  const earnedScore = Math.min(
    track.maxLevel,
    metrics.reduce((sum, { levels }) => sum + levels, 0),
  )
  const floor = input.assessment?.floors[track.id]
  const score = liftToFloor(earnedScore, floor, track.maxLevel)
  return { track, score, earnedScore, floor, level: wholeLevels(score), metrics }
}

const requirement = (stage: StageDefinition, id: TrackId) => stage.requiredTrackLevels[id]

/** Whether every track that takes part in the stage is far enough. A threshold of 0 never blocks. */
const isStageReached = (stage: StageDefinition, earned: readonly EarnedTrack[]) =>
  earned.every(({ track, level }) => level >= requirement(stage, track.id))

/** Highest level that counts while the official stage is `currentStage`. */
export function lookaheadCap(
  { maxLevel, lookaheadPolicy, id }: TrackDefinition,
  stages: readonly StageDefinition[],
  currentStage: number,
): number {
  if (lookaheadPolicy === 'unbounded') return maxLevel
  const furthest = stages[Math.min(stages.length, currentStage + LOOKAHEAD_STAGES) - 1]!
  return Math.min(maxLevel, requirement(furthest, id))
}

function snapshotTrack(
  { track, score, earnedScore, floor, level: earnedLevel, metrics }: EarnedTrack,
  stages: readonly StageDefinition[],
  stageIndex: number,
): TrackSnapshot {
  const { id, maxLevel, lookaheadPolicy } = track
  const current = stages[stageIndex]!
  const next = stages[stageIndex + 1]
  const cap = lookaheadCap(track, stages, current.stage)
  const currentLevel = Math.min(earnedLevel, cap)
  const prevStageReq = requirement(current, id)
  const nextStageReq = requirement(next ?? current, id)
  const isMet = currentLevel >= nextStageReq
  // What the next stages ask for only grows, so the first one that is not met ends the search.
  const firstOpen = stages.findIndex((stage) => currentLevel < requirement(stage, id))
  return {
    id,
    currentLevel,
    score,
    earnedScore,
    assessedFloorLevel: floor?.level ?? null,
    prevStageReq,
    nextStageReq,
    windowRatio01: isMet ? 1 : clamp01((score - prevStageReq) / (nextStageReq - prevStageReq)),
    surplusLevels: Math.max(0, currentLevel - nextStageReq),
    isBlockingNextStage: next !== undefined && !isMet,
    maxLevel,
    fullRatio01: currentLevel / maxLevel,
    unlockableCapLevel: cap,
    isAtLookaheadCap: lookaheadPolicy === 'plus_two_stages' && cap < maxLevel && currentLevel >= cap,
    bankedLevels: earnedLevel - currentLevel,
    reachedStage: firstOpen < 0 ? stages.length : firstOpen,
    advancedMetrics: metrics,
  }
}

/**
 * Automated words that by themselves give the vocabulary level of the next stage, or of the
 * last stage once it is reached. It is a goal to show; levels are never computed from it.
 */
export function automatedWordsGoal(
  { stages, tracks }: Pick<LanguagePack, 'stages' | 'tracks'>,
  { nextStageDef }: Pick<ProgressionSnapshot, 'nextStageDef'>,
): number {
  const stage = nextStageDef ?? stages.at(-1)!
  const goals = tracks.flatMap(({ id, levelSources }) =>
    levelSources.flatMap((source) =>
      source.kind === 'units' ? Math.ceil(requirement(stage, id) / source.levelsPerItem) : [],
    ),
  )
  return Math.max(1, ...goals)
}

/** Stage and the way to the next one as one number: 2.4 is 40% of the way from 2 to 3. */
export const stagePosition = ({ currentStage, nextStage, progressToNext }: ProgressionSnapshot) =>
  currentStage + (nextStage === null ? 0 : progressToNext)

/**
 * Projects the pace of the last 28 days of practice. The window ends at the latest session
 * rather than today, so a break neither erases the estimate nor makes it worse.
 */
function forecast(
  { sessions, now }: ProgressionInput,
  position: number,
): Pick<ProgressionSnapshot, 'estimatedSessionsToNext' | 'estimatedWeeksToNext'> {
  const none = { estimatedSessionsToNext: null, estimatedWeeksToNext: null }
  const history = sessions
    .map(({ dateIso, stageBefore }) => ({ timeMs: Date.parse(dateIso), stageBefore }))
    .filter(({ timeMs }) => timeMs <= now.getTime())
    .sort((a, b) => a.timeMs - b.timeMs)
  const latestMs = history.at(-1)?.timeMs ?? 0
  const recent = history.filter(({ timeMs }) => timeMs > latestMs - FORECAST_WINDOW_MS)
  const startIndex = recent.findIndex(({ stageBefore }) => stageBefore !== undefined)
  if (startIndex < 0) return none

  const counted = recent.slice(startIndex)
  const start = counted[0]!
  const gain = position - start.stageBefore!
  if (counted.length < MIN_FORECAST_SESSIONS || gain <= 0) return none

  const remaining = Math.floor(position) + 1 - position
  const sessionsToNext = Math.max(1, Math.ceil((remaining / gain) * counted.length))
  // A few sessions on one day are not a weekly habit, so the span is at least a week.
  const weeks = Math.max(1, (latestMs - start.timeMs) / (7 * MS_PER_DAY))
  return {
    estimatedSessionsToNext: sessionsToNext,
    estimatedWeeksToNext: Math.max(1, Math.ceil(sessionsToNext / (counted.length / weeks))),
  }
}

/**
 * Only records of the pack's own pair count, whatever the caller passes in. `hvptStats` carry
 * no pair, so they must come from the pair's own storage key.
 */
export function computeProgressionSnapshot(raw: ProgressionInput): ProgressionSnapshot {
  const { pack } = raw
  const isOwn = (record: { pairId: string }) => record.pairId === pack.pairId
  const input: ProgressionInput = {
    ...raw,
    foundations: raw.foundations.filter(isOwn),
    units: raw.units.filter(isOwn),
    patterns: raw.patterns.filter(isOwn),
    passages: raw.passages.filter(isOwn),
    sessions: raw.sessions.filter(isOwn),
    probes: raw.probes.filter(isOwn),
    letters: raw.letters.filter(isOwn),
    assessment: raw.assessment && isOwn(raw.assessment) ? raw.assessment : null,
  }
  const { stages } = pack
  const earned = pack.tracks.map((track) => earn(track, input))

  let index = 0
  while (index + 1 < stages.length && isStageReached(stages[index + 1]!, earned)) index++
  const officialStageDef = stages[index]!
  const nextStageDef = stages[index + 1] ?? null

  const tracks = earned.map((track) => snapshotTrack(track, stages, index))
  const active = tracks.filter(({ nextStageReq }) => nextStageReq > 0)
  const progressToNext =
    nextStageDef === null || active.length === 0
      ? 1
      : active.reduce((sum, { windowRatio01 }) => sum + windowRatio01, 0) / active.length
  const strongest = tracks
    .filter(({ currentLevel }) => currentLevel > 0)
    .reduce<TrackSnapshot | null>(
      (best, track) =>
        best === null ||
        track.reachedStage > best.reachedStage ||
        (track.reachedStage === best.reachedStage && track.windowRatio01 > best.windowRatio01)
          ? track
          : best,
      null,
    )

  return {
    pairId: pack.pairId,
    currentStage: officialStageDef.stage,
    nextStage: nextStageDef?.stage ?? null,
    officialStageDef,
    nextStageDef,
    progressToNext,
    tracks,
    blockingTracks: tracks
      .filter(({ isBlockingNextStage }) => isBlockingNextStage)
      .sort((a, b) => a.windowRatio01 - b.windowRatio01)
      .map(({ id }) => id),
    strongestTrack: strongest?.id ?? null,
    ...(nextStageDef === null
      ? { estimatedSessionsToNext: null, estimatedWeeksToNext: null }
      : forecast(input, officialStageDef.stage + progressToNext)),
  }
}
