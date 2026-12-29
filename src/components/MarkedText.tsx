import { joinParts } from '../engine/joining'
import { useActivePack } from './ActivePackContext'
import { TargetText } from './TargetText'

/** Target-language text with its `[marked]` part highlighted, also inside a word. */
export function MarkedText({
  children,
  isItalic = false,
  className = '',
}: {
  children: string
  isItalic?: boolean
  className?: string
}) {
  const { scriptSystem } = useActivePack()
  return (
    <TargetText className={`font-reading font-semibold ${isItalic ? 'italic' : ''} ${className}`}>
      {joinParts(children.split(/\[([^\]]*)\]/), scriptSystem).map((part, i) =>
        i % 2 === 1 ? (
          <span key={i} className="rounded-sm bg-highlight">
            {part}
          </span>
        ) : (
          part
        ),
      )}
    </TargetText>
  )
}
