import {
  type ReactNode,
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from 'react'
import { Icon } from '../../components/icons'
import { MixedText } from '../../components/MixedText'
import { ReasonPill } from '../../components/ReasonPill'
import { type FoundationSubject, findRelatedFoundationId } from '../../engine/foundations'
import type { FoundationCard } from '../../languages'
import { useLearner } from '../learner/LearnerContext'

/** Misses on the same subject within one session before its card is offered. */
const MISSES_BEFORE_OFFER = 2

interface Refresher {
  /** Card that would help with the item on screen; `null` most of the time. */
  offered: FoundationCard | null
  noteMiss(subject: FoundationSubject): void
  /** The next item is on screen. */
  clear(): void
  open(): void
}

const none: Refresher = {
  offered: null,
  noteMiss: () => undefined,
  clear: () => undefined,
  open: () => undefined,
}

/** Outside a session nothing is counted and nothing is offered. */
const RefresherContext = createContext<Refresher>(none)

export const useRefresher = () => useContext(RefresherContext)

interface RefresherProviderProps {
  children: ReactNode
  /** Shows the card over the session, which stays as it is. */
  onOpenCard: (cardId: string) => void
}

/** Notices when the same subject goes wrong again, and offers the card that explains it. */
export function RefresherProvider({ children, onOpenCard }: RefresherProviderProps) {
  const { foundations: cards } = useLearner().seed
  const missesRef = useRef(new Map<string, number>())
  const [offered, setOffered] = useState<FoundationCard | null>(null)

  const noteMiss = useCallback(
    (subject: FoundationSubject) => {
      const card = cards.find(({ id }) => id === findRelatedFoundationId(subject, cards))
      if (!card) return
      const misses = (missesRef.current.get(card.id) ?? 0) + 1
      missesRef.current.set(card.id, misses)
      if (misses >= MISSES_BEFORE_OFFER) setOffered(card)
    },
    [cards],
  )
  const clear = useCallback(() => setOffered(null), [])

  const refresher = useMemo(
    () => ({
      offered,
      noteMiss,
      clear,
      open: () => {
        if (!offered) return
        // Once read, it takes new misses to offer the card again.
        missesRef.current.delete(offered.id)
        onOpenCard(offered.id)
      },
    }),
    [offered, noteMiss, clear, onOpenCard],
  )
  return <RefresherContext value={refresher}>{children}</RefresherContext>
}

/** Why the item came up; after repeated misses, a way to its card takes the same place. */
export function ItemNote({ reasonL1 }: { reasonL1: string }) {
  const { offered, open } = useRefresher()
  if (!offered) return <ReasonPill>{reasonL1}</ReasonPill>
  return (
    <button
      type="button"
      onClick={open}
      // The visible pill is slimmer than the area that can be pressed.
      className="touch-target focus-ring animate-enter -my-2.5 flex w-fit max-w-full items-center rounded-full"
    >
      <span className="flex min-w-0 items-center gap-1.5 rounded-full border border-accent bg-surface px-3 py-0.75 text-sm text-accent">
        <Icon name="hint" className="size-4" />
        <span className="truncate">רענון קצר: <MixedText isPlain>{offered.titleL1}</MixedText>
        </span>
      </span>
    </button>
  )
}
