import { stripStress } from './stress'
import type { LetterProgress, ScriptSymbol, ScriptSystem } from './types'

/**
 * Learning the symbols of a script one by one: what each does, how it sounds, and how to tell
 * it from its neighbours. Nothing here depends on the script or its direction.
 */

/** Answers needed before a symbol can count as mastered. */
export const LETTER_MIN_ATTEMPTS = 4
/** Share of right answers among the latest ones. */
export const LETTER_MASTERY_ACCURACY = 0.8
const MASTERY_WINDOW = 5
const OUTCOME_WINDOW = 10
/** Answer tiles in a drill. */
const MAX_OPTIONS = 4
/** Symbols in one practice round: few enough to keep apart. */
const MAX_SYMBOLS = 4
const DEFAULT_LIMIT = 12

/** State of a symbol that was never opened. It is stored only once something happens. */
export const createLetterProgress = (id: string, pairId: string, now: Date): LetterProgress => ({
  id,
  pairId,
  status: 'unseen',
  attempts: 0,
  correctCount: 0,
  recentOutcomes: [],
  updatedAtIso: now.toISOString(),
})

/** Mastered in practice, or shown to be known in a check. Neither is ever taken back. */
export const isLetterDone = (progress: Pick<LetterProgress, 'status'> | undefined): boolean =>
  progress?.status === 'mastered' || progress?.status === 'tested_out'

/** The learner passed Errorless Intro. It is not an answer. */
export function markLetterIntroduced(progress: LetterProgress, now: Date): LetterProgress {
  if (progress.status !== 'unseen') return progress
  return { ...progress, status: 'introduced', updatedAtIso: now.toISOString() }
}

const latestAccuracy = (outcomes: readonly boolean[]) => {
  const latest = outcomes.slice(-MASTERY_WINDOW)
  return latest.length === 0 ? 0 : latest.filter(Boolean).length / latest.length
}

/**
 * One answer in a drill.
 *
 * @throws if the symbol has not passed Errorless Intro.
 */
export function recordLetterAttempt(
  progress: LetterProgress,
  isCorrect: boolean,
  now: Date,
): LetterProgress {
  if (progress.status === 'unseen') {
    throw new Error(`Symbol "${progress.id}" must pass Errorless Intro before practice`)
  }
  const attempts = progress.attempts + 1
  const recentOutcomes = [...progress.recentOutcomes, isCorrect].slice(-OUTCOME_WINDOW)
  const isMastered =
    attempts >= LETTER_MIN_ATTEMPTS && latestAccuracy(recentOutcomes) >= LETTER_MASTERY_ACCURACY
  return {
    ...progress,
    status: isLetterDone(progress) ? progress.status : isMastered ? 'mastered' : 'introduced',
    attempts,
    correctCount: progress.correctCount + (isCorrect ? 1 : 0),
    recentOutcomes,
    updatedAtIso: now.toISOString(),
  }
}

/**
 * A check showed that these symbols are known.
 *
 * @returns Only the records that change.
 */
export function markLettersTestedOut(
  symbolIds: readonly string[],
  progress: readonly LetterProgress[],
  pairId: string,
  now: Date,
): LetterProgress[] {
  return symbolIds.flatMap((id) => {
    const current =
      progress.find((entry) => entry.id === id && entry.pairId === pairId) ??
      createLetterProgress(id, pairId, now)
    if (isLetterDone(current)) return []
    return { ...current, status: 'tested_out' as const, updatedAtIso: now.toISOString() }
  })
}

/** 0–1 on the way to mastery; 1 only when done. */
export function letterMasteryRatio(progress: LetterProgress | undefined): number {
  if (!progress) return 0
  if (isLetterDone(progress)) return 1
  const exposure = Math.min(1, progress.attempts / LETTER_MIN_ATTEMPTS)
  return Math.min(0.9, exposure * latestAccuracy(progress.recentOutcomes))
}

/** Symbols of the groups that everything else rests on. */
export function basicSymbolIds({ groups, symbols }: ScriptSystem): string[] {
  const basic = new Set(groups.filter(({ isBasic }) => isBasic).map(({ id }) => id))
  return symbols.filter(({ groupId }) => basic.has(groupId)).map(({ id }) => id)
}

