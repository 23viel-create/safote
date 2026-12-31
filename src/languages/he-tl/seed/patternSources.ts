import { type ExchangeSource, type PatternSource, drill, imitate } from './patternSourceTypes'
import { advancedPatterns } from './patternSourcesAdvanced'

/** Talk of the day, and the polite ways around a "no". */
export const exchangeSources: readonly ExchangeSource[] = [
  {
    id: 'call-kumain-na',
    call: 'Magandang umaga po, Ate! Kumain na po ba kayo?', callL1: 'בוקר טוב! כבר אכלת?',
    reply: 'Opo, tapos na po. Kayo po?', replyL1: 'כן, כבר סיימתי. ואת?',
    noteL1: '״כבר אכלת?״ היא ברכה, כמו ״מה נשמע״. לא מתחייבים לכלום. מי שאומרים לו {po} מקבל גם {kayo}, ״אתם״, ולא {ka}.',
  },
  {
    id: 'call-magkano',
    call: 'Magkano po ito?', callL1: 'כמה זה עולה?',
    reply: 'Singkuwenta pesos lang po.', replyL1: 'רק חמישים פסו',
    noteL1: 'גם המוכר אומר {po} ללקוח. מחירים נאמרים בדרך כלל במספרים מספרדית.',
  },
  {
    id: 'call-saan-ka',
    call: 'Saan ka pupunta?', callL1: 'לאן אתה הולך?',
    reply: 'Diyan lang po.', replyL1: 'סתם, לשם',
    noteL1: 'זו ברכה ולא חקירה. ״סתם, לשם״ היא תשובה מלאה, ואיש לא יחכה לפרטים.',
  },
  {
    id: 'call-anong-oras',
    call: 'Anong oras na?', callL1: 'מה השעה?',
    reply: 'Alas-otso y medya na.', replyL1: 'כבר שמונה וחצי',
    noteL1: 'שעות נאמרות בספרדית, עם {alas-}. {na} אומר ״כבר״, והוא שם גם בשאלה וגם בתשובה.',
  },
  {
    id: 'call-tubig',
    call: 'Pakibigyan naman po ako ng tubig.', callL1: 'אפשר לתת לי מים, בבקשה?',
    reply: 'Sige po, sandali lang.', replyL1: 'בטח, רק רגע',
    noteL1: '{paki-} על הפועל הוא ה״בבקשה״. {naman} מרכך עוד קצת. ״תן לי מים״ בלי שניהם נשמע כמו פקודה.',
  },
  {
    id: 'call-tingnan-natin',
    tier: 2,
    call: 'Sasama ka ba sa amin bukas?', callL1: 'בא איתנו מחר?',
    reply: 'Tingnan natin. Susubukan ko.', replyL1: 'נראה. אשתדל',
    noteL1: 'לעיתים קרובות זה ״לא״ מנומס. מי שישאל ״אז כן או לא?״ יביך את שני הצדדים.',
  },
  {
    id: 'call-pasalubong',
    tier: 2,
    call: 'Kumusta po ang biyahe ninyo?', callL1: 'איך הייתה הנסיעה?',
    reply: 'Mabuti naman po. May pasalubong ako para sa inyo.', replyL1: 'טוב, תודה. הבאתי לכם משהו קטן',
    noteL1: '{pasalubong} הוא משהו קטן שמביאים כשחוזרים, גם מנסיעה קצרה. {naman} כאן אומר: הכול בסדר.',
  },
  {
    id: 'call-iba-po',
    tier: 3,
    call: 'Ito na po ang order ninyo.', callL1: 'הנה ההזמנה שלכם',
    reply: 'Pasensya na po, parang iba po yata.', replyL1: 'סליחה, נראה לי שאולי זה משהו אחר',
    noteL1: 'כך מתקנים טעות בלי להאשים: התנצלות, ״כאילו״ ו״אולי״. ״זה לא מה שהזמנתי״ מבייש את מי שמולך.',
  },
  {
    id: 'call-mahirap-po',
    tier: 3,
    call: 'Puwede ka bang magtrabaho sa Linggo?', callL1: 'את יכולה לעבוד ביום ראשון?',
    reply: 'Pasensya na po, medyo mahirap po kasi.', replyL1: 'סליחה, זה קצת קשה, כי...',
    noteL1: 'המשפט נגמר ב-{kasi}, ״כי״, והסיבה נשארת באוויר. זה ״לא״ ברור, ולא הזמנה לשכנע.',
  },
  {
    id: 'call-na-check',
    tier: 3,
    call: 'Na-check mo na po ba ang email?', callL1: 'כבר בדקת את המייל?',
    reply: 'Opo, na-check ko na po kanina.', replyL1: 'כן, כבר בדקתי קודם',
    noteL1: 'פועל אנגלי בתוך תבנית פיליפינית: {na-} אומר שזה נעשה, ומי שעשה הוא {mo} או {ko}.',
  },
  {
    id: 'call-message-mo',
    tier: 3,
    call: 'I-message mo ako later, ha?', callL1: 'תכתוב לי אחר כך, טוב?',
    reply: 'Sige, mag-chat tayo mamaya.', replyL1: 'סבבה, נתכתב אחר כך',
    noteL1: '{i-} שם במרכז את מי שמקבל, ולכן {ako}. {ha?} בסוף הוא ״טוב?״, בקשה לאישור ולא צחוק.',
  },
]

