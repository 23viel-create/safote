import { useActivePack } from '../../components/ActivePackContext'
import { MixedText } from '../../components/MixedText'
import { TargetText } from '../../components/TargetText'
import { getRetrievability } from '../../engine/fsrs'
import type { TrackSnapshot } from '../../engine/levels'
import type { FsrsState, MasteryStage } from '../../engine/types'
import { useLearner } from '../learner/LearnerContext'
import { RawValue } from '../progress/RawValue'
import { rawTrackLine } from '../progress/TrackRow'

const CELL = 'p-2 whitespace-nowrap'
const HEAD = `${CELL} font-normal`

/** Track levels that every stage takes. For Advanced Mode, like everything in this file. */
export function StageTable({ nextStage }: { nextStage: number | null }) {
  const { stages, tracks } = useActivePack()
  return (
    <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="ספי השלבים">
      <table className="w-full text-center text-sm tabular-nums">
        <thead>
          <tr className="border-b border-line text-muted">
            <th scope="col" className={HEAD}>
              שלב
            </th>
            {tracks.map(({ id, titleL1 }) => (
              <th key={id} scope="col" className={HEAD}>
                {titleL1}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {stages.map(({ stage, requiredTrackLevels }) => (
            <tr key={stage} className={stage === nextStage ? 'bg-tint' : ''}>
              <th scope="row" className={CELL}>
                {stage}
              </th>
              {tracks.map(({ id }) => (
                <td key={id} className={CELL}>
                  {requiredTrackLevels[id]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** What each track's level is made of. */
export function TrackScoreTable({ tracks }: { tracks: readonly TrackSnapshot[] }) {
  const pack = useActivePack()
  return (
    <dl className="divide-y divide-line">
      {tracks.map((track) => (
        <div key={track.id} className="py-2">
          <dt className="font-semibold">
            {pack.tracks.find(({ id }) => id === track.id)!.titleL1}
          </dt>
          <dd>
            <RawValue>{rawTrackLine(track)}</RawValue>
            {track.advancedMetrics.map(({ kind, levels, detail }) => (
              <RawValue key={kind}>{`${kind}: ${levels.toFixed(2)} (${detail})`}</RawValue>
            ))}
          </dd>
        </div>
      ))}
    </dl>
  )
}

/** Cards that were mastered and cards that were only marked as known, told apart. */
export function FoundationTable() {
  const { foundations, seed } = useLearner()
  const rows = seed.foundations.flatMap((card) => {
    const progress = foundations.find(({ id }) => id === card.id)
    return progress ? { card, progress } : []
  })
  if (rows.length === 0) return <p className="text-muted">יופיע אחרי הכרטיס הראשון.</p>
  return (
    <dl className="divide-y divide-line">
      {rows.map(({ card, progress: { status, attempts, bestAccuracy } }) => (
        <div key={card.id} className="py-2">
          <dt>
            <MixedText>{card.titleL1}</MixedText>
          </dt>
          <dd>
            <RawValue>
              {`${status} · drills ${attempts} · best ${bestAccuracy === null ? '–' : `${Math.round(bestAccuracy * 100)}%`}`}
            </RawValue>
          </dd>
        </div>
      ))}
    </dl>
  )
}

const STAGES: Record<MasteryStage, string> = {
  target_i_plus_1: 'חדש',
  declarative: 'בתרגול',
  automated: 'אוטומטי',
}

interface MemoryRow {
  id: string
  text: string
  stage: MasteryStage
  fsrs: FsrsState
  meanRtMs?: number | null
  cvrt?: number | null
}

/** Memory state of every word and pattern that was practiced, least stable first. */
export function MemoryTable() {
  const { units, patterns, seed } = useLearner()
  const now = new Date()
  const rows: MemoryRow[] = [
    ...units,
    ...patterns.map((pattern) => ({
      ...pattern,
      text: (seed.patterns.find(({ id }) => id === pattern.id)?.frame ?? '').replace(/[[\]]/g, ''),
    })),
  ]
    .filter(({ fsrs }) => fsrs.reps > 0)
    .sort((a, b) => a.fsrs.stability - b.fsrs.stability)

  if (rows.length === 0) return <p className="text-muted">יופיע אחרי התרגול הראשון.</p>
  return (
    <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="זיכרון לפי פריט">
      <table className="w-full text-center text-sm tabular-nums">
        <thead>
          <tr className="border-b border-line text-muted">
            <th scope="col" className={`${HEAD} text-start`}>
              פריט
            </th>
            <th scope="col" className={HEAD}>
              יציבות, ימים
            </th>
            <th scope="col" className={HEAD}>
              סיכוי לשליפה
            </th>
            <th scope="col" className={HEAD}>
              <bdi lang="en">RT ms</bdi>
            </th>
            <th scope="col" className={HEAD}>
              <bdi lang="en">CVRT</bdi>
            </th>
            <th scope="col" className={HEAD}>
              שלב
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {rows.map((row) => (
            <tr key={row.id}>
              <th scope="row" className={`${CELL} text-start font-normal`}>
                <TargetText>{row.text}</TargetText>
              </th>
              <td className={CELL}>{row.fsrs.stability.toFixed(1)}</td>
              <td className={CELL}>{Math.round(getRetrievability(row, now) * 100)}%</td>
              <td className={CELL}>{row.meanRtMs ? Math.round(row.meanRtMs) : '-'}</td>
              <td className={CELL}>{row.cvrt ? row.cvrt.toFixed(2) : '-'}</td>
              <td className={CELL}>{STAGES[row.stage]}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
