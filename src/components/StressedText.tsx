import { parseProsody } from '../engine/prosody'
import { TargetText } from './TargetText'
import { Transliteration } from './Transliteration'

interface StressedTextProps {
  markup: string
  /** The markup is of a transliteration. */
  isSound?: boolean
  className?: string
}

/** Target-language text whose stressed parts stand out in size and weight. */
export function StressedText({ markup, isSound = false, className }: StressedTextProps) {
  const Text = isSound ? Transliteration : TargetText
  return (
    <Text as="p" className={className}>
      {parseProsody(markup).map(({ text, isStressed }, i) =>
        isStressed ? (
          <strong key={i} className="text-[1.3em] font-extrabold text-ink">
            {text}
          </strong>
        ) : (
          <span key={i} className="text-muted">
            {text}
          </span>
        ),
      )}
    </Text>
  )
}
