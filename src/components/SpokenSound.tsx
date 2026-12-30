import type { SpokenForm } from '../engine/types'
import { useScaffold } from './ScaffoldContext'
import { Transliteration } from './Transliteration'

/** How a text sounds, in L1 letters: one sound, or one for each variety of the language. */
export function SpokenSound({ heard: { soundL1, variants } }: { heard: SpokenForm }) {
  const { showsVariants } = useScaffold()
  if (!variants || !showsVariants) return <Transliteration>{soundL1}</Transliteration>
  return (
    <span data-variants>
      {variants.map((variant) => (
        // Side by side where both fit, and otherwise one below the other.
        <span key={variant.labelL1} className="me-3 inline-block">
          {variant.labelL1}: <Transliteration>{variant.soundL1}</Transliteration>
        </span>
      ))}
    </span>
  )
}
