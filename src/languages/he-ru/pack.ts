import type { LanguagePack } from '../../engine/types'
import { hebrewCoachCopy } from '../l1/hebrewCoachCopy'
import { lemmatizeRussian, tokenizeRussian } from './lemmatizer'
import { heRuStages, heRuTracks } from './progression'
import { seedScriptSystem } from './seed/seedLetters'

/** Numbers, and anything without a letter. */
const IGNORABLE_PATTERN = /^[^\p{L}]*$/u

/** Everyday Russian for Hebrew speakers. */
export const heRuPack: LanguagePack = {
  pairId: 'he-ru',
  l1Code: 'he',
  l2Code: 'ru',
  l1Dir: 'rtl',
  targetDir: 'ltr',
  displayNameL1: 'רוסית',
  scriptPolicy: 'native_only',
  // Nobody can be asked to read before the first letters.
  scriptChecksFromStage: 2,
  stressPolicy: 'progressive_fade',
  stressHomographs: ['замок', 'реки', 'мука', 'дома', 'города', 'стоит', 'уже', 'дорога', 'слова', 'окна'],
  usesLetterBank: true,
  uiCopy: {
    answerHintL1: 'אפשר לענות ברוסית או בעברית. גם מילים בודדות מספיקות.',
    speakHintL1: 'דברו ברוסית, במילים שלכם. לא חייבים למלא את כל הזמן.',
    stressHintL1:
      'הקשיבו לשורה, ואז אמרו אותה באותו קצב. ההברות הגדולות נאמרות חזק וארוך יותר, והשאר מתקצרות.',
    newScriptNoteL1:
      'לא צריך לדעת לקרוא רוסית. מתחילים מאותיות וממילים שכבר מוכרות מהעברית, ועל כל מילה מסומן איפה ההטעמה.',
    knowsScriptLabelL1: 'אני כבר קורא רוסית',
    passHintsL1: {
      1: 'קראו יחד עם ההקלטה. ההטעמה מסומנת על כל מילה. הקשה על מילה מציגה פירוש.',
      2: 'קצת יותר מהר. ההטעמה נשארת רק על המילים שמתרגלים ועל מילים שעלולות לבלבל.',
      3: 'בלי סימני הטעמה, כמו בספר. לא בטוחים? הקישו על המילה.',
    },
  },
  readingSpeedUnit: 'wpm',
  trapTags: [
    'false_friend',
    'case_ending',
    'vowel_reduction',
    'final_devoicing',
    'soft_consonant',
    'consonant_cluster',
    'aspect',
    'motion_prefix',
    'number',
  ],
  spokenTrapTags: ['case_ending', 'false_friend', 'vowel_reduction', 'soft_consonant'],
  // Russian words are longer than English ones, so fewer of them pass in a minute.
  pacerSpeed: { min: 40, max: 160, step: 10, initial: 70 },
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
  tracks: heRuTracks,
  stages: heRuStages,
  scriptSystem: seedScriptSystem,
  coachCopy: hebrewCoachCopy,
  tokenize: tokenizeRussian,
  lemmatize: lemmatizeRussian,
  isIgnorableToken: (token) => IGNORABLE_PATTERN.test(token),
}
