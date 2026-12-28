import { describe, expect, it, vi } from 'vitest'
import {
  type GeneratePassage,
  type PipelineInput,
  generateVerifiedPassage,
} from './passagePipeline'
import { TEST_PACK } from './testPack'

const KNOWN = new Set(['known', 'word'])
/** 100 words, of which `unknown` are outside the known vocabulary. */
const text = (...unknown: string[]) =>
  [...unknown, ...new Array<string>(100 - unknown.length).fill('known')].join(' ')

const run = (generate: GeneratePassage, overrides: Partial<PipelineInput> = {}) =>
  generateVerifiedPassage({
    topic: 'topic',
    generate,
    knownLemmaSet: KNOWN,
    pack: TEST_PACK,
    targetBand: 'fluency',
    minUnits: 80,
    maxUnits: 120,
    ...overrides,
  })

const replies = (...texts: string[]) => {
  const generate = vi.fn<GeneratePassage>()
  for (const reply of texts) generate.mockResolvedValueOnce(reply)
  return generate
}

describe('generateVerifiedPassage', () => {
  it('returns a draft that already passes', async () => {
    const generate = replies(text('new', 'rare'))
    expect(await run(generate)).toMatchObject({ ok: true, coverageRatio: 0.98, attempts: 1 })
    expect(generate).toHaveBeenCalledTimes(1)
  })

  it('repairs only the offending words on the second attempt', async () => {
    const draft = text('Obscure', 'arcane', 'arcane')
    const generate = replies(draft, text())
    expect(await run(generate)).toEqual({ ok: true, text: text(), coverageRatio: 1, attempts: 2 })
    expect(generate.mock.calls[1]).toEqual([
      { kind: 'replace_words', text: draft, unknownLemmas: ['arcane', 'obscure'] },
    ])
  })

  it('fails safely after the last repair, without the unverified text', async () => {
    const generate = vi.fn<GeneratePassage>().mockResolvedValue(text('x', 'y', 'z'))
    const result = await run(generate)
    expect(result).toEqual({ ok: false, reason: 'coverage_not_reached', attempts: 3 })
    expect(generate).toHaveBeenCalledTimes(3)
  })

  it('does not accept a text that passes only by being too short', async () => {
    const generate = replies('known word', text())
    expect(await run(generate)).toMatchObject({ ok: true, attempts: 2 })
    expect(generate.mock.calls[1]![0]).toMatchObject({ kind: 'fix_length', minUnits: 80 })
    const empty = vi.fn<GeneratePassage>().mockResolvedValue('')
    expect(await run(empty)).toMatchObject({ ok: false, reason: 'length_not_reached' })
  })

  it('asks for new words when an i+1 text is too easy', async () => {
    const generate = replies(text(), text('a', 'b', 'c'))
    const result = await run(generate, { targetBand: 'i_plus_1' })
    expect(result).toMatchObject({ ok: true, coverageRatio: 0.97, attempts: 2 })
    expect(generate.mock.calls[1]![0]).toMatchObject({ kind: 'add_new_words' })
  })

  it('reports a generator error instead of throwing', async () => {
    const generate = vi.fn<GeneratePassage>().mockRejectedValue(new Error('offline'))
    expect(await run(generate)).toEqual({ ok: false, reason: 'generator_failed', attempts: 1 })
  })
})
