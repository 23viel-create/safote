import { AnnotatedText } from './AnnotatedText'
import { type RubyMoment, useScaffold } from './ScaffoldContext'
import { TargetText } from './TargetText'
import { Transliteration } from './Transliteration'

/**
 * `sound_only`: new to the learner, so only how it sounds, without the script.
 * `with_script`: the script, with the transliteration below for as long as there is one.
 */
export type ScaffoldMode = 'sound_only' | 'with_script'

interface ScaffoldedTextProps {
  text: string
  mode?: ScaffoldMode
  /** Look of the main line. */
  className?: string
  /** Look of the transliteration when it is the second line. */
  soundClassName?: string
  /**
   * The learner is answering from the script. The transliteration keeps its room, so that
   * nothing moves when it returns with the answer.
   */
  isRecall?: boolean
  /** Which words get their pronunciation above them, in languages that show one. */
  rubyMoment?: RubyMoment
}

/** A target text with whatever support it still gets. Plain target text in most languages. */
export function ScaffoldedText({
  text,
  mode = 'with_script',
  className = '',
  soundClassName = 'text-sm',
  isRecall = false,
  rubyMoment = 1,
}: ScaffoldedTextProps) {
  const sound = useScaffold().transliterate(text)
  if (sound === null) {
    return (
      <TargetText className={className}>
        <AnnotatedText text={text} moment={rubyMoment} />
      </TargetText>
    )
  }
  if (mode === 'sound_only') {
    return <Transliteration className={className}>{sound}</Transliteration>
  }
  return (
    <span className="inline-flex max-w-full flex-col">
      <TargetText className={className}>{text}</TargetText>
      <Transliteration className={`leading-snug font-normal opacity-85 ${soundClassName} ${isRecall ? 'invisible' : ''}`}>
        {sound}
      </Transliteration>
    </span>
  )
}
