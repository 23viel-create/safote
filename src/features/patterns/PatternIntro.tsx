import { useEffect, useState } from 'react'
import { useActivePack } from '../../components/ActivePackContext'
import { HeardToggle } from '../../components/HeardToggle'
import { MixedText } from '../../components/MixedText'
import { packLabels } from '../../components/packLabels'
import { TierBadge } from '../../components/TierBadge'
import { ScaffoldedText } from '../../components/ScaffoldedText'
import { PrimaryButton, ReplayButton, SecondaryButton } from '../../components/buttons'
import { wordSeparator } from '../../engine/cjkReading'
import { markPatternIntroduced } from '../../engine/patterns'
import type { SentencePatternItem } from '../../languages'
import { feedbackService } from '../../platform'
import { useLearner } from '../learner/LearnerContext'
import { useClipPlayer } from '../shared/useClipPlayer'
import { usePatternMode } from './usePatternMode'
import { PatternFrame } from './PatternFrame'
import { DialectNote } from '../shared/DialectNote'

/**
 * Errorless Pattern Intro: the model stays visible, and only the chunk that comes next can be
 * pressed. Building the sentence once opens the pattern for drills.
 */
export function PatternIntro({ item, onDone }: { item: SentencePatternItem; onDone: () => void }) {
  const { updatePattern } = useLearner()
  const { play } = useClipPlayer()
  const pack = useActivePack()
  const { targetDir, l1Dir } = pack
  const labels = packLabels(pack)
  const separator = wordSeparator(pack)
  const mode = usePatternMode(item.id)
  const { chunks, slotIndices, meaningL1, audioUrl } = item.intro
  const [audioUrls] = useState(() =>
    item.exchange ? [item.exchange.callAudioUrl, item.exchange.replyAudioUrl] : [audioUrl],
  )
  const [builtCount, setBuiltCount] = useState(0)
  const isBuilt = builtCount === chunks.length
  // The last chunk is offered first, so that building is more than pressing in a row.
  const offered = [chunks.length - 1, ...chunks.keys()].slice(0, chunks.length)

  useEffect(() => {
    void play(audioUrls)
  }, [play, audioUrls])

  const add = () => {
    setBuiltCount(builtCount + 1)
    if (builtCount + 1 < chunks.length) return feedbackService.tap()
    feedbackService.success()
    updatePattern(item.id, (current) => markPatternIntroduced(current, new Date()))
    void play(audioUrls)
  }

  const chunkLook = (index: number) =>
    slotIndices.includes(index) ? 'rounded-md bg-highlight px-1' : ''

  return (
    <section className="flex flex-1 flex-col gap-4">
      <h2 className="text-muted">
        {item.exchange
          ? labels.newExchange
          : labels.newPattern}
      </h2>
      <DialectNote audioUrl={item.intro.audioUrl} />
      <div>
        <PatternFrame frame={item.frame} mode={mode} className="text-2xl" />
        <TierBadge tier={item.enforcementTier} className="-ms-2.5 mt-2" />
        <p className="mt-2 leading-relaxed">
          <MixedText>{item.contrastTipL1}</MixedText>
        </p>
      </div>

      <div dir={targetDir} className="card rounded-2xl p-4">
        <p className="flex flex-wrap items-start gap-x-1.5 font-reading text-xl leading-relaxed">
          {chunks.map((chunk, i) => (
            <span key={chunk} className={chunkLook(i)}>
              <ScaffoldedText text={chunk} mode={mode} />
            </span>
          ))}
        </p>
        <p dir={l1Dir} className="mt-1 text-muted">
          {meaningL1}
        </p>
      </div>
      <HeardToggle
        items={
          item.exchange
            ? [item.exchange.callHeard, item.exchange.replyHeard]
            : [item.intro.heard]
        }
      />
      <ReplayButton onClick={() => void play(audioUrls)} />

      <div className="mt-auto">
        <p className="text-sm text-muted">
          {item.exchange
            ? labels.buildExchange
            : 'בנו את המשפט פעם אחת. הוא נשאר למעלה.'}
        </p>
        {/* The finished sentence sets the height from the start. */}
        <div
          dir={targetDir}
          className="mt-2 grid rounded-xl border border-line bg-elevated px-4 py-3 font-reading text-lg leading-relaxed *:col-start-1 *:row-start-1"
        >
          <span aria-hidden="true" className="invisible">
            <ScaffoldedText text={chunks.join(separator)} mode={mode} />
          </span>
          <span aria-live="polite">
            {builtCount > 0 && (
              <ScaffoldedText text={chunks.slice(0, builtCount).join(separator)} mode={mode} />
            )}
          </span>
        </div>
        <div dir={targetDir} className="mt-3 flex flex-wrap gap-2">
          {offered.map((index) => (
            <SecondaryButton
              key={index}
              data-own-feedback
              disabled={index !== builtCount}
              onClick={add}
              className={index < builtCount ? 'invisible' : ''}
            >
              <ScaffoldedText text={chunks[index]!} mode={mode} />
            </SecondaryButton>
          ))}
        </div>
      </div>
      <PrimaryButton disabled={!isBuilt} onClick={onDone}>
        להמשיך
      </PrimaryButton>
    </section>
  )
}
