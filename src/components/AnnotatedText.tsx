import { type RubyMoment, useScaffold } from './ScaffoldContext'

/** One word with its pronunciation above it. */
export function RubyWord({ surface, ruby }: { surface: string; ruby: string | null }) {
  if (ruby === null) return surface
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
  return words.map(({ surface, ruby }, i) => {
    const start = end
    end += surface.length
    const isMarked = marked?.some(({ from, to }) => from < start + surface.length && start < to)
    return (
      <span key={i} className={isMarked ? markClassName : undefined}>
        <RubyWord surface={surface} ruby={ruby} />
      </span>
    )
  })
}
