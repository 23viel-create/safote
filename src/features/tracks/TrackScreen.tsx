import { useActivePack } from '../../components/ActivePackContext'
import { ScreenHeader } from '../../components/ScreenHeader'
import { PrimaryButton, SecondaryButton } from '../../components/buttons'
import { isLetterDone } from '../../engine/letters'
import { LOOKAHEAD_STAGES, type TrackSnapshot } from '../../engine/levels'
import type { TrackId } from '../../engine/types'
import { FoundationList } from '../foundations/FoundationList'
import { useLearner } from '../learner/LearnerContext'
import { useCoach } from '../learner/useCoach'
import { RawValue } from '../progress/RawValue'
import { rawTrackLine } from '../progress/TrackRow'
import { usePreferences } from '../settings/PreferencesContext'
import { useScrollToTop } from '../shared/useScrollToTop'

interface TrackScreenProps {
  trackId: TrackId
  onPractice: () => void
  onOpenCard: (cardId: string) => void
  onOpenLetters: () => void
  onClose: () => void
}

/** One track as a whole: how much of it is done, and how far it can go right now. */
export function TrackScreen({ trackId, onPractice, onOpenCard, onOpenLetters, onClose }: TrackScreenProps) {
  const pack = useActivePack()
  const { seed, letters } = useLearner()
  const { snapshot, planTrack } = useCoach()
  const { advancedMetricsMode } = usePreferences()
  const track = snapshot.tracks.find(({ id }) => id === trackId)!
  const { titleL1, descriptionL1, lookaheadPolicy, levelSources } = pack.tracks.find(({ id }) => id === trackId)!
  const { currentLevel, maxLevel, isAtLookaheadCap, bankedLevels } = track
  const isOpenToEnd = lookaheadPolicy === 'unbounded'
  const cards = seed.foundations.filter((card) => card.trackId === trackId)
  const session = planTrack(trackId)
  const { symbols, copyL1: scriptCopy } = pack.scriptSystem
  const hasLetters = levelSources.some(({ kind }) => kind === 'letters') && symbols.length > 0

  /** What opens the next cap: the tracks that hold the next stage back. */
  const openers = snapshot.blockingTracks
    .filter((id) => id !== trackId)
    .map((id) => pack.tracks.find((definition) => definition.id === id)!.titleL1)

  useScrollToTop(trackId)

  return (
    <>
      <ScreenHeader title={titleL1} onClose={onClose} closeLabel="חזרה" />
      <main className="flex flex-1 flex-col gap-6 pb-6">
        <section className="rounded-2xl border border-line bg-surface p-4">
          <h2 className="text-xl font-bold tabular-nums">
            רמה {currentLevel} מתוך {maxLevel}
            {isOpenToEnd && <span className="font-normal text-muted"> · פתוח עד הסוף</span>}
          </h2>
          <p className="mt-1 text-muted">{descriptionL1}</p>
          <FullTrackBar track={track} isOpenToEnd={isOpenToEnd} />
          {bankedLevels > 0 && (
            <p className="mt-2 text-sm text-muted">
              {bankedLevels === 1
                ? 'עוד רמה אחת שמורה לכם, ותיספר בשלב הבא.'
                : `עוד ${bankedLevels} רמות שמורות לכם, וייספרו עם עליית השלב.`}
            </p>
          )}
          {advancedMetricsMode && (
            <div className="mt-3 border-t border-line pt-2">
              <RawValue>{rawTrackLine(track)}</RawValue>
              {track.advancedMetrics.map(({ kind, levels, detail }) => (
                <RawValue key={kind}>{`${kind}: ${levels.toFixed(2)} (${detail})`}</RawValue>
              ))}
            </div>
          )}
        </section>

        {session ? (
          <PrimaryButton onClick={onPractice}>
            {session.foundation ? 'לנושא הבא במסלול' : 'תרגול קצר במסלול הזה'}
          </PrimaryButton>
        ) : (
          <p role="status" className="rounded-2xl bg-tint p-4">
            {isAtLookaheadCap
              ? `הגעתם לגבול של השלב הנוכחי במסלול הזה. ${
                  openers.length > 0
                    ? `כדי לפתוח את ההמשך, כדאי להתקדם עכשיו ב${openers.join(', ב')}.`
                    : ''
                }`
              : 'אין כרגע מה לתרגל כאן. התרגול יחזור כשיגיע הזמן לרענן.'}
          </p>
        )}

        {hasLetters && (
          <section aria-labelledby="letters-heading">
            <h2 id="letters-heading" className="text-lg font-bold">
              {scriptCopy?.titleL1 ?? 'אותיות'}
            </h2>
            <p className="mt-1 mb-3 text-muted">
              {letters.filter(isLetterDone).length} מתוך {symbols.length} כבר אצלכם.{' '}
              {scriptCopy?.introL1 ??
                'כאן רואים מה כל אות עושה, ומתרגלים אותה לבד.'}
            </p>
            <SecondaryButton className="w-full" onClick={onOpenLetters}>
              {scriptCopy?.backL1 ?? 'לכל האותיות'}
            </SecondaryButton>
          </section>
        )}

        {cards.length > 0 && (
          <section aria-labelledby="cards-heading">
            <h2 id="cards-heading" className="text-lg font-bold">
              יסודות ומבנה
            </h2>
            <FoundationList cards={cards} onOpen={onOpenCard} />
          </section>
        )}
      </main>
    </>
  )
}

