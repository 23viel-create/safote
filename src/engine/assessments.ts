import { type DailyPlanInput, isTrackPracticed } from './conductor'
import { LOOKAHEAD_STAGES, type ProgressionSnapshot } from './levels'
import { MIN_SAMPLES_GLOBAL_CVRT, computeRtStats } from './metrics'
import {
  MIN_PROBE_SPEECH_SEC,
  type ReadingMeasurement,
  type SemanticTrial,
  countsForReading,
  validSemanticRts,
} from './probe'
import { type PassageExposures, REEXPOSURE_DAYS } from './probeSchedule'
import { isPlausibleReading } from './reading'
import type {
  AssessmentGate,
  AssessmentMiss,
  AssessmentRecord,
  LanguagePack,
  StageDefinition,
  TrackId,
  WeeklyTransferProbe,
} from './types'
import { type FluencyEstimate, detectedSpeechSec } from './vad'

/**
 * Checks that can raise a level and never lower one. A check shows what practice has not had
 * the chance to show yet, so a weak result says nothing and changes nothing.
 */

/** Share of right answers that shows a skill: letters, spelling, words and sentences. */
export const CHECK_ACCURACY = 0.85
export const JUMP_COOLDOWN_MS = 24 * 3_600_000
const MS_PER_DAY = 86_400_000

export const createAssessmentRecord = (pairId: string): AssessmentRecord => ({
  pairId,
  floors: {},
  failedJump: null,
})

export type AssessedLevels = Partial<Record<TrackId, number>>

export interface LevelChange {
  trackId: TrackId
  /** Whole levels before and after, including any that wait above the lookahead cap. */
  from: number
  to: number
}

export interface Promotion {
  record: AssessmentRecord
  /** Only the tracks that went up. */
  raised: LevelChange[]
}

/**
 * Raises each track to the level that was shown, unless it is there already. The snapshot must
 * include whatever else the check has saved, or that evidence would count twice.
 */
export function computeMonotonicPromotion(
  currentSnapshot: ProgressionSnapshot,
  assessedTrackLevels: AssessedLevels,
  { record, now }: { record: AssessmentRecord | null; now: Date },
): Promotion {
  const base = record ?? createAssessmentRecord(currentSnapshot.pairId)
  const floors = { ...base.floors }
  const raised: LevelChange[] = []
  for (const { id, currentLevel, bankedLevels, earnedScore, maxLevel } of currentSnapshot.tracks) {
    const from = currentLevel + bankedLevels
    const to = Math.max(from, Math.min(maxLevel, Math.floor(assessedTrackLevels[id] ?? 0)))
    if (to === from) continue
    raised.push({ trackId: id, from, to })
    floors[id] = { level: to, earnedScore, assessedAtIso: now.toISOString() }
  }
  return { record: raised.length > 0 ? { ...base, floors } : base, raised }
}

/** What a diagnostic shows, whether it is the first one or a repeat. */
export interface DiagnosticAssessment {
  assessedTrackLevels: AssessedLevels
  /** Spelling by ear was strong enough to pass over the basic symbols and their card. */
  isScriptKnown: boolean
}

/**
 * Highest stage whose gate was met, up to the lookahead limit: a few minutes are not enough
 * evidence for more than that.
 */
function highestStageMet(
  { stages }: LanguagePack,
  currentStage: number,
  isMet: (gate: AssessmentGate) => boolean,
): StageDefinition | null {
  let highest: StageDefinition | null = null
  // Stage 1 asks for nothing.
  for (const stage of stages.slice(1, currentStage + LOOKAHEAD_STAGES)) {
    if (!isMet(stage.assessmentGate)) break
    highest = stage
  }
  return highest
}

export function assessDiagnostic(input: {
  pack: LanguagePack
  currentStage: number
  probe: WeeklyTransferProbe
  trials: readonly SemanticTrial[]
  spelling: { correct: number; total: number }
}): DiagnosticAssessment {
  const { pack, currentStage, probe, trials, spelling } = input
  const reading = countsForReading(probe, pack.thresholds)
    ? highestStageMet(pack, currentStage, (gate) => probe.unseenReadingSpeed! >= gate.minReadingSpeed)
    : null
  const words = highestStageMet(pack, currentStage, (gate) => judgeWords(trials, gate) === null)
  return {
    assessedTrackLevels: {
      ...(reading && { reading: reading.requiredTrackLevels.reading }),
      ...(words && { vocabulary: words.requiredTrackLevels.vocabulary }),
    },
    isScriptKnown: isAccurate(spelling),
  }
}

