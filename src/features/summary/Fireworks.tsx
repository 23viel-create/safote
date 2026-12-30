import { useEffect, useRef, useState } from 'react'
import { prefersReducedMotion } from '../shared/reducedMotion'

const DURATION_MS = 1500
/** Three bursts, each with its place on the screen as shares of width and height. */
const BURSTS = [
  { atMs: 0, x: 0.5, y: 0.26 },
  { atMs: 220, x: 0.22, y: 0.36 },
  { atMs: 420, x: 0.78, y: 0.32 },
]
const SPARKS_PER_BURST = 34
const SPARK_LIFE_MS = 1050
/** In pixels per second, and per second squared. */
const MAX_SPEED = 330
const GRAVITY = 260

interface Spark {
  atMs: number
  x: number
  y: number
  speedX: number
  speedY: number
  size: number
  color: string
}

function createSparks(width: number, height: number, colors: readonly string[]): Spark[] {
  return BURSTS.flatMap(({ atMs, x, y }) =>
    Array.from({ length: SPARKS_PER_BURST }, (_, i) => {
      const angle = (i / SPARKS_PER_BURST) * 2 * Math.PI
      const speed = MAX_SPEED * (0.45 + 0.55 * Math.random())
      return {
        atMs,
        x: x * width,
        y: y * height,
        speedX: Math.cos(angle) * speed,
        speedY: Math.sin(angle) * speed,
        size: 2 + 2 * Math.random(),
        color: colors[i % colors.length]!,
      }
    }),
  )
}

/** One short burst in the colors of the active language. Nothing at all with reduced motion. */
export function Fireworks() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [isOver, setIsOver] = useState(prefersReducedMotion)

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context) return
    const { clientWidth: width, clientHeight: height } = canvas
    const density = Math.min(2, window.devicePixelRatio)
    canvas.width = width * density
    canvas.height = height * density
    context.scale(density, density)
    const style = getComputedStyle(canvas)
    const sparks = createSparks(
      width,
      height,
      ['--lang', '--accent', '--lang', '--warn'].map((name) => style.getPropertyValue(name).trim()),
    )

    const startedAt = performance.now()
    let frame = 0
    const draw = (now: number) => {
      const elapsedMs = now - startedAt
      if (elapsedMs >= DURATION_MS) return setIsOver(true)
      context.clearRect(0, 0, width, height)
      for (const { atMs, x, y, speedX, speedY, size, color } of sparks) {
        const age = (elapsedMs - atMs) / SPARK_LIFE_MS
        if (age <= 0 || age >= 1) continue
        const seconds = (age * SPARK_LIFE_MS) / 1000
        // The air slows a spark down, and then it falls.
        const travel = seconds * (1 - 0.45 * age)
        context.globalAlpha = 1 - age * age
        context.fillStyle = color
        context.beginPath()
        context.arc(
          x + speedX * travel,
          y + speedY * travel + (GRAVITY * seconds * seconds) / 2,
          size * (1 - 0.4 * age),
          0,
          2 * Math.PI,
        )
        context.fill()
      }
      frame = requestAnimationFrame(draw)
    }
    frame = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(frame)
  }, [])

  if (isOver) return null
  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-fireworks
      className="pointer-events-none fixed inset-0 z-30 size-full"
    />
  )
}
