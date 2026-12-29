import { useActivePack } from '../../components/ActivePackContext'
import { ScreenHeader } from '../../components/ScreenHeader'
import { PrimaryButton, SecondaryButton } from '../../components/buttons'
import { type NorthStarId, computeNorthStars, getProbeStatus } from '../../engine/probeSchedule'
import { useLearner } from '../learner/LearnerContext'
import { useCoach } from '../learner/useCoach'
import { LevelCard } from '../level/LevelCard'
import { RequirementList } from '../level/RequirementList'
import { usePreferences } from '../settings/PreferencesContext'
import { AdvancedModeSwitch } from '../settings/toggles'
import { CapabilityOdometer } from './CapabilityOdometer'
import { PlainTrends } from './PlainTrends'
import { GateTable, MemoryTable } from './RawTables'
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
  onOpenCustomPassages: () => void
}

export function DashboardScreen({ onClose, onMeasure, onOpenCustomPassages }: DashboardScreenProps) {
  const { levelScale } = useActivePack()
  const { probes, ai } = useLearner()
  const { snapshot } = useCoach()
  const { advancedMetricsMode } = usePreferences()
  const { currentLevel, nextLevel, requirements } = snapshot
  const { kind } = getProbeStatus(probes, new Date())

  return (
    <>
      <ScreenHeader title="ההתקדמות שלי" onClose={onClose} closeLabel="חזרה" />
      <main className="flex flex-1 flex-col gap-8 pb-6">
        <AdvancedModeSwitch />
        <LevelCard snapshot={snapshot} />

        <section className="flex flex-col gap-4">
          <h2 className="text-lg font-bold">
            {nextLevel === null ? 'מה הביא אתכם לכאן' : `מה יקדם אתכם לרמה ${nextLevel}`}
          </h2>
          <RequirementList requirements={requirements} />
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="text-lg font-bold">מאז הבדיקה הראשונה</h2>
          <PlainTrends />
        </section>

        <details>
          <summary className="touch-target focus-ring flex cursor-pointer items-center text-sm text-accent">
            כל הרמות, מ-0 עד 5
          </summary>
          <ol className="divide-y divide-line">
            {levelScale.map(({ level, titleL1, summaryL1 }) => (
              <li
                key={level}
                aria-current={level === currentLevel ? 'step' : undefined}
                className="flex gap-3 py-3"
              >
                <span
                  className={`grid size-7 shrink-0 place-items-center rounded-full text-sm font-semibold ${level <= currentLevel ? 'bg-accent text-on-accent' : 'bg-tint'}`}
                >
                  {level}
                </span>
                <span>
                  <span className="font-semibold">{titleL1}</span>
                  <span className="block text-sm text-muted">{summaryL1}</span>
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
        <h2 className="text-lg font-bold">ספי הרמות</h2>
        <GateTable currentLevel={snapshot.currentLevel} />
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