const firstPatterns: readonly PatternSource[] = [
  {
    id: 'po-everywhere',
    frame: '[Salamat] po.',
    contrastTipL1: '{po} בא מיד אחרי המילה הראשונה שנושאת משמעות. ״כן״ למבוגר או לזר הוא {opo}, לא {oo}. גם ״תודה״ בלי {po} נשמעת קרה.',
    intro: { chunks: ['Salamat', 'po.'], slotIndices: [0], meaningL1: 'תודה (בנימוס)' },
    drills: [
      drill('תודה, לשכנה מבוגרת', 'Salamat ___.', ['po', 'ka', 'oo'], 'po'),
      drill('כן, לסבא', '___, Lolo.', ['Oo', 'Opo', 'Ka'], 'Opo'),
      drill('סליחה, לזר ברחוב', 'Pasensya na ___.', ['oo', 'mo', 'po'], 'po'),
      drill('מה שלומך, סבתא?', 'Kumusta po ___, Lola?', ['ka', 'kayo', 'mo'], 'kayo'),
      drill('כן, לחבר בן גילך', '___, sige.', ['Oo', 'Opo', 'Po'], 'Oo'),
    ],
    imitations: [
      imitate('Salamat po, Tita.', 'למי מדברים?', ['למישהי מבוגרת', 'לילד']),
      imitate('Pasensya na po, sandali lang.', 'מה מבקשים?', ['לשלם', 'לחכות רגע'], 1),
    ],
  },
  {
    id: 'comment-first',
    frame: '[Masarap] ang [kape].',
    contrastTipL1: 'קודם מה שיש לומר, ורק אחר כך על מה: ״טעים הקפה״. אין מילה ל״הוא״ או ״היא״ באמצע, בדיוק כמו בעברית.',
    intro: { chunks: ['Masarap', 'ang kape.'], slotIndices: [0], meaningL1: 'הקפה טעים' },
    drills: [
      drill('הבית גדול', '___ ang bahay.', ['Malaki', 'Bahay', 'Ang'], 'Malaki'),
      drill('המים קרים', 'Malamig ___.', ['tubig ang', 'ang tubig', 'tubig'], 'ang tubig'),
      drill('הוא עייף', '___.', ['Siya pagod', 'Pagod ang', 'Pagod siya'], 'Pagod siya'),
      drill('אני מורה', '___ ako.', ['Ang guro', 'Guro', 'Sa guro'], 'Guro'),
      drill('הדג יקר', '___ ang isda.', ['Mahal', 'Mura', 'Isda'], 'Mahal'),
    ],
    imitations: [
      imitate('Mainit ang kape.', 'מה יודעים על הקפה?', ['הוא חם', 'הוא קר']),
      imitate('Mabait ang kapitbahay ko.', 'איך השכן?', ['רועש', 'נחמד'], 1),
    ],
  },
  {
    id: 'linker-na-ng',
    frame: '[magandang] umaga · [masarap] na kape',
    contrastTipL1: 'תואר ושם עצם מחוברים תמיד. אחרי תנועה נדבק {-ng}, אחרי {n} נדבק {-g}, ואחרי כל עיצור אחר באה המילה {na}. בעברית אין דבק כזה, ולכן שוכחים אותו.',
    intro: { chunks: ['masarap', 'na', 'kape'], slotIndices: [1], meaningL1: 'קפה טעים' },
    drills: [
      drill('בוקר טוב', '___ umaga', ['Maganda', 'Magandang', 'Maganda na'], 'Magandang'),
      drill('אוכל טעים', 'masarap ___ pagkain', ['ng', 'na', 'ang'], 'na'),
      drill('ילד טוב', '___ bata', ['mabait na', 'mabaitng', 'mabait'], 'mabait na'),
      drill('בית גדול', '___ bahay', ['malaki', 'malaki na', 'malaking'], 'malaking'),
      drill('ארבעה ילדים', '___ bata', ['apatng', 'apat na', 'apat'], 'apat na'),
    ],
    imitations: [
      imitate('Mainit na tubig po.', 'מה מבקשים?', ['מים חמים', 'מים קרים']),
      imitate('Isang malaking bahay ito.', 'מה זה?', ['רחוב ארוך', 'בית גדול'], 1),
    ],
  },
  {
    id: 'linker-flip',
    frame: '[magandang umaga] ↔ [umagang maganda]',
    contrastTipL1: 'אפשר להפוך את הסדר, והמשמעות נשארת. הדבק נשאר באמצע, וצורתו נקבעת לפי המילה הראשונה: {masarap na pagkain}, {pagkaing masarap}.',
    intro: { chunks: ['pagkaing', 'masarap'], slotIndices: [0], meaningL1: 'אוכל טעים' },
    drills: [
      drill('בית גדול', '___ malaki', ['bahay', 'bahay na', 'bahayng'], 'bahay na'),
      drill('אוכל טעים', '___ masarap', ['pagkaing', 'pagkain', 'pagkain na'], 'pagkaing'),
      drill('ילד קטן', '___ maliit', ['bata', 'bata na', 'batang'], 'batang'),
      drill('מים קרים', '___ malamig', ['tubigng', 'tubig na', 'tubig'], 'tubig na'),
      drill('שמלה יפה', '___ damit', ['magandang', 'maganda', 'maganda na'], 'magandang'),
    ],
    imitations: [
      imitate('Gusto ko ng pagkaing masarap.', 'מה הוא רוצה?', ['אוכל טעים', 'אוכל זול']),
      imitate('May batang maliit sa labas.', 'מי בחוץ?', ['כלב גדול', 'ילד קטן'], 1),
    ],
  },
  {
    id: 'prices',
    frame: '[Singkuwenta] pesos ang [isang kilo].',
    contrastTipL1: 'שתי סדרות מספרים: בשוק ובשעון ספרדית ({bente}, {singkuwenta}), ולספירת דברים טגלוג ({dalawa}, {lima}). אחרי מספר בטגלוג בא דבק: {dalawang kilo}, {apat na kilo}.',
    intro: { chunks: ['Bente pesos', 'ang isang kilo.'], slotIndices: [0], meaningL1: 'עשרים פסו לקילו' },
    drills: [
      drill('20 פסו', '___ pesos', ['Bente', 'Singkuwenta', 'Otso'], 'Bente'),
      drill('50 פסו', '___ pesos', ['Bente', 'Kuwarenta', 'Singkuwenta'], 'Singkuwenta'),
      drill('שני קילו', '___ kilo', ['dalawa', 'dalawang', 'dos na'], 'dalawang'),
      drill('100 פסו', '___ pesos', ['Sandaan', 'Sampu', 'Sanlibo'], 'Sandaan'),
      drill('כמה עולה האורז?', '___ po ang bigas?', ['Ilan', 'Ano', 'Magkano'], 'Magkano'),
    ],
    imitations: [
      imitate('Kuwarenta pesos ang isang kilo ng mangga.', 'כמה עולה קילו מנגו?', ['40 פסו', '14 פסו']),
      imitate('Sandaan po ang dalawang kilo.', 'כמה עולים שני קילו?', ['200 פסו', '100 פסו'], 1),
    ],
  },
  {
    id: 'telling-time',
    frame: 'Alas-[otso] [y medya] na.',
    contrastTipL1: '{alas-} ואחריו מספר ספרדי. רק לאחת אומרים {ala-una}. חצי הוא {y medya}, וחלק היום בא עם {ng}: {alas-otso ng umaga}.',
    intro: { chunks: ['Alas-otso', 'ng umaga', 'na.'], slotIndices: [0, 1], meaningL1: 'כבר שמונה בבוקר' },
    drills: [
      drill('שמונה', '___ na.', ['Alas-otso', 'Alas-walo', 'Walo'], 'Alas-otso'),
      drill('אחת', '___ na.', ['Alas-uno', 'Alas-isa', 'Ala-una'], 'Ala-una'),
      drill('שלוש וחצי', 'Alas-tres ___ na.', ['kalahati', 'y medya', 'medyo'], 'y medya'),
      drill('שבע בערב', 'Alas-siyete ___', ['ng gabi', 'ng umaga', 'sa gabi'], 'ng gabi'),
      drill('בשעה שש', '___ alas-sais', ['ng', 'ang', 'nang'], 'nang'),
    ],
    imitations: [
      imitate('Alas-tres y medya na ng hapon.', 'מה השעה?', ['15:30', '13:30']),
      imitate('Gumising ako nang alas-sais ng umaga.', 'מתי קמתי?', ['בשבע בבוקר', 'בשש בבוקר'], 1),
    ],
  },
  {
    id: 'may-and-wala',
    frame: '[May] tubig. / [Walang] tubig.',
    contrastTipL1: '״יש״ הוא {may}, ״אין״ הוא {wala}. בדיוק כמו בעברית, אין פועל ״להיות בעל״: {may payong ako}, ״יש לי מטרייה״.',
    intro: { chunks: ['May', 'payong', 'ako.'], slotIndices: [0], meaningL1: 'יש לי מטרייה' },
    drills: [
      drill('יש לי מים', '___ tubig ako.', ['May', 'Wala', 'Ang'], 'May'),
      drill('אין מים', '___ tubig.', ['Wala', 'Walang', 'Hindi'], 'Walang'),
      drill('יש לך כסף?', 'May pera ___?', ['mo ba', 'ka ba', 'ba ka'], 'ka ba'),
      drill('אין לי זמן', '___ oras.', ['Hindi ako', 'Walang ako', 'Wala akong'], 'Wala akong'),
      drill('עוד לא הגעתי (בנימוס)', 'Wala ___ ako.', ['pa po', 'po pa', 'na po'], 'pa po'),
    ],
    imitations: [
      imitate('May trabaho ako bukas.', 'מה יש לי מחר?', ['עבודה', 'יום חופשי']),
      imitate('Walang tao sa bahay.', 'מי בבית?', ['כולם', 'אף אחד'], 1),
    ],
  },
  {
    id: 'mag-three-times',
    frame: '[Nagluto] · [Nagluluto] · [Magluluto] si Ate.',
    contrastTipL1: 'השורש {luto} נשאר, והתבנית מסביבו זזה, כמו בניין. {nag-} כבר התחיל, {mag-} עוד לא. הברה כפולה אומרת שזה לא נגמר.',
    intro: { chunks: ['Nagluluto', 'si Ate.'], slotIndices: [0], meaningL1: 'אחותי הגדולה מבשלת עכשיו' },
    drills: [
      drill('היא בישלה', '___ siya.', ['Nagluto', 'Nagluluto', 'Magluluto'], 'Nagluto'),
      drill('היא מבשלת עכשיו', '___ siya ngayon.', ['Nagluto', 'Nagluluto', 'Magluto'], 'Nagluluto'),
      drill('היא תבשל מחר', '___ siya bukas.', ['Nagluluto', 'Nagluto', 'Magluluto'], 'Magluluto'),
      drill('אני עובד עכשיו', '___ ako ngayon.', ['Nagtatrabaho', 'Magtatrabaho', 'Trabaho'], 'Nagtatrabaho'),
      drill('אני אשלם', 'Ako ang ___.', ['nagbayad', 'magbabayad', 'nagbabayad'], 'magbabayad'),
    ],
    imitations: [
      imitate('Naglaba ako kahapon.', 'מתי כיבסתי?', ['אתמול', 'מחר']),
      imitate('Magtatrabaho siya sa Sabado.', 'מתי הוא עובד?', ['עבד בשבת שעברה', 'יעבוד בשבת'], 1),
    ],
  },
  {
    id: 'na-ba',
    frame: '[Kumain] ka [na] ba?',
    contrastTipL1: 'המילים הקטנות עומדות תמיד במקום השני, אחרי המילה הראשונה. {ka} קודם, אחר כך {na} ״כבר״ או {pa} ״עוד״, ובסוף {ba} של שאלה.',
    intro: { chunks: ['Kumain', 'ka', 'na', 'ba?'], slotIndices: [1, 2], meaningL1: 'כבר אכלת?' },
    drills: [
      drill('כבר אכלת? (לחבר)', 'Kumain ___?', ['ba na ka', 'ka na ba', 'na ka ba'], 'ka na ba'),
      drill('כבר אכלת? (לסבתא)', 'Kumain ___ kayo?', ['po na ba', 'ba na po', 'na po ba'], 'na po ba'),
      drill('עוד לא אכלתי', 'Hindi ___ kumakain.', ['pa ako', 'ako pa', 'na ako'], 'pa ako'),
      drill('אתה עייף?', 'Pagod ___?', ['ba ka', 'ka ba', 'mo ba'], 'ka ba'),
      drill('הוא כבר בבית', 'Nasa bahay ___ siya.', ['pa', 'ba', 'na'], 'na'),
    ],
    imitations: [
      imitate('Hindi pa ako kumakain.', 'אכלתי?', ['עוד לא', 'כבר כן']),
      imitate('Tapos ka na ba?', 'מה שואלים?', ['אם אתה רוצה עוד', 'אם כבר סיימת'], 1),
    ],
  },
]

