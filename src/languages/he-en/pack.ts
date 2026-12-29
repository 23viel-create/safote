import type { LanguagePack } from '../../engine/types'
import { hebrewCoachCopy } from '../l1/hebrewCoachCopy'
import { lemmatizeEnglish } from './lemmatizer'
import { heEnStages, heEnTracks } from './progression'
import { seedScriptSystem } from './seed/seedLetters'

/** Decimal/grouped numbers first, then words with internal apostrophes or hyphens. */
const TOKEN_PATTERN = /\d+(?:[.,]\d+)+|[\p{L}\p{M}\p{N}]+(?:['-][\p{L}\p{M}\p{N}]+)*/gu

/** Numbers, ordinals and decades (`42`, `3rd`, `1990s`), and anything without a letter. */
const IGNORABLE_PATTERN = /^(?:\d+(?:st|nd|rd|th|s)|[^\p{L}]*)$/iu

function tokenizeEnglish(text: string): string[] {
  return text.replace(/[‘’]/g, "'").match(TOKEN_PATTERN) ?? []
}

export const heEnPack: LanguagePack = {
  pairId: 'he-en',
  l1Code: 'he',
  l2Code: 'en',
  l1Dir: 'rtl',
  targetDir: 'ltr',
  displayNameL1: 'אנגלית',
  scriptPolicy: 'native_only',
  uiCopy: {
    answerHintL1: 'ענו באנגלית פשוטה. גם מילים בודדות מספיקות.',
    speakHintL1: 'דברו באנגלית, במילים שלכם. לא חייבים למלא את כל הזמן.',
    stressHintL1:
      'הקשיבו למשפט, ואז אמרו אותו באותו קצב. ההברות הגדולות הן החזקות, והשאר קצרות וחלשות.',
  },
  readingSpeedUnit: 'wpm',
  trapTags: ['vowel_choice', 'silent_e', 'preposition', 'calque', 'phoneme_pair'],
  spokenTrapTags: ['preposition', 'calque'],
  pacerSpeed: { min: 120, max: 220, step: 10, initial: 170 },
  thresholds: {
    fluencyCoverageMin: 0.98,
    fluencyCoverageMax: 1,
    iPlusOneCoverageMin: 0.95,
    iPlusOneCoverageMax: 0.98,
    automatedRtMaxMs: 780,
    automatedCvrtMax: 0.25,
    automatedAccuracyMin: 0.92,
    comprehensionGateMin: 0.8,
  },
  // Sized to the current seed lexicon. Raise only together with it, since a higher
  // target lowers progress already shown to the learner.
  milestoneTargets: {
    automatedUnits: 25,
    readingSpeedGain: 0.25,
    meanLengthOfRunGain: 0.25,
    midClausePauseReduction: 0.25,
  },
  tracks: heEnTracks,
  stages: heEnStages,
  scriptSystem: seedScriptSystem,
  coachCopy: hebrewCoachCopy,
  tokenize: tokenizeEnglish,
  lemmatize: lemmatizeEnglish,
  isIgnorableToken: (token) => IGNORABLE_PATTERN.test(token),
}
