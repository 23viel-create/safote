import { MixedText } from '../../components/MixedText'
import { selectNextFoundation } from '../../engine/foundations'
import type { FoundationLessonProgress } from '../../engine/types'
import type { FoundationCard } from '../../languages'
import { useLearner } from '../learner/LearnerContext'
import { RawValue } from '../progress/RawValue'
import { usePreferences } from '../settings/PreferencesContext'

const BADGES: Record<FoundationLessonProgress['status'], string | null> = {
  unseen: null,
  studied: 'נקרא',
  mastered: 'הושלם',
  skipped_known: 'סומן כמוכר',
  tested_out: 'ידוע מהאבחון',
}

/** Cards of one track, in order, each with where it stands. */
export function FoundationList({
  cards,
  onOpen,
}: {
  cards: readonly FoundationCard[]
  onOpen: (cardId: string) => void
}) {
  const { foundations } = useLearner()
  const { advancedMetricsMode } = usePreferences()
  const recommended = cards[0] && selectNextFoundation(cards, foundations, cards[0].trackId)

  return (
    <ol className="mt-1 divide-y divide-line">
      {cards.map((card) => {
        const progress = foundations.find(({ id }) => id === card.id)
        const badge = card === recommended ? 'מומלץ עכשיו' : BADGES[progress?.status ?? 'unseen']
        return (
          <li key={card.id}>
            <button
              type="button"
              onClick={() => onOpen(card.id)}
              className="touch-target focus-ring w-full py-3 text-start"
            >
              <span className="flex items-start justify-between gap-3">
                <span className="font-semibold">
                  <MixedText>{card.titleL1}</MixedText>
                </span>
                {badge && (
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 text-sm ${
                      card === recommended
                        ? 'bg-accent text-on-accent'
                        : `bg-tint ${progress?.status === 'mastered' ? 'text-success' : 'text-ink'}`
                    }`}
                  >
                    {badge}
                  </span>
                )}
              </span>
              <span className="mt-0.5 block text-sm text-muted">
                <MixedText>{card.summaryL1}</MixedText>
              </span>
              {advancedMetricsMode && (
                <RawValue>
                  {`L${card.targetTrackLevel} · ${progress?.status ?? 'unseen'} · drills ${progress?.attempts ?? 0} · best ${progress?.bestAccuracy == null ? '–' : `${Math.round(progress.bestAccuracy * 100)}%`}`}
                </RawValue>
              )}
            </button>
          </li>
        )
      })}
    </ol>
  )
}
