import { useActivePack } from '../../components/ActivePackContext'
import { MixedText } from '../../components/MixedText'
import { ScreenHeader } from '../../components/ScreenHeader'
import { PrimaryButton, SecondaryButton } from '../../components/buttons'
import type { TrackId } from '../../engine/types'
import { type NorthStarId, computeNorthStars, getProbeStatus } from '../../engine/probeSchedule'
import { useLearner } from '../learner/LearnerContext'
import { useCoach } from '../learner/useCoach'
import { StageCard } from '../progress/StageCard'
import { usePreferences } from '../settings/PreferencesContext'
import { AdvancedModeSwitch } from '../settings/toggles'
import { useScrollToTop } from '../shared/useScrollToTop'
import { CapabilityOdometer } from './CapabilityOdometer'
import { PlainTrends } from './PlainTrends'
import { FoundationTable, MemoryTable, StageTable, TrackScoreTable } from './RawTables'
import { TrendChart } from './TrendChart'
import { metricViews } from './metrics'

const SECTIONS: { title: string; note?: string; ids: NorthStarId[] }[] = [
  { title: 'קריאה', ids: ['unseenReadingSpeed'] },
  { title: 'הבנה מיידית של מילים', ids: ['semanticMeanRtMs', 'semanticCvrt'] },
  {
    title: 'דיבור רציף',
    note: 'הערכה אקוסטית לפי עוצמת הקול בלבד. נמדד החל מהבדיקה השבועית הראשונה.',
    ids: ['meanLengthOfRun', 'midClausePausesPerMin'],
  },
]

interface DashboardScreenProps {
  onClose: () => void
  onMeasure: () => void
  onRediagnose: () => void
  onOpenTrack: (trackId: TrackId) => void
  onOpenCustomPassages: () => void
}

export function DashboardScreen({
  onClose,
  onMeasure,
  onRediagnose,
  onOpenTrack,
  onOpenCustomPassages,
}: DashboardScreenProps) {
  const { stages, tracks } = useActivePack()
  const { probes, ai } = useLearner()
  const { snapshot } = useCoach()
  const { advancedMetricsMode } = usePreferences()
  useScrollToTop('dashboard')
  const { currentStage, nextStage, blockingTracks } = snapshot
  const { kind } = getProbeStatus(probes, new Date())

  return (
    <>
      <ScreenHeader title="ההתקדמות שלי" onClose={onClose} closeLabel="חזרה" />
      <main className="flex flex-1 flex-col gap-8 pb-6">
        <AdvancedModeSwitch />
        <StageCard snapshot={snapshot} onOpenTrack={onOpenTrack} />

        {nextStage !== null && (
          <section>
            <h2 className="text-lg font-bold">מה יפתח את שלב {nextStage}</h2>
            <p className="mt-1 text-muted">
              {`${blockingTracks
                .map((id) => tracks.find((track) => track.id === id)!.titleL1)
                .join(', ')}. שלב נפתח כשכל המסלולים מגיעים ליעד, ומה שכבר הושג נשמר.`}
            </p>
          </section>
        )}

        <section className="flex flex-col gap-3">
          <h2 className="text-lg font-bold">מאז הבדיקה הראשונה</h2>
          <PlainTrends />
        </section>

        <details>
          <summary className="touch-target focus-ring flex cursor-pointer items-center text-sm text-accent">
            כל השלבים, מ-1 עד {stages.length}
          </summary>
          <ol className="divide-y divide-line">
            {stages.map(({ stage, titleL1, summaryL1 }) => (
              <li
                key={stage}
                aria-current={stage === currentStage ? 'step' : undefined}
                className="flex gap-3 py-3"
              >
                <span
                  className={`grid size-7 shrink-0 place-items-center rounded-full text-sm font-semibold ${stage <= currentStage ? 'bg-accent text-on-accent' : 'bg-tint'}`}
                >
                  {stage}
                </span>
                <span>
                  <span className="font-semibold">
                    <MixedText isPlain>{titleL1}</MixedText>
                  </span>
                  <span className="block text-sm text-muted"><MixedText>{summaryL1}</MixedText></span>
                </span>
              </li>
            ))}
          </ol>
        </details>

        {advancedMetricsMode && <RawMetrics />}

        <div className="mt-auto flex flex-col gap-3">
          <PrimaryButton onClick={onMeasure}>
            {kind === 'baseline' ? 'לבדיקת הפתיחה' : 'לבדיקה שבועית עכשיו'}
          </PrimaryButton>
          {kind !== 'baseline' && (
            <div>
              <SecondaryButton className="w-full" onClick={onRediagnose}>
                אבחון מחדש (מקדם בלבד)
              </SecondaryButton>
              <p className="mt-1.5 text-center text-sm text-muted">
                רמות שכבר השגתם לעולם לא יורדות.
              </p>
            </div>
          )}
          {ai ? (
            <SecondaryButton onClick={onOpenCustomPassages}>צור קטע קריאה מותאם</SecondaryButton>
          ) : (
            <p className="text-center text-sm text-muted">
              קטעי קריאה בנושא שלכם: זמין עם מפתח אישי בהגדרות
            </p>
          )}
        </div>
      </main>
    </>
  )
}