export interface MarkedWord {
  before: string
  /** The symbol that the drill is about, as it is written in this word. */
  symbol: string
  after: string
}

/** Takes `[c]at` apart. */
export function parseMarkedWord(word: string): MarkedWord {
  const match = /^([^[\]]*)\[([^[\]]+)\]([^[\]]*)$/.exec(word)
  if (!match) throw new Error(`"${word}" must have one part in square brackets`)
  return { before: match[1]!, symbol: match[2]!, after: match[3]! }
}

/** An answer tile. `symbolId` tells which symbol a mistake was taken for. */
export interface GlyphOption {
  symbolId: string
  glyph: string
  isItalic?: boolean
}

export type LetterDrill =
  /** Errorless: see and hear what the symbol does, then confirm. */
  | { kind: 'letter_intro'; symbolId: string }
  /** Hear a word, and tap the symbol missing from it. */
  | {
      kind: 'sound_to_letter'
      symbolId: string
      word: MarkedWord
      audioUrl: string
      options: GlyphOption[]
      answer: number
    }
  /** Find the other form of the symbol shown. */
  | {
      kind: 'case_form_match'
      symbolId: string
      shown: string
      isShownItalic?: boolean
      options: GlyphOption[]
      answer: number
    }
  /** Hear a word, and tell which of its sounds the symbol makes there. */
  | {
      kind: 'letter_role_spot'
      symbolId: string
      word: MarkedWord
      audioUrl: string
      /** Indices into the symbol's roles. */
      roleOptions: number[]
      answer: number
    }

type Random = () => number

function shuffle<T>(items: readonly T[], random: Random): T[] {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[result[i], result[j]] = [result[j]!, result[i]!]
  }
  return result
}

type SymbolForm = NonNullable<ScriptSymbol['forms']>[number]

const formsOf = ({ glyph, secondaryGlyph, forms = [] }: ScriptSymbol): SymbolForm[] => [
  { glyph, labelL1: '' },
  ...(secondaryGlyph ? [{ glyph: secondaryGlyph, labelL1: '' }] : []),
  ...forms,
]

/** Symbols to choose between: the easily confused ones first, then the same group, then any. */
function distractorsFor(target: ScriptSymbol, symbols: readonly ScriptSymbol[], random: Random) {
  const others = symbols.filter(({ id }) => id !== target.id)
  const isConfusable = ({ id, confusableWith }: ScriptSymbol) =>
    (target.confusableWith?.includes(id) ?? false) || (confusableWith?.includes(target.id) ?? false)
  const rest = others.filter((symbol) => !isConfusable(symbol))
  return [
    ...shuffle(others.filter(isConfusable), random),
    ...shuffle(rest.filter(({ groupId }) => groupId === target.groupId), random),
    ...shuffle(rest.filter(({ groupId }) => groupId !== target.groupId), random),
  ]
}

function glyphOptions(
  target: ScriptSymbol,
  correct: string,
  glyphOf: (symbol: ScriptSymbol) => string,
  symbols: readonly ScriptSymbol[],
  random: Random,
  /** Wrong answers that come before all others. */
  rivals: readonly string[] = [],
): { options: GlyphOption[]; answer: number } {
  const wrong: GlyphOption[] = rivals
    .slice(0, MAX_OPTIONS - 1)
    .map((glyph) => ({ symbolId: target.id, glyph }))
  const taken = new Set([correct, ...rivals])
  for (const symbol of distractorsFor(target, symbols, random)) {
    if (wrong.length === MAX_OPTIONS - 1) break
    const glyph = glyphOf(symbol)
    if (taken.has(glyph)) continue
    taken.add(glyph)
    wrong.push({ symbolId: symbol.id, glyph })
  }
  const options = shuffle([{ symbolId: target.id, glyph: correct }, ...wrong], random)
  return { options, answer: options.findIndex(({ glyph }) => glyph === correct) }
}

/** The form that appears inside words. */
export const textGlyph = ({ glyph, secondaryGlyph }: ScriptSymbol) => secondaryGlyph ?? glyph

