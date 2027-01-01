import { type FoundationSource, build, example, hear, said } from './foundationSourceTypes'

/** Cards about words and sentences. */
export const sentenceCards: readonly FoundationSource[] = [
  {
    id: 'article-and-noun',
    trackId: 'patterns',
    targetTrackLevel: 1,
    titleL1: 'אף פעם לא {Tisch}. תמיד {der Tisch}',
    summaryL1: 'שם בלי תווית הוא חצי מילה. מי שלומד אותם ביחד לא צריך לחשוב אחר כך.',
    relatedTags: [
      'trap:gender_article', 'pattern:noun-with-article', 'pattern:subject-verb-object', 'pattern:ich-habe',
      'pattern:kein-or-nicht', 'pattern:asking-the-way',
    ],
    explanationBlocks: [
      {
        ruleL1: 'למדתם ״שולחן = {Tisch}״? המוח שמר מילה בלי ידית, ובכל משפט תעצרו לחפש אותה. {der Tisch} נשלפת כיחידה אחת.',
        examples: [example('[der] Tisch', 'השולחן'), example('[das] Fenster', 'החלון'), example('[die] Tür', 'הדלת')],
      },
      {
        ruleL1: 'סיומות בטוחות לנקבה: {-ung, -heit, -keit, -schaft, -tät, -ion}. ראיתם אחת מהן? {die}, בלי לבדוק.',
        examples: [example('[die] Wohnung', 'הדירה'), example('[die] Universität', 'האוניברסיטה')],
      },
      {
        ruleL1: 'בטוחות לסתמי: {-chen, -lein, -um}, ולרוב גם {-ment}. לכן ילדה היא {das Mädchen}. ולזכר: {-ling, -ismus}, ובעלי תפקיד ב-{-or}.',
        examples: [example('[das] Mädchen', 'הילדה'), example('[das] Gymnasium', 'התיכון'), example('[der] Frühling', 'האביב')],
      },
      {
        ruleL1: '״אין״ ו״לא״ לפני שם הם {kein}: {kein Brot}, {keine Zeit}. כל השאר {nicht}.',
        examples: [example('Ich habe [keine] Zeit.', 'אין לי זמן'), example('Ich komme [nicht].', 'אני לא בא')],
      },
    ],
    hebrewContrastL1: 'בעברית המין נשמע בסוף המילה ובפועל. בגרמנית הוא נשמע רק בתווית, ולכן היא לא קישוט אלא חצי מהמידע.',
    drills: [
      build('החלון', '___ Fenster', ['der', 'das', 'die'], 'das'),
      build('דירה ({-ung})', '___ Wohnung', ['die', 'das', 'der'], 'die'),
      build('לחמנייה ({-chen})', '___ Brötchen', ['der', 'die', 'das'], 'das'),
      build('אין לי כסף', 'Ich habe ___ Geld.', ['nicht', 'kein', 'nein'], 'kein'),
      build('אביב ({-ling})', '___ Frühling', ['das', 'die', 'der'], 'der'),
    ],
  },
  {
    id: 'numbers-and-past',
    trackId: 'patterns',
    targetTrackLevel: 2,
    titleL1: 'מספרים הפוכים, {halb acht}, ומה היה אתמול',
    summaryL1: '45 הוא ״חמש וארבעים״, 7:30 הוא ״חצי שמונה״, והעבר הוא שתי מילים חוץ מכמה עקשניות.',
    relatedTags: [
      'sound:number-14-40', 'sound:number-13-30', 'sound:number-60-70', 'trap:number', 'trap:spoken_past',
      'pattern:numbers-inverted', 'pattern:telling-time', 'pattern:call-was-kostet', 'pattern:call-wie-viel-uhr',
      'pattern:perfekt-haben', 'pattern:perfekt-sein', 'pattern:war-hatte-konnte', 'pattern:past-in-books',
    ],
    explanationBlocks: [
      {
        ruleL1: 'מ-21 עד 99 היחידות קודמות: {fünfundvierzig}, ״חמש וארבעים״. רושמים מספר טלפון? חכו לסוף המילה. {-zehn} הן 13 עד 19, {-zig} הן עשרות.',
        examples: [said('[fünf]und[vierzig]', '45'), said('vier[zehn]', '14'), said('vier[zig]', '40'), said('drei[ßig]', '30')],
      },
      {
        ruleL1: '{halb acht} הוא 7:30: חצי מהשעה השמינית כבר עברה. {Viertel nach} אחרי, {Viertel vor} לפני. ולוח הרכבות כותב {19:30}.',
        examples: [said('[halb] acht', '7:30'), said('Viertel [nach] acht', '8:15'), said('Viertel [vor] acht', '7:45')],
      },
      {
        ruleL1: 'עבר בדיבור: {habe} ועוד צורה עם {ge-} בסוף. תנועה ממקום למקום עם {bin}: {ich bin gegangen}.',
        examples: [example('Ich [habe] Brot [gekauft].', 'קניתי לחם'), example('Ich [bin] nach Hause [gegangen].', 'הלכתי הביתה')],
      },
      {
        ruleL1: 'העקשניות, במילה אחת גם בדיבור: {war, hatte, konnte, musste, wollte, wusste}. בספרים ובעיתון כל העבר כזה: {ging, kam, sah}.',
        examples: [example('Ich [war] krank.', 'הייתי חולה'), example('Ich [hatte] keine Zeit.', 'לא היה לי זמן'), example('Er [ging] nach Hause.', 'הוא הלך הביתה (בספר)')],
      },
    ],
    hebrewContrastL1: 'בעברית ״שבע וחצי״ מסתכלת אחורה, אל השבע. גרמנית מסתכלת קדימה, אל השמונה. כששמעתם {halb}, הורידו אחת.',
    drills: [
      hear('vierzig', ['vierzehn', 'vierzig']),
      hear('dreizehn', ['dreizehn', 'dreißig']),
      hear('siebzig', ['sechzig', 'siebzig']),
      build('7:30', 'halb ___', ['sieben', 'neun', 'acht'], 'acht'),
      build('הייתי חולה', 'Ich ___ krank.', ['war', 'habe', 'bin'], 'war'),
    ],
  },
  {
    id: 'who-does-what',
    trackId: 'patterns',
    targetTrackLevel: 3,
    titleL1: '{der, den, dem}: לנחש את הסוף מההתחלה',
    summaryL1: 'התווית מספרת מי עושה ולמי עושים, עוד לפני הפועל. גרמנים משתמשים בה כדי לנחש קדימה.',
    relatedTags: [
      'trap:case_ending', 'pattern:den-mann', 'pattern:dem-freund', 'pattern:on-the-table', 'pattern:mit-dem-im-am', 'pattern:wegen-trotz',
    ],
    explanationBlocks: [
      {
        ruleL1: '{der Mann} עושה. {den Mann}: עושים לו, כמו ״את האיש״. לכן {Den Mann liebt die Frau} הוא על אישה אוהבת. רק הזכר משתנה, {die} ו-{das} נשארות.',
        examples: [example('[Der] Mann sieht [den] Hund.', 'האיש רואה את הכלב'), example('[Den] Mann liebt die Frau.', 'את האיש האישה אוהבת')],
      },
      {
        ruleL1: '{dem} הוא ״ל-״: לחבר, לילד. לנקבה {der}, וזה מבלבל בהתחלה: {der Frau} הוא ״לאישה״.',
        examples: [example('Ich gebe [dem] Freund das Buch.', 'אני נותן לחבר את הספר'), example('Ich helfe [der] Frau.', 'אני עוזר לאישה')],
      },
      {
        ruleL1: '{auf, in, unter, an}: נח במקום, {dem}. זז לשם, {den}. אחרי {mit, zu, bei, von} תמיד {dem}, ואחרי {für, ohne, durch} תמיד {den}.',
        examples: [example('Das liegt auf [dem] Tisch.', 'זה מונח על השולחן'), example('Ich lege es auf [den] Tisch.', 'אני מניח את זה על השולחן')],
      },
      {
        ruleL1: 'היחסה הרביעית באה בצירופים מוכנים: {wegen des Wetters}, {trotz der Arbeit}. לומדים אותם כמו מילה אחת.',
        examples: [example('wegen [des] Wetters', 'בגלל מזג האוויר'), example('trotz [der] Arbeit', 'למרות העבודה')],
      },
    ],
    hebrewContrastL1: '״את״ ו״ל-״ שלכם עושות בדיוק את זה. ״את האיש אוהבת האישה״ ברור לכל ישראלי. {den} היא ״את ה-״, {dem} היא ״ל-״.',
    drills: [
      build('האיש רואה את הכלב', 'Der Mann sieht ___ Hund.', ['der', 'den', 'dem'], 'den'),
      build('{Den Hund liebt das Kind}. מי אוהב?', '___ liebt.', ['Das Kind', 'Der Hund', 'Den Kind'], 'Das Kind'),
      build('אני נותן לילד תפוח', 'Ich gebe ___ Kind einen Apfel.', ['den', 'das', 'dem'], 'dem'),
      build('מונח על השולחן', 'auf ___ Tisch', ['dem', 'den', 'der'], 'dem'),
      build('בגלל מזג האוויר', 'wegen ___ Wetters', ['das', 'dem', 'des'], 'des'),
    ],
  },
  {
    id: 'verb-bracket',
    trackId: 'patterns',
    targetTrackLevel: 4,
    titleL1: 'הפועל פותח סוגריים וסוגר אותם',
    summaryL1: 'חצי פועל במקום השני, וחצי בסוף. מה שקורה באמת מתגלה במילה האחרונה.',
    relatedTags: ['trap:separable', 'pattern:modal-bracket', 'pattern:open-or-closed', 'pattern:separable-calls'],
    explanationBlocks: [
      {
        ruleL1: '{muss, kann, will, darf} במקום השני, והפועל עצמו בסוף. כל השאר באמצע, כמו בסנדוויץ׳.',
        examples: [example('Ich [muss] morgen das Buch [kaufen].', 'אני חייב לקנות מחר את הספר'), example('[Kannst] du mir [helfen]?', 'אתה יכול לעזור לי?')],
      },
      {
        ruleL1: 'גם העבר הוא סוגריים: {habe ... gesehen}. אותו מבנה, מילים אחרות.',
        examples: [example('Ich [habe] gestern einen Film [gesehen].', 'ראיתי אתמול סרט')],
      },
      {
        ruleL1: 'פעלים שמתפרקים: {aufmachen} נעשה {mache ... auf}. ההתחלה מוטעמת, ולכן היא יכולה לעזוב. {bekommen} ו-{verstehen} לא מתפרקים: ההתחלה שלהם חלשה.',
        examples: [said('[auf]machen', 'לפתוח'), said('be[kom]men', 'לקבל'), example('Ich [rufe] dich [an].', 'אני אתקשר אליך')],
      },
      {
        ruleL1: 'לכן לא מחליטים באמצע. {Er macht das Fenster ...} ועדיין לא יודעים כלום: {auf} או {zu}?',
        examples: [example('Er macht das Fenster [auf].', 'הוא פותח את החלון'), example('Er macht das Fenster [zu].', 'הוא סוגר את החלון')],
      },
    ],
    hebrewContrastL1: 'המוח הישראלי רוצה את שני הפעלים צמודים: ״חייב לקנות״. הרווח שביניהם בגרמנית הוא לא טעות, הוא המקום שבו יושב כל המידע.',
    drills: [
      build('הוא סוגר את הדלת', 'Er macht die Tür ___.', ['zu', 'auf', 'an'], 'zu'),
      build('אני חייב לקנות לחם', 'Ich muss ___.', ['kaufen Brot', 'Brot kaufen', 'Brot kaufe'], 'Brot kaufen'),
      build('אני אתקשר אליך מחר', 'Ich rufe dich morgen ___.', ['auf', 'zu', 'an'], 'an'),
      build('איזה פועל לא מתפרק?', '___', ['bekommen', 'anfangen', 'aufräumen'], 'bekommen'),
      hear('zumachen', ['aufmachen', 'zumachen']),
    ],
  },
  {
    id: 'verb-second-and-last',
    trackId: 'patterns',
    targetTrackLevel: 5,
    titleL1: 'הפועל שני. אחרי {weil}, הוא אחרון',
    summaryL1: 'שני מקומות קבועים לפועל, וכל השאר זז סביבו.',
    relatedTags: ['trap:word_order', 'pattern:time-first', 'pattern:weil-at-the-end', 'pattern:dass-and-ob', 'pattern:wenn-first'],
    explanationBlocks: [
      {
        ruleL1: 'במשפט רגיל הפועל הוא תמיד הדבר השני. פתחתם ב״מחר״? הפועל מיד אחריו, והנושא נדחק: {Morgen gehe ich}.',
        examples: [example('Ich [gehe] morgen.', 'אני הולך מחר'), example('Morgen [gehe] ich.', 'מחר אני הולך'), example('In Berlin [wohnt] mein Bruder.', 'בברלין גר אחי')],
      },
      {
        ruleL1: '״דבר שני״ ולא ״מילה שנייה״: {Am Sonntag} הוא דבר אחד, וגם משפט שלם עם {wenn}.',
        examples: [example('Am Sonntag [schlafe] ich lange.', 'ביום ראשון אני ישן עד מאוחר'), example('Wenn ich Zeit habe, [komme] ich.', 'אם יהיה לי זמן, אבוא')],
      },
      {
        ruleL1: 'אחרי {weil, dass, ob, wenn} הפועל נשלח לסוף. שני פעלים? המשתנה אחרון: {kommen kann}.',
        examples: [example('weil ich müde [bin]', 'כי אני עייף'), example('ob sie kommen [kann]', 'אם היא יכולה לבוא')],
      },
      {
        ruleL1: 'כולם לומדים את זה באותו סדר: קודם סדר רגיל, אחר כך סוגריים, אחר כך היפוך, ובסוף פועל בסוף. אי אפשר לדלג, אז לא נבהלים.',
        examples: [example('Ich bleibe hier, weil es [regnet].', 'אני נשאר כאן, כי יורד גשם')],
      },
    ],
    hebrewContrastL1: 'בעברית ספרותית זה מוכר: ״מחר אלך אני״, ״בברלין גר אחי״. מה שאצלנו סגנון, בגרמנית חובה.',
    drills: [
      build('היום אני עובד', 'Heute ___.', ['ich arbeite', 'arbeite ich', 'arbeiten ich'], 'arbeite ich'),
      build('כי אני חולה', 'weil ich ___', ['krank bin', 'bin krank', 'krank'], 'krank bin'),
      build('אם הוא יכול לבוא', 'ob er ___', ['kann kommen', 'kommt kann', 'kommen kann'], 'kommen kann'),
      build('ביום שני אין לי זמן', 'Am Montag ___ keine Zeit.', ['ich habe', 'habe ich', 'habe'], 'habe ich'),
      build('שהחנות סגורה', 'dass der Laden ___', ['zu ist', 'ist zu', 'zu'], 'zu ist'),
    ],
  },
  {
    id: 'first-strong-letter',
    trackId: 'patterns',
    targetTrackLevel: 6,
    titleL1: 'סיומות התואר: מישהו אחד מראה, השני נח',
    summaryL1: 'האות שמגלה את המין באה פעם אחת. כבר ראו אותה? התואר מקבל {-en} או {-e} ונח.',
    relatedTags: ['trap:adjective_ending', 'pattern:adjective-en', 'pattern:adjective-holes'],
    explanationBlocks: [
      {
        ruleL1: 'התווית השתנתה ({dem, den}, או {der} לנקבה) או שיש רבים? התואר תמיד {-en}. זה הרוב, ולכן בספק: {-en}.',
        examples: [example('mit dem neu[en] Auto', 'עם המכונית החדשה'), example('für einen gut[en] Freund', 'בשביל חבר טוב'), example('in einer klein[en] Wohnung', 'בדירה קטנה')],
      },
      {
        ruleL1: 'שלושת החורים של {ein}: לפני {der} ולפני {das} (פעמיים) הוא לא מראה כלום, אז התואר מראה: {-er} או {-es}.',
        examples: [example('ein gut[er] Freund', 'חבר טוב'), example('ein neu[es] Auto', 'מכונית חדשה'), example('Ich kaufe ein neu[es] Auto.', 'אני קונה מכונית חדשה')],
      },
      {
        ruleL1: '{der, die, das} הרגילות כבר הראו הכול, והתואר נח עם {-e}: {der gute Freund}, {das neue Auto}.',
        examples: [example('der gut[e] Freund', 'החבר הטוב'), example('das neu[e] Auto', 'המכונית החדשה')],
      },
      {
        ruleL1: 'ואם אין תווית בכלל, התואר עושה את כל העבודה. לכן {Guten Morgen} ו-{Schönen Feierabend}: הכוונה ״(אני מאחל) לך את...״',
        examples: [example('Gut[en] Morgen!', 'בוקר טוב!'), example('kalt[es] Wasser', 'מים קרים')],
      },
    ],
    hebrewContrastL1: 'בעברית שניהם מסכימים: ״החבר הטוב״. בגרמנית אחד מספיק. ואם טעיתם בסיומת, הבינו אתכם בכל זאת.',
    drills: [
      build('עם הכלב הקטן', 'mit dem ___ Hund', ['kleinen', 'kleiner', 'kleine'], 'kleinen'),
      build('בית ישן ({das})', 'ein ___ Haus', ['alter', 'altes', 'alte'], 'altes'),
      build('בוס חדש ({der})', 'ein ___ Chef', ['neue', 'neues', 'neuer'], 'neuer'),
      build('המכונית החדשה', 'das ___ Auto', ['neue', 'neues', 'neuen'], 'neue'),
      build('בדירה יפה', 'in einer ___ Wohnung', ['schöner', 'schöne', 'schönen'], 'schönen'),
    ],
  },
  {
    id: 'sie-du-sachlich',
    trackId: 'patterns',
    targetTrackLevel: 7,
    titleL1: '{Sie} או {du}, ואיך אומרים ״לא״ בלי דוגרי',
    summaryL1: 'לזר {Sie}. את המעבר מציע הבכיר. ובישיבה מבקרים את הרעיון, לא את האדם.',
    relatedTags: [
      'trap:social_formula', 'pattern:polite-to-strangers', 'pattern:disagree-politely', 'pattern:call-koennten-sie',
      'pattern:call-duzen', 'pattern:call-nicht-sicher', 'pattern:call-wie-gehts', 'pattern:call-kaffee', 'pattern:call-danke',
      'pattern:call-zahlen', 'pattern:call-mahlzeit', 'pattern:call-feierabend',
    ],
    explanationBlocks: [
      {
        ruleL1: '{Sie} לכל מבוגר שלא הכרתם: פקיד, שכן, רופאה. {du} לילדים, לחברים, וברוב מקומות העבודה הצעירים. לא בטוחים? {Sie}.',
        examples: [example('Könnten [Sie] mir kurz helfen?', 'תוכלו לעזור לי רגע?'), example('Kannst [du] mir kurz helfen?', 'תוכל לעזור לי רגע? (לחבר)')],
      },
      {
        ruleL1: 'המעבר ל-{du} הוא הצעה, והיא של המבוגר או הבכיר. יש גם ביניים, ״{Sie} של המבורג״: שם פרטי עם {Sie}.',
        examples: [example('Wollen wir uns [duzen]?', 'נעבור ל״אתה״?'), example('Anna, könnten [Sie] das machen?', 'אנה, תוכלי לעשות את זה? (עם Sie)')],
      },
      {
        ruleL1: 'בקשה: {Ich hätte gern}, לא {Ich will}. תשובה לתודה בעבודה: {Sehr gerne!}',
        examples: [example('Ich [hätte gern] einen Kaffee.', 'הייתי רוצה קפה'), example('[Sehr gerne!]', 'בשמחה רבה!')],
      },
      {
        ruleL1: 'ענייניות: אומרים דברים ברורים, אבל על העניין. {Ich sehe das etwas anders} חזק מספיק. ״אתה לא מבין״ הוא סוף הפגישה.',
        examples: [example('Ich sehe das [etwas anders].', 'אני רואה את זה קצת אחרת'), example('Da bin ich mir [nicht ganz sicher].', 'בזה אני לא לגמרי בטוח')],
      },
    ],
    hebrewContrastL1: 'דוגרי ישראלי אומר ״אני סומך עליך מספיק כדי להגיד״. אוזן גרמנית שומעת ״אני לא מכבד אותך״. אותו תוכן, עטיפה אחת יותר.',
    drills: [
      build('לפקידה: תוכלי לעזור לי?', '___ mir helfen?', ['Kannst du', 'Könnten Sie', 'Hilf'], 'Könnten Sie'),
      build('בבית קפה', 'Ich ___ gern einen Tee.', ['hätte', 'will', 'muss'], 'hätte'),
      build('אני רואה את זה קצת אחרת', 'Ich sehe das etwas ___.', ['falsch', 'nicht', 'anders'], 'anders'),
      build('הלקוחה הודתה לכם', '___!', ['Kein Problem', 'Sehr gerne', 'Na ja'], 'Sehr gerne'),
      build('הקולגה יוצא הביתה', 'Schönen ___!', ['Mahlzeit', 'Morgen', 'Feierabend'], 'Feierabend'),
    ],
  },
  {
    id: 'tone-dial',
    trackId: 'patterns',
    targetTrackLevel: 8,
    titleL1: 'חוגת הטון: 11 מילים קטנות שאי אפשר לתרגם',
    summaryL1: '{mal} מקטינה, {doch} מזמינה, {halt} משלימה, {schon} מרגיעה. בלעדיהן אתם נשמעים כמו הוראות הפעלה.',
    relatedTags: ['trap:particle', 'trap:discourse', 'pattern:soft-requests', 'pattern:halt-ja-schon', 'pattern:denn-and-ruhig'],
    explanationBlocks: [
      {
        ruleL1: 'בבקשות: {mal} היא ״רגע״, {doch mal} היא ״נו, בוא״. {ruhig} נותנת רשות: {Frag ruhig!}, ״תשאל חופשי״.',
        examples: [example('Komm [mal] her.', 'בוא רגע'), example('Komm [doch mal] her!', 'נו, בוא הנה!'), example('Kommen Sie [ruhig] rein!', 'תיכנסו, תיכנסו!')],
      },
      {
        ruleL1: 'בשאלות: {denn} מחממת, {etwa} נבהלת. {Hast du etwa Angst?} הוא ״מה, אתה מפחד?!״',
        examples: [example('Was machst du [denn] hier?', 'מה אתה עושה כאן?'), example('Hast du [etwa] Angst?', 'מה, אתה מפחד?!')],
      },
      {
        ruleL1: 'בקביעות: {ja} אומרת ״הרי ידוע״, {halt} ו-{eben} ״מה לעשות״, {wohl} ״כנראה״, {schon} ״יהיה בסדר״. אבל {JA} מודגשת באזהרה: ״שלא תעז!״',
        examples: [example('Das ist [halt] so.', 'ככה זה'), example('Das wird [schon].', 'יהיה בסדר'), example('Mach das [ja] nicht!', 'שלא תעז!')],
      },
      {
        ruleL1: 'והדבק של השיחה: {genau} כל חצי דקה, {na ja} כשלא ממש, {stimmt} כשהשתכנעתם, {eigentlich} כשמתחילים לסרב.',
        examples: [example('[Genau]!', 'בדיוק!'), example('[Na ja], es geht.', 'נו, ככה-ככה'), example('[Stimmt].', 'נכון')],
      },
    ],
    hebrewContrastL1: 'גם לנו יש: ״נו״, ״רגע״, ״הרי״, ״כבר״, ״יאללה״. נסו לבקש משהו בלי אף אחת מהן, ותבינו איך נשמעת גרמנית בלי {mal}.',
    drills: [
      build('תוכל רגע לבוא?', 'Kannst du ___ kommen?', ['halt', 'mal', 'etwa'], 'mal'),
      build('ככה זה, מה לעשות', 'Das ist ___ so.', ['halt', 'mal', 'denn'], 'halt'),
      build('יהיה בסדר', 'Das wird ___.', ['denn', 'ruhig', 'schon'], 'schon'),
      build('״אין לך זמן?״ ״דווקא כן!״', '___!', ['Ja', 'Doch', 'Eben'], 'Doch'),
      build('תיכנסו בלי חשש', 'Kommen Sie ___ rein!', ['ruhig', 'etwa', 'wohl'], 'ruhig'),
    ],
  },
  {
    id: 'false-friends',
    trackId: 'patterns',
    targetTrackLevel: 9,
    titleL1: 'תשע עשרה מילים שנראות מוכרות, ולא',
    summaryL1: '{Gift} הוא רעל, {Chef} הוא בוס, ו-{Schmuck} אפשר לומר בקול רם.',
    relatedTags: ['trap:false_friend', 'pattern:false-friend-swaps'],
    explanationBlocks: [
      {
        ruleL1: 'מסוכנות באמת: {das Gift} הוא רעל ומתנה היא {das Geschenk}. {das Rezept} מרופא הוא מרשם. {die Billion} היא אלף מיליארד.',
        examples: [example('Das ist [Gift]!', 'זה רעל!'), example('ein [Geschenk] für dich', 'מתנה בשבילך'), example('eine [Billion]', 'טריליון')],
      },
      {
        ruleL1: 'אנשים ומקומות: {der Chef} מנהל, {der Koch} מבשל. {das Gymnasium} הוא תיכון, {die Fabrik} היא מפעל, ו-{die Rente} היא פנסיה.',
        examples: [example('Mein [Chef] ist nett.', 'הבוס שלי נחמד'), example('Sie geht aufs [Gymnasium].', 'היא לומדת בתיכון')],
      },
      {
        ruleL1: 'מילים קטנות: {bald} בקרוב, {fast} כמעט, {also} אז, {wer} מי, {wo} איפה. ו-{eventuell} הוא רק ״אולי״, {aktuell} הוא ״עדכני״.',
        examples: [example('Ich bin [fast] fertig.', 'אני כמעט מוכן'), example('Bis [bald]!', 'להתראות בקרוב!'), example('[Wer] ist das?', 'מי זה?')],
      },
      {
        ruleL1: 'פעלים ותכונות: {bekommen} לקבל, {spenden} לתרום, {kontrollieren} לבדוק. {brav} ממושמע, {sensibel} רגיש, {sympathisch} נעים.',
        examples: [example('Ich [bekomme] einen Kaffee.', 'אני מקבל קפה'), example('Der Hund ist [brav].', 'הכלב ממושמע'), example('Der [Schmuck] ist schön.', 'התכשיט יפה')],
      },
    ],
    hebrewContrastL1: 'גם מהבית: {Schmuck} ביידיש היא עלבון, ובגרמנית החלון הכי יפה ברחוב. ו-{Handy} הוא לא ״שימושי״, הוא הטלפון שלכם.',
    drills: [
      build('מתנה', 'das ___', ['Gift', 'Geschenk', 'Rezept'], 'Geschenk'),
      build('אני מקבל קפה', 'Ich ___ einen Kaffee.', ['werde', 'becomme', 'bekomme'], 'bekomme'),
      build('קבלה, בבקשה', 'Die ___, bitte!', ['Quittung', 'Rente', 'Rezept'], 'Quittung'),
      build('שכר הדירה', 'die ___', ['Rente', 'Mitte', 'Miete'], 'Miete'),
      build('כמעט מוכן', '___ fertig', ['schnell', 'fast', 'bald'], 'fast'),
    ],
  },
]
