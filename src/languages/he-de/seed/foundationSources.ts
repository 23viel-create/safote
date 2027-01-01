import type { Dialect } from '../sounds'
import { textSlug } from './audioPaths'
import { type FoundationSource, build, hear, said } from './foundationSourceTypes'
import { sentenceCards } from './foundationSourcesSentences'

const soundCards: readonly FoundationSource[] = [
  {
    id: 'one-mouth-three-ears',
    trackId: 'letters_sounds',
    targetTrackLevel: 1,
    titleL1: 'גרמנית אחת לדבר, כמה גרמניות לשמוע',
    summaryL1: 'הפה לומד גרמנית מדוברת וברורה. האוזן לומדת גם את הרחוב, את וינה ואת ציריך.',
    relatedTags: [
      'sound:region-zwanzig', 'sound:region-guten-tag', 'sound:region-grueezi', 'sound:region-potatoes', 'sound:region-velo',
      'sound:street-willste', 'sound:street-hab-ne', 'trap:dach', 'trap:spoken_form', 'pattern:street-german',
      'pattern:call-haste-mal', 'pattern:call-gruess-gott', 'pattern:call-grueezi',
    ],
    explanationBlocks: [
      {
        ruleL1: 'מה שאתם אומרים: {Hochdeutsch} מדוברת. ברורה, עם קיצורים שכולם עושים: {am}, {im}, {zum}, {ins}. עם זה מסתדרים בכל מקום.',
        examples: [said('Ich habe eine Frage.', 'יש לי שאלה'), said('Ich bin [im] Büro.', 'אני במשרד')],
      },
      {
        ruleL1: 'מה שתשמעו ברחוב: סופים נחתכים. {habe} היא {hab}, {nicht} היא {nich}, {eine} היא {’ne}, {willst du} היא {willste}.',
        examples: [said('Ich [hab ’ne] Frage.', 'יש לי שאלה'), said('[Willste] mitkommen?', 'רוצה לבוא?'), said('Das [is nich] weit.', 'זה לא רחוק')],
      },
      {
        ruleL1: 'אוסטריה: {-ig} בסוף היא ״ק״, מברכים {Grüß Gott}, ותפוח אדמה הוא {Erdapfel}, בדיוק כמו בעברית.',
        examples: [said('zwanz[ig]', '20, בגרמניה'), said('zwanz[ig]', '20, באוסטריה', 'de_at'), said('[Erdäpfel]', 'תפוחי אדמה', 'de_at')],
      },
      {
        ruleL1: 'שווייץ: ביניהם מדברים ניב שגם גרמנים לא מבינים. איתכם יעברו לגרמנית רשמית. כותבים {ss} במקום {ß}, ואומרים {Velo}, {Tram}, {merci}.',
        examples: [said('[Grüezi]!', 'שלום!', 'de_ch'), said('das [Velo]', 'האופניים', 'de_ch'), said('das [Tram]', 'החשמלית', 'de_ch')],
      },
    ],
    hebrewContrastL1: 'גם אצלנו כותבים ״אני רוצה״ ואומרים ״אנ׳רוצה״. מי שלומד עברית צריך להבין את השני, ולדבר כמו הראשון.',
    drills: [
      build('שמעתם {Ich hab ’ne Idee}. איך כותבים את זה?', 'Ich habe ___ Idee.', ['ein', 'eine', 'einen'], 'eine'),
      hear('Willste', ['Willst du', 'Willste']),
      hear('zwanzig', ['zwanzig', 'zwölf'], 'de_at'),
      build('בציריך אמרו {das Velo}. מה זה בברלין?', 'das ___', ['Fahrrad', 'Auto', 'Tram'], 'Fahrrad'),
      build('בווינה אמרו {Erdäpfel}. איך תבקשו בברלין?', 'ein Kilo ___', ['Äpfel', 'Tomaten', 'Kartoffeln'], 'Kartoffeln'),
    ],
  },
  {
    id: 'six-sound-gates',
    trackId: 'letters_sounds',
    targetTrackLevel: 2,
    titleL1: 'שישה שערים של צליל',
    summaryL1: 'שפתיים, שתי ח׳, אורך, שתי {r}, {sp/st} וסוף מילה. מי שעבר אותם נשמע ברור.',
    relatedTags: [
      'sound:umlaut-schoen', 'sound:umlaut-muetter', 'sound:umlaut-schwuel', 'sound:umlaut-wuerden', 'sound:ch-kuechen',
      'sound:ch-bach-ich', 'sound:long-staat', 'sound:long-miete', 'sound:long-huete', 'sound:end-hunde',
    ],
    explanationBlocks: [
      {
        ruleL1: 'אומלאוט: הלשון קפואה, רק השפתיים זזות. אמרו אִי ארוך, ובלי להזיז את הלשון עגלו שפתיים: {ü}. אותו דבר מאֶ: {ö}.',
        examples: [said('sch[o]n', 'כבר'), said('sch[ö]n', 'יפה'), said('M[u]tter', 'אמא'), said('M[ü]tter', 'אמהות')],
      },
      {
        ruleL1: 'שתי ח׳. אחרי {a, o, u, au} הח׳ העברית, מהגרון. אחרי כל השאר ח׳ רכה: אמרו י׳ ולחשו אותה. {ich}, לא ״איש״.',
        examples: [said('Ba[ch]', 'נחל'), said('i[ch]', 'אני'), said('Ku[ch]en', 'עוגה'), said('Kü[ch]en', 'מטבחים')],
      },
      {
        ruleL1: 'אורך משנה מילה. {h}, {ie} או תנועה כפולה: ארוכה. עיצור כפול אחריה: קצרה. בעברית אין לזה משמעות, ולכן האוזן מדלגת.',
        examples: [said('St[aa]t', 'מדינה'), said('St[a]dt', 'עיר'), said('M[ie]te', 'שכר דירה'), said('M[i]tte', 'אמצע')],
      },
      {
        ruleL1: 'שתי {r}. לפני תנועה היא ר׳ גרונית, יתרון שלכם. בסוף הברה היא נמסה לאַ: {Vater} הוא ״פָאטַא״, {wir} הוא ״וִיאַ״.',
        examples: [said('[r]ot', 'אדום'), said('Vat[er]', 'אבא'), said('wi[r]', 'אנחנו')],
      },
      {
        ruleL1: '{sp} ו-{st} בתחילת מילה הן שְׁפּ ו-שְׁט. ובסוף מילה {b, d, g} מתקשות ל-{p, t, k}. כשנוספת תנועה, הן חוזרות.',
        examples: [said('[sp]rechen', 'לדבר'), said('Hun[d]', 'כלב'), said('Hun[d]e', 'כלבים'), said('Ta[g]', 'יום')],
      },
    ],
    hebrewContrastL1: 'את הח׳ והר׳ הגרוניות קיבלתם בחינם, ואמריקאים מתאמנים עליהן שנים. מה שחדש לפה הישראלי הוא השפתיים של {ü} והאורך.',
    drills: [
      hear('schön', ['schon', 'schön']),
      hear('Stadt', ['Stadt', 'Staat']),
      hear('Küchen', ['Kuchen', 'Küchen']),
      hear('Hunde', ['Hund', 'Hunde']),
      build('איך כותבים ״הוּנְט״, כלב?', 'der Hun___', ['t', 'd', 'nt'], 'd'),
    ],
  },
  {
    id: 'english-letters',
    trackId: 'letters_sounds',
    targetTrackLevel: 3,
    titleL1: 'אותיות שמרמות את מי שיודע אנגלית',
    summaryL1: 'אותן אותיות, צלילים אחרים. והחדשות הטובות: יש מילים שכבר הכרתם מהבית.',
    relatedTags: ['sound:ei-ie-wein', 'trap:sound_spelling'],
    explanationBlocks: [
      {
        ruleL1: 'שלישייה מסוכנת: {w} היא ב׳ רפה, {v} היא פ׳ רפה, {z} היא צ׳. לכן {Wasser} נשמעת ״וָסַא״, {Vater} היא ״פָאטַא״ ו-{Zeit} היא ״צַיט״.',
        examples: [said('[W]asser', 'מים'), said('[v]ier', 'ארבע'), said('[Z]eit', 'זמן')],
      },
      {
        ruleL1: '{ei} או {ie}? קוראים את האות השנייה כמו שקוראים לה באנגלית: {ei} היא אַי, {ie} היא אִי. {Wein} הוא יין, {Wien} היא וינה.',
        examples: [said('W[ei]n', 'יין'), said('W[ie]n', 'וינה'), said('h[eu]te', 'היום')],
      },
      {
        ruleL1: '{s} לפני תנועה היא ז׳: {Sonne}. ו-{ß} היא פשוט ס׳, ואומרת שהתנועה לפניה ארוכה. אחרי קצרה כותבים {ss}: {muss}.',
        examples: [said('[S]onne', 'שמש'), said('Stra[ß]e', 'רחוב'), said('mu[ss]', 'חייב')],
      },
      {
        ruleL1: 'ומה שכבר בפה: {Schluck} הוא שלוק, {Biss} הוא ביס, {Zimmer} הוא צימר, {Dübel} הוא דיבל. ו-{Chuzpe} ו-{Tacheles} הגיעו מאיתנו.',
        examples: [said('der [Schluck]', 'הלגימה'), said('das [Zimmer]', 'החדר'), said('die [Chuzpe]', 'החוצפה')],
      },
    ],
    hebrewContrastL1: 'אם אתם מתלבטים איך קוראים מילה, נסו קודם כמו יידיש ולא כמו אנגלית. ברוב המקרים תצדקו.',
    drills: [
      hear('Wein', ['Wien', 'Wein']),
      build('״צַיט״, זמן', 'die ___eit', ['Ts', 'Z', 'S'], 'Z'),
      build('״פִיאַ״, ארבע', '___ier', ['v', 'f', 'w'], 'v'),
      build('״וָסַא״, מים', 'das ___asser', ['V', 'B', 'W'], 'W'),
      build('רחוב, תנועה ארוכה', 'die Stra___e', ['ss', 'ß', 's'], 'ß'),
    ],
  },
  {
    id: 'long-words',
    trackId: 'letters_sounds',
    targetTrackLevel: 4,
    titleL1: 'איך אוכלים מילה של 25 אותיות',
    summaryL1: 'מהסוף. החלק האחרון הוא הדבר עצמו, והוא גם קובע {der, die, das}.',
    relatedTags: ['trap:compound', 'pattern:compound-head'],
    explanationBlocks: [
      {
        ruleL1: 'הנקודות באמצע הן שלנו, כדי שתראו את התפרים. בעיתון אין אותן. {Kranken·versicherungs·karte}: כרטיס ({Karte}) של ביטוח ({Versicherung}) של חולים.',
        examples: [said('Kranken·versicherungs·[karte]', 'כרטיס קופת חולים'), said('Haupt·[bahnhof]', 'תחנה מרכזית'), said('Arbeits·[zimmer]', 'חדר עבודה')],
      },
      {
        ruleL1: 'הראש בסוף, והוא נותן את המין: {das Zimmer}, ולכן {das Arbeitszimmer}, אף ש-{die Arbeit}. ה-{s} באמצע היא רק דבק.',
        examples: [said('[die] Arbeit', 'העבודה'), said('[das] Zimmer', 'החדר'), said('[das] Arbeits·zimmer', 'חדר העבודה')],
      },
      {
        ruleL1: 'לא כל מילה מתפרקת. {Löwenzahn} נראית כמו ״שן אריה״ והיא פרח, ו-{Ausflug} הוא טיול בלי שום טיסה. אלה נשארות שלמות.',
        examples: [said('der Löwenzahn', 'שן הארי (הפרח)'), said('der Ausflug', 'הטיול')],
      },
      {
        ruleL1: 'אות גדולה באמצע משפט אומרת: כאן שם עצם. {essen} הוא לאכול, {das Essen} הוא האוכל. עוגן לעין, בכל שורה.',
        examples: [said('Wir [essen].', 'אנחנו אוכלים'), said('Das [Essen] ist gut.', 'האוכל טוב')],
      },
    ],
    hebrewContrastL1: 'בעברית ״חדר עבודה״: הראש ראשון. גרמנית הופכת, ומדביקה. קראו מימין לשמאל, כמו שאתם רגילים, וזה יוצא נכון.',
    drills: [
      build('כרטיס קופת חולים: איזה מין?', '___ Krankenversicherungskarte', ['der', 'das', 'die'], 'die'),
      build('חדר מגורים', 'das ___', ['Zimmerwohn', 'Wohnzimmer', 'Wohnung'], 'Wohnzimmer'),
      build('מפתח הבית ({der Schlüssel})', '___ Hausschlüssel', ['der', 'das', 'die'], 'der'),
      hear('der Hauptbahnhof', ['der Hauptbahnhof', 'der Bahnhof']),
      build('האוכל טוב', 'Das ___ ist gut.', ['essen', 'isst', 'Essen'], 'Essen'),
    ],
  },
]

export const foundationSources: readonly FoundationSource[] = [...soundCards, ...sentenceCards]

/** `H[u]nd` and `Haupt·bahnhof` as they are printed, for the voices and the file names. */
export const withoutMarks = (text: string) => text.replace(/[[\]·]/g, '')

const SUFFIXES: Readonly<Record<Dialect, string>> = { de_de: '', de_at: '_at', de_ch: '_ch' }

/** The same word can be said in every country, so the country is part of the name. */
export const foundationAudioPath = (target: string, dialect: Dialect = 'de_de') =>
  `foundations/${textSlug(withoutMarks(target))}${SUFFIXES[dialect]}`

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