/** The whole track with three marks: where it stands, what the next stage takes, and the cap. */
function FullTrackBar({ track, isOpenToEnd }: { track: TrackSnapshot; isOpenToEnd: boolean }) {
  const { currentLevel, maxLevel, fullRatio01, nextStageReq, unlockableCapLevel } = track
  const position = (level: number) => `${(level / maxLevel) * 100}%`
  return (
    <>
      <div
        role="progressbar"
        aria-label="ביחס למה שאפשר"
        aria-valuemin={0}
        aria-valuemax={maxLevel}
        aria-valuenow={currentLevel}
        aria-valuetext={`רמה ${currentLevel} מתוך ${maxLevel}`}
        className="relative mt-5 h-3 rounded-full bg-line"
      >
        {/* What is open now, then what is done. */}
        <div
          className="absolute inset-y-0 start-0 rounded-full bg-highlight"
          style={{ width: position(unlockableCapLevel) }}
        />
        <div
          className="animate-fill absolute inset-y-0 start-0 rounded-full bg-accent"
          style={{ width: `${fullRatio01 * 100}%` }}
        />
        {nextStageReq > 0 && (
          <div
            className="absolute -inset-y-1.5 -ms-0.5 w-1 rounded-full bg-ink"
            style={{ insetInlineStart: position(nextStageReq) }}
          />
        )}
      </div>
      <ul className="mt-4 flex flex-col gap-1.5 text-sm">
        <Legend mark="h-3 w-3 rounded-full bg-accent">כאן אתם עכשיו: רמה {currentLevel}</Legend>
        {nextStageReq > 0 && (
          <Legend mark="h-4 w-1 rounded-full bg-ink">היעד לשלב הבא: רמה {nextStageReq}</Legend>
        )}
        <Legend mark="h-3 w-3 rounded-full border border-edge bg-highlight">
          {isOpenToEnd ? (
            <>פתוח עכשיו: עד הסוף, 100%</>
          ) : (
            <>
              פתוח עכשיו: עד רמה {unlockableCapLevel} (
              <bdi dir="ltr">+{LOOKAHEAD_STAGES}</bdi> שלבים)
            </>
          )}
        </Legend>
      </ul>
    </>
  )
}

function Legend({ mark, children }: { mark: string; children: React.ReactNode }) {
  return (
    <li className="flex items-center gap-2">
      <span aria-hidden="true" className="grid w-4 shrink-0 place-items-center">
        <span className={mark} />
      </span>
      <span className="tabular-nums">{children}</span>
    </li>
  )
}
