import {
  createFoundationProgress,
  findRelatedFoundationId,
  recordFoundationDrillResult,
} from '../engine/foundations'
import { createLetterProgress } from '../engine/letters'
import {
  type ProgressionInput,
  type ProgressionSnapshot,
  computeProgressionSnapshot,
} from '../engine/levels'
import { passageBlock } from '../engine/passageOrder'
import { countFrameSlots, createPatternProgress } from '../engine/patterns'
import { splitSentences } from '../engine/prosody'
import {
  MEANING_OPTION_COUNT,
  selectWordHunt,
  splitStoryWords,
} from '../engine/storyChecks'
import type {
  LocateSentenceCheck,
  LanguagePack,
  MeaningChoiceCheck,
  PhraseChunk,
  ReadingPassage,
  WeeklyTransferProbe,
} from '../engine/types'
import { verifyLexicalCoverage } from '../engine/verifier'
import { THEMES, accentContrasts } from './accentContrast'
import { clipFile, isWindowsSafe } from './clipFile'
import { tierOfStage } from './contentTiers'
import type { LoadedLanguage } from './index'
import { FLAG_IDS, type LanguageInfo } from './manifest'
import { huntMeaning } from './storyChecks'

/**
 * What every pack must keep, whatever its language. The same rules serve `npm run check-pack`,
 * before anything is recorded, and `packContract.test.ts`. For tests and scripts only.
 */

export interface AudioJob {
  /** Of a passage. */
  id?: string
  path: string
  text?: string
  phrases?: readonly string[]
  /** For each phrase, where the pack marks its sentences: a long reading may be divided there. */
  endsSentence?: readonly boolean[]
}
/** `audioJobs` of a pack, by group. */
export type AudioJobs = Readonly<Record<string, readonly AudioJob[]>>

export interface CheckedPack extends LoadedLanguage {
  info: LanguageInfo
  jobs: AudioJobs
}

const NOW = new Date('2026-01-31T08:00:00.000Z')
const STAGES = Array.from({ length: 12 }, (_, i) => i + 1)
/** Leaves room for `public/audio/he-xx/` and the folder of the repository on Windows. */
const MAX_CLIP_PATH = 120

const repeated = (values: readonly string[]) =>
  [...new Set(values.filter((value, i) => values.indexOf(value) !== i))]

/** Every string of a value with the path that leads to it, such as `patterns.3.frame`. */
function* stringsIn(value: unknown, path = ''): Generator<[path: string, text: string]> {
  if (typeof value === 'string') yield [path, value]
  else if (Array.isArray(value)) for (const [i, item] of value.entries()) yield* stringsIn(item, `${path}.${i}`)
  else if (value && Object.getPrototypeOf(value) === Object.prototype) {
    for (const [key, item] of Object.entries(value)) yield* stringsIn(item, path ? `${path}.${key}` : key)
  }
}

/** The end of the scale of a measured skill, and the beginning. */
function scaleOf({ pack }: CheckedPack, kind: 'reading_speed' | 'run_length') {
  const steps = pack.tracks
    .flatMap(({ levelSources }) => levelSources)
    .flatMap((source) => (source.kind === kind ? [...source.steps] : []))
  return { top: Math.max(...steps), bottom: Math.min(...steps) }
}

/**
 * Where someone stands who has done everything that is open at `stage`, and measured the best
 * that the pack asks for. No checks, no generated texts, no network: what the pack itself gives.
 */
