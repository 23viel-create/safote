import { useActivePack } from '../../components/ActivePackContext'
import { useLearner } from '../learner/LearnerContext'
import { useScrollToTop } from '../shared/useScrollToTop'
import { FoundationList } from './FoundationList'

interface FoundationsScreenProps {
  onOpenCard: (cardId: string) => void
}

/** Every foundation card, grouped by track. Always here, whatever the stage. */
export function FoundationsScreen({ onOpenCard }: FoundationsScreenProps) {
  const { tracks } = useActivePack()
  const { seed } = useLearner()
  useScrollToTop('foundations')
  return (
    <>
      <h1 className="mt-2 mb-2 text-2xl font-bold">יסודות ומבנה</h1>
      <main className="flex flex-1 flex-col gap-8 pb-6">
        <p className="text-muted">
          כללים קצרים לקרוא ולתרגל. אפשר לפתוח כל נושא, בכל סדר, ולחזור אליו מתי שרוצים.
        </p>
        {tracks.map(({ id, titleL1 }) => {
          const cards = seed.foundations.filter(({ trackId }) => trackId === id)
          return (
            cards.length > 0 && (
              <section key={id}>
                <h2 className="text-lg font-bold">{titleL1}</h2>
                <FoundationList cards={cards} onOpen={onOpenCard} />
              </section>
            )
          )
        })}
      </main>
    </>
  )
}