const wordsOf = (symbol: ScriptSymbol) =>
  symbol.roles.map(({ exampleWord, audioUrl, alsoFitIds, rivals, moreWords = [] }) => [
    { word: exampleWord, audioUrl, alsoFitIds, rivals },
    ...moreWords,
  ])

function soundToLetter(
  symbol: ScriptSymbol,
  round: number,
  symbols: readonly ScriptSymbol[],
  random: Random,
): LetterDrill {
  // One word of every role before the second word of any.
  const perRole = wordsOf(symbol)
  const longest = Math.max(...perRole.map((words) => words.length))
  const words = Array.from({ length: longest }, (_, i) => perRole.flatMap((w) => w[i] ?? [])).flat()
  const { word, audioUrl, alsoFitIds = [], rivals } = words[round % words.length]!
  const marked = parseMarkedWord(word)
  return {
    kind: 'sound_to_letter',
    symbolId: symbol.id,
    word: marked,
    audioUrl,
    ...glyphOptions(
      symbol,
      // Only the right answer would carry the mark.
      stripStress(marked.symbol),
      textGlyph,
      symbols.filter(({ id }) => !alsoFitIds.includes(id)),
      random,
      rivals,
    ),
  }
}

function formMatch(
  symbol: ScriptSymbol,
  round: number,
  symbols: readonly ScriptSymbol[],
  random: Random,
): LetterDrill | null {
  // A form that looks like the main one, as in scripts that shape letters by position, is no task.
  const different = formsOf(symbol).filter(
    ({ glyph, labelL1, isItalic }) =>
      !isItalic && glyph !== symbol.glyph && (labelL1 === '' || glyph !== symbol.secondaryGlyph),
  )
  // An italic is worth a question only where it deceives, and then it comes first.
  const others = [...(symbol.forms ?? []).filter(({ isTrap }) => isTrap), ...different]
  if (others.length === 0) return null
  // From the main form to another one, and then back.
  const other = others[Math.floor(round / 2) % others.length]!
  const isToOther = round % 2 === 0
  const { isItalic } = other
  // An italic is compared with the upright letter of the same size.
  const mainOf = isItalic ? textGlyph : ({ glyph }: ScriptSymbol) => glyph
  const glyphOf = (candidate: ScriptSymbol) => {
    if (!isToOther) return mainOf(candidate)
    const forms = formsOf(candidate).slice(1)
    return (forms.find(({ labelL1 }) => labelL1 === other.labelL1) ?? forms.at(-1)!).glyph
  }
  const { options, answer } = glyphOptions(
    symbol,
    isToOther ? other.glyph : mainOf(symbol),
    glyphOf,
    symbols.filter((candidate) => formsOf(candidate).length > 1),
    random,
  )
  return {
    kind: 'case_form_match',
    symbolId: symbol.id,
    shown: isToOther ? mainOf(symbol) : other.glyph,
    ...(isItalic && !isToOther && { isShownItalic: true }),
    options: isItalic && isToOther ? options.map((option) => ({ ...option, isItalic })) : options,
    answer,
  }
}

function roleSpot(symbol: ScriptSymbol, round: number, random: Random): LetterDrill | null {
  const { roles } = symbol
  if (roles.length < 2) return null
  const roleIndex = round % roles.length
  const words = wordsOf(symbol)[roleIndex]!
  const { word, audioUrl } = words[Math.floor(round / roles.length) % words.length]!
  const others = shuffle(
    roles.map((_, i) => i).filter((i) => i !== roleIndex),
    random,
  ).slice(0, MAX_OPTIONS - 1)
  const roleOptions = [roleIndex, ...others].sort((a, b) => a - b)
  return {
    kind: 'letter_role_spot',
    symbolId: symbol.id,
    word: parseMarkedWord(word),
    audioUrl,
    roleOptions,
    answer: roleOptions.indexOf(roleIndex),
  }
}

const matchableGroups = ({ groups }: Pick<ScriptSystem, 'groups'>) =>
  new Set(groups.filter(({ formPromptL1 }) => formPromptL1).map(({ id }) => id))