export function stageWithContentOf(
  checked: CheckedPack,
  stage: number,
  { probe, ...overrides }: Partial<ProgressionInput> & { probe?: Partial<WeeklyTransferProbe> } = {},
): ProgressionSnapshot {
  const { pack, seed } = checked
  const { pairId } = pack
  const iso = NOW.toISOString()
  const tier = tierOfStage(stage)
  const passages = seed.passages.filter(({ fromStage = 1 }) => fromStage <= stage)
  return computeProgressionSnapshot({
    pack,
    foundationCards: seed.foundations,
    foundations: seed.foundations.map(({ id }) =>
      recordFoundationDrillResult(createFoundationProgress(id, pairId, NOW), 1, NOW),
    ),
    letters: pack.scriptSystem.symbols.map(({ id }) => ({
      ...createLetterProgress(id, pairId, NOW),
      status: 'mastered' as const,
    })),
    hvptStats: Object.fromEntries(seed.hvpt.pairs.map(({ id }) => [id, { attempts: 40, correct: 40 }])),
    units: seed
      .createUnits(NOW)
      .filter((unit) => (unit.tier ?? 1) <= tier)
      .map((unit) => ({ ...unit, firstAutomatedIso: iso })),
    patterns: seed.patterns
      .filter((pattern) => (pattern.tier ?? 1) <= tier)
      .map(({ id }) => ({ ...createPatternProgress(id, pairId), firstAutomatedIso: iso })),
    passages,
    probes: [
      {
        pairId,
        weekNumber: 0,
        dateIso: iso,
        passageId: 'unseen',
        isPassageUnseen: true,
        unseenReadingSpeed: scaleOf(checked, 'reading_speed').top,
        readingSpeedUnit: pack.readingSpeedUnit,
        comprehensionRatio: 1,
        semanticMeanRtMs: pack.thresholds.automatedRtMaxMs,
        semanticCvrt: pack.thresholds.automatedCvrtMax,
        meanLengthOfRun: scaleOf(checked, 'run_length').top,
        prunedSpeechRateSpm: null,
        midClausePausesPerMin: 0,
        ...probe,
      },
    ],
    sessions: passages.length
      ? Array.from({ length: 30 }, (_, i) => ({
          id: `session-${i}`,
          pairId,
          dateIso: iso,
          mode: 'full' as const,
          completedBlocks: ['reading', 'speaking', passageBlock(passages[i % passages.length]!.id)],
          durationSec: 780,
        }))
      : [],
    assessment: null,
    now: NOW,
    ...overrides,
  })
}

function stageProblems(checked: CheckedPack): string[] {
  const { pack } = checked
  if (pack.stages.map(({ stage }) => stage).join() !== STAGES.join()) return ['has not 12 stages in order']
  if (pack.tracks.length !== 5) return ['has not 5 tracks']
  const problems = pack.tracks.flatMap(({ id }) => {
    const required = pack.stages.map((stage) => stage.requiredTrackLevels[id])
    return required.some((level, i) => i > 0 && level < required[i - 1]!)
      ? [`track ${id} asks for less at a later stage: ${required.join(' ')}`]
      : []
  })
  for (const stage of STAGES.slice(0, -1)) {
    const reached = stageWithContentOf(checked, stage)
    if (reached.currentStage > stage) continue
    const short = reached.tracks
      .filter(({ id }) => reached.blockingTracks.includes(id))
      .map(({ id, currentLevel, nextStageReq }) => `${id} ${currentLevel} of ${nextStageReq}`)
    problems.push(`stage ${stage + 1} is out of reach with all content of stage ${stage}: ${short.join(', ')}`)
  }
  const { currentStage, blockingTracks } = stageWithContentOf(checked, 12)
  if (currentStage !== 12) problems.push(`all content together ends at stage ${currentStage}: ${blockingTracks.join(', ')}`)

  // And it is no gift: each measured skill and each kind of content is needed.
  const without = {
    reading: { probe: { unseenReadingSpeed: scaleOf(checked, 'reading_speed').bottom } },
    speaking: { probe: { meanLengthOfRun: scaleOf(checked, 'run_length').bottom } },
    vocabulary: { units: [] },
    patterns: { patterns: [] },
  } as const
  for (const [track, missing] of Object.entries(without)) {
    if (stageWithContentOf(checked, 12, missing as never).currentStage === 12) {
      problems.push(`stage 12 is reached without ${track}`)
    }
  }
  return problems
}

