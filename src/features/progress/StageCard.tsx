import type { ProgressionSnapshot } from '../../engine/levels'
import type { TrackId } from '../../engine/types'
import type { StageJumpPlan } from '../../engine/assessments'
import { SecondaryButton } from '../../components/buttons'
import { useActivePack } from '../../components/ActivePackContext'
import { MixedText } from '../../components/MixedText'
import { jumpHint } from '../assessments/jumpText'
import { useLearner } from '../learner/LearnerContext'
import { TrackRow } from './TrackRow'
import { paceLine } from './format'

interface StageCardProps {
  snapshot: ProgressionSnapshot
  onOpenTrack?: (trackId: TrackId) => void
  /** Shows a link to the dashboard; without it the card shows the stage's summary. */
  onOpenDetails?: () => void
  /** Offers the test for the next stage. */
  jump?: { plan: StageJumpPlan; onOpen: () => void } | null
}

/** The official stage in the active language, and how far each track is towards the next one. */
export function StageCard({ snapshot, onOpenTrack, onOpenDetails, jump }: StageCardProps) {
  const pack = useActivePack()
  const { stages } = pack
  const { sessionLogs } = useLearner()
  const { currentStage, officialStageDef, nextStageDef, tracks, blockingTracks } = snapshot
  // With every track still open there is nothing to single out.
  const isSelective = blockingTracks.length < tracks.filter((t) => t.nextStageReq > 0).length

  return (
    <section
      aria-labelledby="stage-heading"
      className="rounded-2xl border border-line bg-surface p-4"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-muted">
            שלב {currentStage} מתוך {stages.length}
          </p>
          <h2 id="stage-heading" className="text-xl leading-tight font-bold">
            <MixedText isPlain>{officialStageDef.titleL1}</MixedText>
          </h2>
        </div>
        {onOpenDetails && (
          <button
            type="button"
            aria-label="לפרטים על ההתקדמות שלי"
            onClick={onOpenDetails}
            className="touch-target focus-ring -my-2 -me-2 shrink-0 rounded-xl px-2 text-sm text-accent"
          >
            לפרטים
          </button>
        )}
      </div>
      {!onOpenDetails && <p className="mt-1 text-muted"><MixedText>{officialStageDef.summaryL1}</MixedText></p>}
      {nextStageDef && (
        <p className="mt-1 text-sm">
          בדרך לשלב {nextStageDef.stage}: <MixedText isPlain>{nextStageDef.titleL1}</MixedText>
        </p>
      )}
      <p className="mt-0.5 text-sm text-muted">{paceLine(snapshot, sessionLogs.length)}</p>

      <ul className="-mx-3 mt-2 flex flex-col gap-0.5">
        {tracks.map((track) => (
          <li key={track.id}>
            <TrackRow
              track={track}
              isHighlighted={isSelective && track.isBlockingNextStage}
              onOpen={onOpenTrack && (() => onOpenTrack(track.id))}
            />
          </li>
        ))}
      </ul>
      {jump && (
        <div className="mt-3 border-t border-line pt-3">
          <SecondaryButton
            className="w-full"
            aria-describedby="jump-hint"
            onClick={jump.onOpen}
          >
            מבחן קפיצה לשלב {jump.plan.nextStage}
          </SecondaryButton>
          <p id="jump-hint" className="mt-1.5 text-center text-sm text-muted">
            {jumpHint(jump.plan, pack, new Date())}
          </p>
        </div>
      )}
    </section>
  )
}
