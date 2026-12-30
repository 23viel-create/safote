import { parseProsody } from '../engine/prosody'
import { AnnotatedText, RubyWord } from './AnnotatedText'
import { type AnnotatedWord, useScaffold } from './ScaffoldContext'
import { TargetText } from './TargetText'
import { Transliteration } from './Transliteration'

interface StressedTextProps {
  markup: string
  /** The markup is of a transliteration. */
  isSound?: boolean
  className?: string
}

interface Piece {
  text: string
  ruby?: string
  isStressed: boolean
}

/**
 * Words whose letters have their pronunciation part by part, divided at the stress marks. A part
 * with a pronunciation of its own stays whole, and stands out if any of it is stressed.
 */
function divide(words: readonly AnnotatedWord[], stressed: readonly boolean[]): Piece[] {
  let at = 0
  return words.flatMap(({ surface, ruby, parts }) =>
    (ruby !== null && parts ? parts : [{ text: surface }]).flatMap((part): Piece[] => {
      const marks = stressed.slice(at, (at += part.text.length))
      if ('ruby' in part && part.ruby !== undefined) {
        return [{ text: part.text, ruby: part.ruby, isStressed: marks.includes(true) }]
      }
      return marks.reduce<Piece[]>((pieces, isStressed, i) => {
        const last = pieces.at(-1)
        if (last?.isStressed === isStressed) last.text += part.text[i]
        else pieces.push({ text: part.text[i]!, isStressed })
        return pieces
      }, [])
    }),
  )
}

/** Target-language text whose stressed parts stand out in size and weight. */
export function StressedText({ markup, isSound = false, className }: StressedTextProps) {
  const { annotate } = useScaffold()
  const Text = isSound ? Transliteration : TargetText
  const segments = parseProsody(markup)
  const words = isSound ? null : annotate(segments.map(({ text }) => text).join(''), 1)
  const pieces = words?.some(({ parts }) => parts)
    ? divide(
        words,
        segments.flatMap(({ text, isStressed }) => Array.from({ length: text.length }, () => isStressed)),
      )
    : null
  const draw = ({ text, ruby }: Piece) =>
    pieces ? <RubyWord surface={text} ruby={ruby ?? null} /> : <AnnotatedText text={text} />
  return (
    <Text as="p" className={className}>
      {(pieces ?? segments).map((piece, i) =>
        piece.isStressed ? (
          <strong key={i} className="text-[1.3em] font-extrabold text-ink">
            {draw(piece)}
          </strong>
        ) : (
          <span key={i} className="text-muted">
            {draw(piece)}
          </span>
        ),
      )}
    </Text>
  )
}
