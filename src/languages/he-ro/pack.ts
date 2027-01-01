import type { LanguagePack } from '../../engine/types'
import { hebrewCoachCopy } from '../l1/hebrewCoachCopy'
import { lemmatizeRomanian, tokenizeRomanian } from './lemmatizer'
import { heRoStages, heRoTracks } from './progression'
import { seedScriptSystem } from './seed/seedLetters'

/** Numbers, and anything without a letter. */
const IGNORABLE_PATTERN = /^[^\p{L}]*$/u

/**
 * Standard Romanian, as it is spoken in Bucharest today. What fast speech drops (`omu'`) is for the
 * ear: learners may say the full form, and everyone writes it.
 */
export const heRoPack: LanguagePack = {
  pairId: 'he-ro',
  l1Code: 'he',
  l2Code: 'ro',
  l1Dir: 'rtl',
  targetDir: 'ltr',
  displayNameL1: 'רומנית',
  scriptPolicy: 'native_only',
  stressPolicy: 'none',
  orthographyAid: 'none',
  usesLetterBank: true,
  uiCopy: {
    answerHintL1: 'אפשר לענות ברומנית או בעברית. גם מילים בודדות מספיקות.',
    speakHintL1: 'דברו ברומנית, במילים שלכם. לא חייבים למלא את כל הזמן.',
    stressHintL1:
      'הקשיבו לשורה, ואז אמרו אותה באותה מנגינה. ההברה המודגשת חזקה וגבוהה, ו-i בסוף מילה היא רק לחישה.',
    passHintsL1: {
      1: 'קראו יחד עם ההקלטה, צירוף אחרי צירוף. הקשה על מילה מסבירה אותה.',
      2: 'קצת יותר מהר. תנו לעין לתפוס כמה מילים בבת אחת, בלי להקריא בלב כל הברה.',
      3: 'טקסט רגיל, כמו בספר. לא בטוחים? הקישו על המילה.',
    },
    dialectNamesL1: { ro_ro: 'רומנית תקנית' },
  },
  readingSpeedUnit: 'wpm',
  trapTags: [
    'central_vowel',
    'diacritic',
    'soft_hard',
    'final_i',
    'article',
    'neuter',
    'root_change',
    'number',
    'subjunctive',
    'past',
    'dative',
    'double_negation',
    'genitive',
    'pe_object',
    'clitic',
    'formal',
    'false_friend',
    'familiar',
    'discourse',
  ],
  spokenTrapTags: ['subjunctive', 'dative', 'pe_object', 'clitic', 'formal'],
  pacerSpeed: { min: 60, max: 240, step: 10, initial: 90 },
  thresholds: {
    fluencyCoverageMin: 0.98,
    fluencyCoverageMax: 1,
    iPlusOneCoverageMin: 0.95,
    iPlusOneCoverageMax: 0.98,
    automatedRtMaxMs: 900,
    automatedCvrtMax: 0.25,
    automatedAccuracyMin: 0.92,
    comprehensionGateMin: 0.8,
  },
  milestoneTargets: {
    readingSpeedGain: 0.25,
    meanLengthOfRunGain: 0.25,
    midClausePauseReduction: 0.25,
  },
  tracks: heRoTracks,
  stages: heRoStages,
  scriptSystem: seedScriptSystem,
  coachCopy: hebrewCoachCopy,
  tokenize: tokenizeRomanian,
  lemmatize: lemmatizeRomanian,
  isIgnorableToken: (token) => IGNORABLE_PATTERN.test(token),
}
