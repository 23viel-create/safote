import { useRef, useState } from 'react'
import { useActivePack } from '../../components/ActivePackContext'
import { ScreenHeader } from '../../components/ScreenHeader'
import { PrimaryButton, SecondaryButton } from '../../components/buttons'
import { foundationBlock } from '../../engine/conductor'
import { stagePosition } from '../../engine/levels'
import { useLearner } from '../learner/LearnerContext'
import { useCoach } from '../learner/useCoach'
import { SessionProgressContext } from '../session/SessionProgress'
import { SoundToggle } from '../settings/toggles'
import { FoundationLesson } from './FoundationLesson'

interface FoundationScreenProps {
  cardId: string
  /** Shows another card in place of this one. */
  onOpenCard: (cardId: string) => void
  onClose: () => void
}

/** A card opened from its track or from the list. Give it a `key` per card. */
export function FoundationScreen({ cardId, onOpenCard, onClose }: FoundationScreenProps) {
  const { tracks } = useActivePack()
  const { seed, logSession } = useLearner()
  const { snapshot } = useCoach()
  /** 0..1 while the micro-drill runs. */
  const [drillProgress, setDrillProgress] = useState<number | null>(null)
  const startedAtRef = useRef(new Date())
  const card = seed.foundations.find(({ id }) => id === cardId)!

  const goOn = (next: string | null) => (next ? onOpenCard(next) : onClose())

  return (
    <SessionProgressContext value={setDrillProgress}>
      <ScreenHeader
        title={tracks.find(({ id }) => id === card.trackId)!.titleL1}
        onClose={onClose}
        closeLabel={drillProgress === null ? 'חזרה' : 'יציאה'}
        progress={drillProgress ?? undefined}
        action={<SoundToggle />}
      />
      <main className="flex flex-1 flex-col gap-4 pb-5">
        <FoundationLesson
          card={card}
          onNext={goOn}
          onExit={onClose}
          onDrilling={(isDrilling) => setDrillProgress(isDrilling ? 0 : null)}
          onDrilled={(id) => {
            // `snapshot` still shows how things stood before this drill was saved.
            logSession(
              'micro',
              [foundationBlock(id)],
              startedAtRef.current,
              stagePosition(snapshot),
            )
            startedAtRef.current = new Date()
          }}
          renderActions={(next, isDone) => {
            const NextButton = isDone ? PrimaryButton : SecondaryButton
            return (
              <>
                {next && <NextButton onClick={() => goOn(next.id)}>המשך לתרגול הבא</NextButton>}
                <SecondaryButton onClick={onClose}>חזרה</SecondaryButton>
              </>
            )
          }}
        />
      </main>
    </SessionProgressContext>
  )
}
