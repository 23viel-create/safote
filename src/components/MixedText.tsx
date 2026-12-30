import { useScaffold } from './ScaffoldContext'
import { TargetText } from './TargetText'
import { Transliteration } from './Transliteration'

/** Single letters and endings are named in the text around them. */
const HAS_LETTERS = /\p{L}{2}/u

/** L1 text whose `{target-language}` parts are isolated with `<TargetText>`. */
export function MixedText({
  children,
  isPlain = false,
}: {
  children: string
  /** For titles: no transliteration beside the target parts. */
  isPlain?: boolean
}) {
  const { transliterate, annotate } = useScaffold()
  // Splitting on a capture group puts the braced parts at the odd positions.
  return children.split(/\{([^}]*)\}/).map((part, i) => {
    if (i % 2 === 0) return part
    const rubies = isPlain ? [] : (annotate(part, 1) ?? []).flatMap(({ ruby }) => ruby ?? [])
    const sound = !isPlain && HAS_LETTERS.test(part) ? transliterate(part) : null
    return (
      <span key={i}>
        <TargetText>{part}</TargetText>
        {rubies.length > 0 && (
          <>
            {' '}
            (<TargetText>{rubies.join(' ')}</TargetText>)
          </>
        )}
        {sound !== null && (
          <>
            {' '}
            (<Transliteration>{sound}</Transliteration>)
          </>
        )}
      </span>
    )
  })
}
