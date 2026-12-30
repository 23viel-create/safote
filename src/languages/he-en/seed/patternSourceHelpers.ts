import type { PatternSource } from './patternSources'

type Drill = PatternSource['drills'][number]
type Imitation = PatternSource['imitations'][number]

/** Every answer lists its chunks with `|` between them. The first is the model. */
export const drill = (cueL1: string, frame: string, tiles: string[], ...answers: string[]): Drill => ({
  cueL1,
  frame,
  tiles,
  acceptedVariants: answers.map((answer) => answer.split('|')),
})

export const imitation = (
  sentence: string,
  questionL1: string,
  options: [string, string],
  answer: 0 | 1,
): Imitation => ({ sentence, questionL1, options, answer })
