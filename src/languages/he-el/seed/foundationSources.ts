import { JOINT } from '../sounds'
import { textSlug } from './audioPaths'
import { type FoundationSource, build, hear, said } from './foundationSourceTypes'
import { sentenceCards } from './foundationSourcesSentences'

const soundCards: readonly FoundationSource[] = [
  {
    id: 'lookalike-letters',
    trackId: 'letters_sounds',
    targetTrackLevel: 1,
    titleL1: 'שבע אותיות שמשקרות, וסימן אחד שלא',
    summaryL1: '{νερό} היא נֶרוֹ, לא וֶפּוֹ. שוכחים אנגלית לשבוע, והסימן מראה איפה להדגיש.',
    relatedTags: [
      'trap:letters', 'trap:stress', 'sound:stress-pote', 'sound:stress-nomos', 'sound:stress-geros', 'sound:stress-pino',
      'letter:eta', 'letter:nu', 'letter:rho', 'letter:chi', 'letter:beta', 'letter:upsilon', 'letter:xi', 'letter:psi', 'letter:omega',
      'letter:final-sigma', 'letter:tonos', 'letter:dialytika',
      'letter:alpha', 'letter:epsilon', 'letter:zeta', 'letter:iota', 'letter:kappa', 'letter:lambda', 'letter:mu', 'letter:omicron',
      'letter:pi', 'letter:sigma', 'letter:tau', 'letter:phi',
    ],
    explanationBlocks: [
      {
        ruleL1: 'שבע נראות לטיניות ונשמעות אחרת: {Η} אי, {Ν} נ׳, {Ρ} ר׳, {Χ} ח׳, {Β} ו׳, {Υ} אי, {Γ} ר׳ גרונית. הכי מסוכנת: {ν} הקטנה. היא נ׳, לא {v}.',
        examples: [said('[ν]ερό', 'מים'), said('ώ[ρ]α', 'שעה'), said('[β]ράδυ', 'ערב'), said('έ[χ]ω', 'יש לי')],
      },
      {
        ruleL1: 'על כל מילה של שתי הברות ויותר יש סימן אחד, הטונוס. הוא אומר איפה לדבר חזק, ולפעמים הוא כל ההבדל.',
        examples: [said('π[ό]τε', 'מתי'), said('ποτ[έ]', 'אף פעם'), said('ν[ό]μος', 'חוק'), said('νομ[ό]ς', 'מחוז')],
      },
      {
        ruleL1: 'שתי נקודות אומרות ״אל תחברו״: {αι} היא אֶ, {αϊ} היא אַי.',
        examples: [said('μ[αϊ]μού', 'קוף'), said('π[αι]δί', 'ילד')],
      },
      {
        ruleL1: 'ויש רק חמש תנועות, נקיות וקצרות, כמו בעברית. גם בהברה חלשה אַ נשארת אַ.',
        examples: [said('καλημέρα', 'בוקר טוב'), said('θάλασσα', 'ים')],
      },
    ],
    hebrewContrastL1: 'שי״ן ושׂי״ן, בּי״ת ובי״ת: אתם כבר רגילים שסימן קטן משנה הכול. והטונוס פשוט יותר מניקוד: סימן אחד למילה.',
    drills: [
      hear('πότε', ['πότε', 'ποτέ'], 'איפה ההדגשה?'),
      hear('νομός', ['νόμος', 'νομός'], 'איפה ההדגשה?'),
      hear('πεινώ', ['πίνω', 'πεινώ']),
      build('מים', 'το ___', ['νερό', 'βερό', 'νεπό'], 'νερό'),
      build('מתי אתה הולך?', '___ φεύγεις;', ['Ποτέ', 'Πότε', 'Ποτε'], 'Πότε'),
    ],
  },
  {
    id: 'between-the-teeth',
    trackId: 'letters_sounds',
    targetTrackLevel: 2,
    titleL1: 'הלשון בין השיניים: {θ} ו-{δ}',
    summaryL1: 'שני צלילים שאין בעברית, ומספיק מראה כדי ללמוד אותם.',
    relatedTags: ['sound:th-t', 'sound:th-ts', 'sound:d-nt-deka', 'sound:d-nt-dino', 'letter:theta', 'letter:delta'],
    explanationBlocks: [
      {
        ruleL1: '{θ}: קצה הלשון בין השיניים, ונושפים. כמו {think}. מי שאומר ס׳ או ט׳ אומר מילה אחרת.',
        examples: [said('[θ]έλω', 'אני רוצה'), said('[τ]έλος', 'סוף'), said('[θ]άλασσα', 'ים')],
      },
      {
        ruleL1: '{δ}: אותו מקום, עם קול. כמו {this}. הצליל נמשך, לא נוקש.',
        examples: [said('[δ]έκα', 'עשר'), said('ε[δ]ώ', 'פה'), said('παι[δ]ί', 'ילד')],
      },
      {
        ruleL1: 'ד׳ רגילה כותבים {ντ}. לכן {δίνω} ו-{ντύνω} הן שתי מילים שונות.',
        examples: [said('[δ]ίνω', 'אני נותן'), said('[ντ]ύνω', 'אני מלביש')],
      },
    ],
    hebrewContrastL1: 'תלמידי חכמים תימנים אומרים עד היום ת׳ רפה וד׳ רפה בדיוק כך: {θ} ו-{δ}. הצלילים האלה היו פעם שלנו.',
    drills: [
      hear('θέλω', ['θέλω', 'τέλος']),
      hear('δίνω', ['δίνω', 'ντύνω']),
      hear('ντέρμπι', ['δέκα', 'ντέρμπι']),
      build('אני רוצה', '___', ['τέλω', 'θέλω', 'σέλω'], 'θέλω'),
      build('עשר', '___', ['δέκα', 'ντέκα', 'θέκα'], 'δέκα'),
    ],
  },
  {
    id: 'your-own-resh',
    trackId: 'letters_sounds',
    targetTrackLevel: 3,
    titleL1: 'הר׳ העברית שלכם היא {γ}',
    summaryL1: '{γάλα} מתחיל בר׳ שלכם, מהגרון. {ρ} היא נקישה של הלשון. ו-{π, τ, κ} בלי נשיפה.',
    relatedTags: ['trap:sound', 'sound:g-r', 'sound:y-r', 'sound:hy-h', 'letter:gamma'],
    explanationBlocks: [
      {
        ruleL1: 'אמרו ״רע״ בעברית, רך ובלי רטט. זו {γ} לפני אַ, אוֹ ואוּ. יוונים ישמעו אתכם אומרים אותה מצוין.',
        examples: [said('[γ]άλα', 'חלב'), said('[γ]άτα', 'חתול'), said('ε[γ]ώ', 'אני')],
      },
      {
        ruleL1: 'ולכן אסור להשתמש בה במקום {ρ}! {ρ} היא נקישה אחת של קצה הלשון מאחורי השיניים, כמו בספרדית.',
        examples: [said('νε[ρ]ό', 'מים'), said('ώ[ρ]α', 'שעה'), said('[ρ]άτσα', 'גזע')],
      },
      {
        ruleL1: 'לפני אֶ ואִי הכול מתרכך: {γ} נהיית י׳, ו-{χ} נהיית ח׳ עם חיוך.',
        examples: [said('[γ]έρος', 'זקן'), said('[γ]υναίκα', 'אישה'), said('[χ]έρι', 'יד'), said('[χ]αρά', 'שמחה')],
      },
      {
        ruleL1: '{π, τ, κ} יבשות: היד מול הפה לא מרגישה רוח. בעברית אנחנו נושפים קצת, וביוונית פחות.',
        examples: [said('[π]όρτα', 'דלת'), said('[τ]ώρα', 'עכשיו'), said('[κ]αφές', 'קפה')],
      },
    ],
    hebrewContrastL1: 'אם אומרים {νερό} עם ר׳ עברית, יוצא {νεγό}, מילה שאין. הר׳ שלכם טובה מאוד, רק לאות אחרת.',
    drills: [
      hear('γάτα', ['γάτα', 'ράτσα']),
      hear('ρέμα', ['γέρος', 'ρέμα']),
      hear('χαρά', ['χέρι', 'χαρά']),
      build('איפה הר׳ העברית?', '___', ['ώρα', 'γάλα', 'νερό'], 'γάλα'),
      build('איפה {γ} היא י׳?', '___', ['γυναίκα', 'γάτα', 'εγώ'], 'γυναίκα'),
    ],
  },
  {
    id: 'two-letters-one-sound',
    trackId: 'letters_sounds',
    targetTrackLevel: 4,
    titleL1: 'שתי אותיות, צליל אחד, ו״אַבְטָחָה״',
    summaryL1: '{μπ} בּ׳, {ντ} ד׳, {γκ} ג׳. ו-{αυ} מתנהגת כמו הב׳ ב״אַבְטָחָה״.',
    relatedTags: [
      'sound:v-b', 'sound:av-af', 'sound:ev-ef',
      'letter:mp', 'letter:nt', 'letter:gk', 'letter:au', 'letter:eu', 'letter:ts-tz', 'letter:ou', 'letter:ai', 'letter:ei-oi',
    ],
    explanationBlocks: [
      {
        ruleL1: '{β, δ, γ} הן רפות, ולכן לדגושות צריך שתי אותיות: {μπ}, {ντ}, {γκ}. באמצע מילה אפשר לשמוע לפניהן מ׳ או נ׳ קלה.',
        examples: [said('[μπ]ίρα', 'בירה'), said('[ντ]ομάτα', 'עגבנייה'), said('[γκ]αράζ', 'מוסך'), said('πέ[ντ]ε', 'חמש')],
      },
      {
        ruleL1: '{αυ} ו-{ευ} לפני תנועה או עיצור קולי: אַו, אֶו, עם ו׳ עיצורית.',
        examples: [said('[αύ]ριο', 'מחר'), said('[ευ]ρώ', 'אירו'), said('δουλ[εύ]ω', 'אני עובד')],
      },
      {
        ruleL1: 'לפני עיצור בלי קול הן אַפ, אֶפ. כמו ב״אַבְטָחָה״: כותבים ב׳ ואומרים פ׳, כי הט׳ מכבה אותה.',
        examples: [said('[αυ]τός', 'הוא'), said('[ευ]χαριστώ', 'תודה'), said('[αυ]τοκίνητο', 'מכונית')],
      },
      {
        ruleL1: '{ου} אוּ, {αι} אֶ, {ει} ו-{οι} אִי, {τσ} צ, {τζ} דז. אין יוצאים מן הכלל.',
        examples: [said('μ[ου]σική', 'מוזיקה'), said('κ[αι]', 'ו־'), said('[τσ]άι', 'תה'), said('[τζ]άμι', 'זכוכית')],
      },
    ],
    hebrewContrastL1: 'בעברית דגש אחד הופך ב׳ לבּ׳. ביוונית כותבים שתי אותיות. הרעיון אותו רעיון: צליל רך וצליל קשה.',
    drills: [
      hear('αυτός', ['αύριο', 'αυτός']),
      hear('ευρώ', ['ευρώ', 'ευχαριστώ']),
      hear('μπάζω', ['βάζω', 'μπάζω']),
      build('בירה', '___', ['βίρα', 'μπίρα', 'πίρα'], 'μπίρα'),
      build('איפה שומעים פ׳?', '___', ['αύριο', 'αυγό', 'αυτός'], 'αυτός'),
    ],
  },
  {
    id: 'easy-to-read',
    trackId: 'letters_sounds',
    targetTrackLevel: 6,
    titleL1: 'קל לקרוא, קשה לכתוב',
    summaryL1: 'כמעט כל מילה נקראת בדיוק כפי שהיא כתובה. אבל את ״אִי״ כותבים בחמש דרכים, ואת זה דוחים לסוף.',
    relatedTags: [
      'trap:iotacism', 'letter:end-i', 'letter:end-h', 'letter:end-u', 'letter:end-ei', 'letter:end-oi', 'letter:end-w', 'letter:end-o', 'letter:end-ai',
    ],
    explanationBlocks: [
      {
        ruleL1: 'מהאות לצליל: כמעט בלי הפתעות. אחרי שבועיים תקראו בקול גם מילה שלא הכרתם.',
        examples: [said('φαρμακείο', 'בית מרקחת'), said('λεωφορείο', 'אוטובוס')],
      },
      {
        ruleL1: 'מהצליל לאות: {ι, η, υ, ει, οι} נשמעות אותו דבר, וגם {ο} ו-{ω}. גם יוונים טועים בזה.',
        examples: [said('σπίτ[ι]', 'בית'), said('πόλ[η]', 'עיר'), said('βράδ[υ]', 'ערב'), said('γράφ[ει]', 'הוא כותב'), said('φίλ[οι]', 'חברים')],
      },
      {
        ruleL1: 'הדקדוק עוזר: {η} עם {-η}, {το} עם {-ι}, {οι} עם {-οι}, הוא והיא עם {-ει}, אני עם {-ω}.',
        examples: [said('η φίλ[η]', 'החברה'), said('οι φίλ[οι]', 'החברים'), said('θέλ[ω]', 'אני רוצה')],
      },
    ],
    hebrewContrastL1: 'בעברית ט׳ ו-ת׳, כ׳ ו-ק׳, א׳ ו-ע׳ נשמעות אותו דבר, ולמדתם לכתוב אותן לאט, מתוך היכרות. גם כאן. עד שלב 12 לא מתאמצים.',
    drills: [
      build('העיר', 'η ___', ['πόλι', 'πόλη', 'πόλει'], 'πόλη'),
      build('הבית', 'το ___', ['σπίτι', 'σπίτη', 'σπίτει'], 'σπίτι'),
      build('החברים', 'οι ___', ['φίλη', 'φίλει', 'φίλοι'], 'φίλοι'),
      build('הוא כותב', 'αυτός ___', ['γράφει', 'γράφη', 'γράφοι'], 'γράφει'),
      build('אני רוצה', 'εγώ ___', ['θέλο', 'θέλω', 'θέλου'], 'θέλω'),
    ],
  },
]

/** The 13 cards in teaching order: sounds first, then sentences and talk. */
export const foundationSources: readonly FoundationSource[] = [...soundCards, ...sentenceCards]

/** Without the brackets around what matters. `+` stays, because the voices need it. */
export const withoutBrackets = (text: string) => text.replace(/[[\]]/g, '')

/** The same words with and without a voiced joint are two clips. */
export const foundationAudioPath = (target: string) => {
  const text = withoutBrackets(target)
  return `foundations/${textSlug(text.replaceAll(JOINT, ' '))}${text.includes(JOINT) ? '_joined' : ''}`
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
