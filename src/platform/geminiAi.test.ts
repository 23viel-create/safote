import { describe, expect, it } from 'vitest'
import { parseCorrections, parsePassage } from './geminiAi'

const item = (said: string) => ({ said, better: 'depend on', explanationL1: 'הסבר' })
const reply = (body: unknown) => ({
  steps: [
    { type: 'thought', content: [{ type: 'text', text: 'ignored' }] },
    { type: 'model_output', content: [{ type: 'text', text: JSON.stringify(body) }] },
  ],
})

describe('parseCorrections', () => {
  it('never returns more than two corrections', () => {
    const corrections = [item('a'), item('b'), item('c')]
    expect(parseCorrections(reply({ corrections }))).toEqual(corrections.slice(0, 2))
  })

  it('drops incomplete items and accepts an empty list', () => {
    const corrections = [{ said: 'a' }, { ...item('b'), better: ' ' }, item('c')]
    expect(parseCorrections(reply({ corrections }))).toEqual([item('c')])
    expect(parseCorrections(reply({ corrections: [] }))).toEqual([])
  })

  it('throws on anything else, so that callers fall back to offline cues', () => {
    for (const response of [null, {}, { steps: [] }, reply({}), reply('text')]) {
      expect(() => parseCorrections(response)).toThrow()
    }
  })
})

it('parsePassage returns the text and throws on anything else', () => {
  expect(parsePassage(reply({ text: 'A story.' }))).toBe('A story.')
  for (const response of [null, {}, reply({}), reply({ text: 3 })]) {
    expect(() => parsePassage(response)).toThrow()
  }
})
