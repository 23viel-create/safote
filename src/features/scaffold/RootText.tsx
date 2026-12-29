import { useActivePack } from '../../components/ActivePackContext'
import { TargetText } from '../../components/TargetText'
import { joinParts } from '../../engine/joining'
import { markRoot } from '../../engine/transliteration'

interface RootTextProps {
  text: string
  rootLetters?: readonly string[]
  className?: string
}

/** Target text whose root letters stand out a little, for languages built on roots. */
export function RootText({ text, rootLetters, className }: RootTextProps) {
  const { scriptSystem } = useActivePack()
  const segments = markRoot(text, rootLetters)
  const parts = joinParts(
    segments.map((segment) => segment.text),
    scriptSystem,
  )
  return (
    <TargetText className={className}>
      {segments.map(({ isRoot }, i) =>
        isRoot ? (
          <span key={i} data-root className="text-accent">
            {parts[i]}
          </span>
        ) : (
          parts[i]
        ),
      )}
    </TargetText>
  )
}