/** Weakest first, then new ones in order, then what is done, longest untouched first. */
function selectSymbols(
  symbols: readonly ScriptSymbol[],
  progressOf: (id: string) => LetterProgress | undefined,
): ScriptSymbol[] {
  const ranked = [...symbols].sort((a, b) => a.order - b.order)
  const statusOf = ({ id }: ScriptSymbol) => progressOf(id)?.status ?? 'unseen'
  const started = ranked
    .filter((symbol) => statusOf(symbol) === 'introduced')
    .sort((a, b) => letterMasteryRatio(progressOf(a.id)) - letterMasteryRatio(progressOf(b.id)))
  const fresh = ranked.filter((symbol) => statusOf(symbol) === 'unseen')
  const done = ranked
    .filter(({ id }) => isLetterDone(progressOf(id)))
    .sort((a, b) =>
      progressOf(a.id)!.updatedAtIso < progressOf(b.id)!.updatedAtIso
        ? -1
        : progressOf(a.id)!.updatedAtIso > progressOf(b.id)!.updatedAtIso
          ? 1
          : 0,
    )
  return [...started, ...fresh, ...done].slice(0, MAX_SYMBOLS)
}

export interface LetterQueueOptions {
  groupId?: string
  symbolId?: string
  /** Steps in all, introductions included. */
  limit?: number
  random?: Random
}

/**
 * A practice round that stays with single symbols and never asks for the spelling of a whole
 * word. New symbols are introduced first, then every symbol comes back in several ways.
 */
export function buildLetterPracticeQueue(
  { groups, symbols }: Pick<ScriptSystem, 'groups' | 'symbols'>,
  progress: readonly LetterProgress[],
  { groupId, symbolId, limit = DEFAULT_LIMIT, random = Math.random }: LetterQueueOptions = {},
): LetterDrill[] {
  const progressOf = (id: string) => progress.find((entry) => entry.id === id)
  const selected = selectSymbols(
    symbols.filter(
      (symbol) =>
        (symbolId === undefined || symbol.id === symbolId) &&
        (groupId === undefined || symbol.groupId === groupId),
    ),
    progressOf,
  )
  if (selected.length === 0) return []
  const intros = selected
    .filter(({ id }) => (progressOf(id)?.status ?? 'unseen') === 'unseen')
    .map(({ id }): LetterDrill => ({ kind: 'letter_intro', symbolId: id }))
  const matchable = matchableGroups({ groups })

  /** Each symbol's own sequence, longer than any round needs. */
  const drillsOf = (symbol: ScriptSymbol, count: number): LetterDrill[] => {
    // A symbol that was practiced before goes on with other words.
    const seen = progressOf(symbol.id)?.attempts ?? 0
    const kinds = [
      (i: number) => soundToLetter(symbol, i, symbols, random),
      ...(matchable.has(symbol.groupId)
        ? [(i: number) => formMatch(symbol, i, symbols, random)]
        : []),
      ...(symbol.roles.length > 1 ? [(i: number) => roleSpot(symbol, i, random)] : []),
    ]
    return Array.from({ length: count }, (_, i) => {
      const position = seen + i
      const round = Math.floor(position / kinds.length)
      return kinds[position % kinds.length]!(round) ?? soundToLetter(symbol, round, symbols, random)
    })
  }

  const room = Math.max(0, limit - intros.length)
  const perSymbol = Math.ceil(room / selected.length)
  const sequences = selected.map((symbol) => drillsOf(symbol, perSymbol))
  const interleaved = Array.from({ length: perSymbol }, (_, i) =>
    sequences.map((sequence) => sequence[i]!),
  ).flat()
  return [...intros, ...interleaved.slice(0, room)].slice(0, limit)
}

/**
 * Letters to find by ear in a check: different ones, drawn at random. Nothing is recorded.
 * Digits are left out, because not knowing them says nothing about reading words.
 */
export function buildLetterCheck(
  { groups, symbols: all }: Pick<ScriptSystem, 'groups' | 'symbols'>,
  count: number,
  random: Random,
): LetterDrill[] {
  const numerals = new Set(groups.filter(({ isNumerals }) => isNumerals).map(({ id }) => id))
  const symbols = all.filter(({ groupId }) => !numerals.has(groupId))
  return shuffle(symbols, random)
    .slice(0, count)
    .map((symbol) => soundToLetter(symbol, Math.floor(random() * 12), symbols, random))
}