/** Tracks in the order they are tested: short tasks first, speaking last. */
const TEST_ORDER: readonly TrackId[] = [
  'letters_sounds',
  'vocabulary',
  'patterns',
  'reading',
  'speaking',
]

export type JumpAvailability =
  | { isAvailable: true }
  /** A recent attempt: a session on one of these tracks opens the test at once. */
  | { isAvailable: false; reason: 'cooldown'; untilIso: string; practiceTracks: TrackId[] }
  /** Reading has to be tested, and every text was shown too recently to count as unseen. */
  | { isAvailable: false; reason: 'no_fresh_passage'; untilIso: string | null }

export interface StageJumpPlan {
  nextStage: number
  /** Only the tracks that hold the next stage back. */
  tracks: { trackId: TrackId; fromLevel: number; requiredLevel: number }[]
  gate: AssessmentGate
  availability: JumpAvailability
}

export type StageJumpInput = Pick<
  DailyPlanInput,
  'pack' | 'progression' | 'sessions' | 'foundationCards' | 'assessment' | 'now'
> & {
  probePassages: readonly { id: string }[]
  probeExposures: PassageExposures
}

function jumpAvailability(input: StageJumpInput, tested: readonly TrackId[]): JumpAvailability {
  const { progression, sessions, foundationCards, assessment, probePassages, probeExposures } = input
  const { pairId, nextStage } = progression
  const nowMs = input.now.getTime()

  const failed = assessment?.pairId === pairId ? assessment.failedJump : null
  if (failed && failed.nextStage === nextStage) {
    const failedMs = Date.parse(failed.atIso)
    // Practice elsewhere may have closed a gap in the meantime.
    const remaining = failed.remainingTracks.filter((id) => tested.includes(id))
    const hasPracticed = sessions.some(
      (log) =>
        log.pairId === pairId &&
        Date.parse(log.dateIso) > failedMs &&
        remaining.some((id) => isTrackPracticed(log, id, foundationCards)),
    )
    const untilMs = failedMs + JUMP_COOLDOWN_MS
    if (remaining.length > 0 && !hasPracticed && nowMs < untilMs) {
      return {
        isAvailable: false,
        reason: 'cooldown',
        untilIso: new Date(untilMs).toISOString(),
        practiceTracks: remaining,
      }
    }
  }

  if (tested.includes('reading')) {
    const freshAt = probePassages.map(({ id }) => {
      const shownIso = probeExposures[id]
      return shownIso === undefined ? 0 : Date.parse(shownIso) + REEXPOSURE_DAYS * MS_PER_DAY
    })
    const earliest = Math.min(...freshAt)
    if (!(earliest <= nowMs)) {
      return {
        isAvailable: false,
        reason: 'no_fresh_passage',
        untilIso: Number.isFinite(earliest) ? new Date(earliest).toISOString() : null,
      }
    }
  }
  return { isAvailable: true }
}

/** A test of what the next stage still lacks; `null` at the top. */
export function buildStageJumpPlan(input: StageJumpInput): StageJumpPlan | null {
  const { nextStage, nextStageDef, tracks } = input.progression
  if (nextStage === null || nextStageDef === null) return null
  const tested = TEST_ORDER.flatMap((id) => {
    const track = tracks.find((entry) => entry.id === id)
    if (!track?.isBlockingNextStage) return []
    return { trackId: id, fromLevel: track.currentLevel, requiredLevel: track.nextStageReq }
  })
  return {
    nextStage,
    tracks: tested,
    gate: nextStageDef.assessmentGate,
    availability: jumpAvailability(
      input,
      tested.map(({ trackId }) => trackId),
    ),
  }
}

/**
 * Items for the sentence part, from different patterns in turn. Patterns are in teaching order,
 * so an early stage draws only on the first of them.
 */
export function selectJumpDrills<D>(
  patterns: readonly { readonly drills: readonly D[] }[],
  nextStage: number,
  count: number,
  random: () => number,
): D[] {
  const share = Math.min(1, (nextStage + 1) / 6)
  // Exchanges are trained aloud and have no drills.
  const withDrills = patterns.filter(({ drills }) => drills.length > 0)
  const pools = withDrills
    .slice(0, Math.ceil(withDrills.length * share))
    .map(({ drills }) => [...drills])
  // A random start, so that repeated tests do not always open with the same patterns.
  const offset = Math.floor(random() * pools.length)
  const rotated = [...pools.slice(offset), ...pools.slice(0, offset)]
  const selected: D[] = []
  while (selected.length < count && rotated.some((pool) => pool.length > 0)) {
    for (const pool of rotated) {
      if (selected.length === count || pool.length === 0) continue
      selected.push(...pool.splice(Math.floor(random() * pool.length), 1))
    }
  }
  return selected
}

