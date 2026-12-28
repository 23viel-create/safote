import { TargetText } from './TargetText'

/** L1 text whose `{target-language}` parts are isolated with `<TargetText>`. */
export function MixedText({ children }: { children: string }) {
  // Splitting on a capture group puts the braced parts at the odd positions.
  return children
    .split(/\{([^}]*)\}/)
    .map((part, i) => (i % 2 === 1 ? <TargetText key={i}>{part}</TargetText> : part))
}
