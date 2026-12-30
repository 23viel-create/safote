import { useActivePack } from '../../components/ActivePackContext'
import { AnnotatedText } from '../../components/AnnotatedText'
import { useScaffold } from '../../components/ScaffoldContext'
import type { ScaffoldMode } from '../../components/ScaffoldedText'
import { TargetText } from '../../components/TargetText'
import { Transliteration } from '../../components/Transliteration'
import { joinParts } from '../../engine/joining'

interface PatternFrameProps {
  frame: string
  mode?: ScaffoldMode
  className?: string
}

/** A pattern's structure, with its open parts highlighted: `It depends on [X]`. */
export function PatternFrame({ frame, mode = 'with_script', className = '' }: PatternFrameProps) {
  const { scriptSystem } = useActivePack()
  const { transliterate } = useScaffold()
  const parts = frame.split(/\[([^\]]*)\]/)
  const highlight = (texts: readonly string[], isTarget = true) =>
    texts.map((part, i) =>
      i % 2 === 1 ? (
        <span key={i} className="rounded-md bg-highlight px-1.5 py-0.5">
          {isTarget ? <AnnotatedText text={part} /> : part}
        </span>
      ) : isTarget ? (
        <AnnotatedText key={i} text={part} />
      ) : (
        part
      ),
    )

  const isWhole = transliterate(frame) !== null
  // Part by part, so that the open part is marked here as well.
  const sounds = parts.map((part) => (part.trim() === '' ? part : transliterate(part)))
  const look = `font-reading leading-relaxed font-semibold ${className}`
  if (isWhole && sounds.every((sound) => sound !== null)) {
    if (mode === 'sound_only') {
      return (
        <Transliteration as="p" className={look}>
          {highlight(sounds, false)}
        </Transliteration>
      )
    }
    return (
      <div>
        <TargetText as="p" className={look}>
          {highlight(joinParts(parts, scriptSystem))}
        </TargetText>
        <Transliteration as="p" className="text-muted">
          {highlight(sounds, false)}
        </Transliteration>
      </div>
    )
  }
  return (
    <TargetText as="p" className={look}>
      {highlight(joinParts(parts, scriptSystem))}
    </TargetText>
  )
}
