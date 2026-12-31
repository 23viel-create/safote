import type { ReactNode } from 'react'
import { MascotMonkey } from '../../components/MascotMonkey'
import { useReaction } from './reactions'

interface ItemVerdictProps {
  isCorrect: boolean
  /** In place of the plain verdict, when something was checked less strictly than an answer. */
  title?: string
  /** Without a word from the monkey, where none would fit. */
  isBrief?: boolean
  /** What the learner answered and what was right, or a remark about a right answer. */
  children?: ReactNode
}

/**
 * Whether an answer was right, unmistakably and at once: in words, in color and in the face of
 * the monkey. Its place is reserved by `<VerdictSlot>`, so nothing moves when it appears.
 */
export function ItemVerdict({ isCorrect, title, isBrief = false, children }: ItemVerdictProps) {
  const mood = isCorrect ? 'happy' : 'miss_encourage'
  const { line, variant } = useReaction(mood)
  return (
    <div
      data-verdict={isCorrect ? 'correct' : 'incorrect'}
      className="animate-enter flex w-full items-center gap-2.5 text-start"
    >
      <MascotMonkey mood={mood} variant={variant} className="size-14" />
      <div className="min-w-0 flex-1 leading-snug">
        <p>
          <strong className={`font-bold ${isCorrect ? 'text-success' : 'text-warn'}`}>
            {title ?? (isCorrect ? 'נכון' : 'לא מדויק')}
          </strong>{' '}
          {!isBrief && <span className="text-sm text-muted">{line}</span>}
        </p>
        {children && <div className="text-sm">{children}</div>}
      </div>
    </div>
  )
}

/** The answer that was given, next to the right one. */
export function AnswerPair({ given, expected }: { given: ReactNode; expected: ReactNode }) {
  return (
    <p className="line-clamp-2">
      <span className="text-muted">עניתם:</span> <span className="text-warn">{given}</span>{' '}
      <span aria-hidden="true" className="text-muted">
        ·
      </span>{' '}
      <span className="text-muted">נכון:</span>{' '}
      <span className="font-semibold text-success">{expected}</span>
    </p>
  )
}

/** Room for a verdict of three lines, from before the answer on. */
export function VerdictSlot({ children }: { children?: ReactNode }) {
  return (
    <div role="status" className="flex h-17 shrink-0 items-center">
      {children}
    </div>
  )
}
