import { Fragment } from 'react'
import type { RubyPart } from '../engine/types'
import { type RubyMoment, useScaffold } from './ScaffoldContext'

interface RubyWordProps {
  surface: string
  ruby: string | null
  parts?: readonly RubyPart[]
}

/** One word with its pronunciation above it, or above those of its letters that need one. */
export function RubyWord({ surface, ruby, parts }: RubyWordProps) {
  if (ruby === null) return surface
  if (parts) {
    return parts.map((part, i) => (
      <Fragment key={i}>
        <RubyWord surface={part.text} ruby={part.ruby ?? null} />
      </Fragment>
    ))
  }
  return (
    <ruby>
      {surface}
      <rt>{ruby}</rt>
    </ruby>
  )
}

interface AnnotatedTextProps {
  text: string
  moment?: RubyMoment
  /** Parts of the text to point out, as positions in it. A word counts as a whole. */
  marked?: readonly { from: number; to: number }[]
  markClassName?: string
}

/**
 * The inside of a `<TargetText>`: the text, with the pronunciation above the words that still
 * need it, in languages that show one. Everywhere else just the text.
 */
export function AnnotatedText({
  text,
  moment = 1,
  marked,
  markClassName = 'rounded-sm bg-highlight',
}: AnnotatedTextProps) {
  const words = useScaffold().annotate(text, moment)
  if (!words) return text
  let end = 0
  return words.map(({ surface, ruby, parts }, i) => {
    const start = end
    end += surface.length
    const isMarked = marked?.some(({ from, to }) => from < start + surface.length && start < to)
    return (
      <span key={i} className={isMarked ? markClassName : undefined}>
        <RubyWord surface={surface} ruby={ruby} parts={parts} />
      </span>
    )
  })
}
