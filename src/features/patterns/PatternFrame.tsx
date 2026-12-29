import { TargetText } from '../../components/TargetText'

/** A pattern's structure, with its open parts highlighted: `It depends on [X]`. */
export function PatternFrame({ frame, className = '' }: { frame: string; className?: string }) {
  return (
    <TargetText as="p" className={`font-reading leading-relaxed font-semibold ${className}`}>
      {frame.split(/\[([^\]]*)\]/).map((part, i) =>
        i % 2 === 1 ? (
          <span key={i} className="rounded-md bg-highlight px-1.5 py-0.5">
            {part}
          </span>
        ) : (
          part
        ),
      )}
    </TargetText>
  )
}
