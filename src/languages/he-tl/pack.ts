import type { LanguagePack } from '../../engine/types'
import { hebrewCoachCopy } from '../l1/hebrewCoachCopy'
import { lemmatizeTagalog, tokenizeTagalog } from './lemmatizer'
import { heTlStages, heTlTracks } from './progression'
import { seedScriptSystem } from './seed/seedLetters'

/** Numbers, and anything without a letter. */
const IGNORABLE_PATTERN = /^[^\p{L}]*$/u

/** Learners speak the everyday Filipino of Manila, with its marks and its English added step by step. */
export const heTlPack: LanguagePack = {
  pairId: 'he-tl',
  l1Code: 'he',
  l2Code: 'fil',
  l1Dir: 'rtl',
  targetDir: 'ltr',
  displayNameL1: 'טאגאלוג',
  scriptPolicy: 'native_only',
  stressPolicy: 'none',
  orthographyAid: 'none',
  usesLetterBank: true,
  uiCopy: {
    answerHintL1: 'אפשר לענות בטאגאלוג או בעברית. גם מילים בודדות מספיקות.',
    speakHintL1: 'דברו בטאגאלוג, במילים שלכם. לא חייבים למלא את כל הזמן.',
    stressHintL1:
      'הקשיבו לשורה, ואז אמרו אותה באותו קצב. המודגשות קצת ארוכות יותר, וכל השאר קצרות ושוות.',
    passHintsL1: {
      1: 'קראו יחד עם ההקלטה, צירוף אחרי צירוף. הקשה על מילה מסבירה אותה.',
      2: 'קצת יותר מהר. תנו לעין לתפוס כמה מילים בבת אחת, בלי להקריא בלב כל הברה.',
      3: 'טקסט רגיל, כמו שכותבים שם. לא בטוחים? הקישו על המילה.',
    },
    dialectNamesL1: { manila: 'מנילה' },
  },
  readingSpeedUnit: 'wpm',
  trapTags: [
    'false_friend',
    'linker',
    'focus',
    'aspect',
    'pronoun',
    'small_words',
    'stress',
    'final_stop',
    'sound_spelling',
    'number',
    'social_formula',
    'taglish',
    'discourse',
  ],
  spokenTrapTags: ['focus', 'linker', 'small_words', 'false_friend'],
  pacerSpeed: { min: 40, max: 200, step: 5, initial: 70 },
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
  tracks: heTlTracks,
  stages: heTlStages,
  scriptSystem: seedScriptSystem,
  coachCopy: hebrewCoachCopy,
  tokenize: tokenizeTagalog,
  lemmatize: lemmatizeTagalog,
  isIgnorableToken: (token) => IGNORABLE_PATTERN.test(token),
}
