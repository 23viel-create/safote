import { MarkedText } from '../../components/MarkedText'
import { MixedText } from '../../components/MixedText'
import { PlayingBars } from '../../components/PlayingBars'
import { TargetText } from '../../components/TargetText'
import { useScaffold } from '../../components/ScaffoldContext'
import { Transliteration } from '../../components/Transliteration'
import type { SymbolRole } from '../../engine/types'

interface RoleListProps {
  roles: readonly SymbolRole[]
  playingUrl: string | null
  onPlay: (audioUrl: string) => void
}

/** Everything a symbol does: which sound, when, and a word in which to hear it. */
export function RoleList({ roles, playingUrl, onPlay }: RoleListProps) {
  const { transliterate } = useScaffold()
  return (
    <ul className="divide-y divide-line rounded-2xl border border-line bg-surface">
      {roles.map(({ soundLabelL1, whenL1, exampleWord, exampleGlossL1, exampleSoundL1, exampleScript, audioUrl }) => {
        const usual = transliterate(exampleWord)
        return (
          <li key={exampleWord} className="px-4 pt-3 pb-1">
            <p className="font-semibold">
              <MixedText>{soundLabelL1}</MixedText>
            </p>
            <p className="text-sm text-muted">
              <MixedText>{whenL1}</MixedText>
            </p>
            <button
              type="button"
              data-own-feedback
              onClick={() => onPlay(audioUrl)}
              className="touch-target focus-ring -mx-2 mt-1 flex w-[calc(100%+1rem)] items-center gap-3 rounded-xl px-2 text-start active:bg-tint"
            >
              <MarkedText className="text-xl">{exampleWord}</MarkedText>
              <span className="min-w-0 flex-1 text-sm text-muted">
                {exampleScript && (
                  <>
                    <TargetText className="text-lg text-ink">{exampleScript}</TargetText>{' '}
                  </>
                )}
                {exampleGlossL1}
                {usual !== null && (
                  <Transliteration className="block">{exampleSoundL1 ?? usual}</Transliteration>
                )}
              </span>
              <PlayingBars isPlaying={playingUrl === audioUrl} className="h-4" />
              <span className="sr-only">להשמיע</span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}
