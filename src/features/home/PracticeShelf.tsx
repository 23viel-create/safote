import { Icon, type IconName } from '../../components/icons'
import { useActivePack } from '../../components/ActivePackContext'
import { packLabels } from '../../components/packLabels'
import { isDialogue, openPassages } from '../../engine/passageOrder'
import { getProbeStatus } from '../../engine/probeSchedule'
import { useLearner } from '../learner/LearnerContext'
import { useCoach } from '../learner/useCoach'
import type { Launch } from '../session/SessionScreen'
import { isReadyToSpell } from '../warmup/buildDrillSteps'

type Focus = NonNullable<Launch['focus']>

const CARDS: { focus: Focus; title: string; detail?: string; icon: IconName }[] = [
  { focus: 'shadowing', title: 'חזרה בקול', detail: 'לשמוע ולומר מיד', icon: 'mic' },
  { focus: 'hvpt', title: 'הבחנה בין צלילים', detail: 'האזנה לצלילים דומים', icon: 'ear' },
  { focus: 'reading', title: 'קריאה חוזרת', detail: 'סיפור אחד, שלושה מעברים', icon: 'book' },
  { focus: 'patterns', title: 'בניית משפטים', icon: 'blocks' },
  { focus: 'speaking', title: 'דיבור בסבבים', detail: 'אותו סיפור, בפחות זמן', icon: 'chat' },
]

const CHIPS: { focus: Focus; title: string; icon: IconName }[] = [
  { focus: 'intro', title: 'מילים חדשות', icon: 'plus' },
  { focus: 'orthographic', title: 'השלמת אותיות', icon: 'pencil' },
  { focus: 'semantic', title: 'החלטה מהירה', icon: 'bolt' },
]

interface PracticeShelfProps {
  onLaunch: (launch: Launch) => void
  onMeasure: () => void
  onOpenCustomPassages: () => void
}

/** Single exercises, for whoever knows what they want to practice. */
export function PracticeShelf({ onLaunch, onMeasure, onOpenCustomPassages }: PracticeShelfProps) {
  const pack = useActivePack()
  const labels = packLabels(pack)
  const { units, letters, passages, probes } = useLearner()
  const { snapshot } = useCoach()
  const { kind } = getProbeStatus(probes, new Date())
  const isTalkFirst = openPassages(passages, snapshot.currentStage, 'reading').every(isDialogue)
  const canSpell = units.some((unit) => isReadyToSpell({ pack, letters }, unit))
  const { answersWithWholeWords, copyL1 } = pack.scriptSystem
  const spellingTitle = answersWithWholeWords ? labels.precisionTitle : copyL1?.spellingTitleL1
  const launch = (focus: Focus) =>
    onLaunch({ mode: focus === 'reading' ? 'receptive_only' : 'micro', focus })

  return (
    <section aria-labelledby="shelf-heading">
      <h2 id="shelf-heading" className="text-lg font-bold">
        תרגול ממוקד
      </h2>
      <ul className="mt-3 grid grid-cols-2 gap-3">
        {CARDS.map(({ focus, title, detail, icon }) => (
          <ShelfCard
            key={focus}
            title={
              (focus === 'reading' && isTalkFirst && pack.coachCopy.stepLabels.dialogue) || title
            }
            detail={detail ?? labels.patternsShelf}
            icon={icon}
            onOpen={() => launch(focus)}
          />
        ))}
        <ShelfCard
          title={kind === 'baseline' ? 'בדיקת פתיחה' : 'בדיקה שבועית'}
          detail="חמש דקות, בלי תרגול"
          icon="checkup"
          onOpen={onMeasure}
        />
      </ul>
      <ul aria-label="עוד תרגולים" className="mt-2 flex flex-wrap gap-x-2">
        {CHIPS.filter(({ focus }) => focus !== 'orthographic' || canSpell).map(
          ({ focus, title, icon }) => (
            <Chip
              key={focus}
              icon={icon}
              title={
                focus === 'intro'
                  ? labels.introShelf
                  : (focus === 'orthographic' && spellingTitle) || title
              }
              onOpen={() => launch(focus)}
            />
          ),
        )}
        <Chip icon="book" title="קטע קריאה מותאם" onOpen={onOpenCustomPassages} />
      </ul>
    </section>
  )
}

function ShelfCard({
  title,
  detail,
  icon,
  onOpen,
}: {
  title: string
  detail: string
  icon: IconName
  onOpen: () => void
}) {
  return (
    <li className="grid">
      <button
        type="button"
        onClick={onOpen}
        className="touch-target pressable focus-ring card flex flex-col rounded-2xl p-3.5 text-start active:bg-tint"
      >
        <span className="mb-2.5 grid size-9 place-items-center rounded-xl bg-lang-tint text-lang">
          <Icon name={icon} className="size-5" />
        </span>
        <span className="leading-tight font-semibold">{title}</span>
        <span className="mt-1 text-sm leading-snug text-muted">{detail}</span>
      </button>
    </li>
  )
}

function Chip({
  title,
  icon,
  onOpen,
}: {
  title: string
  icon: IconName
  onOpen: () => void
}) {
  return (
    <li>
      {/* The visible chip is slimmer than the area that can be pressed. */}
      <button
        type="button"
        onClick={onOpen}
        className="touch-target focus-ring flex items-center rounded-full"
      >
        <span className="card flex items-center gap-1.5 rounded-full py-1.5 ps-2.5 pe-3.5 text-sm">
          <Icon name={icon} className="size-4 text-lang" />
          {title}
        </span>
      </button>
    </li>
  )
}
