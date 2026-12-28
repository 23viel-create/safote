import { type CSSProperties, type KeyboardEvent, useEffect, useRef, useState } from 'react'
import { MixedText } from '../../components/MixedText'
import { TargetText } from '../../components/TargetText'
import type { ReadingPassage } from '../../engine/types'
import { useLearner } from '../learner/LearnerContext'

export type PassNumber = 1 | 2 | 3

/** Phrase boundaries fade from pass to pass, as chunking moves from the page to the reader. */
const PHRASE_BORDER: Record<PassNumber, string> = {
  1: 'border-muted/50',
  2: 'border-line/60',
  3: 'border-transparent',
}

interface PassageTextProps {
  passage: ReadingPassage
  pass: PassNumber
  /** −1 when no phrase is active. */
  activeIndex: number
  /** Set during silent reading: how long the pacer takes to cross the active phrase. */
  pacerDurationMs?: number
}

/** The whole passage, always fully visible. Tapping a phrase explains it in place. */
export function PassageText({ passage, pass, activeIndex, pacerDurationMs }: PassageTextProps) {
  const { seed, units } = useLearner()
  const containerRef = useRef<HTMLDivElement>(null)
  const popoverRef = useRef<HTMLDivElement>(null)
  const phraseRefs = useRef<(HTMLSpanElement | null)[]>([])
  const [selected, setSelected] = useState<{ index: number; top: number } | null>(null)
  const isPopoverOpen = selected !== null

  useEffect(() => {
    // Someone reading an explanation should not have the page move under them.
    if (activeIndex < 0 || isPopoverOpen) return
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches
    phraseRefs.current[activeIndex]?.scrollIntoView({
      block: 'nearest',
      behavior: reducedMotion ? 'auto' : 'smooth',
    })
  }, [activeIndex, isPopoverOpen])

  // Brings a popover that opened behind the bottom controls into view, and no further.
  useEffect(() => {
    if (selected) popoverRef.current?.scrollIntoView({ block: 'nearest' })
  }, [selected])

  const toggle = (index: number) => {
    const phrase = phraseRefs.current[index]
    const container = containerRef.current
    if (!phrase || !container || selected?.index === index) return setSelected(null)
    const top = phrase.getBoundingClientRect().bottom - container.getBoundingClientRect().top + 6
    setSelected({ index, top })
  }

  const handleKey = (event: KeyboardEvent, index: number) => {
    if (event.key === 'Escape') setSelected(null)
    if (event.key !== 'Enter' && event.key !== ' ') return
    event.preventDefault()
    toggle(index)
  }

  const selectedPhrase = selected && passage.phrases[selected.index]

  return (
    <div ref={containerRef} className="relative">
      <TargetText as="p" className="text-xl leading-[2.1]">
        {passage.phrases.map((phrase, i) => {
          const isActive = i === activeIndex
          // Generated passages have no explanations, so there is nothing to open.
          const isExplained = phrase.glossL1 !== ''
          const isPaced = isActive && pacerDurationMs !== undefined
          return [
            <span
              key={i}
              ref={(element) => {
                phraseRefs.current[i] = element
              }}
              {...(isExplained && {
                role: 'button',
                tabIndex: 0,
                'aria-expanded': selected?.index === i,
                onClick: () => toggle(i),
                onKeyDown: (event: KeyboardEvent) => handleKey(event, i),
              })}
              style={
                isPaced ? ({ '--pacer-duration': `${pacerDurationMs}ms` } as CSSProperties) : undefined
              }
              className={`${isExplained ? 'cursor-pointer' : ''} scroll-mt-24 scroll-mb-56 rounded-sm border-b py-0.5 focus-visible:outline-2 focus-visible:outline-accent ${PHRASE_BORDER[pass]} ${
                isPaced ? 'reading-pacer' : isActive ? 'bg-highlight' : ''
              }`}
            >
              {phrase.text}
            </span>,
            ' ',
          ]
        })}
      </TargetText>

      {selected && selectedPhrase && (
        <div
          ref={popoverRef}
          role="dialog"
          aria-label="פירוש"
          style={{ top: selected.top }}
          className="absolute inset-x-0 z-10 scroll-mb-28 rounded-xl border border-line bg-surface p-4 shadow-lg"
        >
          <div className="flex items-start justify-between gap-3">
            <p className="font-semibold">{selectedPhrase.glossL1}</p>
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="touch-target -m-3 shrink-0 text-sm text-accent"
            >
              סגירה
            </button>
          </div>
          {selectedPhrase.unitIds.map((id) => {
            const metadata = seed.catalog[id]
            const unit = units.find((candidate) => candidate.id === id)
            return (
              metadata &&
              unit && (
                <p key={id} className="mt-3 border-t border-line pt-3 text-sm leading-relaxed">
                  <TargetText className="font-semibold">{unit.text}</TargetText>:{' '}
                  {metadata.meaningL1}.{' '}
                  <span className="text-muted">
                    <MixedText>{metadata.tipL1}</MixedText>
                  </span>
                </p>
              )
            )
          })}
        </div>
      )}
    </div>
  )
}