/** Everything Advanced Mode adds: trends in numbers, exact gates and memory state. */
function RawMetrics() {
  const { thresholds, readingSpeedUnit, l1Code } = useActivePack()
  const { probes } = useLearner()
  const { snapshot } = useCoach()
  const trends = computeNorthStars(probes, thresholds)
  const views = metricViews(thresholds, readingSpeedUnit)
  const hasUncounted = trends.unseenReadingSpeed.points.some((point) => !point.isCounted)
  const ordered = [...probes].sort((a, b) => a.weekNumber - b.weekNumber)


  return (
    <>
        {probes.length === 0 ? (
          <p className="text-muted">
            המדדים יופיעו כאן אחרי בדיקת הפתיחה.
          </p>
        ) : (
          SECTIONS.map(({ title, note, ids }) => (
            <section key={title} className="flex flex-col gap-3">
              <div>
                <h2 className="text-lg font-bold">{title}</h2>
                {note && <p className="mt-1 text-sm text-muted">{note}</p>}
              </div>
              {ids.map((id) => (
                <TrendChart key={id} trend={trends[id]} view={views[id]} />
              ))}
              {ids.includes('unseenReadingSpeed') && hasUncounted && (
                <p className="text-sm text-muted">
                  עיגול ריק: מדידה שלא נספרה, כי התשובות לא כיסו מספיק מהסיפור, הזמן היה קצר מדי או
                  שהסיפור הופיע לאחרונה. היא אינה משפיעה על המגמה.
                </p>
              )}
            </section>
          ))
        )}

        {probes.length > 0 && (
          <details>
            <summary className="touch-target flex cursor-pointer items-center text-sm text-accent">
              כל המספרים בטבלה
            </summary>
            <div className="overflow-x-auto">
              <table className="w-full text-center text-sm tabular-nums">
                <thead>
                  <tr className="border-b border-line text-muted">
                    <th scope="col" className="p-2 text-start font-normal">
                      תאריך
                    </th>
                    {SECTIONS.flatMap(({ ids }) => ids).map((id) => (
                      <th key={id} scope="col" className="p-2 font-normal">
                        {views[id].label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {ordered.map((probe, i) => (
                    <tr key={probe.weekNumber}>
                      <th scope="row" className="p-2 text-start font-normal">
                        {new Date(probe.dateIso).toLocaleDateString(l1Code)}
                      </th>
                      {SECTIONS.flatMap(({ ids }) => ids).map((id) => {
                        const { value, isCounted } = trends[id].points[i]!
                        return (
                          <td key={id} className="p-2">
                            {value === null ? '-' : views[id].format(value)}
                            {value !== null && !isCounted && (
                              <span className="block text-muted">לא נספר</span>
                            )}
                          </td>
                        )
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        )}


      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-bold">ספי השלבים</h2>
        <StageTable nextStage={snapshot.nextStage} />
      </section>
      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-bold">ציוני המסלולים</h2>
        <TrackScoreTable tracks={snapshot.tracks} />
      </section>
      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-bold">כרטיסי יסוד</h2>
        <FoundationTable />
      </section>
      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-bold">
          זיכרון לפי פריט (<bdi lang="en">FSRS</bdi>)
        </h2>
        <MemoryTable />
      </section>
      <CapabilityOdometer />
    </>
  )
}