export const patternSources: readonly PatternSource[] = [...firstPatterns, ...advancedPatterns]

/** Greeting, thanking and paying are of use on the first day. What was done comes before who did it. */
export const teachingOrder: readonly string[] = [
  'po-everywhere', 'call-kumain-na', 'comment-first', 'call-magkano', 'prices', 'call-saan-ka',
  'linker-na-ng', 'telling-time', 'call-anong-oras', 'may-and-wala', 'call-tubig', 'na-ba',
  'linker-flip', 'mag-three-times',
  'thing-first', 'in-three-times', 'who-did-it', 'actor-first', 'um-three-times', 'ko-and-ako',
  'tayo-or-kami', 'kita', 'ng-or-nang', 'call-tingnan-natin', 'call-pasalubong',
  'small-word-chain', 'feeling-words', 'taglish-verbs', 'given-thing', 'place-in-focus',
  'soft-requests', 'maybe-not-sure', 'call-iba-po', 'call-mahirap-po', 'call-na-check',
  'call-message-mo',
]

export const patternIntroPath = (id: string) => `patterns/${id}_intro`
export const patternImitationPath = (id: string, index: number) => `patterns/${id}_eit-${index + 1}`
export const callPath = (id: string) => `patterns/${id}_call`
export const replyPath = (id: string) => `patterns/${id}_reply`
