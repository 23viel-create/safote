import type { Dialect } from '../sounds'
import { textSlug } from './audioPaths'
import { type FoundationSource, build, example, hear, said } from './foundationSourceTypes'
import { sentenceCards } from './foundationSourcesSentences'

const soundCards: readonly FoundationSource[] = [
  {
    id: 'fast-speech',
    trackId: 'letters_sounds',
    targetTrackLevel: 1,
    titleL1: 'למה ספרדית נשמעת כל כך מהר',
    summaryL1: '7.82 הברות בשנייה, ושני חיבורים שמוחקים את הרווחים: {Sinalefa} ו-{Enlace}.',
    relatedTags: [],
    explanationBlocks: [
      {
        ruleL1: 'בדיבור רגיל יש בערך 7.82 הברות בשנייה, מהגבוהות בעולם. אבל כל הברה פשוטה וקצרה, אז לא נאמר יותר. האוזן מתרגלת לקצב, לא לומדת מילים חדשות.',
        examples: [example('Me llamo Ana y soy de aquí.', 'קוראים לי אנה ואני מכאן'), example('No sé dónde está.', 'אני לא יודע איפה זה')],
      },
      {
        ruleL1: '{Sinalefa}: תנועה פוגשת תנועה, והן נעשות הברה אחת. אם זו אותה תנועה, נשארת רק אחת.',
        examples: [said('v[a‿a‿e]star', 'הוא יהיה'), said('l[a‿a]miga', 'החברה'), said('d[e‿e]spaña', 'מספרד')],
      },
      {
        ruleL1: '{Enlace}: עיצור בסוף מילה קופץ לתנועה שאחריו. הוא פותח את המילה הבאה, וכאילו נולדה מילה חדשה.',
        examples: [said('lo[s‿a]migos', 'החברים'), said('u[n‿a]migo', 'חבר'), said('¿Qué‿está[s‿ha]ciendo?', 'מה אתה עושה?')],
      },
    ],
    hebrewContrastL1: 'בעברית יש עצירה קטנה לפני א׳ וע׳: ״הם אכלו״. בספרדית אין. נסו לומר את כל המשפט בנשימה אחת, בלי א׳ באמצע.',
    drills: [
      hear('los amigos', ['los amigos', 'lo sabemos']),
      hear('va a estar', ['va a estar', 'va a pasar']),
      hear('un amigo', ['una miga', 'un amigo']),
      build('״לוֹסַאמִיגוֹס״ הן שתי מילים', '___ amigos', ['lo', 'los', 'las'], 'los'),
      build('״בַּאסֶר״ הן שלוש מילים: הוא עומד לעשות', 'va ___ hacer', ['de', 'y', 'a'], 'a'),
    ],
  },
  {
    id: 'dialect-map',
    trackId: 'letters_sounds',
    targetTrackLevel: 2,
    titleL1: 'מפת הלהגים: מדברים באחד, מבינים שלושה',
    summaryL1: 'הפה ניטרלי מאמריקה הלטינית. האוזן מכירה גם את ארגנטינה ואת ספרד.',
    relatedTags: ['sound:region-ll', 'sound:region-s', 'sound:region-c', 'sound:region-vos', 'pattern:vos-forms', 'pattern:vosotros-forms'],
    explanationBlocks: [
      {
        ruleL1: 'מה שתגידו כאן יובן בכל מקום: {ll} כמו י׳, {c} ו-{z} כמו ס׳, ו-{tú}. לא צריך להחליף מבטא כשמחליפים מדינה.',
        examples: [said('ca[ll]e', 'רחוב'), said('gra[c]ias', 'תודה'), example('¿[Tienes] tiempo?', 'יש לך זמן?')],
      },
      {
        ruleL1: 'בואנוס איירס: {ll} ו-{y} הן שׁ׳, {tú} היא {vos}, ו-{s} לפני עיצור היא רק נשיפה. ישראלים רבים שומעים אותה ראשונה, במשפחה או בטיול.',
        examples: [said('ca[ll]e', 'רחוב', 'rioplatense'), said('e[s]tos perros', 'הכלבים האלה', 'rioplatense'), said('¿[Tenés] tiempo?', 'יש לך זמן?', 'rioplatense')],
      },
      {
        ruleL1: 'ספרד: {c} לפני {e} או {i}, וגם {z}, עם הלשון בין השיניים. לחבורה אומרים {vosotros}, וכל דבר שני הוא {vale}.',
        examples: [said('gra[c]ias', 'תודה', 'castilian'), said('[c]in[c]o [c]erve[z]as', 'חמש בירות', 'castilian'), said('¿[Tenéis] hambre?', 'אתם רעבים?', 'castilian')],
      },
    ],
    hebrewContrastL1: 'זה כמו לשמוע ח׳ ו-ע׳ תימניות: אתם מבינים בלי בעיה, ולא מתחילים לדבר כך. אותו דבר כאן.',
    drills: [
      build('בארגנטינה נשמע ״קַאשֶׁה״. מה כתוב?', '___', ['cache', 'calle', 'case'], 'calle'),
      build('בספרד נשמע ״ת׳ִינְקוֹ״. מה כתוב?', '___', ['tinco', 'sinco', 'cinco'], 'cinco'),
      build('שמעתם {¿tenés tiempo?}. איך תשאלו אתם?', '¿___ tiempo?', ['Tenéis', 'Tienes', 'Tenés'], 'Tienes'),
      build('שמעתם {¿tenéis hambre?}. באמריקה ישאלו חבורה', '¿___ hambre?', ['Tienen', 'Tienes', 'Tenés'], 'Tienen'),
      hear('¿Cómo te llamás?', ['¿Cómo te llamas?', '¿Cómo te llamás?'], 'rioplatense'),
    ],
  },
  {
    id: 'sounds-that-matter',
    trackId: 'letters_sounds',
    targetTrackLevel: 3,
    titleL1: 'הצלילים ששווה להשקיע בהם',
    summaryL1: '{r}/{rr}, חמש תנועות, וההטעמה. את {b}/{v} אפשר לשכוח.',
    relatedTags: [
      'sound:r-pero', 'sound:r-caro', 'sound:r-coro', 'sound:stress-hablo', 'sound:stress-compro',
      'sound:stress-papa', 'sound:p-b', 'sound:n-ny', 'trap:sound_spelling', 'trap:stress',
    ],
    explanationBlocks: [
      {
        ruleL1: '{r} היא הקשה אחת, {rr} כמה ברצף. כאן המשמעות תלויה בזה. ר׳ עברית תישמע זרה, אבל יבינו; הקשה אחת במקום כמה כבר מחליפה מילה.',
        examples: [said('pe[r]o', 'אבל'), said('pe[rr]o', 'כלב'), said('[r]ojo', 'אדום')],
      },
      {
        ruleL1: '{b} ו-{v} הן אותו צליל בדיוק. {baca}, גגון של רכב, ו-{vaca}, פרה, נשמעות זהות, גם לדוברי ספרדית. אין מה לתרגל, רק לא לומר {v} של אנגלית.',
        examples: [said('[b]aca', 'גגון'), said('[v]aca', 'פרה'), said('[v]i[v]o [b]ien', 'אני חי טוב')],
      },
      {
        ruleL1: 'ההטעמה לפי שני כללים. נגמר בתנועה, ב-{n} או ב-{s}? לפני האחרונה. נגמר בעיצור אחר? האחרונה. כל חריגה מסומנת, ולכן אפשר לקרוא נכון גם מילה שלא ראיתם.',
        examples: [said('[ha]blo', 'אני מדבר'), said('ha[bló]', 'היא דיברה'), said('ho[tel]', 'מלון'), said('te[lé]fono', 'טלפון')],
      },
      {
        ruleL1: 'חמש תנועות, והן לא זזות. הברה מוטעמת חזקה יותר, לא ארוכה יותר. בעברית מאריכים אותה כמעט פי שניים, וזה מה שמסגיר מבטא.',
        examples: [said('c[a]s[a]', 'בית'), said('[no]', 'לא'), said('p[a]p[á]', 'אבא')],
      },
    ],
    hebrewContrastL1: 'ח׳, צ׳ ותנועות נקיות כבר יש לכם. מה שחסר הוא קצה הלשון ל-{r}, ולא להתעכב על ההברה המוטעמת.',
    drills: [
      hear('perro', ['pero', 'perro']),
      hear('habló', ['habló', 'hablo']),
      { ...hear('vaca', ['paca', 'vaca']), options: ['paca', 'baca, vaca'], answer: 1 },
      build('קפה: ההטעמה בסוף, על תנועה', 'caf___', ['e', 'é', 'è'], 'é'),
      build('טלפון: ההטעמה על {le}', 'te___fono', ['le', 'lè', 'lé'], 'lé'),
    ],
  },
  {
    id: 'reading-in-chunks',
    trackId: 'letters_sounds',
    targetTrackLevel: 4,
    titleL1: 'המלכודת של כתיב קל',
    summaryL1: 'כל כך קל להקריא, שנשארים תקועים בהברות. איך עוברים לקרוא מילים, ואז צירופים.',
    relatedTags: [],
    explanationBlocks: [
      {
        ruleL1: 'אחרי שבוע אפשר להקריא כל טקסט בספרדית. ואז הרבה לומדים נעצרים על 45 עד 60 מילים בדקה, כי הם ממשיכים להרכיב כל מילה מהברות.',
        examples: [example('la universidad', 'האוניברסיטה'), example('el departamento', 'הדירה')],
      },
      {
        ruleL1: 'השלב הבא הוא מילה שלמה במבט אחד. לכן כאן יש החלטות מהירות: 1.5 שנייה לא מספיקות להרכבה, ומכריחות לזהות.',
        examples: [example('siempre', 'תמיד'), example('trabajo', 'עבודה'), example('mañana', 'מחר')],
      },
      {
        ruleL1: 'ואז צירוף שלם. עוצרים רק בין צירופים, לא בין מילים. כך מגיעים ל-110 עד 130 מילים, ובהמשך ל-170 ומעלה בקריאה בשקט.',
        examples: [said('[por la‿mañana]', 'בבוקר'), said('[tengo que‿ir]', 'אני צריך ללכת'), said('[en‿el trabajo]', 'בעבודה')],
      },
    ],
    hebrewContrastL1: 'בעברית אתם כבר קוראים ככה: אף אחד לא מצרף ״ש-ל-ו-ם״. זה לא כישרון, זה אלפי מפגשים עם אותה מילה.',
    drills: [
      build('חלקו לצירופים: אני צריך ללכת מחר', '___ mañana', ['tengo | que ir', 'tengo que ir', 'tengo que | ir'], 'tengo que ir'),
      build('בבוקר, צירוף אחד', '___', ['por mañana la', 'la mañana por', 'por la mañana'], 'por la mañana'),
      build('ליד הבית, צירוף אחד', '___', ['cerca de casa', 'cerca casa de', 'de cerca casa'], 'cerca de casa'),
      hear('en el trabajo', ['en el trabajo', 'el trabajo']),
      hear('por la mañana', ['para mañana', 'por la mañana']),
    ],
  },
]

