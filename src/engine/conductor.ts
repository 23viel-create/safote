import { isUnitDue } from './fsrs'
import type { HvptAccuracy } from './hvpt'
import type { LevelSnapshot } from './levels'
import { orderPassages, passageBlock } from './passageOrder'
import { selectPatterns } from './patterns'
import { selectMicroSessionUnits } from './planner'
import { getProbeStatus } from './probeSchedule'
import type {
  DailySessionLog,
  FocusId,
  LanguagePack,
  Level,
  LexicalUnit,
  PlanStepKind,
  ReadingPassage,
  RequirementId,
  SentencePatternProgress,
  SessionMode,
  WeeklyTransferProbe,
} from './types'

/**
 * Decides what today's practice concentrates on and why. Deterministic: the same data and
 * time always give the same plan.
 */
export interface PlannedUnit {
  unitId: string
  /** The unit must pass Errorless Intro before any active drill. */
  needsIntro: boolean
  reasonL1: string
}

export interface PlannedPattern {
  patternId: string
  needsIntro: boolean
  reasonL1: string
}

export interface PlannedStep {
  kind: PlanStepKind
  labelL1: string
}

export interface SessionPlan {
  mode: SessionMode
  steps: PlannedStep[]
  units: PlannedUnit[]
  /** Drills are quick decisions only, because speed of access is the focus. */
  isSpeedFocus: boolean
  hvptTrials: number
  /** Sound pair that the listening trials keep returning to; the rest are drawn by weakness. */
  leadContrastId: string | null
  patterns: PlannedPattern[]
  passage: { passageId: string; reasonL1: string } | null
}

export interface DailyPlan {
  focus: FocusId
  headlineL1: string
  rationaleL1: string
  sessions: Record<SessionMode, SessionPlan>
}

export interface DailyPlanInput {
  pack: LanguagePack
  levelSnapshot: LevelSnapshot
  units: readonly LexicalUnit[]
  patterns: readonly SentencePatternProgress[]
  hvptStats: HvptAccuracy
  passages: readonly ReadingPassage[]
  probes: readonly WeeklyTransferProbe[]
  sessions: readonly DailySessionLog[]
  now: Date
}

/** Enough forgotten items that refreshing them comes before anything else. */
export const REVIEW_BACKLOG = 5
/** Someone who skipped the first check is reminded of it after this many sessions. */
const SESSIONS_BEFORE_BASELINE = 3

const WEAK_SOUND_ATTEMPTS = 5
const WEAK_SOUND_ACCURACY = 0.7

/** What was practiced last time steps back, so that the focus rotates. */
const ROTATION_PENALTY = 0.35
/** A pattern that was never introduced blocks everything built on it. */
const BLOCKING_BONUS = 0.1
/** Weight of an ability that was never measured, or that the next level does not ask for. */
const UNKNOWN_GAP = 0.5
const NOT_REQUIRED_GAP = 0.4

/** Names of completed blocks per focus, including those of older logs. */
const FOCUS_BLOCKS: Partial<Record<FocusId, readonly string[]>> = {
  words: ['words', 'micro', 'warmup'],
  retrieval: ['words', 'micro', 'warmup'],
  sounds: ['words', 'micro', 'warmup', 'focus:hvpt'],
  patterns: ['patterns'],
  reading: ['reading'],
  speaking: ['speaking'],
}

/** The weakest sound pair with enough answers to judge it. */
function findWeakSound(stats: HvptAccuracy): { contrastId: string; accuracy: number } | null {
  const weak = Object.entries(stats)
    .filter(([, { attempts }]) => attempts >= WEAK_SOUND_ATTEMPTS)
    .map(([contrastId, { attempts, correct }]) => ({ contrastId, accuracy: correct / attempts }))
    .filter(({ accuracy }) => accuracy < WEAK_SOUND_ACCURACY)
    .sort((a, b) => a.accuracy - b.accuracy || (a.contrastId < b.contrastId ? -1 : 1))
  return weak[0] ?? null
}

export const isDueForReview = (
  item: Pick<LexicalUnit, 'fsrs' | 'introducedAtIso'>,
  now: Date,
): boolean =>
  item.introducedAtIso !== null && item.fsrs.lastReviewIso !== null && isUnitDue(item, now)

