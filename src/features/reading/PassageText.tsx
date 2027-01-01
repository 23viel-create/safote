import {
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { useActivePack } from '../../components/ActivePackContext'
import { packLabels } from '../../components/packLabels'
import { TierBadge } from '../../components/TierBadge'
import { AidedLetters } from '../../components/AidedLetters'
import { HeardToggle } from '../../components/HeardToggle'
import { CloseButton } from '../../components/buttons'
import { MixedText } from '../../components/MixedText'
import { RubyWord } from '../../components/AnnotatedText'
import { useScaffold } from '../../components/ScaffoldContext'
import { SpokenLine } from '../../components/SpokenLine'
import { SpokenSound } from '../../components/SpokenSound'
import { TargetText } from '../../components/TargetText'
import { Transliteration } from '../../components/Transliteration'
import { countCharacters, isBeforeWord, wordGapEm, wordSeparator } from '../../engine/cjkReading'
import { aidedIndices, fadeForPass, silentWithin } from '../../engine/orthography'
import { isDialogue } from '../../engine/passageOrder'
import { splitSentences } from '../../engine/prosody'
import { splitWords } from '../../engine/stress'
import type { PhraseChunk, ReadingPassage } from '../../engine/types'
import { useLearner } from '../learner/LearnerContext'
import { PhraseLine, usePhraseView } from '../scaffold/PhraseLine'
import { prefersReducedMotion } from '../shared/reducedMotion'
import { useTaughtText } from '../shared/useTaughtText'
import { useStressFade } from './useStressFade'

export type PassNumber = 1 | 2 | 3

/** Phrase boundaries fade from pass to pass, as chunking moves from the page to the reader. */
const PHRASE_BORDER: Record<PassNumber, string> = {
  1: 'border-edge/60',
  2: 'border-line/70',
  3: 'border-transparent',
}

interface PassageTextProps {
  passage: ReadingPassage
  pass: PassNumber
  /** −1 when no phrase is active. */
  activeIndex: number
  /** Marks the whole sentence of the active phrase as well, while it is being read aloud. */
  marksSentence?: boolean
  /** Set during silent reading: how long the pacer takes to cross the active phrase. */
  pacerDurationMs?: number
}

/** The whole passage, always fully visible. Tapping a phrase explains it in place. */
export function PassageText({
  passage,
  pass,
  activeIndex,
  marksSentence = false,
  pacerDurationMs,
}: PassageTextProps) {
  const { seed, units } = useLearner()
  const pack = useActivePack()
  const { l1Code, l1Dir, stressPolicy, spacingAid, orthographyAid = 'none', rubyAid = 'none' } = pack
  const separator = wordSeparator(pack)
  const fade = useStressFade(passage, pass)
  const taughtText = useTaughtText()
  const silentFade = fadeForPass(orthographyAid, pass)
  /** Every word can be asked about on its own, because something about it may be hidden. */
  const hasWordPeek =
    (stressPolicy === 'progressive_fade' ||
      orthographyAid !== 'none' ||
      rubyAid !== 'none' ||
      separator === '') &&
    seed.explainWord !== undefined
  const viewOf = usePhraseView()
  const { transliterate, rubyOf } = useScaffold()
  const isTalk = isDialogue(passage)
  const containerRef = useRef<HTMLDivElement>(null)
  const popoverRef = useRef<HTMLDivElement>(null)
  const phraseRefs = useRef<(HTMLSpanElement | null)[]>([])
  const [selected, setSelected] = useState<{
    index: number
    /** Position in the phrase of the word that was tapped. */
    word?: number
    top: number
    above: number
  } | null>(null)
  const isPopoverOpen = selected !== null
  /** For each phrase, the sentence it belongs to. */
  const sentenceOf = useMemo(
    () => splitSentences(passage.phrases, pack.sentenceRules).flatMap(({ phrases }, i) => phrases.map(() => i)),
    [passage, pack],
  )
  const activeSentence = marksSentence ? sentenceOf[activeIndex] : undefined

  useEffect(() => {
    // Someone reading an explanation should not have the page move under them.
    if (activeIndex < 0 || isPopoverOpen) return
    phraseRefs.current[activeIndex]?.scrollIntoView({
      block: 'nearest',
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    })
  }, [activeIndex, isPopoverOpen])

  // Opens above the phrase where the text ends, since the page cannot scroll any further there.
  // Otherwise it opens below, and is scrolled clear of the bottom controls if needed.
  useLayoutEffect(() => {
    const popover = popoverRef.current
    if (!selected || !popover) return
    const { offsetHeight } = popover
    const doesFitBelow = selected.top + offsetHeight <= (containerRef.current?.offsetHeight ?? 0)
    const top = doesFitBelow ? selected.top : selected.above - offsetHeight
    popover.style.top = `${top}px`
    popover.scrollIntoView({ block: 'nearest' })
  }, [selected])

  const toggle = (index: number, word?: number) => {
    const phrase = phraseRefs.current[index]
    const container = containerRef.current
    const isSame = selected?.index === index && selected.word === word
    if (!phrase || !container || isSame) return setSelected(null)
    const { top, bottom } = phrase.getBoundingClientRect()
    const origin = container.getBoundingClientRect().top
    setSelected({ index, word, top: bottom - origin + 6, above: top - origin - 6 })
  }

  const handleClick = ({ target }: MouseEvent, index: number) => {
    const word = target instanceof Element && target.closest<HTMLElement>('[data-word]')
    toggle(index, word ? Number(word.dataset.word) : undefined)
  }

  const handleKey = (event: KeyboardEvent, index: number) => {
    if (event.key === 'Escape') setSelected(null)
    if (event.key !== 'Enter' && event.key !== ' ') return
    event.preventDefault()
    toggle(index)
  }

  const selectedPhrase = selected && passage.phrases[selected.index]
  // The marks are always there to look up, whatever the pass shows.
  const peekedToken =
    selected?.word === undefined ? undefined : selectedPhrase!.tokens?.[selected.word]
  const peekedParts =
    selected?.word === undefined
      ? []
      : (selectedPhrase!.tokens?.map(({ surface }) => surface) ?? splitWords(selectedPhrase!.text))
  const peekedWord = selected?.word === undefined ? undefined : peekedParts[selected.word]
  const peekedSilent =
    peekedWord === undefined
      ? []
      : silentWithin(
          aidedIndices(selectedPhrase!),
          peekedParts.slice(0, selected!.word).join('').length,
          peekedWord.length,
        )
  const explanation = peekedWord === undefined ? null : (seed.explainWord?.(peekedWord) ?? null)

  const wordLook = (index: number, word: number) =>
    selected?.index === index && selected.word === word
      ? 'underline decoration-accent decoration-2 underline-offset-4'
      : ''

  /** The words of a text that is printed without spaces, as far apart as this pass has them. */
  const renderTokens = (tokens: NonNullable<PhraseChunk['tokens']>, index: number) =>
    tokens.map((token, at) => {
      if (countCharacters(token.surface) === 0) return token.surface
      const isLast = at === tokens.length - 1
      const hasGap = isLast
        ? !isTalk && index < passage.phrases.length - 1
        : isBeforeWord(tokens, at)
      return (
        <span
          key={at}
          data-word={at}
          style={{ marginInlineEnd: hasGap ? `${wordGapEm(spacingAid, pass)}em` : undefined }}
          className={wordLook(index, at)}
        >
          <RubyWord surface={token.surface} ruby={rubyOf(token, pass)} parts={token.rubyParts} />
        </span>
      )
    })

  return (
    <div ref={containerRef} className="relative">
      <TargetText
        as={isTalk ? 'div' : 'p'}
        className={
          isTalk
            ? 'flex flex-col gap-3 text-[1.3125rem] leading-normal'
            : rubyAid !== 'none' || separator === ''
              ? // Room for the pronunciation, also in lines that have none.
                'font-reading text-2xl leading-[2.1]'
              : 'font-reading text-[1.3125rem] leading-[1.75] [word-spacing:0.06em]'
        }
      >
        {passage.phrases.map((phrase, i) => {
          const isActive = i === activeIndex
          // Generated passages have no explanations, so there is nothing to open.
          const isExplained = phrase.glossL1 !== ''
          const isPaced = isActive && pacerDurationMs !== undefined
          const isJustPaced = pacerDurationMs !== undefined && i === activeIndex - 1
          return [
            isTalk && phrase.speakerL1 !== undefined && (
              <span
                key={`speaker-${i}`}
                lang={l1Code}
                dir={l1Dir}
                className="font-l1 -mb-3 text-sm text-muted"
              >
                {phrase.speakerL1}
              </span>
            ),
            <span
              key={i}
              ref={(element) => {
                phraseRefs.current[i] = element
              }}
              {...(isExplained && {
                role: 'button',
                tabIndex: 0,
                'aria-expanded': selected?.index === i,
                onClick: (event: MouseEvent) => handleClick(event, i),
                onKeyDown: (event: KeyboardEvent) => handleKey(event, i),
              })}
              data-spoken={sentenceOf[i] === activeSentence || undefined}
              style={
                isPaced ? ({ '--pacer-duration': `${pacerDurationMs}ms` } as CSSProperties) : undefined
              }
              className={`${isExplained ? 'cursor-pointer' : ''} scroll-mt-24 scroll-mb-56 rounded-sm border-b pb-0.5 transition-colors duration-160 focus-visible:outline-2 focus-visible:outline-accent ${PHRASE_BORDER[pass]} ${
                isPaced
                  ? 'reading-pacer'
                  : isJustPaced
                    ? 'reading-pacer-trail'
                    : isActive
                      ? 'bg-highlight'
                      : sentenceOf[i] === activeSentence
                        ? 'bg-lang-tint'
                        : ''
              }`}
            >
              {phrase.tokens ? (
                <span className={isTalk ? 'block text-2xl leading-[2.1]' : ''}>
                  {renderTokens(phrase.tokens, i)}
                </span>
              ) : isTalk ? (
                <PhraseLine phrase={phrase} fade={silentFade} />
              ) : hasWordPeek && isExplained ? (
                splitWords(fade(phrase.text)).map((part, at, parts) =>
                  at % 2 === 1 ? (
                    <span
                      key={at}
                      data-word={at}
                      className={wordLook(i, at)}
                    >
                      <AidedLetters
                        text={part}
                        indices={silentWithin(
                          aidedIndices(phrase),
                          parts.slice(0, at).join('').length,
                          part.length,
                        )}
                        fade={silentFade}
                      />
                    </span>
                  ) : (
                    part
                  ),
                )
              ) : (
                fade(phrase.text)
              )}
            </span>,
            isTalk ? null : separator,
          ]
        })}
      </TargetText>

      {/* Not in the silent pass, which is reading on one's own. */}
      {pass !== 3 && (
        <div className="mt-4">
          <HeardToggle items={passage.phrases.map(({ heard }) => heard)} />
        </div>
      )}

      {selected && selectedPhrase && (
        <div
          ref={popoverRef}
          role="dialog"
          aria-label={packLabels(pack).explanation}
          className="animate-enter absolute inset-x-0 z-10 scroll-mt-4 scroll-mb-48 rounded-2xl border border-line bg-elevated p-4 shadow-lg shadow-black/15"
        >
          <div className="flex items-start justify-between gap-3">
            {explanation ? (
              <p data-peek>
                <TargetText className="font-reading text-2xl leading-snug font-bold">
                  <AidedLetters
                    text={peekedWord!}
                    indices={peekedSilent}
                    fade="light"
                    isExplained
                  />
                </TargetText>
                {peekedToken?.ruby !== undefined && (
                  <TargetText className="ms-2 text-lg text-muted">{peekedToken.ruby}</TargetText>
                )}
                <span className="block font-semibold">{explanation.glossL1}</span>
              </p>
            ) : (
              <div>
                <TierBadge tier={selectedPhrase.enforcementTier} className="-ms-2.5 mb-1" />
                <p className="font-semibold">
                  <MixedText>{selectedPhrase.glossL1}</MixedText>
                </p>
              </div>
            )}
            <CloseButton onClick={() => setSelected(null)} className="-m-3 shrink-0" />
          </div>
          {explanation?.heard &&
            (explanation.heard.variants !== undefined || explanation.heard.soundL1 !== peekedToken?.ruby) && (
            <div className="mt-1">
              {/* The pronunciation already stands beside the word, unless there is more to say. */}
              {explanation.heard.standard === undefined &&
              (explanation.heard.spoken === peekedWord || explanation.heard.spoken === peekedToken?.ruby) ? (
                <p className="text-muted">
                  <SpokenSound heard={explanation.heard} />
                </p>
              ) : (
                <SpokenLine heard={explanation.heard} />
              )}
            </div>
          )}
          {peekedToken?.spoken !== undefined && (
            <p className="mt-1">
              במשפט הזה אומרים <TargetText className="font-semibold">{peekedToken.spoken}</TargetText>
            </p>
          )}
          {explanation?.partsL1 && (
            <p data-parts className="mt-2 rounded-xl bg-tint px-3 py-2 text-sm">
              <MixedText>{explanation.partsL1}</MixedText>
            </p>
          )}
          {explanation?.noteL1 && (
            <p className="mt-1 text-sm leading-relaxed text-muted">
              <MixedText>{explanation.noteL1}</MixedText>
            </p>
          )}
          {hasWordPeek && (
            <p className={explanation ? 'mt-3 border-t border-line pt-3' : 'mt-1'}>
              <TargetText className="font-reading">{selectedPhrase.text}</TargetText>
              {explanation && <span className="block text-muted">{selectedPhrase.glossL1}</span>}
            </p>
          )}
          {pass !== 3 && selectedPhrase.heard && (
            <div className="mt-1 text-sm text-muted">
              {pack.isNativeUpgrade ? (
                <SpokenLine heard={selectedPhrase.heard} />
              ) : (
                <p>
                  נשמע: <SpokenSound heard={selectedPhrase.heard} />
                </p>
              )}
            </div>
          )}
          {!isTalk && viewOf(selectedPhrase) !== 'script' && (
            <p className="text-muted">
              <Transliteration>{selectedPhrase.transliterationL1}</Transliteration>
            </p>
          )}
          {selectedPhrase.unitIds.map((id) => {
            const metadata = seed.catalog[id]
            const unit = units.find((candidate) => candidate.id === id)
            return (
              metadata &&
              unit && (
                <p key={id} className="mt-3 border-t border-line pt-3 text-sm leading-relaxed">
                  <TargetText className="font-semibold">{taughtText(unit)}</TargetText>
                  {metadata.heard && (
                    <>
                      {' '}
                      (<SpokenSound heard={metadata.heard} />)
                    </>
                  )}
                  {transliterate(unit.text) !== null && (
                    <>
                      {' '}
                      (<Transliteration>{transliterate(unit.text)}</Transliteration>)
                    </>
                  )}
                  :{' '}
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
