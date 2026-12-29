import { TargetText } from './TargetText'

/** Target-language text with its `[marked]` part highlighted, also inside a word. */
export function MarkedText({ children, className = '' }: { children: string; className?: string }) {
  return (
    <TargetText className={`font-reading font-semibold ${className}`}>
      {children
        .split(/\[([^\]]*)\]/)
        .map((part, i) =>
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
