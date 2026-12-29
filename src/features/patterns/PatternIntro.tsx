import { useEffect, useState } from 'react'
import { MixedText } from '../../components/MixedText'
import { TargetText } from '../../components/TargetText'
import { PrimaryButton, SecondaryButton } from '../../components/buttons'
import { markPatternIntroduced } from '../../engine/patterns'
import type { SentencePatternItem } from '../../languages'
import { feedbackService } from '../../platform'
import { useLearner } from '../learner/LearnerContext'
import { useClipPlayer } from '../shared/useClipPlayer'
import { PatternFrame } from './PatternFrame'

/**
 * Errorless Pattern Intro: the model stays visible, and only the chunk that comes next can be
 * pressed. Building the sentence once opens the pattern for drills.
 */
export function PatternIntro({ item, onDone }: { item: SentencePatternItem; onDone: () => void }) {
  const { updatePattern } = useLearner()
  const { play } = useClipPlayer()
  const { chunks, slotIndices, meaningL1, audioUrl } = item.intro
  const [builtCount, setBuiltCount] = useState(0)
  const isBuilt = builtCount === chunks.length
  // The last chunk is offered first, so that building is more than pressing in a row.
  const offered = [chunks.length - 1, ...chunks.keys()].slice(0, chunks.length)

  useEffect(() => {
    void play([audioUrl])
  }, [play, audioUrl])

  const add = () => {
    setBuiltCount(builtCount + 1)
    if (builtCount + 1 < chunks.length) return feedbackService.tap()
    feedbackService.success()
    updatePattern(item.id, (current) => markPatternIntroduced(current, new Date()))
    void play([audioUrl])
  }

  const chunkLook = (index: number) =>
    slotIndices.includes(index) ? 'rounded-md bg-highlight px-1' : ''

  return (
    <section className="flex flex-1 flex-col gap-4">
      <h2 className="text-muted">תבנית חדשה. אין מה לנחש, רק להכיר.</h2>
      <div>
        <PatternFrame frame={item.frame} className="text-2xl" />
        <p className="mt-2 leading-relaxed">
          <MixedText>{item.contrastTipL1}</MixedText>
        </p>
      </div>

      <div className="rounded-2xl border border-line bg-surface p-4">
        <TargetText as="p" className="font-reading text-xl leading-relaxed">
          {chunks.map((chunk, i) => (
            <span key={chunk}>
              <span className={chunkLook(i)}>{chunk}</span>{' '}
            </span>
          ))}
        </TargetText>
        <p className="mt-1 text-muted">{meaningL1}</p>
      </div>
      <SecondaryButton onClick={() => void play([audioUrl])}>להשמיע שוב</SecondaryButton>

      <div className="mt-auto">
        <p className="text-sm text-muted">בנו את המשפט פעם אחת. הוא נשאר למעלה.</p>
        {/* The finished sentence sets the height from the start. */}
        <TargetText
          as="div"
          className="mt-2 grid rounded-xl border border-line bg-elevated px-4 py-3 font-reading text-lg leading-relaxed *:col-start-1 *:row-start-1"
        >
          <span aria-hidden="true" className="invisible">
            {chunks.join(' ')}
          </span>
          <span aria-live="polite">{chunks.slice(0, builtCount).join(' ')}</span>
        </TargetText>
        <TargetText as="div" className="mt-3 flex flex-wrap gap-2">
          {offered.map((index) => (
            <SecondaryButton
              key={index}
              data-own-feedback
              disabled={index !== builtCount}
              onClick={add}
              className={index < builtCount ? 'invisible' : ''}
            >
              {chunks[index]}
            </SecondaryButton>
          ))}
        </TargetText>
      </div>
      <PrimaryButton disabled={!isBuilt} onClick={onDone}>
        להמשיך
      </PrimaryButton>
    </section>
  )
}