/** The 13 cards in teaching order: sound and reading first, then sentences. */
export const foundationSources: readonly FoundationSource[] = [...soundCards, ...sentenceCards]

/** Without the brackets around what matters and the arcs between words. */
export const withoutMarks = (text: string) => text.replace(/[[\]]/g, '').replaceAll('‿', ' ')

/** The same word can be said by two regions, so the region is part of the name. */
export const foundationAudioPath = (target: string, dialect: Dialect = 'neutral_latam') => {
  const region = { neutral_latam: '', rioplatense: '_ar', castilian: '_es' }[dialect]
  return `foundations/${textSlug(withoutMarks(target))}${region}`
}

/** Every word and sentence that needs a clip, once. */
export const foundationAudioTexts: readonly { text: string; dialect?: Dialect }[] = [
  ...new Map(
    foundationSources
      .flatMap(({ explanationBlocks, drills }) => [
        ...explanationBlocks.flatMap(({ examples }) =>
          examples.map(({ target, dialect }) => ({ text: withoutMarks(target), dialect })),
        ),
        ...drills.flatMap((drill) =>
          drill.type === 'sound_pick' ? [{ text: drill.word, dialect: drill.dialect }] : [],
        ),
      ])
      .map((item) => [foundationAudioPath(item.text, item.dialect), item]),
  ).values(),
]
