import { isUnitDue } from './fsrs'
import { type HvptAccuracy, isContrastPassed } from './hvpt'
import { isFoundationDone, selectNextFoundation } from './foundations'
import type { ProgressionSnapshot, TrackSnapshot } from './levels'
import { isDialogue, openPassages, orderPassages, passageBlock } from './passageOrder'
import { selectPatterns } from './patterns'
import { selectMicroSessionUnits } from './planner'
import { getProbeStatus } from './probeSchedule'
import type {
  AssessmentRecord,
  DailySessionLog,
  FocusId,
  FoundationCardRef,
  FoundationLessonProgress,
  LanguagePack,
  LexicalUnit,
  PlanStepKind,
  ReadingPassage,
  SentencePatternProgress,
  SessionMode,
  TrackId,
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
  /** The story to read, or to speak about in a session without reading. */
  passage: { passageId: string; reasonL1: string } | null
  foundation: { cardId: string; reasonL1: string } | null
}

export interface DailyPlan {
  focus: FocusId
  /** The track that the focus belongs to; `null` for reviews and probes. */
  focusTrack: TrackId | null
  headlineL1: string
  rationaleL1: string
  sessions: Record<SessionMode, SessionPlan>
}

export interface DailyPlanInput {
  pack: LanguagePack
  progression: ProgressionSnapshot
  foundationCards: readonly FoundationCardRef[]
  foundations: readonly FoundationLessonProgress[]
  units: readonly LexicalUnit[]
  patterns: readonly SentencePatternProgress[]
  hvptStats: HvptAccuracy
  passages: readonly ReadingPassage[]
  probes: readonly WeeklyTransferProbe[]
  sessions: readonly DailySessionLog[]
  assessment: AssessmentRecord | null
  /** Share of a pattern's time that an item takes, for items that take less than 1. */
  patternCosts?: Readonly<Record<string, number>>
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
/** What a stage jump has just shown to be missing comes forward. */
const JUMP_GAP_BONUS = 0.3
/** How a session log records that it was about one track. */
export const trackBlock = (trackId: TrackId) => `track:${trackId}`
/** How a session log records which foundation card was practiced. */
export const foundationBlock = (cardId: string) => `foundation:${cardId}`

/** Names of completed blocks per track, including those of older logs. */
const TRACK_BLOCKS: Record<TrackId, readonly string[]> = {
  letters_sounds: ['focus:hvpt', 'letters'],
  vocabulary: ['words', 'micro', 'warmup', 'focus:intro', 'focus:orthographic', 'focus:semantic'],
  patterns: ['patterns'],
  reading: ['reading'],
  speaking: ['speaking', 'shadowing'],
}

/** Whether something in the session practiced the track. */
export const isTrackPracticed = (
  { completedBlocks }: Pick<DailySessionLog, 'completedBlocks'>,
  trackId: TrackId,
  foundationCards: readonly Pick<FoundationCardRef, 'id' | 'trackId'>[],
): boolean =>
  completedBlocks.some(
    (block) =>
      block === trackBlock(trackId) ||
      TRACK_BLOCKS[trackId].includes(block) ||
      foundationCards.some((card) => card.trackId === trackId && block === foundationBlock(card.id)),
  )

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

const nextCard = (
  { foundationCards, foundations }: Pick<DailyPlanInput, 'foundationCards' | 'foundations'>,
  trackId: TrackId,
) => selectNextFoundation(foundationCards, foundations, trackId)

/**
 * The exercise that moves a track forward now; `null` if the pack has nothing for it.
 *
 * In the patterns track, cards explain a rule and patterns put one to use, so the two take
 * turns. Other cards come before the exercises that build on them.
 */
function activityFor(trackId: TrackId, input: DailyPlanInput): FocusId | null {
  const { foundationCards, foundations, hvptStats, passages, patterns, units, now } = input
  const { currentStage } = input.progression
  switch (trackId) {
    case 'letters_sounds':
      return !findWeakSound(hvptStats) && nextCard(input, trackId) ? 'foundations' : 'sounds'
    case 'vocabulary': {
      const isAllTested = units.every((unit) => unit.fsrs.lastReviewIso !== null)
      return units.length > 0 && isAllTested ? 'retrieval' : 'words'
    }
    case 'patterns': {
      const doneCards = foundationCards.filter(
        (card) =>
          card.trackId === trackId &&
          isFoundationDone(foundations.find(({ id }) => id === card.id)),
      ).length
      const introduced = patterns.filter(({ introducedAtIso }) => introducedAtIso !== null).length
      const hasPatterns = selectPatterns(patterns, now, 1).length > 0
      const hasCard = nextCard(input, trackId) !== null
      if (hasCard && (!hasPatterns || doneCards <= introduced)) return 'foundations'
      return hasPatterns ? 'patterns' : null
    }
    case 'reading':
      return openPassages(passages, currentStage, 'reading').some((p) => !isDialogue(p))
        ? trackId
        : null
    case 'speaking':
      return openPassages(passages, currentStage, 'speaking').length > 0 ? trackId : null
  }
}

/** Whether checks at this stage may expect reading in the target script. */
export const hasScriptChecks = (
  { scriptChecksFromStage = 1 }: Pick<LanguagePack, 'scriptChecksFromStage'>,
  currentStage: number,
): boolean => currentStage >= scriptChecksFromStage

interface Choice {
  focus: FocusId
  focusTrack: TrackId | null
}

function chooseFocus(input: DailyPlanInput, dueCount: number): Choice {
  const { progression, hvptStats, probes, sessions, foundationCards, now } = input
  if (dueCount >= REVIEW_BACKLOG) return { focus: 'reviews', focusTrack: null }
  const probe = getProbeStatus(probes, now)
  if (
    hasScriptChecks(input.pack, progression.currentStage) &&
    probe.isDue &&
    (probe.kind === 'weekly' || sessions.length >= SESSIONS_BEFORE_BASELINE)
  ) {
    return { focus: 'probe', focusTrack: null }
  }

  const latest = sessions.reduce<DailySessionLog | null>(
    (a, b) => (a === null || b.dateIso > a.dateIso ? b : a),
    null,
  )
  const wasLatest = (id: TrackId) =>
    latest !== null && isTrackPracticed(latest, id, foundationCards)

  const failedJump = input.assessment?.failedJump
  const isJumpGap = (id: TrackId) =>
    failedJump?.nextStage === progression.nextStage && failedJump.remainingTracks.includes(id)

  const weakSound = findWeakSound(hvptStats)
  const scoreOf = ({ id, isBlockingNextStage, windowRatio01 }: TrackSnapshot) => {
    // Only what holds the next stage back counts; reading volume is what is left otherwise.
    const gap = isBlockingNextStage ? 1 - windowRatio01 : id === 'reading' ? 0.05 : 0
    const confusion = id === 'letters_sounds' && weakSound ? 1 - weakSound.accuracy / 2 : 0
    const bonus = isBlockingNextStage && isJumpGap(id) ? JUMP_GAP_BONUS : 0
    return Math.max(gap, confusion) + bonus - (wasLatest(id) ? ROTATION_PENALTY : 0)
  }
  const candidates = progression.tracks.flatMap((track) => {
    const focus = activityFor(track.id, input)
    return focus ? { focus, focusTrack: track.id, score: scoreOf(track) } : []
  })
  const best = candidates.reduce<(typeof candidates)[number] | null>(
    (a, b) => (a === null || b.score > a.score ? b : a),
    null,
  )
  return best
    ? { focus: best.focus, focusTrack: best.focusTrack }
    : { focus: 'words', focusTrack: 'vocabulary' }
}

/** The next stage that asks for this track at all, which may not be the very next one. */
function targetStage(
  { stages }: LanguagePack,
  { nextStage }: Pick<ProgressionSnapshot, 'nextStage'>,
  trackId: TrackId,
): number | null {
  if (nextStage === null) return null
  const target = stages.find(
    ({ stage, requiredTrackLevels }) => stage >= nextStage && requiredTrackLevels[trackId] > 0,
  )
  return target?.stage ?? null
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

/** Trials that take the place of words when the ear is the focus. */
const SOUND_FOCUS_TRIALS = 3

/** Patterns for a session, each with its reason. */
export function planPatterns(
  input: Pick<DailyPlanInput, 'pack' | 'patterns' | 'patternCosts' | 'now'> & {
    progression: Pick<ProgressionSnapshot, 'nextStage'>
  },
  maxPatterns: number,
): PlannedPattern[] {
  const { pack, progression } = input
  const { reasons } = pack.coachCopy
  const bridgeReason = reasons.patternBridge(targetStage(pack, progression, 'patterns'))
  const costOf = (id: string) => input.patternCosts?.[id] ?? 1
  return selectPatterns(input.patterns, input.now, maxPatterns, 1, costOf).map(
    ({ pattern, needsIntro, isDue }) => ({
      patternId: pattern.id,
      needsIntro,
      reasonL1: isDue && pattern.fsrs.reps > 0 ? reasons.patternDue : bridgeReason,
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

/** Drops records of other pairs. */
function ownData(raw: DailyPlanInput): DailyPlanInput {
  const isOwn = (record: { pairId: string }) => record.pairId === raw.pack.pairId
  return {
    ...raw,
    foundations: raw.foundations.filter(isOwn),
    units: raw.units.filter(isOwn),
    patterns: raw.patterns.filter(isOwn),
    passages: raw.passages.filter(isOwn),
    probes: raw.probes.filter(isOwn),
    sessions: raw.sessions.filter(isOwn),
    assessment: raw.assessment && isOwn(raw.assessment) ? raw.assessment : null,
  }
}

/** The least-read story for reading; the best-known one for speaking without reading first. */
function planPassage(
  { pack, passages, sessions, progression }: DailyPlanInput,
  use: 'reading' | 'speaking' = 'reading',
): SessionPlan['passage'] {
  const { reasons } = pack.coachCopy
  const ordered = orderPassages(
    openPassages(passages, progression.currentStage, use),
    sessions,
    pack.thresholds.fluencyCoverageMin,
  )
  const passage = use === 'reading' ? ordered[0] : ordered.at(-1)
  if (!passage) return null
  const wasRead = sessions.some((log) => log.completedBlocks.includes(passageBlock(passage.id)))
  return { passageId: passage.id, reasonL1: wasRead ? reasons.passageAgain : reasons.passageNew }
}

function planFoundation(input: DailyPlanInput, trackId: TrackId | null): SessionPlan['foundation'] {
  const card = trackId && nextCard(input, trackId)
  if (!card) return null
  const { pack, progression } = input
  return {
    cardId: card.id,
    reasonL1: pack.coachCopy.reasons.foundation(targetStage(pack, progression, trackId)),
  }
}

/** The pair that listening should return to: the weakest, or else the closest to being passed. */
function chooseLeadContrast(stats: HvptAccuracy): string | null {
  const open = Object.entries(stats)
    .filter(([, accuracy]) => !isContrastPassed(accuracy))
    .sort(([idA, a], [idB, b]) => b.correct - a.correct || (idA < idB ? -1 : 1))
  return findWeakSound(stats)?.contrastId ?? open[0]?.[0] ?? null
}

/** Expects data of the pack's own pair, like `computeProgressionSnapshot`, and ignores any other. */
export function buildDailyPlan(raw: DailyPlanInput): DailyPlan {
  const input = ownData(raw)
  const { pack, now, progression } = input
  const { coachCopy: copy } = pack

  const dueCount = [...input.units, ...input.patterns].filter((item) =>
    isDueForReview(item, now),
  ).length
  const { focus, focusTrack } = chooseFocus(input, dueCount)
  const plannedPassage = planPassage(input)
  const isPlannedDialogue = input.passages.some(
    (passage) => passage.id === plannedPassage?.passageId && isDialogue(passage),
  )
  const foundation = focus === 'foundations' ? planFoundation(input, focusTrack) : null

  const plan = (mode: SessionMode): SessionPlan => {
    const step = (kind: PlanStepKind) => ({
      kind,
      labelL1:
        (kind === 'reading' && isPlannedDialogue && copy.stepLabels.dialogue) ||
        copy.stepLabels[kind],
    })
    if (mode === 'receptive_only' || (mode === 'micro' && foundation)) {
      // A card with its drill takes the whole of a short session.
      const isReading = mode === 'receptive_only'
      return {
        ...emptyPlan(mode),
        steps: [step(isReading ? 'reading' : 'foundation')],
        passage: isReading ? plannedPassage : null,
        foundation: isReading ? null : foundation,
      }
    }
    if (mode === 'micro' && focus === 'speaking') {
      // The free rounds take longer than a short session, but repeating aloud fits in.
      return {
        ...emptyPlan(mode),
        steps: [step('shadowing')],
        passage: planPassage(input, 'speaking'),
      }
    }
    const patterns =
      mode === 'full' || focus === 'patterns'
        ? planPatterns(input, foundation ? 1 : SIZES[mode].withPatterns.maxPatterns)
        : []
    const size = SIZES[mode][patterns.length > 0 || foundation ? 'withPatterns' : 'wordsOnly']
    const kinds: PlanStepKind[] = [
      ...(foundation ? (['foundation'] as const) : []),
      'words',
      ...(mode === 'full' ? (['reading', 'shadowing'] as const) : []),
      ...(patterns.length > 0 ? (['patterns'] as const) : []),
      ...(mode === 'full' ? (['speaking'] as const) : []),
    ]
    const isSoundFocus = focus === 'sounds'
    return {
      mode,
      steps: kinds.map(step),
      units: planUnits(
        input,
        isSoundFocus ? size.maxUnits - SOUND_FOCUS_TRIALS : size.maxUnits,
        size.maxIntros,
      ),
      isSpeedFocus: focus === 'retrieval',
      hvptTrials: size.hvptTrials + (isSoundFocus ? SOUND_FOCUS_TRIALS : 0),
      leadContrastId: isSoundFocus ? chooseLeadContrast(input.hvptStats) : null,
      patterns,
      passage: mode === 'micro' ? null : plannedPassage,
      foundation,
    }
  }

  const { tracks, currentStage } = progression
  const titleOf = (id: TrackId) => pack.tracks.find((track) => track.id === id)!.titleL1
  const focused = tracks.find(({ id }) => id === focusTrack)
  const ahead = tracks
    // A track that no stage has asked for yet is not ahead of anything.
    .filter(
      ({ id, reachedStage, currentLevel }) =>
        id !== focusTrack && currentLevel > 0 && reachedStage > currentStage,
    )
    .reduce<TrackSnapshot | null>(
      (a, b) => (a === null || b.reachedStage > a.reachedStage ? b : a),
      null,
    )
  return {
    focus,
    focusTrack,
    ...copy.focus[focus]({
      nextStage: focusTrack
        ? targetStage(pack, progression, focusTrack)
        : progression.nextStage,
      dueCount,
      blocking: focused?.isBlockingNextStage
        ? {
            titleL1: titleOf(focused.id),
            level: focused.currentLevel,
            requiredLevel: focused.nextStageReq,
          }
        : null,
      ahead: ahead && { titleL1: titleOf(ahead.id), stage: ahead.reachedStage },
      cardTitleL1:
        input.foundationCards.find(({ id }) => id === foundation?.cardId)?.titleL1 ?? null,
    }),
    sessions: {
      micro: plan('micro'),
      receptive_only: plan('receptive_only'),
      full: plan('full'),
    },
  }
}

const emptyPlan = (mode: SessionMode): SessionPlan => ({
  mode,
  steps: [],
  units: [],
  isSpeedFocus: false,
  hvptTrials: 0,
  leadContrastId: null,
  patterns: [],
  passage: null,
  foundation: null,
})

/** Listening trials in a session that is about nothing else. */
const TRACK_HVPT_TRIALS = 10

/**
 * A short session for one track of the learner's choice. `null` if the track has reached its
 * lookahead cap, or the pack has nothing to practice in it.
 */
export function buildTrackSession(raw: DailyPlanInput, trackId: TrackId): SessionPlan | null {
  const input = ownData(raw)
  const { pack, progression } = input
  if (progression.tracks.find(({ id }) => id === trackId)?.isAtLookaheadCap) return null
  const activity = activityFor(trackId, input)
  const session = (kinds: PlanStepKind[], content: Partial<SessionPlan>): SessionPlan => ({
    ...emptyPlan(trackId === 'reading' ? 'receptive_only' : 'micro'),
    steps: kinds.map((kind) => ({ kind, labelL1: pack.coachCopy.stepLabels[kind] })),
    ...content,
  })
  switch (activity) {
    case 'foundations':
      return session(['foundation'], { foundation: planFoundation(input, trackId) })
    case 'sounds':
      return session(['words'], {
        hvptTrials: TRACK_HVPT_TRIALS,
        leadContrastId: chooseLeadContrast(input.hvptStats),
      })
    case 'words':
    case 'retrieval': {
      const { maxUnits, maxIntros } = SIZES.micro.wordsOnly
      const units = planUnits(input, maxUnits, maxIntros)
      if (units.length === 0) return null
      return session(['words'], { units, isSpeedFocus: activity === 'retrieval' })
    }
    case 'patterns':
      return session(['patterns'], { patterns: planPatterns(input, 1) })
    case 'reading':
      return session(['reading'], { passage: planPassage(input) })
    case 'speaking':
      return session(['shadowing', 'speaking'], { passage: planPassage(input, 'speaking') })
    default:
      return null
  }
}

/** Why a sound pair came up. */
export function soundReason(pack: LanguagePack, stats: HvptAccuracy, contrastId: string): string {
  const { attempts, correct } = stats[contrastId] ?? { attempts: 0, correct: 0 }
  const isWeak = attempts >= WEAK_SOUND_ATTEMPTS && correct / attempts < WEAK_SOUND_ACCURACY
  return isWeak ? pack.coachCopy.reasons.soundWeak : pack.coachCopy.reasons.soundRotation
}
