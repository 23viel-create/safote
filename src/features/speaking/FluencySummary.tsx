import { PrimaryButton, SecondaryButton } from '../../components/buttons'
import type { FluencyEstimate, SpeechSegment } from '../../engine/vad'
import { useClipPlayer } from '../shared/useClipPlayer'
import { FluencyTimeline } from './FluencyTimeline'
import type { RoundTake } from './SpeakingRound'

export interface RoundResult extends RoundTake {
  /** `null` without a recording, or when no speech was found in it. */
  fluency: FluencyEstimate | null
  /** Empty when `fluency` is `null`. */
  segments: SpeechSegment[]
}

/** Below this, one pause more or less changes the per-minute rate too much to show it. */
const MIN_SPEECH_SEC = 5

const isMeasurable = (fluency: FluencyEstimate | null): fluency is FluencyEstimate =>
  fluency !== null && fluency.speakingDurationSec >= MIN_SPEECH_SEC

const ROWS: { label: string; value: (result: RoundResult) => string | null }[] = [
  {
    label: 'היסוסים בדקה',
    value: ({ fluency }) =>
      isMeasurable(fluency) ? fluency.midClausePausesPerMin.toFixed(1) : null,
  },
  {
    label: 'הברות ברצף אחד',
    value: ({ fluency }) => (isMeasurable(fluency) ? fluency.meanLengthOfRun.toFixed(1) : null),
  },
  {
    label: 'שניות דיבור',
    value: ({ fluency, elapsedSec }) =>
      String(Math.round(fluency?.speakingDurationSec ?? elapsedSec)),
  },
]

export function FluencySummary({
  results,
  onDone,
}: {
  results: readonly RoundResult[]
  onDone: () => void
}) {
  const { play, hasFailed } = useClipPlayer()
  const [first, last] = [results[0], results.at(-1)]
  const firstUrl = first?.recording?.url
  const lastUrl = last?.recording?.url

  return (
    <section className="flex flex-1 flex-col gap-6">
      <div>
        <h2 className="text-xl font-bold">שלושת הסבבים זה לצד זה</h2>
        <p className="mt-1 text-muted">אותו סיפור, בכל פעם בפחות זמן.</p>
      </div>
      {first && last && first.segments.length > 0 && last.segments.length > 0 && (
        <FluencyTimeline
          rows={[
            { label: 'סבב 1', segments: first.segments },
            { label: `סבב ${results.length}`, segments: last.segments },
          ]}
        />
      )}
      <table className="w-full text-start">
        <thead>
          <tr className="border-b border-line text-sm text-muted">
            <td />
            {results.map((_, i) => (
              <th key={i} scope="col" className="py-2 font-normal">
                סבב {i + 1}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {ROWS.map(({ label, value }) => (
            <tr key={label}>
              <th scope="row" className="py-3 text-start text-sm font-normal">
                {label}
              </th>
              {results.map((result, i) => (
                <td key={i} className="py-3 text-center text-lg font-semibold tabular-nums">
                  {value(result) ?? '-'}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="text-sm text-muted">
        הערכה אקוסטית: המספרים מחושבים במכשיר לפי עוצמת הקול בלבד, ואינם ציון. היסוס הוא שתיקה של
        רבע שנייה עד 1.2 שניות. בהקלטה קצרה מאוד אין מספיק דיבור למדידה.
      </p>

      {firstUrl && lastUrl && (
        <div role="group" aria-label="להשוות את ההקלטות" className="grid grid-cols-2 gap-3">
          <SecondaryButton onClick={() => void play([firstUrl])}>להשמיע סבב 1</SecondaryButton>
          <SecondaryButton onClick={() => void play([lastUrl])}>להשמיע סבב 3</SecondaryButton>
        </div>
      )}
      {hasFailed && <p className="text-sm text-warn">ההשמעה לא הצליחה. נסו שוב.</p>}
      <PrimaryButton className="mt-auto" onClick={onDone}>
        להמשיך
      </PrimaryButton>
    </section>
  )
}
