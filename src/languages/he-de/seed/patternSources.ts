import { type ExchangeSource, type PatternSource, drill, imitate } from './patternSourceTypes'
import { advancedPatterns } from './patternSourcesAdvanced'

/** Social exchanges. Where people of Austria and Switzerland speak, their own voices say it. */
export const exchangeSources: readonly ExchangeSource[] = [
  {
    id: 'call-wie-gehts',
    call: 'Hallo, wie geht’s?', callL1: 'היי, מה שלומך?',
    reply: 'Gut, danke! Und dir?', replyL1: 'טוב, תודה! ואצלך?',
    noteL1: 'בגרמניה זו שאלה אמיתית, ולא שואלים אותה כל קופאי. לחבר {dir}, למי שלא מכירים {Ihnen}.',
  },
  {
    id: 'call-was-kostet',
    call: 'Was kostet das Brot?', callL1: 'כמה עולה הלחם?',
    reply: 'Drei Euro fünfzig.', replyL1: '3,50 אירו',
    noteL1: '{Euro} באמצע, במקום הנקודה, ותמיד ביחיד. את הסנטים לא אומרים.',
  },
  {
    id: 'call-wie-viel-uhr',
    call: 'Entschuldigung, wie viel Uhr ist es?', callL1: 'סליחה, מה השעה?',
    reply: 'Es ist halb acht.', replyL1: 'שבע וחצי (7:30)',
    noteL1: '{halb acht} הוא ״חצי הדרך לשמונה״: 7:30. מי ששמע {acht} והגיע בשמונה וחצי איחר בשעה.',
  },
  {
    id: 'call-kaffee',
    call: 'Guten Tag, was möchten Sie?', callL1: 'שלום, מה תרצו?',
    reply: 'Ich hätte gern einen Kaffee, bitte.', replyL1: 'הייתי רוצה קפה, בבקשה',
    noteL1: '{Ich will einen Kaffee} נשמע כמו דרישה. {Ich hätte gern} או {Ich möchte} פותחים כל הזמנה.',
  },
  {
    id: 'call-zahlen',
    call: 'Zahlen, bitte!', callL1: 'חשבון, בבקשה!',
    reply: 'Zusammen oder getrennt?', replyL1: 'ביחד או בנפרד?',
    noteL1: '״לשלם, בבקשה!״ והמלצר ישאל: {zusammen} או {getrennt}. לשלם כל אחד על עצמו זה הרגיל, ולא מביך.',
  },
  {
    id: 'call-danke',
    call: 'Vielen Dank für Ihre Hilfe!', callL1: 'תודה רבה על העזרה!',
    reply: 'Sehr gerne!', replyL1: 'בשמחה רבה!',
    noteL1: 'בעבודה ובשירות עונים {sehr gerne}. {Kein Problem} רומז שאולי הייתה בעיה, ושמור לחברים.',
  },
  {
    id: 'call-koennten-sie',
    call: 'Entschuldigung, könnten Sie mir kurz helfen?', callL1: 'סליחה, תוכלו לעזור לי רגע?',
    reply: 'Ja, natürlich. Was brauchen Sie?', replyL1: 'כן, בטח. מה צריך?',
    noteL1: 'לזר תמיד {Sie}, ועדיף {könnten}, ״הייתם יכולים״. {Kannst du} ברחוב לאדם מבוגר נשמע כמו דחיפה.',
  },
  {
    id: 'call-duzen',
    tier: 2,
    call: 'Wollen wir uns nicht einfach duzen?', callL1: 'אולי פשוט נעבור ל-״אתה״?',
    reply: 'Gerne! Ich bin Jonas.', replyL1: 'בשמחה! אני יונאס',
    noteL1: 'את המעבר ל-{du} מציע המבוגר או הבכיר. עונים בשם הפרטי, ומאותו רגע אין דרך חזרה.',
  },
  {
    id: 'call-mahlzeit',
    tier: 2,
    call: 'Mahlzeit!', callL1: 'שלום! (בצהריים, במסדרון)',
    reply: 'Mahlzeit! Guten Appetit!', replyL1: 'שלום! בתיאבון!',
    noteL1: 'בין 11 ל-14 זו ברכה ולא הזמנה לאכול. לא מסבירים שכבר אכלתם.',
  },
  {
    id: 'call-feierabend',
    tier: 2,
    call: 'So, ich gehe jetzt nach Hause.', callL1: 'טוב, אני הולך הביתה',
    reply: 'Schönen Feierabend!', replyL1: 'ערב נעים אחרי העבודה!',
    noteL1: '{Feierabend} הוא הרגע שבו העבודה נגמרת, והוא קדוש. {schönen}, כי הכוונה ״אני מאחל לך ערב יפה״.',
  },
  {
    id: 'call-nicht-sicher',
    tier: 3,
    call: 'Wir sind morgen fertig, oder?', callL1: 'אנחנו מסיימים מחר, נכון?',
    reply: 'Da bin ich mir nicht ganz sicher.', replyL1: 'בזה אני לא לגמרי בטוח',
    noteL1: 'כך אומרים ״לא״ בישיבה: על העניין, לא על האדם. {Das stimmt nicht!} בפנים של מישהו נשמע כמו התקפה.',
  },
  {
    id: 'call-haste-mal',
    tier: 3,
    call: 'Hast_du=Haste mal eine=’ne Minute?', callL1: 'יש לך דקה?',
    reply: 'Klar! Was ist=is denn los?', replyL1: 'בטח! מה קורה?',
    noteL1: '{du} נדבקת לפועל, {eine} מתקצרת ל-{’ne} ו-{ist} מאבדת {t}. מבינים הכול, וממשיכים לדבר ברור.',
  },
  {
    id: 'call-gruess-gott',
    tier: 3,
    dialect: 'de_at',
    call: 'Grüß Gott! Was darf’s sein?', callL1: 'שלום! מה תרצו? (וינה)',
    reply: 'Eine Melange, bitte.', replyL1: 'קפה עם חלב מוקצף, בבקשה',
    noteL1: 'בווינה {Kaffee} הוא לא תשובה: מבקשים {Melange} או {kleiner Brauner}. אפשר לענות גם {Guten Tag}.',
  },
  {
    id: 'call-grueezi',
    tier: 3,
    dialect: 'de_ch',
    call: 'Grüezi! Kann ich Ihnen helfen?', callL1: 'שלום! אפשר לעזור? (ציריך)',
    reply: 'Ja, gern. Wo hält das Tram?', replyL1: 'כן, תודה. איפה עוצרת החשמלית?',
    noteL1: 'בשווייץ מדברים ביניהם ניב אחר, ואיתכם עוברים לגרמנית רשמית עם מבטא. {das Tram} שם, {die Straßenbahn} בגרמניה.',
  },
]

