import { DOUBLING } from '../sounds'
import { textSlug } from './audioPaths'
import { type FoundationSource, build, hear, said } from './foundationSourceTypes'
import { sentenceCards } from './foundationSourcesSentences'

const soundCards: readonly FoundationSource[] = [
  {
    id: 'lost-dagesh',
    trackId: 'letters_sounds',
    targetTrackLevel: 1,
    titleL1: 'למה האיטלקית שלנו נשמעת שטוחה',
    summaryL1: 'עיצור כפול נמשך בערך פי אחד וחצי עד שניים, והתנועה שלפניו לרוב מתקצרת קצת. בעברית זה היה פעם, ונעלם.',
    relatedTags: [
      'trap:doppie', 'sound:ll-pala', 'sound:tt-fato', 'sound:rr-caro', 'sound:nn-nono', 'sound:nn-cane', 'sound:tt-note',
      'sound:ss-casa', 'sound:tt-sete', 'sound:ll-polo', 'sound:nn-sono',
      'letter:ll', 'letter:tt', 'letter:rr', 'letter:nn', 'letter:ss', 'letter:pp', 'letter:mm',
    ],
    explanationBlocks: [
      {
        ruleL1: 'הדגש החזק בעברית היה פעם בדיוק זה: ״דִיבֵּר״ עם ב׳ ארוכה. היום אנחנו אומרים עיצור אחד, ולכן {palla} יוצאת לנו {pala}.',
        examples: [said('pa[l]a', 'את חפירה'), said('pa[ll]a', 'כדור')],
      },
      {
        ruleL1: 'הסימן הבטוח הוא העיצור: הוא נמשך. ב-{fato} ה-{t} חולפת מיד. ב-{fatto} יש לפניה רגע של שקט. לרוב גם התנועה שלפניו מתקצרת, אבל רק מעט.',
        examples: [said('fa[t]o', 'גורל'), said('fa[tt]o', 'עשוי, עובדה'), said('no[t]e', 'תווים, הערות'), said('no[tt]e', 'לילה')],
      },
      {
        ruleL1: 'חלקו את המילה לשניים, וסגרו את ההברה הראשונה: פַּל-לָה. אל תלחצו חזק יותר. רק חכו.',
        examples: [said('no[nn]o', 'סבא'), said('ca[ss]a', 'קופה'), said('ca[rr]o', 'עגלה')],
      },
    ],
    hebrewContrastL1: 'אתם כן עושים את זה בין מילים: ״עם מרים״, ״בת טובה״. קחו את העיצור הארוך הזה, והכניסו אותו לאמצע מילה.',
    drills: [
      hear('palla', ['pala', 'palla']),
      hear('nono', ['nono', 'nonno']),
      hear('cassa', ['casa', 'cassa']),
      build('סבא שלי', 'mio ___', ['nono', 'nonno', 'nnono'], 'nonno'),
      build('אני צמא: יש לי צמא', 'ho ___', ['sete', 'sette', 'sede'], 'sete'),
    ],
  },
  {
    id: 'seven-letter-pairs',
    trackId: 'letters_sounds',
    targetTrackLevel: 2,
    titleL1: 'שבעה צירופים שמפילים כל ישראלי',
    summaryL1: '{ch} היא ק׳. {gli} היא לְי. ועוד חמישה, כולם בלי חריגים.',
    relatedTags: ['trap:sound_spelling', 'sound:sc-pesce', 'letter:c-soft', 'letter:ch', 'letter:g-soft', 'letter:gh', 'letter:gli', 'letter:gn', 'letter:sc-soft', 'letter:sc-hard'],
    explanationBlocks: [
      {
        ruleL1: 'לפני {e} ו-{i}: {c} היא צ׳, {g} היא ג׳ עם גרש. {h} מבטלת את זה: {chi} היא קי, {ghi} היא גי.',
        examples: [said('[ci]nema', 'קולנוע'), said('[chi]ave', 'מפתח'), said('[ge]lato', 'גלידה'), said('spa[ghe]tti', 'ספגטי')],
      },
      {
        ruleL1: '{sc} לפני {e} ו-{i} היא שׁ׳. בכל מקום אחר היא סק.',
        examples: [said('pe[sce]', 'דג'), said('pe[sca]', 'אפרסק'), said('u[sci]re', 'לצאת'), said('[sca]rpa', 'נעל')],
      },
      {
        ruleL1: '{gli} ו-{gn}: ה-{g} נעלמת. נשארות לְי ו-נְי, והן תמיד ארוכות.',
        examples: [said('fami[gli]a', 'משפחה'), said('fi[gli]o', 'בן'), said('ba[gn]o', 'שירותים'), said('[gn]occhi', 'ניוקי')],
      },
    ],
    hebrewContrastL1: 'הטעות לא באה מעברית, אלא מאנגלית. מי שקורא {chiave} עם צ׳ קורא אנגלית. כאן {ch} היא פשוט ק׳.',
    drills: [
      hear('pesce', ['pesche', 'pesce']),
      hear('bagno', ['bagno', 'banco']),
      build('כתבו: קִיָאבֶה, מפתח', '___ave', ['ci', 'chi', 'qui'], 'chi'),
      build('כתבו: פִיל-לְיוֹ, בן', 'fi___o', ['li', 'gl', 'gli'], 'gli'),
      build('כתבו: סְקַרפָּה, נעל', '___arpa', ['sci', 'sc', 'sch'], 'sc'),
    ],
  },
  {
    id: 'moving-stress',
    trackId: 'letters_sounds',
    targetTrackLevel: 3,
    titleL1: 'הטעמה שלא כתובה',
    summaryL1: '80% לפני האחרונה, 18% עוד הברה אחורה, 2% בסוף. רק האחרונות מסומנות.',
    relatedTags: ['trap:stress', 'sound:stress-ancora', 'sound:stress-subito', 'sound:stress-leggere', 'sound:stress-capitano', 'letter:ending-ico', 'letter:ending-ere', 'letter:ending-ono', 'letter:stress-pairs', 'letter:a-grave', 'letter:e-grave'],
    explanationBlocks: [
      {
        ruleL1: 'ברירת המחדל: ההברה שלפני האחרונה. אם לא יודעים, זה הניחוש הנכון.',
        examples: [said('cappuc[ci]no', 'קפוצ׳ינו'), said('a[mi]co', 'חבר'), said('la[vo]ro', 'עבודה')],
      },
      {
        ruleL1: 'בערך אחת מחמש קופצת אחורה, והכתיב לא מגלה. לכן כל מילה כזאת מסומנת אצלנו בשכבת ״מה נשמע בפועל״.',
        examples: [said('te[le]fono', 'טלפון'), said('[ma]cchina', 'מכונית'), said('[sa]bato', 'שבת'), said('[scri]vere', 'לכתוב')],
      },
      {
        ruleL1: 'בסוף המילה? אז חייבים לכתוב סימן. {caffe} בלי סימן היא שגיאת כתיב.',
        examples: [said('caff[è]', 'קפה'), said('citt[à]', 'עיר'), said('luned[ì]', 'יום שני'), said('perch[é]', 'למה, כי')],
      },
      {
        ruleL1: 'יש זוגות עם אותו כתיב בדיוק. בדפוס אין סימן באמצע המילה. כאן הוא רק כדי ללמד.',
        examples: [said('anc[ó]ra', 'עוד'), said('[à]ncora', 'עוגן'), said('s[ù]bito', 'מיד'), said('sub[ì]to', 'שסבלו'), said('l[è]ggere', 'לקרוא'), said('legg[è]re', 'קלות'), said('pr[ì]ncipi', 'נסיכים'), said('princ[ì]pi', 'עקרונות')],
      },
    ],
    hebrewContrastL1: 'העברית אוהבת את הסוף: ״טלפוֹן״, ״מכונָה״. לכן יוצא לנו {telefonò}, וזה בכלל ״הוא התקשר״. באיטלקית כבדו את ההתחלה.',
    drills: [
      hear('telefono', ['telefono', 'telefonò']),
      hear('àncora', ['ancóra', 'àncora'], 'איפה ההטעמה?'),
      hear('leggère', ['leggère', 'lèggere'], 'איפה ההטעמה?'),
      build('קפה, כתיב נכון', 'un ___', ['caffe', 'caffè', 'càffe'], 'caffè'),
      build('יום שני, כתיב נכון', '___', ['lunedì', 'lùnedi', 'lunedi'], 'lunedì'),
    ],
  },
  {
    id: 'doubling-between-words',
    trackId: 'letters_sounds',
    targetTrackLevel: 4,
    titleL1: 'הכפלה בין מילים: רק לאוזן',
    summaryL1: 'ברומא {a casa} נשמע אַק-קָא-זָה. בצפון לא. לכם מספיק לזהות.',
    relatedTags: ['pattern:doubling-by-ear', 'letter:joined-doubling', 'letter:elision'],
    explanationBlocks: [
      {
        ruleL1: 'אחרי מילים קצרות כמו {a, è, va, fa, ho, tre} ואחרי מילים עם הטעמה בסוף, העיצור הבא נעשה ארוך. לא כותבים את זה.',
        examples: [said('a+[c]asa', 'הביתה, בבית'), said('è+[b]ello', 'זה יפה'), said('va+[b]ene', 'בסדר')],
      },
      {
        ruleL1: 'מי אומר? טוסקנה, רומא וכל הדרום, וגם קריינים. מילנו, טורינו וּוונציה כמעט לא. אף אחד לא יחשוב שטעיתם.',
        examples: [said('fa+[c]aldo', 'חם בחוץ'), said('ho+[f]ame', 'אני רעב'), said('tre+[c]affè', 'שלושה קפה')],
      },
      {
        ruleL1: 'לפעמים ההכפלה נכנסה לכתיב, ונשארה שם אצל כולם.',
        examples: [said('a[ll]a', 'אל ה'), said('va[bb]è', 'טוב, בסדר'), said('da[vv]ero', 'באמת')],
      },
    ],
    hebrewContrastL1: 'גם זה היה בעברית: ״מה זה״ נכתב פעם ״מַזֶּה״, עם דגש. אותו רעיון בדיוק.',
    drills: [
      build('נשמע ״אַק-קָא-זָה״', '___', ['la cassa', 'a casa', 'accasa'], 'a casa'),
      build('נשמע ״טְרֶק-קַפ-פֶה״', '___', ['tre caffè', 'tra caffè', 'trecaffè'], 'tre caffè'),
      build('איפה כמעט לא שומעים את זה?', 'a ___', ['Roma', 'Milano', 'Napoli'], 'Milano'),
      build('נשמע ״אֶבּ-בֶּל-לוֹ״', '___ bello', ['è', 'e il', 'ha'], 'è'),
      hear('la casa', ['la casa', 'la cassa']),
    ],
  },
]

/** The 13 cards in teaching order: sounds first, then sentences and talk. */
export const foundationSources: readonly FoundationSource[] = [...soundCards, ...sentenceCards]

/** Without the brackets around what matters. `+` stays, because the voices need it. */
export const withoutBrackets = (text: string) => text.replace(/[[\]]/g, '')

const isDoubled = (text: string) => text.includes(DOUBLING)

/** The same words with and without a doubled consonant are two clips. */
export const foundationAudioPath = (target: string) => {
  const text = withoutBrackets(target)
  return `foundations/${textSlug(text.replaceAll(DOUBLING, ' '))}${isDoubled(text) ? '_rs' : ''}`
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
