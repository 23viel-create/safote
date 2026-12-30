import type { SpokenForm } from '../engine/types'
import { TargetText } from './TargetText'
import { Transliteration } from './Transliteration'

/** How a text is really said: next to the dictionary's form if there is one, and in L1 letters. */
export function SpokenLine({ heard: { standard, spoken, soundL1, noteL1 } }: { heard: SpokenForm }) {
  return (
    <>
      {/* The line follows the interface, so that both lines start on the same side. */}
      <p>
        <TargetText className="font-reading">
          {standard !== undefined && (
            <>
              <span className="text-muted">{standard}</span>
              <span aria-hidden="true"> → </span>
            </>
          )}
          {spoken}
        </TargetText>
      </p>
      <Transliteration as="p" className="text-muted">
        {soundL1}
      </Transliteration>
      {noteL1 !== undefined && <p className="text-sm text-muted">{noteL1}</p>}
    </>
  )
}
