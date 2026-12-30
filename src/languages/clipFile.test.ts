import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { clipFile, isWindowsSafe } from './clipFile'
import { languages } from './index'

/** Every path of the repository, with new files that are not committed yet. */
const paths = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], {
  encoding: 'utf8',
  maxBuffer: 64 * 1024 * 1024,
})
  .split('\0')
  .filter(Boolean)

describe('Windows', () => {
  it('can check out every path of the repository', () => {
    expect(paths.length).toBeGreaterThan(5000)
    expect(paths.filter((path) => !path.split('/').every(isWindowsSafe))).toEqual([])
    // Leaves room for the folder that the repository is in: a whole path may have 259 characters.
    expect(paths.filter((path) => path.length > 160)).toEqual([])
  })

  it('has no two paths that differ only in case', () => {
    const spellings = new Map<string, Set<string>>()
    for (const path of paths) {
      const parts = path.split('/')
      parts.forEach((_, i) => {
        const part = parts.slice(0, i + 1).join('/')
        const key = part.toLowerCase()
        spellings.set(key, (spellings.get(key) ?? new Set()).add(part))
      })
    }
    expect([...spellings.values()].filter(({ size }) => size > 1).map((same) => [...same])).toEqual([])
  })

  it.each(['con.mp3', 'CON', 'Aux.tar.gz', 'nul', 'prn.txt', 'com1.mp3', 'LPT9', 'a:b', 'what?.mp3', 'a*', 'a|b', '"a"', '<a>', 'a.', 'a '])(
    'refuses %j',
    (name) => expect(isWindowsSafe(name)).toBe(false),
  )

  it.each(['word-con.mp3', 'con-leche.mp3', 'conmigo.mp3', 'com.mp3', 'com10', '.gitignore', 'a b.c'])(
    'accepts %j',
    (name) => expect(isWindowsSafe(name)).toBe(true),
  )
})

describe('the file of a clip', () => {
  it('has the name of the clip, unless Windows reserves it', () => {
    expect(['words/con', 'letters/aux', 'words/NUL', 'hvpt/com1'].map(clipFile)).toEqual([
      'words/word-con', 'letters/word-aux', 'words/word-NUL', 'hvpt/word-com1',
    ])
    expect(['words/conmigo', 'hvpt/con_es-mx-f'].map(clipFile)).toEqual(['words/conmigo', 'hvpt/con_es-mx-f'])
  })

  it.each(languages.map(({ pairId }) => pairId).filter((pairId) => pairId !== 'he-en'))(
    'is named by the audio script in the same way: %s',
    (pairId) => {
      const { clips } = JSON.parse(
        readFileSync(`src/languages/${pairId}/seed/audioManifest.json`, 'utf8'),
      ) as { clips: Record<string, { path: string; source: string }> }
      const made = Object.entries(clips).filter(([, { source }]) => source !== 'human_recording')
      expect(made.filter(([id, { path }]) => path !== `${clipFile(id)}.mp3`)).toEqual([])
    },
  )
})