function infoProblems({ info, pack, seed }: CheckedPack, css: string): string[] {
  const problems: string[] = []
  const same = (name: string, given: unknown, actual: unknown) => {
    if (JSON.stringify(given) !== JSON.stringify(actual)) {
      problems.push(`meta.ts: ${name} is ${JSON.stringify(given)}, and the pack has ${JSON.stringify(actual)}`)
    }
  }
  same('pairId', info.pairId, pack.pairId)
  same('displayNameL1', info.displayNameL1, pack.displayNameL1)
  same('targetDir', info.targetDir, pack.targetDir)
  same('scriptTabLabel', info.scriptTabLabel, pack.scriptSystem.copyL1?.tabL1)
  same('tierCounts', info.tierCounts, tierCountsOf(seed))
  if (!Number.isInteger(info.order) || info.order < 1 || info.order > FLAG_IDS.length) problems.push(`meta.ts: order ${info.order}`)
  if (!FLAG_IDS.includes(info.flagId)) problems.push(`meta.ts: no flag "${info.flagId}"`)
  // Counted as a reader sees them: a letter with its points is one.
  const glyphLength = [...new Intl.Segmenter().segment(info.scriptGlyph)].length
  if (glyphLength < 1 || glyphLength > 2) problems.push(`meta.ts: scriptGlyph "${info.scriptGlyph}" is not one or two letters`)
  const { speechRecognitionLang: heardAs } = info
  if (heardAs !== undefined && !(/^[a-z]{2,3}-[A-Z]{2}$/.test(heardAs) && heardAs.split('-')[0] === pack.l2Code.split('-')[0])) {
    problems.push(`meta.ts: speechRecognitionLang "${heardAs}" is not a region of ${pack.l2Code}`)
  }
  // An article would have to merge with the preposition in "your progress in ...".
  if (info.displayNameL1.startsWith('ה')) problems.push('meta.ts: displayNameL1 starts with an article')
  for (const theme of THEMES) {
    for (const { surface, ratio } of accentContrasts(info, theme, css)) {
      if (ratio < 4.5) problems.push(`meta.ts: accentColor.${theme} has ${ratio.toFixed(2)}:1 on ${surface}`)
    }
  }
  return problems
}

/** Words, patterns and passages in each tier, for `meta.ts`. */
export function tierCountsOf(seed: LoadedLanguage['seed']): [number, number, number] {
  const tiers = [
    ...seed.createUnits(NOW).map(({ tier = 1 }) => tier),
    ...seed.patterns.map(({ tier = 1 }) => tier),
    ...seed.passages.map(({ fromStage = 1 }) => tierOfStage(fromStage)),
  ]
  const count = (tier: number) => tiers.filter((other) => other === tier).length
  return [count(1), count(2), count(3)]
}

function idProblems({ pack, seed, jobs }: CheckedPack): string[] {
  const units = seed.createUnits(NOW)
  const ids: Record<string, string[]> = {
    word: units.map(({ id }) => id),
    pattern: seed.patterns.map(({ id }) => id),
    'pattern drill': seed.patterns.flatMap(({ drills, imitations }) => [...drills, ...imitations].map(({ id }) => id)),
    'foundation card': seed.foundations.map(({ id }) => id),
    'foundation drill': seed.foundations.flatMap(({ drills }) => drills.map(({ id }) => id)),
    'sound pair': seed.hvpt.pairs.map(({ id }) => id),
    symbol: pack.scriptSystem.symbols.map(({ id }) => id),
    passage: [...seed.passages, ...seed.probePassages].map(({ id }) => id),
    'probe word': seed.semanticProbeItems.map(({ id }) => id),
    // Windows and macOS see no difference between small and capital letters.
    clip: Object.values(jobs).flat().map(({ path }) => clipFile(path).toLowerCase()),
  }
  const problems = Object.entries(ids).flatMap(([kind, list]) =>
    repeated(list).map((id) => `${kind} "${id}" is there twice`),
  )
  const words = new Set(ids.word)
  for (const { id, pairId, introducedAtIso, stage } of units) {
    if (pairId !== pack.pairId) problems.push(`word "${id}" belongs to ${pairId}`)
    if (!seed.catalog[id]) problems.push(`word "${id}" is not in the catalog`)
    if (stage === 'automated' && !introducedAtIso) problems.push(`word "${id}" is automated before its introduction`)
  }
  for (const { id, pairId } of seed.passages) if (pairId !== pack.pairId) problems.push(`passage "${id}" belongs to ${pairId}`)
  for (const id of [...seed.diagnosticUnitIds, ...seed.spellingCheckUnitIds, ...seed.passages.flatMap(({ phrases }) => phrases.flatMap(({ unitIds }) => unitIds))]) {
    if (!words.has(id)) problems.push(`a check or passage names the word "${id}", which does not exist`)
  }
  return [...new Set(problems)]
}