function chooseFocus(input: DailyPlanInput, dueCount: number): FocusId {
  const { levelSnapshot, patterns, hvptStats, passages, probes, sessions, now } = input
  if (dueCount >= REVIEW_BACKLOG) return 'reviews'
  const probe = getProbeStatus(probes, now)
  if (probe.isDue && (probe.kind === 'weekly' || sessions.length >= SESSIONS_BEFORE_BASELINE)) {
    return 'probe'
  }

  const gapOf = (id: RequirementId): number => {
    if (levelSnapshot.nextLevel === null) return 0
    const requirement = levelSnapshot.requirements.find((r) => r.id === id)
    if (!requirement) return NOT_REQUIRED_GAP
    if (id !== 'words' && id !== 'patterns' && !requirement.isMeasured) return UNKNOWN_GAP
    return requirement.met ? 0 : 1 - requirement.ratio01
  }

  const candidates: { focus: FocusId; score: number }[] = []
  const nextPatterns = selectPatterns(patterns, now, 1)
  if (nextPatterns.length > 0) {
    const isBlocked = patterns.some((pattern) => pattern.introducedAtIso === null)
    candidates.push({
      focus: 'patterns',
      score: gapOf('patterns') + (isBlocked ? BLOCKING_BONUS : 0),
    })
  }
  candidates.push({ focus: 'words', score: gapOf('words') })
  candidates.push({ focus: 'retrieval', score: gapOf('retrieval') })
  const weakSound = findWeakSound(hvptStats)
  if (weakSound) candidates.push({ focus: 'sounds', score: 1 - weakSound.accuracy / 2 })
  if (passages.length > 0) {
    // Reading volume is what is left when nothing else stands out.
    candidates.push({ focus: 'reading', score: Math.max(0.05, gapOf('reading')) })
    candidates.push({ focus: 'speaking', score: gapOf('speaking') })
  }

  const latest = sessions.reduce<DailySessionLog | null>(
    (a, b) => (a === null || b.dateIso > a.dateIso ? b : a),
    null,
  )
  const scoreOf = ({ focus, score }: (typeof candidates)[number]) => {
    const wasLatest = latest?.completedBlocks.some((block) => FOCUS_BLOCKS[focus]?.includes(block))
    return wasLatest ? score - ROTATION_PENALTY : score
  }
  return candidates.reduce((a, b) => (scoreOf(b) > scoreOf(a) ? b : a)).focus
}

/** The next level that asks for words or patterns at all, which may not be the very next one. */
function targetLevel(
  { levelScale }: LanguagePack,
  { nextLevel }: Pick<LevelSnapshot, 'nextLevel'>,
  id: 'words' | 'patterns',
): Level | null {
  if (nextLevel === null) return null
  const gate = levelScale.find(
    (level) =>
      level.level >= nextLevel &&
      (id === 'words' ? level.automatedUnitsTarget : level.masteredPatternsTarget) > 0,
  )
  return gate?.level ?? null
}

interface SessionSize {
  maxUnits: number
  maxIntros: number
  hvptTrials: number
  maxPatterns: number
}

/** A pattern bridge takes the place of some words, so the session keeps its length. */
const SIZES: Record<'micro' | 'full', Record<'withPatterns' | 'wordsOnly', SessionSize>> = {
  micro: {
    withPatterns: { maxUnits: 4, maxIntros: 1, hvptTrials: 0, maxPatterns: 1 },
    wordsOnly: { maxUnits: 8, maxIntros: 2, hvptTrials: 2, maxPatterns: 0 },
  },
  full: {
    withPatterns: { maxUnits: 10, maxIntros: 2, hvptTrials: 3, maxPatterns: 2 },
    wordsOnly: { maxUnits: 14, maxIntros: 3, hvptTrials: 4, maxPatterns: 0 },
  },
}

/** Patterns for a session, each with its reason. */
export function planPatterns(
  input: Pick<DailyPlanInput, 'pack' | 'patterns' | 'now'> & {
    levelSnapshot: Pick<LevelSnapshot, 'nextLevel'>
  },
  maxPatterns: number,
): PlannedPattern[] {
  const { pack, levelSnapshot } = input
  const { reasons } = pack.coachCopy
  const bridgeReason = reasons.patternBridge(targetLevel(pack, levelSnapshot, 'patterns'))
  return selectPatterns(input.patterns, input.now, maxPatterns).map(
    ({ pattern, needsIntro, isDue }) => ({
      patternId: pattern.id,
      needsIntro,
      reasonL1:
        isDue && pattern.fsrs.reps > 0
          ? reasons.patternDue
          : bridgeReason,
    }),
  )
}

