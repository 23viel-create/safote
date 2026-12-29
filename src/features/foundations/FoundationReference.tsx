import { useEffect } from 'react'
import { MixedText } from '../../components/MixedText'
import { PlayingBars } from '../../components/PlayingBars'
import { TargetText } from '../../components/TargetText'
import { markFoundationStudied } from '../../engine/foundations'
import type { FoundationCard } from '../../languages'
import { useLearner } from '../learner/LearnerContext'
import { useClipPlayer } from '../shared/useClipPlayer'

/** The explanation itself: rules with examples to hear, and where the L1 gets in the way. */
export function FoundationReference({ card }: { card: FoundationCard }) {
  const { updateFoundation } = useLearner()
  const { play, playingUrl, hasFailed } = useClipPlayer()

  useEffect(() => {
    updateFoundation(card.id, (current) => markFoundationStudied(current, new Date()))
  }, [updateFoundation, card.id])

  return (
    <div className="flex flex-col gap-5">
      <p className="text-muted">
        <MixedText>{card.summaryL1}</MixedText>
      </p>
      {card.explanationBlocks.map(({ ruleL1, examples }) => (
        <section key={ruleL1}>
          <h3 className="leading-relaxed">
            <MixedText>{ruleL1}</MixedText>
          </h3>
          <ul className="mt-2 divide-y divide-line rounded-2xl border border-line bg-surface">
            {examples.map(({ target, glossL1, audioUrl }) => {
              const content = (
                <>
                  <span className="min-w-0 flex-1">
                    <ExampleText target={target} />
                    <span className="block text-sm text-muted">{glossL1}</span>
                  </span>
                  {audioUrl && <PlayingBars isPlaying={playingUrl === audioUrl} className="h-4" />}
                </>
              )
              const look = 'flex w-full items-center gap-3 px-4 py-2 text-start'
              return (
                <li key={target}>
                  {audioUrl ? (
                    <button
                      type="button"
                      data-own-feedback
                      onClick={() => void play([audioUrl])}
                      className={`touch-target focus-ring rounded-2xl active:bg-tint ${look}`}
                    >
                      {content}
                      <span className="sr-only">להשמיע</span>
                    </button>
                  ) : (
                    <div className={look}>{content}</div>
                  )}
                </li>
              )
            })}
          </ul>
        </section>
      ))}
      {hasFailed && (
        <p role="status" className="text-sm text-muted">
          ההקלטה לא נטענה. אפשר להמשיך גם בלעדיה.
        </p>
      )}
      <aside className="rounded-2xl bg-tint p-4">
        <h3 className="text-sm text-muted">איפה עברית מבלבלת כאן</h3>
        <p className="mt-1 leading-relaxed">
          <MixedText>{card.hebrewContrastL1}</MixedText>
        </p>
      </aside>
    </div>
  )
}

/** An example with the part that shows the rule highlighted, also inside a word. */
function ExampleText({ target }: { target: string }) {
  return (
    <TargetText className="font-reading text-lg font-semibold">
      {target
        .split(/\[([^\]]*)\]/)
        .map((part, i) =>
          i % 2 === 1 ? (
            <span key={i} className="rounded-sm bg-highlight">
              {part}
            </span>
          ) : (
            part
          ),
        )}
    </TargetText>
  )
}
