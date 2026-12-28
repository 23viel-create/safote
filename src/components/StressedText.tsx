import { parseProsody } from '../engine/prosody'
import { TargetText } from './TargetText'

/** Target-language text whose stressed syllables stand out in size and weight. */
export function StressedText({ markup, className }: { markup: string; className?: string }) {
  return (
    <TargetText as="p" className={className}>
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
    </TargetText>
  )
}
