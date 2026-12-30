import type { LanguagePack } from '../../engine/types'
import { hebrewCoachCopy } from '../l1/hebrewCoachCopy'
import { tokenizeChinese } from './segmenter'
import { heZhStages, heZhTracks } from './progression'
import { trapTags } from './seed/lexiconSources'
import { seedScriptSystem } from './seed/seedLetters'

/** Numbers, and anything without a letter. */
const IGNORABLE_PATTERN = /^[^\p{L}]*$/u

/**
 * Standard spoken Mandarin in simplified characters. Pinyin and spaces between words are there
 * at first, and go away word by word and pass by pass.
 */
export const heZhPack: LanguagePack = {
  pairId: 'he-zh',
  l1Code: 'he',
  l2Code: 'zh-CN',
  l1Dir: 'rtl',
  targetDir: 'ltr',
  targetFontClass: 'target-cjk',
  displayNameL1: 'סינית מנדרינית',
  scriptPolicy: 'native_only',
  stressPolicy: 'none',
  orthographyAid: 'none',
  spacingAid: 'fading_word_spaces',
  rubyAid: 'fading_ruby',
  scriptChecksFromStage: 5,
  usesLetterBank: true,
  uiCopy: {
    answerHintL1: 'אפשר לענות בסינית או בעברית. גם מילים בודדות מספיקות.',
    speakHintL1: 'דברו בסינית, במילים שלכם. לא חייבים למלא את כל הזמן.',
    stressHintL1:
      'הקשיבו לשורה, ואז אמרו אותה באותו קצב. ההברה המודגשת גבוהה וברורה יותר, והשאר עוברות בקלות. כל הברה שומרת על הטון שלה.',
    passHintsL1: {
      1: 'יש רווח בין מילים, ופין־יין מעל מה שעוד לא מוכר. קראו יחד עם ההקלטה.',
      2: 'הרווחים קטנו, והפין־יין נשאר רק מעל מילים חדשות. הקשה על מילה מראה הכול.',
      3: 'כמו בספר סיני: בלי רווחים ובלי פין־יין. לא בטוחים? הקישו על המילה.',
    },
    newScriptNoteL1:
      'לא צריך להכיר תווים. מתחילים מהאוזן, מהטונים, עם פין־יין מעל כל מילה חדשה. הוא יורד מכל מילה אחרי שנזכרתם בה שלוש פעמים.',
    knowsScriptLabelL1: 'אני כבר קורא תווים בסינית',
  },
  readingSpeedUnit: 'cpm',
  trapTags,
  spokenTrapTags: ['tone_pair', 'sandhi', 'number', 'no_copula'],
  pacerSpeed: { min: 30, max: 240, step: 10, initial: 60 },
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
  tracks: heZhTracks,
  stages: heZhStages,
  scriptSystem: seedScriptSystem,
  coachCopy: hebrewCoachCopy,
  tokenize: tokenizeChinese,
  // Words never change their form.
  lemmatize: (word) => word,
  isIgnorableToken: (token) => IGNORABLE_PATTERN.test(token),
}
