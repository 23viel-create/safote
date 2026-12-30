import type { LanguagePack } from '../../engine/types'
import { hebrewCoachCopy } from '../l1/hebrewCoachCopy'
import { lemmatizeFrench, tokenizeFrench } from './lemmatizer'
import { heFrStages, heFrTracks } from './progression'
import { seedScriptSystem } from './seed/seedLetters'

/** Numbers, and anything without a letter. */
const IGNORABLE_PATTERN = /^[^\p{L}]*$/u

/** French as it is spoken in France, for Hebrew speakers who have met English first. */
export const heFrPack: LanguagePack = {
  pairId: 'he-fr',
  l1Code: 'he',
  l2Code: 'fr',
  l1Dir: 'rtl',
  targetDir: 'ltr',
  displayNameL1: 'צרפתית',
  scriptPolicy: 'native_only',
  stressPolicy: 'none',
  orthographyAid: 'silent_letter_fade',
  usesLetterBank: true,
  uiCopy: {
    answerHintL1: 'אפשר לענות בצרפתית או בעברית. גם מילים בודדות מספיקות.',
    speakHintL1: 'דברו בצרפתית, במילים שלכם. לא חייבים למלא את כל הזמן.',
    stressHintL1:
      'הקשיבו לשורה, ואז אמרו אותה באותו קצב. ההברות שוות, ורק האחרונה בכל קבוצת מילים מתארכת.',
    passHintsL1: {
      1: 'קראו יחד עם ההקלטה. אותיות אפורות לא נשמעות. הקשה על מילה מסבירה למה הן שם.',
      2: 'קצת יותר מהר. האותיות השותקות כבר כמעט באותו צבע.',
      3: 'טקסט רגיל, כמו בספר. לא בטוחים? הקישו על המילה.',
    },
  },
  readingSpeedUnit: 'wpm',
  trapTags: [
    'false_friend',
    'gender_flip',
    'silent_letter',
    'nasal_vowel',
    'rounded_vowel',
    'e_muet',
    'spoken_reduction',
    'verb_aspect',
    'social_formula',
    'number',
  ],
  spokenTrapTags: ['nasal_vowel', 'rounded_vowel', 'spoken_reduction', 'false_friend'],
  // French spends many short words on what Hebrew says in one, so more of them pass in a minute.
  pacerSpeed: { min: 60, max: 240, step: 10, initial: 100 },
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
  tracks: heFrTracks,
  stages: heFrStages,
  scriptSystem: seedScriptSystem,
  coachCopy: hebrewCoachCopy,
  tokenize: tokenizeFrench,
  lemmatize: lemmatizeFrench,
  isIgnorableToken: (token) => IGNORABLE_PATTERN.test(token),
}