export interface StageJumpResults {
  letters_sounds?: { correct: number; total: number }
  vocabulary?: readonly SemanticTrial[]
  patterns?: { correct: number; total: number }
  reading?: ReadingMeasurement
  /** `null` if speech was skipped or could not be recorded. */
  speaking?: FluencyEstimate | null
}

export interface TrackVerdict {
  trackId: TrackId
  /** `null` when the track passed. */
  miss: AssessmentMiss | null
}

const isAccurate = ({ correct, total }: { correct: number; total: number }) =>
  total > 0 && correct / total >= CHECK_ACCURACY

const judgeItems = (score: { correct: number; total: number } | undefined): AssessmentMiss | null =>
  !score || score.total === 0 ? 'not_measured' : isAccurate(score) ? null : 'accuracy'

/** Accuracy comes first: fast guesses are not fast access. */
function judgeWords(
  trials: readonly SemanticTrial[],
  { maxMeanRtMs, maxCvrt }: AssessmentGate,
): AssessmentMiss | null {
  if (trials.length === 0) return 'not_measured'
  const correct = trials.filter(({ isCorrect }) => isCorrect).length
  if (!isAccurate({ correct, total: trials.length })) return 'accuracy'
  const { validCount, meanRtMs, cvrt } = computeRtStats(validSemanticRts(trials))
  if (validCount < MIN_SAMPLES_GLOBAL_CVRT || meanRtMs === null || cvrt === null) {
    return 'not_measured'
  }
  return meanRtMs > maxMeanRtMs ? 'speed' : cvrt > maxCvrt ? 'steadiness' : null
}

function judgeReading(
  reading: ReadingMeasurement | undefined,
  { minReadingSpeed }: AssessmentGate,
  pack: LanguagePack,
): AssessmentMiss | null {
  if (!reading?.isPassageUnseen) return 'not_measured'
  const { unitCount, elapsedMs, comprehensionRatio } = reading
  if (elapsedMs <= 0 || !isPlausibleReading(unitCount, elapsedMs, pack)) return 'not_measured'
  if (comprehensionRatio < pack.thresholds.comprehensionGateMin) return 'comprehension'
  return unitCount / (elapsedMs / 60_000) < minReadingSpeed ? 'speed' : null
}

function judgeSpeech(
  speech: FluencyEstimate | null | undefined,
  { minRunLength, maxPausesPerMin }: AssessmentGate,
): AssessmentMiss | null {
  if (!speech || detectedSpeechSec(speech) < MIN_PROBE_SPEECH_SEC) return 'not_measured'
  if (speech.meanLengthOfRun < minRunLength) return 'run_length'
  return speech.midClausePausesPerMin > maxPausesPerMin ? 'pauses' : null
}

export interface StageJumpOutcome extends Promotion {
  /** One for each tested track. */
  verdicts: TrackVerdict[]
  hasPassed: boolean
}

/**
 * Every track that passed rises to what the next stage takes, whether or not the others did.
 * The official stage follows from the levels, so it moves only when all of them passed.
 */
export function evaluateStageJump(
  { nextStage, tracks, gate }: StageJumpPlan,
  results: StageJumpResults,
  { pack, progression, record, now }: {
    pack: LanguagePack
    progression: ProgressionSnapshot
    record: AssessmentRecord | null
    now: Date
  },
): StageJumpOutcome {
  const judge: Record<TrackId, () => AssessmentMiss | null> = {
    letters_sounds: () => judgeItems(results.letters_sounds),
    vocabulary: () => judgeWords(results.vocabulary ?? [], gate),
    patterns: () => judgeItems(results.patterns),
    reading: () => judgeReading(results.reading, gate, pack),
    speaking: () => judgeSpeech(results.speaking, gate),
  }
  const verdicts = tracks.map(({ trackId }) => ({ trackId, miss: judge[trackId]() }))
  const remainingTracks = verdicts.filter(({ miss }) => miss !== null).map(({ trackId }) => trackId)
  const assessed = Object.fromEntries(
    tracks
      .filter(({ trackId }) => !remainingTracks.includes(trackId))
      .map(({ trackId, requiredLevel }) => [trackId, requiredLevel]),
  ) as AssessedLevels
  const promotion = computeMonotonicPromotion(progression, assessed, { record, now })
  const hasPassed = remainingTracks.length === 0
  return {
    ...promotion,
    record: {
      ...promotion.record,
      failedJump: hasPassed ? null : { nextStage, atIso: now.toISOString(), remainingTracks },
    },
    verdicts,
    hasPassed,
  }
}