function textProblems({ pack, seed, jobs }: CheckedPack): string[] {
  const problems: string[] = []
  const minimum = pack.thresholds.fluencyCoverageMin
  const cover = (kind: string, id: string, text: string, stored: number) => {
    const { coverageRatio, unknownLemmas } = verifyLexicalCoverage(text, seed.knownLemmas, pack, 'fluency')
    if (coverageRatio < minimum || stored < minimum) {
      problems.push(`${kind} "${id}" covers ${(coverageRatio * 100).toFixed(1)}%; no entry for: ${unknownLemmas.join(', ')}`)
    }
  }
  for (const { id, phrases, verifiedCoverage, shadowingSentenceIndices } of seed.passages) {
    problems.push(...sentenceProblems(phrases, pack, jobs.passages?.find((job) => job.id === id)).map((problem) => `passage "${id}" ${problem}`))
    cover('passage', id, phrases.map(({ text }) => text).join(pack.isUnspaced ? '' : ' '), verifiedCoverage)
    const count = splitSentences(phrases, pack.sentenceRules).length
    if (shadowingSentenceIndices.some((i) => i < 0 || i >= count)) problems.push(`passage "${id}" repeats a sentence beyond its ${count}`)
  }
  for (const { id, paragraphs, verifiedCoverage, comprehensionQuestions, nuanceChecks = [] } of seed.probePassages) {
    cover('probe', id, paragraphs.join(pack.isUnspaced ? '' : ' '), verifiedCoverage)
    if (!comprehensionQuestions.length && !nuanceChecks.length) problems.push(`probe "${id}" has no questions`)
    for (const { options, correctIndex } of nuanceChecks) {
      if (repeated(options).length || !options[correctIndex] || options.some(({ length }) => length > MAX_OPTION_LENGTH)) {
        problems.push(`probe "${id}" has a question with bad answers: ${options.join(' / ')}`)
      }
    }
  }
  if (!seed.passages.some(({ fromStage = 1 }) => fromStage === 1)) problems.push('no passage is open at stage 1')
  if (seed.probePassages.length < 4) problems.push(`only ${seed.probePassages.length} probe passages`)

  // What a probe measures must be new.
  const practised = new Set(
    Object.entries(jobs).flatMap(([group, items]) =>
      group === 'probe' ? [] : items.flatMap(({ text, phrases }) => pack.tokenize(text ?? phrases!.join(pack.isUnspaced ? '' : ' '))),
    ),
  )
  const titles = new Set(seed.passages.map(({ title }) => title))
  for (const { id, text } of seed.semanticProbeItems) if (practised.has(text)) problems.push(`probe word "${id}" is heard in practice`)
  for (const { id, title } of seed.probePassages) if (titles.has(title)) problems.push(`probe "${id}" has the title of a passage`)
  return problems
}

/** Whether the ends of sentences can be found at all, and are marked only where nothing else shows them. */
export function sentenceProblems(
  phrases: readonly PhraseChunk[],
  { sentenceRules }: Pick<LanguagePack, 'sentenceRules'>,
  job?: AudioJob,
): string[] {
  const problems: string[] = []
  const marks = phrases.map(({ endsSentence = false }) => endsSentence)
  if (splitSentences(phrases, sentenceRules).length < 2) problems.push('is one single sentence: see sentenceRules')
  if (sentenceRules?.boundaries !== 'marked') {
    if (marks.includes(true)) problems.push("has endsSentence, which counts only with sentenceRules.boundaries 'marked'")
    return problems
  }
  if (!marks.at(-1)) problems.push('has no endsSentence on its last phrase')
  const unspaced = phrases.find(({ text }, i) => marks[i] && i < phrases.length - 1 && !text.endsWith(' '))
  if (unspaced) problems.push(`needs a space at the end of the sentence "${unspaced.text}"`)
  if (job && JSON.stringify(job.endsSentence) !== JSON.stringify(marks)) problems.push('has other values of endsSentence in audioJobs.ts')
  return problems
}

/** Longer than this, and three answers do not fit a phone at a glance. */
const MAX_OPTION_LENGTH = 70

