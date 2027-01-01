import type { LanguagePack } from '../../engine/types'
import { hebrewCoachCopy } from '../l1/hebrewCoachCopy'
import { lemmatizePortuguese, tokenizePortuguese } from './lemmatizer'
import { hePtStages, hePtTracks } from './progression'
import { seedScriptSystem } from './seed/seedLetters'

/** Numbers, and anything without a letter. */
const IGNORABLE_PATTERN = /^[^\p{L}]*$/u

/**
 * Learners speak Brazilian Portuguese, and train their ear for Portugal. Whatever is said the
 * European way carries `dialect: 'pt_pt'`.
 */
export const hePtPack: LanguagePack = {
  pairId: 'he-pt',
  l1Code: 'he',
  l2Code: 'pt',
  l1Dir: 'rtl',
  targetDir: 'ltr',
  displayNameL1: 'פורטוגזית',
  scriptPolicy: 'native_only',
  stressPolicy: 'none',
  orthographyAid: 'none',
  usesLetterBank: true,
  uiCopy: {
    answerHintL1: 'אפשר לענות בפורטוגזית או בעברית. גם מילים בודדות מספיקות.',
    speakHintL1: 'דברו בפורטוגזית, במילים שלכם. לא חייבים למלא את כל הזמן.',
    stressHintL1:
      'הקשיבו לשורה, ואז אמרו אותה באותו קצב. ההברות המודגשות ארוכות וברורות, ומה שאחריהן נחלש.',
    passHintsL1: {
      1: 'קראו יחד עם ההקלטה, צירוף אחרי צירוף. הקשה על מילה מסבירה אותה.',
      2: 'קצת יותר מהר. תנו לעין לתפוס כמה מילים בבת אחת, בלי להקריא בלב כל הברה.',
      3: 'טקסט רגיל, כמו בספר. לא בטוחים? הקישו על המילה.',
    },
    dialectNamesL1: { pt_pt: 'פורטוגל' },
  },
  readingSpeedUnit: 'wpm',
  trapTags: [
    'false_friend',
    'portunol',
    'gender_flip',
    'number',
    'contraction',
    'ser_estar_ficar',
    'por_para',
    'sound_spelling',
    'verb_tense',
    'future_subjunctive',
    'social_formula',
    'discourse',
    'br_pt',
  ],
  spokenTrapTags: ['contraction', 'portunol', 'ser_estar_ficar', 'false_friend'],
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
  tracks: hePtTracks,
  stages: hePtStages,
  scriptSystem: seedScriptSystem,
  coachCopy: hebrewCoachCopy,
  tokenize: tokenizePortuguese,
  lemmatize: lemmatizePortuguese,
  isIgnorableToken: (token) => IGNORABLE_PATTERN.test(token),
}
