import { useActivePack } from '../../components/ActivePackContext'
import { TargetText } from '../../components/TargetText'
import { getRetrievability } from '../../engine/fsrs'
import type { FsrsState, MasteryStage } from '../../engine/types'
import { useLearner } from '../learner/LearnerContext'

const CELL = 'p-2 whitespace-nowrap'
const HEAD = `${CELL} font-normal`

/** The exact gates of every level. For Advanced Mode, like everything in this file. */
export function GateTable({ currentLevel }: { currentLevel: number }) {
  const { levelScale, readingSpeedUnit, l1Code } = useActivePack()
  return (
    <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="ספי הרמות">
      <table dir="ltr" lang="en" className="w-full text-center text-sm tabular-nums">
        <thead>
          <tr className="border-b border-line text-muted">
            {['רמה', 'מילים', 'תבניות'].map((label) => (
              <th key={label} scope="col" lang={l1Code} className={HEAD}>
                {label}
              </th>
            ))}
            {[readingSpeedUnit.toUpperCase(), 'RT ms', 'CVRT', 'MLR'].map((label) => (
              <th key={label} scope="col" className={HEAD}>
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {levelScale.slice(1).map((gate) => (
            <tr key={gate.level} className={gate.level === currentLevel + 1 ? 'bg-tint' : ''}>
              <th scope="row" className={CELL}>
                {gate.level}
              </th>
              <td className={CELL}>≥ {gate.automatedUnitsTarget}</td>
              <td className={CELL}>≥ {gate.masteredPatternsTarget}</td>
              <td className={CELL}>{gate.minReadingSpeed ? `≥ ${gate.minReadingSpeed}` : '–'}</td>
              <td className={CELL}>{gate.maxMeanRtMs ? `≤ ${gate.maxMeanRtMs}` : '–'}</td>
              <td className={CELL}>{gate.maxCvrt ? `≤ ${gate.maxCvrt}` : '–'}</td>
              <td className={CELL}>{gate.minMlr ? `≥ ${gate.minMlr}` : '–'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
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
