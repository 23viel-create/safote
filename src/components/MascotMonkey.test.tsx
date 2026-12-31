import { readFileSync } from 'node:fs'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import type { MascotState } from '../engine/mascotReactions'
import { REACTIONS_PER_STATE } from '../engine/mascotReactions'
import { REACTION_LINES } from '../features/shared/reactions'
import { MascotMonkey } from './MascotMonkey'

const MOODS: MascotState[] = ['idle_guide', 'happy', 'celebrate', 'miss_encourage', 'sad_encourage']

describe('MascotMonkey', () => {
  it('has another face for every mood, in the color of the language and without other colors', () => {
    const drawings = MOODS.map((mood) => renderToStaticMarkup(<MascotMonkey mood={mood} />))
    const shapes = drawings.map((drawing) => drawing.replace(/data-mood="\w+"/, ''))
    expect(new Set(shapes).size).toBe(MOODS.length)
    for (const drawing of drawings) {
      expect(drawing).toContain('fill-lang')
      expect(drawing).not.toMatch(/#[0-9a-f]{3}|rgb|<image|<text/i)
      expect(drawing.length).toBeLessThan(6000)
    }
  })
  it('varies the pose of every mood five times', () => {
    for (const mood of MOODS) {
      const poses = Array.from({ length: REACTIONS_PER_STATE }, (_, variant) =>
        renderToStaticMarkup(<MascotMonkey mood={mood} variant={variant} />).replace(/data-variant="\d"/, ''),
      )
      expect(new Set(poses).size).toBe(REACTIONS_PER_STATE)
    }
  })
  it('stands still when motion is reduced', () => {
    const css = readFileSync('src/index.css', 'utf8')
    expect(css).toMatch(/prefers-reduced-motion: reduce\) \{\s*\.monkey,\s*\.monkey \* \{\s*animation: none !important/)
  })
})

describe('reaction lines', () => {
  it('are five different ones for every state that reacts', () => {
    const all = Object.values(REACTION_LINES).flat()
    expect(all).toHaveLength(4 * REACTIONS_PER_STATE)
    expect(new Set(all).size).toBe(all.length)
  })
})
