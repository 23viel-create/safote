import { useEffect } from 'react'
import { useActivePack } from '../../components/ActivePackContext'
import { MarkedText } from '../../components/MarkedText'
import { MixedText } from '../../components/MixedText'
import { useScaffold } from '../../components/ScaffoldContext'
import { TierBadge } from '../../components/TierBadge'
import { packLabels } from '../../components/packLabels'
import { Transliteration } from '../../components/Transliteration'
import { PlayingBars } from '../../components/PlayingBars'
import { markFoundationStudied } from '../../engine/foundations'
import type { FoundationCard } from '../../languages'
import { useLearner } from '../learner/LearnerContext'
import { DialectNote } from '../shared/DialectNote'
import { useClipPlayer } from '../shared/useClipPlayer'

/** The explanation itself: rules with examples to hear, and where the L1 gets in the way. */
export function FoundationReference({ card }: { card: FoundationCard }) {
  const { updateFoundation } = useLearner()
  const { transliterate } = useScaffold()
  const pack = useActivePack()
  const { scriptPolicy } = pack
  const { play, playingUrl, hasFailed } = useClipPlayer()

  useEffect(() => {
    updateFoundation(card.id, (current) => markFoundationStudied(current, new Date()))
  }, [updateFoundation, card.id])

  return (
    <div className="flex flex-col gap-5">
      <p className="text-muted">
        <MixedText>{card.summaryL1}</MixedText>
      </p>
      {card.explanationBlocks.map(({ ruleL1, examples, enforcementTier }) => (
        <section key={ruleL1}>
          <TierBadge tier={enforcementTier} className="-ms-2.5 mb-1" />
          <h3 className="leading-relaxed">
            <MixedText>{ruleL1}</MixedText>
          </h3>
          <ul className="mt-2 divide-y divide-line card rounded-2xl">
            {examples.map(({ target, glossL1, soundL1, audioUrl, isItalic }) => {
              const usual = transliterate(target)
              // Without a transliteration, a sound is given only where it is the point of the example.
              const sound = scriptPolicy === 'native_only' ? (soundL1 ?? null) : usual && (soundL1 ?? usual)
              const content = (
                <>
                  <span className="min-w-0 flex-1">
                    <MarkedText isItalic={isItalic} className="text-lg">
                      {target}
                    </MarkedText>
                    <span className="block text-sm text-muted">
                      {sound !== null && (
                        <>
                          <Transliteration className="text-ink">{sound}</Transliteration>
                          {' · '}
                        </>
                      )}
                      <MixedText>{glossL1}</MixedText>
                    </span>
                    {audioUrl && <DialectNote audioUrl={audioUrl} />}
                  </span>
                  {audioUrl && <PlayingBars isPlaying={playingUrl === audioUrl} className="h-4" />}
                </>
              )
              const look = 'flex w-full items-center gap-3 px-4 py-2 text-start'
              return (
                <li key={`${target}-${glossL1}`}>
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
        <h3 className="text-sm text-muted">{packLabels(pack).contrast}</h3>
        <p className="mt-1 leading-relaxed">
          <MixedText>{card.hebrewContrastL1}</MixedText>
        </p>
      </aside>
    </div>
  )
}
