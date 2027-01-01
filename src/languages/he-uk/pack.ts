import type { LanguagePack } from '../../engine/types'
import { hebrewCoachCopy } from '../l1/hebrewCoachCopy'
import { lemmatizeUkrainian, tokenizeUkrainian } from './lemmatizer'
import { heUkStages, heUkTracks } from './progression'
import { seedScriptSystem } from './seed/seedLetters'

/** Numbers, and anything without a letter. */
const IGNORABLE_PATTERN = /^[^\p{L}]*$/u

/** Everyday standard Ukrainian (2019 orthography) for Hebrew speakers. */
export const heUkPack: LanguagePack = {
  pairId: 'he-uk',
  l1Code: 'he',
  l2Code: 'uk',
  l1Dir: 'rtl',
  targetDir: 'ltr',
  displayNameL1: 'אוקראינית',
  scriptPolicy: 'native_only',
  // Nobody can be asked to read before the first letters.
  scriptChecksFromStage: 2,
  stressPolicy: 'progressive_fade',
  stressHomographs: ['замок', 'дорога', 'плачу', 'брати', 'мука', 'орган', 'атлас', 'руки', 'ноги', 'води', 'мала', 'сімʼя'],
  usesLetterBank: true,
  uiCopy: {
    answerHintL1: 'אפשר לענות באוקראינית או בעברית. גם מילים בודדות מספיקות.',
    speakHintL1: 'דברו באוקראינית, במילים שלכם. לא חייבים למלא את כל הזמן.',
    stressHintL1:
      'הקשיבו לשורה, ואז אמרו אותה באותו קצב. ההברות הגדולות ארוכות יותר, אבל גם השאר נאמרות במלואן: שום ״אוֹ״ לא הופכת ל״אַ״.',
    newScriptNoteL1:
      'לא צריך לדעת לקרוא אוקראינית. מתחילים מאותיות וממילים קצרות, ועל כל מילה מסומן איפה ההטעמה.',
    knowsScriptLabelL1: 'אני כבר קורא אוקראינית',
    passHintsL1: {
      1: 'קראו יחד עם ההקלטה. ההטעמה מסומנת על כל מילה. הקשה על מילה מציגה פירוש.',
      2: 'קצת יותר מהר. ההטעמה נשארת רק על המילים שמתרגלים ועל מילים שעלולות לבלבל.',
      3: 'בלי סימני הטעמה, כמו בספר. לא בטוחים? הקישו על המילה.',
    },
  },
  readingSpeedUnit: 'wpm',
  trapTags: [
    'false_friend',
    'vocative',
    'case_ending',
    'euphony',
    'root_alternation',
    'stress_shift',
    'sound',
    'aspect',
    'motion',
    'number',
  ],
  spokenTrapTags: ['vocative', 'case_ending', 'euphony', 'sound'],
  pacerSpeed: { min: 50, max: 200, step: 10, initial: 70 },
  thresholds: {
    fluencyCoverageMin: 0.98,
    fluencyCoverageMax: 1,
    iPlusOneCoverageMin: 0.95,
    iPlusOneCoverageMax: 0.98,
    // A new script is read more slowly than one known from childhood.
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
  tracks: heUkTracks,
  stages: heUkStages,
  scriptSystem: seedScriptSystem,
  coachCopy: hebrewCoachCopy,
  tokenize: tokenizeUkrainian,
  lemmatize: lemmatizeUkrainian,
  isIgnorableToken: (token) => IGNORABLE_PATTERN.test(token),
}
