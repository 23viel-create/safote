import { useActivePack } from '../../components/ActivePackContext'
import { isDialogue, openPassages } from '../../engine/passageOrder'
import { getProbeStatus } from '../../engine/probeSchedule'
import { useLearner } from '../learner/LearnerContext'
import { useCoach } from '../learner/useCoach'
import type { Launch } from '../session/SessionScreen'
import { isReadyToSpell } from '../warmup/buildDrillSteps'

type Focus = NonNullable<Launch['focus']>

const CARDS: { focus: Focus; title: string; detail: string }[] = [
  { focus: 'shadowing', title: 'חזרה בקול', detail: 'לשמוע ולומר מיד' },
  { focus: 'hvpt', title: 'הבחנה בין צלילים', detail: 'האזנה לצלילים דומים' },
  { focus: 'reading', title: 'קריאה חוזרת', detail: 'קטע אחד, שלושה סבבים' },
  { focus: 'patterns', title: 'בניית משפטים', detail: 'תבניות שלמות' },
  { focus: 'speaking', title: 'דיבור בסבבים', detail: 'אותו סיפור, בפחות זמן' },
]

const CHIPS: { focus: Focus; title: string }[] = [
  { focus: 'intro', title: 'מילים חדשות' },
  { focus: 'orthographic', title: 'השלמת אותיות' },
  { focus: 'semantic', title: 'החלטה מהירה' },
]

interface PracticeShelfProps {
  onLaunch: (launch: Launch) => void
  onMeasure: () => void
  onOpenCustomPassages: () => void
}

/** Single exercises, for whoever knows what they want to practice. */
export function PracticeShelf({ onLaunch, onMeasure, onOpenCustomPassages }: PracticeShelfProps) {
  const pack = useActivePack()
  const { units, letters, passages, probes, ai } = useLearner()
  const { snapshot } = useCoach()
  const { kind } = getProbeStatus(probes, new Date())
  const isTalkFirst = openPassages(passages, snapshot.currentStage, 'reading').every(isDialogue)
  const canSpell = units.some((unit) => isReadyToSpell({ pack, letters }, unit))
  const launch = (focus: Focus) =>
    onLaunch({ mode: focus === 'reading' ? 'receptive_only' : 'micro', focus })

  return (
    <section aria-labelledby="shelf-heading">
      <h2 id="shelf-heading" className="font-semibold">
        תרגול ממוקד
      </h2>
      <ul className="mt-2 grid grid-cols-2 gap-2">
        {CARDS.map(({ focus, title, detail }) => (
          <ShelfCard
            key={focus}
            title={
              (focus === 'reading' && isTalkFirst && pack.coachCopy.stepLabels.dialogue) || title
            }
            detail={detail}
            onOpen={() => launch(focus)}
          />
        ))}
        <ShelfCard
          title={kind === 'baseline' ? 'בדיקת פתיחה' : 'בדיקה שבועית'}
          detail="חמש דקות, בלי תרגול"
          onOpen={onMeasure}
        />
      </ul>
      <ul aria-label="עוד תרגולים" className="mt-2 flex flex-wrap gap-x-2">
        {CHIPS.filter(({ focus }) => focus !== 'orthographic' || canSpell).map(
          ({ focus, title }) => (
            <Chip
              key={focus}
              title={(focus === 'orthographic' && pack.scriptSystem.copyL1?.spellingTitleL1) || title}
              onOpen={() => launch(focus)} />
          ),
        )}
        <Chip title="קטע קריאה מותאם" onOpen={onOpenCustomPassages} />
      </ul>
      {!ai && <p className="text-sm text-muted">קטע מותאם זמין עם מפתח אישי בהגדרות.</p>}
    </section>
  )
}

function ShelfCard({
  title,
  detail,
  onOpen,
}: {
  title: string
  detail: string
  onOpen: () => void
}) {
  return (
    <li className="grid">
      <button
        type="button"
        onClick={onOpen}
        className="touch-target pressable focus-ring flex flex-col rounded-xl border border-line bg-surface px-3 py-2.5 text-start active:bg-tint"
      >
        <span className="leading-tight font-semibold">{title}</span>
        <span className="mt-0.5 text-sm leading-tight text-muted">{detail}</span>
      </button>
    </li>
  )
}

function Chip({ title, onOpen }: { title: string; onOpen: () => void }) {
  return (
    <li>
      {/* The visible chip is slimmer than the area that can be pressed. */}
      <button
        type="button"
        onClick={onOpen}
        className="touch-target focus-ring flex items-center rounded-full"
      >
        <span className="rounded-full border border-line bg-surface px-3 py-1.5 text-sm">
          {title}
        </span>
      </button>
    </li>
  )
}
