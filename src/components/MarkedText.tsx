import { joinParts } from '../engine/joining'
import { useActivePack } from './ActivePackContext'
import { AnnotatedText } from './AnnotatedText'
import { useScaffold } from './ScaffoldContext'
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
  const { annotate } = useScaffold()
  const look = `font-reading font-semibold ${isItalic ? 'italic' : ''} ${className}`
  const plain = children.replace(/[[\]]/g, '')
  // A word with its pronunciation stays whole, so it is pointed out as a whole.
  if (annotate(plain, 'always')?.some(({ ruby }) => ruby !== null)) {
    let from = 0
    const marked = children.split(/\[([^\]]*)\]/).flatMap((part, i) => {
      const range = { from, to: from + part.length }
      from = range.to
      return i % 2 === 1 ? range : []
    })
    return (
      <TargetText className={look}>
        <AnnotatedText text={plain} moment="always" marked={marked} />
      </TargetText>
    )
  }
  return (
    <TargetText className={look}>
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