/** Units for a session, in drill order, each with its reason. */
export function planUnits(
  { pack, units, now }: Pick<DailyPlanInput, 'pack' | 'units' | 'now'>,
  maxUnits: number,
  maxIntros: number,
): PlannedUnit[] {
  const { reasons } = pack.coachCopy
  return selectMicroSessionUnits(units, now, maxUnits, maxIntros).map(({ unit, needsIntro }) => ({
    unitId: unit.id,
    needsIntro,
    reasonL1: needsIntro
      ? reasons.unitNew
      : unit.fsrs.lastReviewIso === null
        ? reasons.unitUntested
        : isDueForReview(unit, now)
          ? reasons.unitDue
          : reasons.unitTrap,
  }))
}

/** Expects data of the pack's own pair, like `computeLevelSnapshot`, and ignores any other. */
export function buildDailyPlan(raw: DailyPlanInput): DailyPlan {
  const { pack, now, levelSnapshot } = raw
  const { coachCopy: copy } = pack
  const isOwn = (record: { pairId: string }) => record.pairId === pack.pairId
  const input: DailyPlanInput = {
    ...raw,
    units: raw.units.filter(isOwn),
    patterns: raw.patterns.filter(isOwn),
    passages: raw.passages.filter(isOwn),
    probes: raw.probes.filter(isOwn),
    sessions: raw.sessions.filter(isOwn),
  }

  const dueCount = [...input.units, ...input.patterns].filter((item) =>
    isDueForReview(item, now),
  ).length
  const focus = chooseFocus(input, dueCount)

  const [passage] = orderPassages(
    input.passages,
    input.sessions,
    pack.thresholds.fluencyCoverageMin,
  )
  const wasRead =
    passage && input.sessions.some((log) => log.completedBlocks.includes(passageBlock(passage.id)))
  const plannedPassage = passage
    ? {
        passageId: passage.id,
        reasonL1: wasRead ? copy.reasons.passageAgain : copy.reasons.passageNew,
      }
    : null

  const plan = (mode: SessionMode): SessionPlan => {
    const patterns =
      mode === 'full' || (mode === 'micro' && focus === 'patterns')
        ? planPatterns(input, SIZES[mode].withPatterns.maxPatterns)
        : []
    const size =
      mode === 'receptive_only'
        ? null
        : SIZES[mode][patterns.length > 0 ? 'withPatterns' : 'wordsOnly']
    const kinds: PlanStepKind[] =
      mode === 'receptive_only'
        ? ['reading']
        : [
            'words',
            ...(mode === 'full' ? (['reading', 'shadowing'] as const) : []),
            ...(patterns.length > 0 ? (['patterns'] as const) : []),
            ...(mode === 'full' ? (['speaking'] as const) : []),
          ]
    const hvptTrials = size === null ? 0 : focus === 'sounds' ? size.hvptTrials + 2 : size.hvptTrials
    return {
      mode,
      steps: kinds.map((kind) => ({ kind, labelL1: copy.stepLabels[kind] })),
      units: size ? planUnits(input, size.maxUnits, size.maxIntros) : [],
      isSpeedFocus: focus === 'retrieval',
      hvptTrials,
      leadContrastId:
        focus === 'sounds' ? (findWeakSound(input.hvptStats)?.contrastId ?? null) : null,
      patterns,
      passage: mode === 'micro' ? null : plannedPassage,
    }
  }

  return {
    focus,
    ...copy.focus[focus]({
      nextLevel:
        focus === 'words' || focus === 'patterns'
          ? targetLevel(pack, levelSnapshot, focus)
          : levelSnapshot.nextLevel,
      dueCount,
    }),
    sessions: {
      micro: plan('micro'),
      receptive_only: plan('receptive_only'),
      full: plan('full'),
    },
  }
}

/** Why a sound pair came up. */
export function soundReason(pack: LanguagePack, stats: HvptAccuracy, contrastId: string): string {
  const { attempts, correct } = stats[contrastId] ?? { attempts: 0, correct: 0 }
  const isWeak = attempts >= WEAK_SOUND_ATTEMPTS && correct / attempts < WEAK_SOUND_ACCURACY
  return isWeak ? pack.coachCopy.reasons.soundWeak : pack.coachCopy.reasons.soundRotation
}
