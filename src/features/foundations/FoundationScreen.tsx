import { useRef } from 'react'
import { useActivePack } from '../../components/ActivePackContext'
import { ScreenHeader } from '../../components/ScreenHeader'
import { PrimaryButton, SecondaryButton } from '../../components/buttons'
import { foundationBlock } from '../../engine/conductor'
import { stagePosition } from '../../engine/levels'
import { useLearner } from '../learner/LearnerContext'
import { useCoach } from '../learner/useCoach'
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
  const startedAtRef = useRef(new Date())
  const card = seed.foundations.find(({ id }) => id === cardId)!

  const goOn = (next: string | null) => (next ? onOpenCard(next) : onClose())

  return (
    <>
      <ScreenHeader
        title={tracks.find(({ id }) => id === card.trackId)!.titleL1}
        onClose={onClose}
        closeLabel="חזרה"
        action={<SoundToggle />}
      />
      <main className="flex flex-1 flex-col gap-4 pb-5">
        <FoundationLesson
          card={card}
          onNext={goOn}
          onExit={onClose}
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
          renderActions={(next) => (
            <div className="flex flex-col gap-3">
              {next && (
                <SecondaryButton onClick={() => goOn(next.id)}>לנושא הבא</SecondaryButton>
              )}
              <PrimaryButton onClick={onClose}>סיום</PrimaryButton>
            </div>
          )}
        />
      </main>
    </>
  )
}