/** The three checks at the end of every story, all graded on the device. */
function storyProblems({ pack, seed }: CheckedPack): string[] {
  const units = seed.createUnits(NOW)
  const meaningOf = huntMeaning(seed)
  const problemsOf = ({ phrases, comprehensionQuestions: checks }: ReadingPassage): string[] => {
    const wrong: string[] = []
    const story = splitStoryWords(phrases, pack)
    if (story.parts.some((parts, i) => parts.map(({ text }) => text).join('') !== phrases[i]!.text)) {
      wrong.push('loses text when it is split into words')
    }
    const hunt = selectWordHunt(phrases, units, pack, meaningOf, story)
    if (!hunt) wrong.push('has no word of the lexicon to look for')
    else if (meaningOf(hunt.unitId)!.includes(units.find((unit) => unit.id === hunt.unitId)!.text)) {
      wrong.push(`gives away the word "${hunt.unitId}" in its meaning`)
    }

    const locate = checks.filter((check) => check.type === 'locate_sentence')
    const choice = checks.filter((check) => check.type === 'meaning_choice')
    if (locate.length !== 1 || choice.length !== 1 || checks.length !== 2) {
      return [...wrong, 'needs one locate_sentence and one meaning_choice']
    }
    const [{ prompt, correctSentenceIndex }] = locate as [LocateSentenceCheck]
    const count = splitSentences(phrases, pack.sentenceRules).length
    if (!prompt.trim()) wrong.push('asks nothing in locate_sentence')
    if (!Number.isInteger(correctSentenceIndex) || correctSentenceIndex < 0 || correctSentenceIndex >= count) {
      wrong.push(`looks for sentence ${correctSentenceIndex}, and has ${count}`)
    }
    const [{ prompt: question, options, correctIndex, explanationL1 }] = choice as [MeaningChoiceCheck]
    if (!question.trim() || !explanationL1.trim()) wrong.push('needs a question and an explanation in meaning_choice')
    if (options.length !== MEANING_OPTION_COUNT || repeated(options).length || options.some((option) => !option.trim())) {
      wrong.push(`needs ${MEANING_OPTION_COUNT} different answers in meaning_choice`)
    }
    if (options.some(({ length }) => length > MAX_OPTION_LENGTH)) wrong.push(`has an answer above ${MAX_OPTION_LENGTH} characters`)
    if (!Number.isInteger(correctIndex) || !options[correctIndex]) wrong.push(`has no answer ${correctIndex}`)
    return wrong
  }
  const stories = seed.passages.filter(({ kind }) => kind !== 'dialogue')
  const problems = stories.flatMap((story) => problemsOf(story).map((problem) => `story "${story.id}" ${problem}`))
  const ids = new Set(units.map(({ id }) => id))
  for (const id of seed.unclearInStories ?? []) if (!ids.has(id)) problems.push(`unclearInStories names "${id}", which does not exist`)
  const places = new Set(stories.flatMap(({ comprehensionQuestions }) => comprehensionQuestions.flatMap((check) => (check.type === 'meaning_choice' ? [check.correctIndex] : []))))
  if (stories.length > MEANING_OPTION_COUNT && places.size < MEANING_OPTION_COUNT) problems.push('the right answer of meaning_choice is never in some place')
  return problems
}

/** Fields that the screens show as they are, without `<MixedText>`. */
const SHOWN_AS_IS = /(^|\.)(tracks\.\d+\.\w+|displayNameL1|coachCopy\..*|uiCopy\..*|tabL1|meaningL1|speakingChecksL1\.\d+|labelL1|speakerL1|semanticCategories\.\d+|categories\.\d+|glossL1|callL1|replyL1)$/
/** Of these, the notes inside a gloss may name a word. */
const MAY_BE_MIXED = /(^|\.)(examples|phrases)\.\d+\.glossL1$/

function braceProblems({ pack, seed }: CheckedPack): string[] {
  const problems: string[] = []
  for (const [path, text] of [...stringsIn(pack), ...stringsIn({ ...seed, units: seed.createUnits(NOW) })]) {
    if (!/[{}]/.test(text)) continue
    const isL1 = /L1(\.\d+)?$|\.prompt$/.test(path)
    if (!isL1 || (SHOWN_AS_IS.test(path) && !MAY_BE_MIXED.test(path))) problems.push(`braces would be seen in ${path}: ${text}`)
    else if (!/^[^{}]*(\{[^{}]+\}[^{}]*)*$/.test(text)) problems.push(`braces do not match in ${path}: ${text}`)
  }
  return problems
}