const firstPatterns: readonly PatternSource[] = [
  {
    id: 'numbers-inverted',
    frame: '[ein]und[zwanzig] Euro [fünfzig]',
    contrastTipL1: 'קודם היחידות ואז העשרות: {einundzwanzig}, ״אחת ועשרים״. אל תכתבו כלום לפני ששמעתם את הסוף.',
    intro: { chunks: ['Das macht', 'fünfundvierzig', 'Euro.'], slotIndices: [1], meaningL1: 'זה יוצא 45 אירו' },
    drills: [
      drill('21 אירו', '___ Euro', ['zwölf', 'einundzwanzig', 'zwanzigeins'], 'einundzwanzig'),
      drill('54 אירו', '___ Euro', ['fünfundvierzig', 'vierundfünfzig', 'vierzehn'], 'vierundfünfzig'),
      drill('14 אירו', '___ Euro', ['vierzig', 'vier', 'vierzehn'], 'vierzehn'),
      drill('30 אירו', '___ Euro', ['dreißig', 'dreizehn', 'dreizig'], 'dreißig'),
      drill('2,50 אירו', 'zwei Euro ___', ['fünfzehn', 'fünfzig', 'fünf'], 'fünfzig'),
    ],
    imitations: [
      imitate('Das macht zusammen dreiundzwanzig Euro.', 'כמה משלמים?', ['23', '32']),
      imitate('Mein Vater ist siebenundsechzig.', 'בן כמה אבא?', ['76', '67'], 1),
    ],
  },
  {
    id: 'telling-time',
    frame: 'um [halb / Viertel nach / Viertel vor] acht',
    contrastTipL1: '{halb acht} היא 7:30, ״חצי הדרך לשמונה״. ״בשעה״ היא {um}, ו״ביום״ היא {am}.',
    intro: { chunks: ['Der Film', 'beginnt', 'um halb acht.'], slotIndices: [2], meaningL1: 'הסרט מתחיל בשבע וחצי' },
    drills: [
      drill('7:30', 'um ___', ['halb acht', 'halb sieben', 'acht halb'], 'halb acht'),
      drill('9:30', 'um ___', ['halb neun', 'neun halb', 'halb zehn'], 'halb zehn'),
      drill('8:15', '___ acht', ['Viertel vor', 'Viertel nach', 'halb'], 'Viertel nach'),
      drill('5:45', '___ sechs', ['Viertel vor', 'Viertel nach', 'halb'], 'Viertel vor'),
      drill('ביום שני בשמונה', '___ Montag ___ acht', ['um', 'im', 'am'], 'am', 'um'),
    ],
    imitations: [
      imitate('Wir treffen uns um halb sieben.', 'מתי נפגשים?', ['6:30', '7:30']),
      imitate('Der Zug fährt um Viertel vor neun.', 'מתי הרכבת יוצאת?', ['9:15', '8:45'], 1),
    ],
  },
  {
    id: 'noun-with-article',
    frame: '[Der / Die / Das] X ist Y',
    contrastTipL1: 'המין הוא חלק מהמילה, ולא תוספת: ״דַס-פֶנסטַא״. המין בעברית לא עוזר: חלון, שולחן ומפתח הם שלושה מינים שונים.',
    intro: { chunks: ['Das Fenster', 'ist', 'offen.'], slotIndices: [0], meaningL1: 'החלון פתוח' },
    drills: [
      drill('השולחן חדש', '___ ist neu.', ['Das Tisch', 'Der Tisch', 'Die Tisch'], 'Der Tisch'),
      drill('הדירה קטנה ({-ung})', '___ ist klein.', ['Die Wohnung', 'Der Wohnung', 'Das Wohnung'], 'Die Wohnung'),
      drill('הילדה צוחקת ({-chen})', '___ lacht.', ['Die Mädchen', 'Der Mädchen', 'Das Mädchen'], 'Das Mädchen'),
      drill('הדלת פתוחה', '___ ist offen.', ['Das Tür', 'Die Tür', 'Der Tür'], 'Die Tür'),
      drill('איפה המפתח?', 'Wo ist ___?', ['die Schlüssel', 'das Schlüssel', 'der Schlüssel'], 'der Schlüssel'),
    ],
    imitations: [
      imitate('Das Wasser ist kalt, und der Kaffee ist heiß.', 'מה קר?', ['המים', 'הקפה']),
      imitate('Die Milch ist im Kühlschrank.', 'איפה החלב?', ['על השולחן', 'במקרר'], 1),
    ],
  },
  {
    id: 'subject-verb-object',
    frame: 'Ich [trinke] [Kaffee]',
    contrastTipL1: '״אני רופאה״ הוא משפט שלם בעברית. בגרמנית תמיד יש פועל: {Ich bin Ärztin}. ובלי {eine} לפני מקצוע.',
    intro: { chunks: ['Ich', 'bin', 'aus Israel.'], slotIndices: [1], meaningL1: 'אני מישראל' },
    drills: [
      drill('אני מישראל', 'Ich ___ aus Israel.', ['habe', 'bin', 'ist'], 'bin'),
      drill('היא רופאה', 'Sie ___ Ärztin.', ['ist', 'hat', 'bin'], 'ist'),
      drill('אני שותה קפה', 'Ich ___ Kaffee.', ['trinkt', 'trinken', 'trinke'], 'trinke'),
      drill('הוא גר בברלין', 'Er ___ in Berlin.', ['wohne', 'wohnt', 'wohnen'], 'wohnt'),
      drill('אנחנו לומדים גרמנית', 'Wir ___ Deutsch.', ['lernen', 'lerne', 'lernt'], 'lernen'),
    ],
    imitations: [
      imitate('Mein Bruder wohnt in Hamburg.', 'מי גר בהמבורג?', ['האח', 'האבא']),
      imitate('Sie trinkt Tee, und er trinkt Kaffee.', 'מה היא שותה?', ['קפה', 'תה'], 1),
    ],
  },
  {
    id: 'ich-habe',
    frame: 'Ich [habe] [Hunger / Zeit / eine Frage]',
    contrastTipL1: '״יש לי״ הוא פועל: {ich habe}. גם רעב וצמא: {ich habe Hunger}. ועם זכר {einen}: {ich habe einen Termin}.',
    intro: { chunks: ['Ich', 'habe', 'eine Frage.'], slotIndices: [1, 2], meaningL1: 'יש לי שאלה' },
    drills: [
      drill('אני רעב', 'Ich ___ Hunger.', ['bin', 'habe', 'hat'], 'habe'),
      drill('יש לי שאלה', 'Ich habe ___ Frage.', ['einen', 'ein', 'eine'], 'eine'),
      drill('יש לי תור', 'Ich habe ___ Termin.', ['einen', 'ein', 'eine'], 'einen'),
      drill('יש לך זמן?', '___ du Zeit?', ['Habe', 'Hat', 'Hast'], 'Hast'),
      drill('יש לה חתול', 'Sie ___ eine Katze.', ['habt', 'hat', 'ist'], 'hat'),
    ],
    imitations: [
      imitate('Ich habe heute keine Zeit.', 'מתי אין זמן?', ['היום', 'מחר']),
      imitate('Wir haben einen Hund und zwei Katzen.', 'כמה חתולים יש?', ['אחד', 'שניים'], 1),
    ],
  },
  {
    id: 'kein-or-nicht',
    frame: '[kein / keine] X, [nicht] Y',
    contrastTipL1: 'שני ״לא״: {kein} לפני שם, {nicht} לכל השאר. {Ich habe nicht Zeit} הוא תרגום מעברית.',
    intro: { chunks: ['Ich habe', 'keine', 'Zeit.'], slotIndices: [1], meaningL1: 'אין לי זמן' },
    drills: [
      drill('אין לי זמן', 'Ich habe ___ Zeit.', ['nicht', 'nein', 'keine'], 'keine'),
      drill('אני לא בא', 'Ich komme ___.', ['nicht', 'kein', 'nein'], 'nicht'),
      drill('אין לי כסף', 'Ich habe ___ Geld.', ['nicht', 'kein', 'keine'], 'kein'),
      drill('זה לא טוב', 'Das ist ___ gut.', ['kein', 'keine', 'nicht'], 'nicht'),
      drill('אין לנו לחם', 'Wir haben ___ Brot.', ['kein', 'nicht', 'keinen'], 'kein'),
    ],
    imitations: [
      imitate('Ich trinke keinen Kaffee, nur Tee.', 'מה הוא שותה?', ['תה', 'קפה']),
      imitate('Das Zimmer ist nicht groß, aber schön.', 'איך החדר?', ['גדול', 'יפה'], 1),
    ],
  },
  {
    id: 'compound-head',
    frame: '[das] Arbeits·[zimmer]',
    contrastTipL1: 'בעברית הראש ראשון: חדר עבודה. בגרמנית הוא אחרון: {Arbeits·zimmer}. והוא זה שקובע {der, die, das}.',
    intro: { chunks: ['Wo ist', 'der', 'Hauptbahnhof?'], slotIndices: [1, 2], meaningL1: 'איפה התחנה המרכזית?' },
    drills: [
      drill('חדר העבודה ({das Zimmer})', '___ Arbeitszimmer', ['die', 'das', 'der'], 'das'),
      drill('התחנה המרכזית ({der Bahnhof})', '___ Hauptbahnhof', ['der', 'das', 'die'], 'der'),
      drill('דלת הבית', 'die ___', ['Türhaus', 'Haus Tür', 'Haustür'], 'Haustür'),
      drill('מפתח הבית', 'der ___', ['Hausschlüssel', 'Schlüsselhaus', 'Schlüssel Haus'], 'Hausschlüssel'),
      drill('כרטיס נסיעה ({die Karte})', '___ Fahrkarte', ['das', 'der', 'die'], 'die'),
    ],
    imitations: [
      imitate('Haben Sie Ihre Krankenversicherungskarte dabei?', 'מה מבקשים?', ['כרטיס קופת חולים', 'כרטיס נסיעה']),
      imitate('Mein Hausschlüssel liegt im Arbeitszimmer.', 'איפה המפתח?', ['ליד הדלת', 'בחדר העבודה'], 1),
    ],
  },
  {
    id: 'asking-the-way',
    frame: 'Wie komme ich [zum / zur] X?',
    contrastTipL1: '״איך אני מגיע ל...״: {zum} לזכר ולסתמי, {zur} לנקבה. המילה {zu dem} כמעט לא נשמעת.',
    intro: { chunks: ['Wie komme ich', 'zum', 'Bahnhof?'], slotIndices: [1], meaningL1: 'איך מגיעים לתחנת הרכבת?' },
    drills: [
      drill('לתחנת הרכבת ({der})', 'Wie komme ich ___ Bahnhof?', ['zur', 'zum', 'nach'], 'zum'),
      drill('למאפייה ({die})', 'Wie komme ich ___ Bäckerei?', ['zur', 'zum', 'in'], 'zur'),
      drill('לבית החולים ({das})', 'Wie komme ich ___ Krankenhaus?', ['zur', 'nach', 'zum'], 'zum'),
      drill('לברלין (עיר)', 'Wie komme ich ___ Berlin?', ['nach', 'zum', 'zu'], 'nach'),
      drill('איפה השירותים?', '___ ist die Toilette?', ['Wer', 'Was', 'Wo'], 'Wo'),
    ],
    imitations: [
      imitate('Gehen Sie hier rechts und dann geradeaus.', 'לאן פונים קודם?', ['ימינה', 'שמאלה']),
      imitate('Die Bäckerei ist neben dem Bahnhof.', 'ליד מה המאפייה?', ['ליד בית החולים', 'ליד תחנת הרכבת'], 1),
    ],
  },
]

