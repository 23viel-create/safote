const DELAYS_MS = [0, 240, 90, 330, 160]

/** Shows that a clip is playing. It keeps its size when idle, so nothing around it moves. */
export function PlayingBars({ isPlaying, className = 'h-5' }: { isPlaying: boolean; className?: string }) {
  return (
    <span aria-hidden="true" className={`inline-flex items-center gap-1 ${className}`}>
      {DELAYS_MS.map((delay) => (
        <span
          key={delay}
          style={{ animationDelay: `-${delay}ms` }}
          className={`h-full w-1 rounded-full ${isPlaying ? 'playing-bar bg-accent' : 'scale-y-25 bg-edge'}`}
        />
      ))}
    </span>
  )
}
