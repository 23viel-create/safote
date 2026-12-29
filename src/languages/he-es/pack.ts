import type { LanguagePack } from '../../engine/types'
import { hebrewCoachCopy } from '../l1/hebrewCoachCopy'
import { lemmatizeSpanish, tokenizeSpanish } from './lemmatizer'
import { heEsStages, heEsTracks } from './progression'
import { seedScriptSystem } from './seed/seedLetters'

/** Numbers, and anything without a letter. */
const IGNORABLE_PATTERN = /^[^\p{L}]*$/u

/**
 * Learners speak neutral Latin American Spanish, and get used to hearing Argentina and Spain too.
 * Whatever is said another way carries its `dialect`.
 */
export const heEsPack: LanguagePack = {
  pairId: 'he-es',
  l1Code: 'he',
  l2Code: 'es',
  l1Dir: 'rtl',
  targetDir: 'ltr',
  displayNameL1: 'ספרדית',
  scriptPolicy: 'native_only',
  stressPolicy: 'none',
  orthographyAid: 'none',
  usesLetterBank: true,
  uiCopy: {
    answerHintL1: 'אפשר לענות בספרדית או בעברית. גם מילים בודדות מספיקות.',
    speakHintL1: 'דברו בספרדית, במילים שלכם. לא חייבים למלא את כל הזמן.',
    stressHintL1:
      'הקשיבו לשורה, ואז אמרו אותה באותו קצב. כל ההברות קצרות ושוות. המודגשות חזקות יותר, לא ארוכות יותר.',
    passHintsL1: {
      1: 'קראו יחד עם ההקלטה, צירוף אחרי צירוף. הקשה על מילה מסבירה אותה.',
      2: 'קצת יותר מהר. תנו לעין לתפוס כמה מילים בבת אחת, בלי להקריא בלב כל הברה.',
      3: 'טקסט רגיל, כמו בספר. לא בטוחים? הקישו על המילה.',
    },
    dialectNamesL1: { rioplatense: 'ארגנטינה', castilian: 'ספרד' },
  },
  readingSpeedUnit: 'wpm',
  trapTags: [
    'false_friend',
    'gender_flip',
    'number',
    'verb_shift',
    'ser_estar',
    'por_para',
    'sound_spelling',
    'stress',
    'verb_tense',
    'social_formula',
    'discourse',
  ],
  spokenTrapTags: ['ser_estar', 'verb_shift', 'number', 'false_friend'],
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
  tracks: heEsTracks,
  stages: heEsStages,
  scriptSystem: seedScriptSystem,
  coachCopy: hebrewCoachCopy,
  tokenize: tokenizeSpanish,
  lemmatize: lemmatizeSpanish,
  isIgnorableToken: (token) => IGNORABLE_PATTERN.test(token),
}