export const patternSources: readonly PatternSource[] = [...firstPatterns, ...advancedPatterns]

/**
 * Greeting, paying and asking the way are of use on the first day. After that the order is the one
 * in which word order grows in every learner: subject first, then the two ends of the verb, then
 * the verb in second place, and the verb at the end last.
 */
export const teachingOrder: readonly string[] = [
  'call-wie-gehts', 'call-danke', 'subject-verb-object', 'noun-with-article', 'call-kaffee',
  'numbers-inverted', 'call-was-kostet', 'telling-time', 'call-wie-viel-uhr', 'ich-habe',
  'kein-or-nicht', 'asking-the-way', 'call-koennten-sie', 'call-zahlen', 'compound-head',
  'den-mann', 'dem-freund', 'mit-dem-im-am', 'on-the-table', 'modal-bracket', 'open-or-closed', 'separable-calls',
  'call-mahlzeit', 'time-first', 'perfekt-haben', 'perfekt-sein', 'war-hatte-konnte', 'call-feierabend',
  'adjective-en', 'adjective-holes', 'call-duzen',
  'weil-at-the-end', 'dass-and-ob', 'wenn-first', 'wegen-trotz', 'soft-requests', 'halt-ja-schon', 'denn-and-ruhig',
  'polite-to-strangers', 'disagree-politely', 'call-nicht-sicher', 'street-german', 'call-haste-mal',
  'false-friend-swaps', 'past-in-books', 'call-gruess-gott', 'call-grueezi',
]

export const patternIntroPath = (id: string) => `patterns/${id}_intro`
export const patternImitationPath = (id: string, index: number) => `patterns/${id}_eit-${index + 1}`
export const callPath = (id: string) => `patterns/${id}_call`
export const replyPath = (id: string) => `patterns/${id}_reply`
