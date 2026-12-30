import type { LanguagePack } from '../../engine/types'
import { hebrewCoachCopy } from '../l1/hebrewCoachCopy'
import { lemmatizeYiddish, tokenizeYiddish } from './lemmatizer'
import { heYiStages, heYiTracks } from './progression'
import { seedScriptSystem } from './seed/seedLetters'

/** Numbers, and anything without a letter. */
const IGNORABLE_PATTERN = /^[^\p{L}]*$/u

/**
 * Yiddish in the standard spelling, said in the standard. From stage 3 on every line also shows
 * how it sounds in Hasidic Israel, where most of the language is heard today.
 */
export const heYiPack: LanguagePack = {
  pairId: 'he-yi',
  l1Code: 'he',
  l2Code: 'yi',
  l1Dir: 'rtl',
  targetDir: 'rtl',
  targetFontClass: 'target-yiddish',
  displayNameL1: 'יידיש',
  scriptPolicy: 'native_only',
  stressPolicy: 'none',
  orthographyAid: 'none',
  rubyAid: 'fading_ruby',
  scriptChecksFromStage: 1,
  usesLetterBank: true,
  variantsFromStage: 3,
  uiCopy: {
    answerHintL1: 'אפשר לענות ביידיש או בעברית. גם מילים בודדות מספיקות.',
    speakHintL1: 'דברו ביידיש, במילים שלכם. לא חייבים למלא את כל הזמן.',
    stressHintL1:
      'הקשיבו לשורה, ואז אמרו אותה באותו קצב. את ההברה המודגשת אומרים חזק, ומה שאחריה נחלש.',
    passHintsL1: {
      1: 'קראו יחד עם ההקלטה. מעל מילה מעברית כתוב איך אומרים אותה ביידיש. הקשה על מילה מסבירה אותה.',
      2: 'קצת יותר מהר. ההגייה נשארה רק מעל מילים חדשות.',
      3: 'יידיש כמו בספר: בלי שום עזרה. לא בטוחים? הקישו על המילה.',
    },
    newScriptNoteL1:
      'את האותיות אתם מכירים, ולכן מתחילים מיד לקרוא. מה שמחליפים הוא ההרגל: ע׳, א׳, ו׳ וי׳ הן כאן תנועות. מילים מעברית מגיעות רק אחר כך.',
    knowsScriptLabelL1: 'אני כבר קורא יידיש',
    draftAudioNoticeL1:
      'ההקלטות ביידיש הן טיוטה: קול ממוחשב אוסטרי שקורא תעתיק. התנועות וההטעמה נכונות, אבל הניגון ועיצורי הסוף עדיין גרמניים. בהמשך יחליפו אותן הקלטות של דוברים, בתקנית ובחסידית.',
    draftAudioBadgeL1: 'קול ממוחשב, טיוטה',
    dialectNamesL1: { hasidic: 'חסידית', mixed: 'תקנית וחסידית' },
    regionQuestionL1: 'איזו הגייה זו?',
  },
  readingSpeedUnit: 'wpm',
  trapTags: [
    'vowel_letters',
    'digraph',
    'loshn_koydesh',
    'dialect',
    'gender',
    'word_order',
    'past',
    'separable',
    'periphrastic',
    'false_friend',
    'number',
    'clock',
    'diminutive',
    'irony',
    'address',
    'calque',
  ],
  spokenTrapTags: ['loshn_koydesh', 'dialect', 'number', 'clock', 'address'],
  pacerSpeed: { min: 30, max: 220, step: 5, initial: 50 },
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
  tracks: heYiTracks,
  stages: heYiStages,
  scriptSystem: seedScriptSystem,
  coachCopy: hebrewCoachCopy,
  tokenize: tokenizeYiddish,
  lemmatize: lemmatizeYiddish,
  isIgnorableToken: (token) => IGNORABLE_PATTERN.test(token),
}