function drillProblems({ seed }: CheckedPack): string[] {
  const problems: string[] = []
  const check = (where: string, frame: string, tiles: readonly string[], variants: readonly (readonly string[])[]) => {
    const slots = countFrameSlots(frame)
    if (!variants.length || variants.some((chunks) => chunks.length !== slots)) problems.push(`${where}: answers do not fill the ${slots} slots of "${frame}"`)
    const missing = (variants[0] ?? []).filter((chunk) => !tiles.includes(chunk))
    if (missing.length) problems.push(`${where}: no tile for ${missing.join(', ')}`)
  }
  for (const { id, drills, exchange } of seed.patterns) {
    if (!drills.length && !exchange) problems.push(`pattern "${id}" has nothing to practise`)
    for (const drill of drills) check(`pattern drill "${drill.id}"`, drill.frame, drill.tiles, drill.acceptedVariants)
  }
  for (const { drills } of seed.foundations) {
    for (const drill of drills) {
      if (drill.type !== 'sound_pick') check(`foundation drill "${drill.id}"`, drill.frame, drill.tiles, drill.acceptedVariants)
      else if (drill.answer < 0 || drill.answer >= drill.options.length) problems.push(`foundation drill "${drill.id}" has no right option`)
    }
  }
  for (const { id } of seed.hvpt.pairs) {
    if (!findRelatedFoundationId({ kind: 'sound', contrastId: id }, seed.foundations)) problems.push(`no foundation card is about the sound pair "${id}"`)
  }
  return problems
}

/** Every URL of a clip that a screen may ask for. */
export function clipUrlsOf({ pack, seed }: LoadedLanguage): Set<string> {
  const { hvpt } = seed
  return new Set([
    ...[...stringsIn(pack), ...stringsIn(seed)].flatMap(([path, text]) => (/audioUrl$/i.test(path) ? [text] : [])),
    ...hvpt.pairs.flatMap(({ words, speakerIds = hvpt.speakerIds, regions }) =>
      words.flatMap((word, i) => (regions?.[i]?.speakerIds ?? speakerIds).map((speaker) => hvpt.audioUrl(word, speaker))),
    ),
  ])
}

function clipProblems(checked: CheckedPack): string[] {
  const { jobs, pack } = checked
  const all = Object.values(jobs).flat()
  const problems = all.flatMap(({ path, text, phrases }) => [
    ...(clipFile(path).split('/').every(isWindowsSafe) && path.length <= MAX_CLIP_PATH ? [] : [`Windows cannot hold the clip "${path}"`]),
    ...(/^[\x21-\x7e]+$/.test(path) ? [] : [`the clip "${path}" needs a plain ASCII name`]),
    ...((text ?? phrases?.join('') ?? '').trim() ? [] : [`the clip "${path}" says nothing`]),
    ...(/[{}[\]|]/.test(text ?? phrases!.join(' ')) ? [`the clip "${path}" has marks that a voice would read: ${text ?? phrases!.join(' ')}`] : []),
  ])
  const made = new Set(all.map(({ path }) => `/audio/${pack.pairId}/${clipFile(path)}.mp3`))
  for (const url of clipUrlsOf(checked)) if (!made.has(url)) problems.push(`nothing records ${url}`)
  return problems
}

/**
 * What the first packs did before there was a rule. Their content is in use and stays as it is.
 * Nothing is added here for a new pack.
 */
const ACCEPTED: Readonly<Record<string, RegExp>> = {
  'he-en': /^probe word "[\w-]+" is heard in practice$/,
  'he-ar': /^probe word "[\w-]+" is heard in practice$/,
  'he-fr': /^no foundation card is about the sound pair "e-closed-open"$/,
}

/** Everything that is wrong with a pack apart from its recordings, by subject. Empty lists are good. */
export function checkPack(checked: CheckedPack, css: string): Record<string, string[]> {
  const problems = {
    'the way to stage 12': stageProblems(checked),
    'meta.ts': infoProblems(checked, css),
    'unique ids': idProblems(checked),
    'words of passages and probes': textProblems(checked),
    'braces in texts': braceProblems(checked),
    'checks of stories': storyProblems(checked),
    drills: drillProblems(checked),
    'names of clips': clipProblems(checked),
  }
  const accepted = ACCEPTED[checked.pack.pairId]
  return Object.fromEntries(
    Object.entries(problems).map(([subject, list]) => [subject, list.filter((problem) => !accepted?.test(problem))]),
  )
}
