import { useId, useState } from 'react'
import type { SpokenForm } from '../engine/types'
import { TargetText } from './TargetText'
import { Transliteration } from './Transliteration'
import { Icon } from './icons'

/**
 * What everyday speech makes of a text, folded away until it is asked for. Never shown while the
 * learner is answering, since it would give the words away.
 */
export function HeardToggle({ items }: { items: readonly (SpokenForm | undefined)[] }) {
  const [isOpen, setIsOpen] = useState(false)
  const id = useId()
  const shown = items.filter((item) => item !== undefined)
  if (shown.length === 0) return null
  return (
    <div data-heard={isOpen ? 'open' : 'closed'}>
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={id}
        onClick={() => setIsOpen(!isOpen)}
        className="touch-target focus-ring flex items-center gap-1 text-sm text-accent"
      >
        מה נשמע בפועל
        <Icon
          name="down"
          className={`size-4 transition-transform duration-160 ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>
      <ul id={id} hidden={!isOpen} className="animate-enter mt-1 flex flex-col gap-2 rounded-2xl bg-tint p-4">
        {shown.map(({ spoken, soundL1 }, i) => (
          <li key={i} className="text-start">
            <TargetText as="p" className="font-reading">
              {spoken}
            </TargetText>
            <Transliteration as="p" className="text-muted">
              {soundL1}
            </Transliteration>
          </li>
        ))}
      </ul>
    </div>
  )
}
