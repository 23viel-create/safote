import { textSlug } from './audioPaths'
import { type FoundationSource, build, hear, said } from './foundationSourceTypes'
import { sentenceCards } from './foundationSourcesSentences'
import { written } from './spokenText'

const soundCards: readonly FoundationSource[] = [
  {
    id: 'seven-vowels',
    trackId: 'letters_sounds',
    targetTrackLevel: 1,
    titleL1: 'שבע תנועות, ושתיים מהן חדשות לכם',
    summaryL1: '{a}, {ă} ו-{â/î} הן יחד 43% מכל התנועות ברומנית. מי ששומע אותן שומע את ה״ה״.',
    relatedTags: [
      'trap:central_vowel', 'sound:a-casa', 'sound:a-fata', 'sound:a-par', 'sound:i-rau', 'sound:i-in',
      'letter:a-breve', 'letter:a-circ', 'letter:i-circ', 'letter:ea', 'letter:oa', 'letter:ia', 'letter:u-closing', 'letter:u-a',
    ],
    explanationBlocks: [
      {
        ruleL1: '{ă} היא כמו השווא הנע ב״לְבַד״ כשאומרים אותו לאט. בסוף מילה היא אומרת ״בלי ה״ה״״, ו-{a} פתוחה אומרת ״עם״.',
        examples: [said('cas[ă]', 'בית'), said('cas[a]', 'הבית'), said('fat[ă]', 'ילדה'), said('fat[a]', 'הילדה')],
      },
      {
        ruleL1: '{ă} יכולה גם להיות מוטעמת. אז היא ארוכה וברורה, אבל עדיין לא {a}.',
        examples: [said('p[ă]r', 'שיער'), said('p[a]r', 'מוט'), said('v[ă]d', 'אני רואה')],
      },
      {
        ruleL1: '{â} ו-{î}: אמרו ״אי״ ארוכה, ותוך כדי משכו את הלשון לאחור. השפתיים לא זזות. שתי אותיות, צליל אחד: {î} בקצה המילה, {â} באמצע.',
        examples: [said('r[â]u', 'נהר'), said('r[ă]u', 'רע'), said('[î]n', 'ב, בתוך'), said('p[â]ine', 'לחם')],
      },
      {
        ruleL1: '{ea} ו-{oa} הן הברה אחת, לא שתיים.',
        examples: [said('s[ea]ră', 'ערב'), said('n[oa]pte', 'לילה')],
      },
    ],
    hebrewContrastL1: 'בעברית חמש תנועות, וה״ה״ באה בהתחלה. כאן ה״ה״ היא תנועה אחת בסוף, ולכן האוזן צריכה לחכות לה.',
    drills: [
      hear('casă', ['casă', 'casa']),
      hear('fata', ['fată', 'fata']),
      hear('râu', ['rău', 'râu']),
      build('לחם', 'p___ine', ['ă', 'â', 'î'], 'â'),
      build('ב, בתוך', '___n', ['î', 'â', 'ă'], 'î'),
    ],
  },
  {
    id: 'comma-and-soft',
    trackId: 'letters_sounds',
    targetTrackLevel: 2,
    titleL1: 'פסיק מתחת, {c/g} רכה, ו-י׳ שלא כותבים',
    summaryL1: '{ș} היא שׁ, {ț} היא צ. {ce} היא צֶ׳, {che} היא קֶ. ו-{eu} נשמע יֶאוּ.',
    relatedTags: [
      'trap:diacritic', 'trap:soft_hard', 'sound:t-fata', 'sound:c-cer', 'sound:g-ger', 'sound:stress-copii',
      'letter:s-comma', 'letter:t-comma', 'letter:ce-ci', 'letter:ge-gi', 'letter:che-chi', 'letter:ghe-ghi', 'letter:cea-cio',
      'letter:gea-gio', 'letter:j', 'letter:h', 'letter:je', 'letter:stress-pairs',
    ],
    explanationBlocks: [
      {
        ruleL1: 'הסימן הוא פסיק נפרד מתחת לאות, והוא חלק מהכתיב. בלעדיו זו מילה אחרת.',
        examples: [said('fa[t]a', 'הילדה'), said('fa[ț]a', 'הפנים'), said('[ș]apte', '7'), said('pre[ț]', 'מחיר')],
      },
      {
        ruleL1: 'לפני {e} ו-{i}: {c} היא צ׳, {g} היא ג׳. {h} שותקת ומחזירה אותן לק׳ וג׳ רגילות.',
        examples: [said('[ce]r', 'שמיים'), said('[che]m', 'אני קורא ל'), said('[ge]r', 'כפור'), said('[ghe]te', 'מגפיים')],
      },
      {
        ruleL1: 'ב-{cea}, {cio}, {gea} ה-{e} וה-{i} רק מרככות. הן לא נשמעות.',
        examples: [said('[cea]i', 'תה'), said('[cio]rbă', 'צ׳ורבה'), said('[gea]ntă', 'תיק')],
      },
      {
        ruleL1: 'הכינויים ו״להיות״ מתחילים ב-י׳ שלא כתובה.',
        examples: [said('[e]u', 'אני'), said('[e]l', 'הוא'), said('[e]a', 'היא'), said('[e]ste', 'הוא נמצא')],
      },
      {
        ruleL1: 'גם ההטעמה לא כתובה. לרוב אין ספק, אבל {copii} היא שתי מילים. הסימן כאן רק כדי ללמד.',
        examples: [said('c[ó]pii', 'עותקים'), said('cop[í]i', 'ילדים')],
      },
    ],
    hebrewContrastL1: '{ș} ו-{ț} הן שׁ ו-צ, והן קלות לכם. הקושי הוא בעין: אנגלית לימדה אתכם ש-{ch} היא צ׳. כאן ההפך.',
    drills: [
      hear('fața', ['fata', 'fața']),
      hear('chem', ['cer', 'chem']),
      hear('ger', ['ger', 'ghete']),
      build('מפתח', '___ie', ['ce', 'che', 'ke'], 'che'),
      build('שבע', '___apte', ['s', 'ș', 'sh'], 'ș'),
    ],
  },
  {
    id: 'whispered-i',
    trackId: 'letters_sounds',
    targetTrackLevel: 3,
    titleL1: '{i} שרק לוחשים',
    summaryL1: '{lup} אחד, {lupi} כמה, {lupii} כולם. ההבדל הראשון הוא נשיפה אחת.',
    relatedTags: [
      'trap:final_i', 'sound:i-lup', 'sound:i-lupii', 'sound:i-corb', 'sound:i-pomii', 'sound:i-domnii', 'sound:i-sar', 'sound:i-fac',
      'sound:i-merg', 'sound:i-arcasii', 'letter:i-labial', 'letter:i-n', 'letter:i-r', 'letter:i-c', 'letter:i-g', 'letter:i-ts',
      'letter:i-sh', 'letter:i-full',
    ],
    explanationBlocks: [
      {
        ruleL1: '{i} אחת בסוף מילה, אחרי עיצור, היא לא הברה. מכינים את הלשון ל-י׳ ומשחררים אוויר בלי קול.',
        examples: [said('lup', 'זאב'), said('lup[i]', 'זאבים'), said('lup[ii]', 'הזאבים')],
      },
      {
        ruleL1: 'בפועל היא אומרת ״אתה״. אחרי {c} ו-{g} קל לשמוע, כי האות עצמה משתנה.',
        examples: [said('sar', 'אני קופץ'), said('sar[i]', 'אתה קופץ'), said('fac', 'אני עושה'), said('fac[i]', 'אתה עושה')],
      },
      {
        ruleL1: 'סדר הקושי: שפתיים ({lupi}), אחר כך קצה הלשון ({sari}), ובסוף {ș}. ב-{arcași} גם רומנים נעזרים במשפט.',
        examples: [said('arcaș', 'קשת'), said('arcaș[i]', 'קשתים'), said('arcaș[ii]', 'הקשתים')],
      },
      {
        ruleL1: '{t} הופכת ל-{ț} ו-{d} ל-{z} לפני הלחישה. זה רמז שאי אפשר לפספס.',
        examples: [said('fra[ț]i', 'אחים'), said('stră[z]i', 'רחובות')],
      },
    ],
    hebrewContrastL1: 'בעברית ״דוב״ ו״דובי״ נבדלות בהברה שלמה. אם תגידו לוּ-פִּי, רומני ישמע ״הזאבים״.',
    drills: [
      hear('lupi', ['lup', 'lupi']),
      hear('lupii', ['lupi', 'lupii']),
      hear('faci', ['fac', 'faci']),
      build('הזאבים', 'lup___', ['i', 'ii', 'iii'], 'ii'),
      build('הילדים', 'cop___', ['ii', 'i', 'iii'], 'iii'),
    ],
  },
  {
    id: 'dropped-l',
    trackId: 'letters_sounds',
    targetTrackLevel: 4,
    titleL1: '{omu\'}: ה-{l} שנופלת, ו״ב״ שמוחקת את ה״ה״',
    summaryL1: 'כותבים {omul}, אומרים {omu\'}. ואחרי מילת יחס: {în parc}, בלי ״ה״.',
    relatedTags: ['pattern:fast-speech', 'pattern:in-the-park', 'letter:the-ul'],
    explanationBlocks: [
      {
        ruleL1: 'בדיבור ה-{l} של {-ul} נופלת כמעט תמיד, גם אצל קריינים. נשארת {u}, והיא לבדה אומרת ״ה״.',
        examples: [said('[Omul]=Omu\' e bun.', 'האיש טוב'), said('[Filmul]=Filmu\' e bun.', 'הסרט טוב')],
      },
      {
        ruleL1: 'בדיבור מהיר גם {pe} נשמעת {pă}. לכם מספיק לזהות. בכתב תמיד הצורה המלאה.',
        examples: [said('Sunt [pe]=pă drum.', 'אני בדרך')],
      },
      {
        ruleL1: 'אחרי {în}, {la}, {pe} ה״ה״ נעלמת, גם כשמתכוונים למקום מסוים.',
        examples: [said('Sunt în [parc].', 'אני בפארק'), said('Cartea e pe [masă].', 'הספר על השולחן')],
      },
      {
        ruleL1: 'היא חוזרת כשיש תיאור, ותמיד נשארת אחרי {cu}.',
        examples: [said('Sunt în [parcul] mare.', 'אני בפארק הגדול'), said('Merg cu [trenul].', 'אני נוסע ברכבת'), said('Merg cu [mașina].', 'אני נוסע במכונית')],
      },
    ],
    hebrewContrastL1: 'אתם רגילים ל״בַּפארק״ עם ״ה״ מוסתרת. ברומנית היא לא מוסתרת אלא נעלמת. {în parcul} לבד נשמע כמו משפט שנקטע.',
    drills: [
      build('אני בפארק', 'Sunt în ___.', ['parcul', 'parc', 'parcului'], 'parc'),
      build('אני נוסע ברכבת', 'Merg cu ___.', ['tren', 'trenuri', 'trenul'], 'trenul'),
      build('בפארק הגדול', 'în ___ mare', ['parcul', 'parc', 'parcuri'], 'parcul'),
      build('שמעתם ״אומו״. איך כותבים?', '___', ['omu', 'omul', 'om'], 'omul'),
      build('על השולחן', 'pe ___', ['masa', 'mese', 'masă'], 'masă'),
    ],
  },
]

/** The cards in teaching order: sounds first, then sentences and talk. */
export const foundationSources: readonly FoundationSource[] = [...soundCards, ...sentenceCards]

/** Without the brackets around what matters. `=` stays, because the voices need it. */
export const withoutBrackets = (text: string) => text.replace(/[[\]]/g, '')

/** What is said fast is another clip than the same words in full. */
export const foundationAudioPath = (target: string) => {
  const text = withoutBrackets(target)
  return `foundations/${textSlug(written(text))}${text.includes('=') ? '_fast' : ''}`
}

/** Every word and sentence that needs a clip, once. */
export const foundationAudioTexts: readonly string[] = [
  ...new Map(
    foundationSources
      .flatMap(({ explanationBlocks, drills }) => [
        ...explanationBlocks.flatMap(({ examples }) => examples.map(({ target }) => withoutBrackets(target))),
        ...drills.flatMap((drill) => (drill.type === 'sound_pick' ? [drill.word] : [])),
      ])
      .map((text) => [foundationAudioPath(text), text]),
  ).values(),
]
