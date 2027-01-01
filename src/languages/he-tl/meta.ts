import type { LanguageInfo } from '../manifest'

export const meta: LanguageInfo = {
  pairId: 'he-tl',
  order: 11,
  displayNameL1: 'טאגאלוג',
  targetDir: 'ltr',
  tierCounts: [124, 91, 72],
  audioBytes: 13553568,
  flagId: 'ph',
  // One character is all there is room for, so not `Ng`: the mark that Tagalog alone here has.
  scriptGlyph: 'Ng',
  accentColor: { light: '#1b5a96', dark: '#f0c25a' },
  speechRecognitionLang: 'fil-PH',
}
