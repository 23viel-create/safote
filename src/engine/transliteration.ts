import type { LetterProgress, LexicalUnit, ScriptPolicy, ScriptSystem } from './types'

/**
 * Fading out a transliteration. A unit is first met by ear, with a transliteration as a
 * scaffold. Once it is recognized by ear, the target script joins it. After a few recalls from
 * the script itself the transliteration of that unit is gone for good.
 *
 * Nothing here knows which script or language it is about.
 */

/** Successful recalls from the target script after which the transliteration is locked. */
export const SCRIPT_RECALLS_FOR_CUTOFF = 3

export type ScriptPhase = 'transliteration' | 'native_script' | 'locked'

type FadingUnit = Pick<LexicalUnit, 'nativeScriptRecalls'>

/** Phases only move forward, because the count behind them only grows. */
export function scriptPhaseOf(policy: ScriptPolicy, unit: FadingUnit): ScriptPhase {
  if (policy === 'native_only') return 'locked'
  const { nativeScriptRecalls: recalls } = unit
  if (recalls === undefined) return 'transliteration'
  return recalls >= SCRIPT_RECALLS_FOR_CUTOFF ? 'locked' : 'native_script'
}

/** Phase of a text with several units in it: that of the unit that still needs most support. */
export function phraseScriptPhase(policy: ScriptPolicy, units: readonly FadingUnit[]): ScriptPhase {
  const phases = units.map((unit) => scriptPhaseOf(policy, unit))
  if (policy === 'native_only') return 'locked'
  // Before anything in it is known, a text has nothing to anchor the new script to.
  if (phases.length === 0 || phases.every((phase) => phase === 'transliteration')) {
    return 'transliteration'
  }
  return phases.every((phase) => phase === 'locked') ? 'locked' : 'native_script'
}

/**
 * `intro`: errorless, everything supportive is in view. `recall`: the learner is about to
 * answer. `reveal`: the answer was given.
 */
export type ScriptMoment = 'intro' | 'recall' | 'reveal'

export interface ScriptView {
  /** The target script is in view. */
  showsScript: boolean
  /**
   * `shown` and `offered` differ in who opens it; `locked` means a note stands in its place;
   * `none` means it is not mentioned at all.
   */
  transliteration: 'shown' | 'offered' | 'locked' | 'none'
  /** Whether the root may be pointed out, for units that have one. */
  highlightsRoot: boolean
}

export function scriptView(
  policy: ScriptPolicy,
  phase: ScriptPhase,
  moment: ScriptMoment,
): ScriptView {
  if (policy === 'native_only') {
    return { showsScript: true, transliteration: 'none', highlightsRoot: false }
  }
  const showsScript = phase !== 'transliteration'
  // Support during recall would test the support.
  if (moment === 'recall') return { showsScript, transliteration: 'none', highlightsRoot: false }
  return {
    showsScript,
    transliteration:
      phase === 'locked' ? 'locked' : phase === 'transliteration' ? 'shown' : 'offered',
    highlightsRoot: showsScript,
  }
}

/** How a unit is presented in active recall. */
export type RecallMode = 'audio' | 'script'

/**
 * The script tests a unit only when the learner can read it: the unit is known by ear, and
 * every letter in it was introduced. Otherwise a miss would say nothing about the word.
 */
export function recallModeOf(
  policy: ScriptPolicy,
  unit: FadingUnit & Pick<LexicalUnit, 'text'>,
  scriptSystem: Pick<ScriptSystem, 'symbols'>,
  letters: readonly Pick<LetterProgress, 'id' | 'status'>[],
): RecallMode {
  if (policy === 'native_only') return 'script'
  if (scriptPhaseOf(policy, unit) === 'transliteration') return 'audio'
  return isReadable(unit.text, scriptSystem, letters) ? 'script' : 'audio'
}

/** Whether every letter of the text was introduced or shown to be known. */
export function isReadable(
  text: string,
  { symbols }: Pick<ScriptSystem, 'symbols'>,
  letters: readonly Pick<LetterProgress, 'id' | 'status'>[],
): boolean {
  const opened = new Set(letters.filter(({ status }) => status !== 'unseen').map(({ id }) => id))
  return [...text].every((char) => {
    if (!/\p{L}/u.test(char)) return true
    return symbols.some(
      ({ id, glyph, variants }) =>
        opened.has(id) && (glyph === char || (variants?.includes(char) ?? false)),
    )
  })
}

/**
 * Notes a recall in the fade. The review itself is recorded separately. Hearing a unit
 * correctly brings in its script; only recalls from the script count towards the cutoff.
 * Misses change nothing.
 */
export function recordScriptRecall(
  policy: ScriptPolicy,
  unit: LexicalUnit,
  { isCorrect, mode }: { isCorrect: boolean; mode: RecallMode },
): LexicalUnit {
  if (policy === 'native_only' || !isCorrect || unit.stage === 'target_i_plus_1') return unit
  const before = unit.nativeScriptRecalls
  const after =
    mode === 'audio'
      ? (before ?? 0)
      : Math.min(SCRIPT_RECALLS_FOR_CUTOFF, (before ?? 0) + 1)
  return after === before ? unit : { ...unit, nativeScriptRecalls: after }
}

export interface RootSegment {
  text: string
  isRoot: boolean
}

/**
 * Splits a word into root letters and the rest. Root letters are matched in order; one that
 * the word does not show, as happens with weak roots, is passed over. Marks stay with their
 * letter, so the segments always join to the original word.
 */
export function markRoot(word: string, rootLetters: readonly string[] = []): RootSegment[] {
  const clusters = word.match(/\P{M}\p{M}*/gu) ?? []
  const isRoot = clusters.map(() => false)
  let from = 0
  for (const letter of rootLetters) {
    const found = clusters.findIndex((cluster, i) => i >= from && cluster.startsWith(letter))
    if (found < 0) continue
    isRoot[found] = true
    from = found + 1
  }
  const segments: RootSegment[] = []
  clusters.forEach((text, i) => {
    const last = segments.at(-1)
    if (last && last.isRoot === isRoot[i]) last.text += text
    else segments.push({ text, isRoot: isRoot[i]! })
  })
  return segments
}
