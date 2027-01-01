import { type FormEvent, useState } from 'react'
import { useActivePack } from '../../components/ActivePackContext'
import { ScreenHeader } from '../../components/ScreenHeader'
import { PrimaryButton } from '../../components/buttons'
import { toLemmas } from '../../engine/lemmas'
import { type PipelineResult, generateVerifiedPassage } from '../../engine/passagePipeline'
import type { CustomPassage } from '../../engine/types'
import { useLearner } from '../learner/LearnerContext'
import { SilentPass } from '../reading/SilentPass'
import { useScrollToTop } from '../shared/useScrollToTop'
import { toReadingPassage } from './toReadingPassage'

const MIN_UNITS = 90
const MAX_UNITS = 180

type FailureReason = Extract<PipelineResult, { ok: false }>['reason']

const FAILURE_TEXT: Record<FailureReason, string> = {
  generator_failed: 'לא הצלחנו לקבל טקסט. בדקו את החיבור ואת המפתח, ונסו שוב.',
  coverage_not_reached:
    'הטקסט שנוצר היה קשה מדי לקריאה שוטפת, ולכן הוא לא מוצג. נושא יומיומי יותר בדרך כלל עוזר.',
  length_not_reached: 'הטקסט שנוצר לא היה באורך מתאים, ולכן הוא לא מוצג. אפשר לנסות שוב.',
}

/** Reading texts on a topic of the learner's choice. Only verified ones are saved or shown. */
export function CustomPassages({ onClose }: { onClose: () => void }) {
  const pack = useActivePack()
  const { ai, seed, units, customPassages, addCustomPassage } = useLearner()
  const [topic, setTopic] = useState('')
  const [isWorking, setIsWorking] = useState(false)
  const [failure, setFailure] = useState<FailureReason | null>(null)
  const [openPassage, setOpenPassage] = useState<CustomPassage | null>(null)

  useScrollToTop(openPassage?.id)

  const create = async (event: FormEvent) => {
    event.preventDefault()
    if (!ai) return
    setIsWorking(true)
    setFailure(null)
    const introduced = units.filter((unit) => unit.introducedAtIso !== null)
    const result = await generateVerifiedPassage({
      topic: topic.trim(),
      generate: (request) => ai.generatePassageDraft(request, pack.l2Code, pack.sentenceRules),
      knownLemmaSet: new Set([
        ...seed.baselineLemmas,
        ...introduced.flatMap((unit) => toLemmas(unit.text, pack)),
      ]),
      pack,
      targetBand: 'fluency',
      minUnits: MIN_UNITS,
      maxUnits: MAX_UNITS,
    })
    setIsWorking(false)
    if (!result.ok) return setFailure(result.reason)
    const createdIso = new Date().toISOString()
    const passage: CustomPassage = {
      id: `custom-${createdIso}`,
      topic: topic.trim(),
      text: result.text,
      verifiedCoverage: result.coverageRatio,
      createdIso,
    }
    addCustomPassage(passage)
    setTopic('')
    setOpenPassage(passage)
  }

  if (openPassage) {
    const close = () => setOpenPassage(null)
    return (
      <>
        <ScreenHeader title="קטע מותאם" closeLabel="לרשימה" onClose={close} />
        <main className="flex flex-1 flex-col gap-5 pb-5">
          <div>
            <h2 className="text-xl font-bold">
              <bdi>{openPassage.topic}</bdi>
            </h2>
            <p className="mt-1 text-sm text-muted">
              קריאה שקטה בלבד. {Math.floor(openPassage.verifiedCoverage * 100)}% מהמילים כבר מוכרות
              לכם.
            </p>
          </div>
          <SilentPass passage={toReadingPassage(openPassage, pack)} onFinish={close} />
        </main>
      </>
    )
  }

  return (
    <>
      <ScreenHeader title="קטעים בנושא שלכם" closeLabel="חזרה" onClose={onClose} />
      <main className="flex flex-1 flex-col gap-6 pb-5">
        {ai ? (
          <form onSubmit={(event) => void create(event)} className="flex flex-col gap-3">
            <label>
              <span className="font-semibold">על מה תרצו לקרוא?</span>
              <input
                dir="auto"
                value={topic}
                maxLength={100}
                disabled={isWorking}
                onChange={(event) => setTopic(event.target.value)}
                className="mt-2 w-full rounded-xl border-2 border-edge bg-elevated px-4 py-3 focus:border-accent focus:outline-none"
              />
            </label>
            <PrimaryButton type="submit" disabled={isWorking || topic.trim() === ''}>
              ליצור קטע
            </PrimaryButton>
            <p role="status" className="min-h-10 text-sm text-muted">
              {isWorking
                ? 'כותבים טקסט ובודקים שהמילים מוכרות לכם. זה יכול לקחת עד דקה.'
                : failure && FAILURE_TEXT[failure]}
            </p>
          </form>
        ) : (
          <p className="text-muted">יצירת קטעים בנושא שלכם: זמין עם מפתח אישי בהגדרות</p>
        )}

        {customPassages.length > 0 && (
          <section>
            <h2 className="text-sm text-muted">קטעים שמורים</h2>
            <ul className="divide-y divide-line">
              {customPassages.map((passage) => (
                <li key={passage.id}>
                  <button
                    type="button"
                    onClick={() => setOpenPassage(passage)}
                    className="touch-target w-full py-3 text-start font-semibold"
                  >
                    <bdi>{passage.topic}</bdi>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>
    </>
  )
}
