import { type FoundationSource, build, example, hear, said } from './foundationSourceTypes'

export const sentenceCards: readonly FoundationSource[] = [
  {
    id: 'articles-and-joins',
    trackId: 'patterns',
    targetTrackLevel: 1,
    titleL1: 'שבע תוויות, ו-35 התמזגויות מכלל אחד',
    summaryL1: 'העברית מסתפקת ב״ה״. באיטלקית תחילת המילה בוחרת, ומילת היחס נדבקת.',
    relatedTags: [
      'trap:article', 'trap:preposition', 'trap:gender_flip', 'pattern:seven-articles', 'pattern:there-is', 'pattern:inside-nella-nello',
      'pattern:of-and-on', 'pattern:going-to-people', 'pattern:home-and-family', 'letter:lo-gli', 'letter:de-', 'letter:ne-',
    ],
    explanationBlocks: [
      {
        ruleL1: 'זכר: {il treno, i treni}. אבל לפני {z}, {gn}, {ps} או {s} ועוד עיצור: {lo, gli}. לפני תנועה: {l\', gli}.',
        examples: [example('[il] treno, [i] treni', 'הרכבת, הרכבות'), example('[lo] zaino, [gli] zaini', 'תיק הגב, תיקי הגב'), example("[l']amico, [gli] amici", 'החבר, החברים')],
      },
      {
        ruleL1: 'נקבה קלה יותר: {la}, לפני תנועה {l\'}, וברבים תמיד {le}.',
        examples: [example('[la] chiave, [le] chiavi', 'המפתח, המפתחות'), example("[l']amica, [le] amiche", 'החברה, החברות')],
      },
      {
        ruleL1: 'חמש מילות יחס כפול שבע תוויות הן 35 צורות. אבל הכלל אחד: {a, da, su} נשארות, {di} הופכת ל-{de}, {in} ל-{ne}. לפני תנועה או {la, lo, le} ה-{l} נכפלת.',
        examples: [said('de[lla] casa', 'של הבית'), said('ne[llo] zaino', 'בתיק הגב'), said('da[gli] amici', 'אצל החברים'), said("su[ll']arte", 'על אומנות')],
      },
      {
        ruleL1: 'בלי תווית: {a casa, in ufficio}, ובן משפחה אחד ביחיד: {mia sorella}. ברבים היא חוזרת: {le mie sorelle}.',
        examples: [example('Scrivo [a mia] sorella.', 'אני כותב לאחותי'), example('Scrivo [alle mie] sorelle.', 'אני כותב לאחיות שלי')],
      },
    ],
    hebrewContrastL1: 'גם בעברית ״ב״ ו-״ה״ מתמזגות: ״בַּבית״ ולא ״בהבית״. באיטלקית עושים את זה עם חמש מילים, ולא רק באוזן אלא גם בכתב.',
    drills: [
      hear('nella borsa', ['nella borsa', 'della borsa']),
      hear('gli amici', ['le amiche', 'gli amici']),
      build('הסטודנט', '___ studente', ['il', 'lo', "l'"], 'lo'),
      build('המחיר של התיק', 'il prezzo ___ zaino', ['del', 'dallo', 'dello'], 'dello'),
      build('אצל רופא השיניים', '___ dentista', ['dal', 'al', 'nel'], 'dal'),
    ],
  },
  {
    id: 'numbers-and-friends',
    trackId: 'patterns',
    targetTrackLevel: 2,
    titleL1: 'מספרים, שעות, מחירים וחברים מזויפים',
    summaryL1: 'הבדל של אות אחת בין 60 ל-70, ואחת עשרה מילים שנראות מוכרות ומטעות.',
    relatedTags: [
      'trap:number', 'trap:false_friend', 'sound:number-13-30', 'sound:number-14-40', 'sound:number-60-70',
      'pattern:numbers-prices', 'pattern:telling-time', 'pattern:call-quanto-costa', 'pattern:call-che-ore-sono', 'pattern:call-ha-senso',
    ],
    explanationBlocks: [
      {
        ruleL1: '11 עד 16 נגמרים ב-{-dici}, 17 עד 19 מתחילים ב-{dici}. העשרות: {trenta}, ואחר כך תמיד {-anta}.',
        examples: [said('tre[dici]', '13'), said('tren[ta]', '30'), said('quattor[dici]', '14'), said('quar[anta]', '40')],
      },
      {
        ruleL1: '60 כמו {sei}, עם {ss}. 70 כמו {sette}, עם {tt}. זו רק כפולה אחת שמפרידה ביניהם.',
        examples: [said('se[ss]anta', '60'), said('se[tt]anta', '70')],
      },
      {
        ruleL1: 'שעה היא נקבה ורבים: {sono le tre}. רק אחת: {è l\'una}. ״ב״ הוא {alle}.',
        examples: [example("[È l']una.", 'השעה אחת'), example('[Sono le] due e mezza.', 'שתיים וחצי'), example('[Alle] sette.', 'בשבע')],
      },
      {
        ruleL1: 'נראות מוכרות: {i parenti} הם קרובים, {la camera} חדר, {caldo} חם, {morbido} רך, {sensibile} רגיש, {la libreria} חנות ספרים.',
        examples: [example('[I parenti] arrivano.', 'קרובי המשפחה מגיעים'), example('[La camera] è calda.', 'החדר חם'), example('Il pane è [morbido].', 'הלחם רך')],
      },
      {
        ruleL1: 'ועוד: {il burro} חמאה, {attualmente} כרגע, {annoiato} משועמם, {il rumore} רעש. ו״עושה שכל״ הוא {ha senso}. {fa senso} הוא ״מגעיל״.',
        examples: [example('Pane e [burro].', 'לחם וחמאה'), example('[Ha] senso.', 'הגיוני')],
      },
    ],
    hebrewContrastL1: 'בעברית ״שלוש״ ו״שלושים״ נשמעות שונות לגמרי. כאן 13 ו-30, 60 ו-70 קרובים מאוד. במחיר, תחזרו על המספר בקול.',
    drills: [
      hear('sessanta', ['sessanta', 'settanta']),
      hear('quattordici', ['quaranta', 'quattordici']),
      build('השעה אחת', '___ una', ['sono le', "è l'", 'è la'], "è l'"),
      build('הורים', 'i ___', ['parenti', 'genitori', 'padri'], 'genitori'),
      build('זה הגיוני', '___ senso', ['ha', 'fa', 'è'], 'ha'),
    ],
  },
  {
    id: 'lei-and-manners',
    trackId: 'patterns',
    targetTrackLevel: 3,
    titleL1: '{Lei} או {tu}, ואיך לבקש בלי להישמע דוגרי',
    summaryL1: 'לאדם זר פונים בגוף שלישי נקבה, גם לגבר. ומבקשים ב-{vorrei}, לא ב-{voglio}.',
    relatedTags: [
      'trap:formal', 'pattern:formal-lei', 'pattern:call-vorrei', 'pattern:call-bagno', 'pattern:call-grazie-prego', 'pattern:call-come-stai',
      'pattern:call-mi-passi', 'pattern:call-si-accomodi',
    ],
    explanationBlocks: [
      {
        ruleL1: '{Lei} לוקח פועל של ״היא״: {Lei è, Lei ha, mi dà}. אבל התואר לפי האדם: לגבר {stanco}, לאישה {stanca}.',
        examples: [example('Signor Rossi, [Lei è] stanc[o]?', 'מר רוסי, אתה עייף?'), example('Signora, [Lei è] stanc[a]?', 'גברתי, את עייפה?')],
      },
      {
        ruleL1: '״אותך״ הוא {La}, ״לך״ הוא {Le}, לגבר ולאישה: {La ringrazio, posso chiederLe}. ולא מחליפים באמצע ל-{tu}.',
        examples: [example('[La] ringrazio.', 'אני מודה לך'), example('Posso chieder[Le] una cosa?', 'אפשר לשאול אותך משהו?')],
      },
      {
        ruleL1: 'בבר, בחנות, ברחוב: קודם {buongiorno} או {salve}, אחר כך {scusi}, ורק אז הבקשה, ב-{vorrei} או {posso}. {ciao} רק למי שמדברים איתו ב-{tu}.',
        examples: [example('Buongiorno, [vorrei] un caffè, per favore.', 'בוקר טוב, הייתי רוצה קפה, בבקשה'), example("Salve, [mi scusi], dov'è il bagno?", 'שלום, סליחה, איפה השירותים?')],
      },
      {
        ruleL1: 'שבעה שימושים ל-{prego}: תשובה לתודה, ״תיכנס״, ״שב״, ״אחריך״, ״הנה״, ״התור שלך״, ו״סליחה, לא שמעתי?״. לבקש? תמיד {per favore}.',
        examples: [example('Grazie! [Prego!]', 'תודה! בבקשה!'), example('[Prego], si accomodi.', 'בבקשה, תיכנס ושב'), example('Un caffè, [per favore].', 'קפה, בבקשה')],
      },
    ],
    hebrewContrastL1: 'בעברית ישירות היא חום. באיטלקית אותו משפט בדיוק, בלי ברכה ובלי {scusi}, נשמע כמו כעס. זה לא צביעות, זה שלום.',
    drills: [
      hear('scusi', ['scusa', 'scusi']),
      hear('la ringrazio', ['ti ringrazio', 'la ringrazio']),
      build('אפשר קפה? (בבר)', '___ un caffè, per favore', ['voglio', 'vorrei', 'dammi'], 'vorrei'),
      build('מר רוסי, אתה עייף?', 'Signor Rossi, ___ stanco?', ['Lei è', 'tu sei', 'Lei sei'], 'Lei è'),
      build('תשובה לתודה', 'Grazie! ___!', ['Per favore', 'Prego', 'Permesso'], 'Prego'),
    ],
  },
  {
    id: 'backward-verbs',
    trackId: 'patterns',
    targetTrackLevel: 4,
    titleL1: 'פעלים הפוכים: הקפה הוא שעושה',
    summaryL1: '{mi piace, mi serve, mi manchi}: הדבר הוא הנושא, ואתם מקבלים.',
    relatedTags: ['trap:reverse_verb', 'pattern:liking', 'pattern:needing-missing', 'pattern:liked-it'],
    explanationBlocks: [
      {
        ruleL1: '{mi piace il caffè}: הקפה נעים לי. כמה דברים? הפועל ברבים: {mi piacciono i dolci}.',
        examples: [example('Mi [piace] il caffè.', 'אני אוהב קפה'), example('Mi [piacciono] i dolci.', 'אני אוהב מתוקים')],
      },
      {
        ruleL1: 'כך גם צורך: {mi serve una penna, mi servono cinque euro}.',
        examples: [example('Mi [serve] una penna.', 'אני צריך עט'), example('Mi [servono] cinque euro.', 'אני צריך חמישה אירו')],
      },
      {
        ruleL1: 'וגעגוע, הכי מבלבל: {mi manchi} הוא ״אתה חסר לי״. {ti manco?}: אתה מתגעגע אליי?',
        examples: [example('[Mi] manch[i].', 'אני מתגעגע אליך'), example('[Ti] manc[o]?', 'אתה מתגעגע אליי?')],
      },
      {
        ruleL1: 'בעבר: {essere}, והסוף מתאים לדבר. {mi è piaciuta la canzone}, גם כשגבר מדבר.',
        examples: [example('Mi è piaciut[a] la canzone.', 'השיר מצא חן בעיניי'), example('Mi è piaciut[o] il film.', 'הסרט מצא חן בעיניי')],
      },
    ],
    hebrewContrastL1: 'יש לכם כבר את המבנה: ״נמאס לי״, ״חסר לי״, ״כואב לי״, ״מתחשק לי״. אל תתרגמו ״אני אוהב״. תתרגמו ״מתחשק לי״.',
    drills: [
      hear('mi manchi', ['mi manchi', 'ti manco']),
      hear('mi piacciono', ['mi piace', 'mi piacciono']),
      build('אני אוהבת כלבים', 'mi ___ i cani', ['piace', 'piaccio', 'piacciono'], 'piacciono'),
      build('אני צריך את המפתחות', 'mi ___ le chiavi', ['serve', 'servono', 'servo'], 'servono'),
      build('אהבתי את הפיצה', 'la pizza mi è ___', ['piaciuta', 'piaciuto', 'piaciute'], 'piaciuta'),
    ],
  },
  {
    id: 'small-words',
    trackId: 'patterns',
    targetTrackLevel: 5,
    titleL1: 'המילים הקטנות: {ci, ne, ce l\'ho, glielo}',
    summaryL1: 'הן באות לפני הפועל, והמשפט צולע בלעדיהן.',
    relatedTags: ['trap:clitic', 'pattern:how-many-ne', 'pattern:there-ci', 'pattern:i-have-it', 'pattern:combined-pronouns', 'pattern:some-of-it'],
    explanationBlocks: [
      {
        ruleL1: '{ci} היא ״שם״ או ״בזה״. {ne} היא ״מהם״ או ״על זה״, וחובה כשאומרים רק מספר.',
        examples: [example('[Ci] vado domani.', 'אני הולך לשם מחר'), example('[Ne] prendo due.', 'אני לוקח שניים'), example('[Ne] parliamo dopo.', 'נדבר על זה אחר כך')],
      },
      {
        ruleL1: '״יש לי״ בתור תשובה הוא {ce l\'ho}. נשמע צֶ׳ה-לוֹ, שתי הברות.',
        examples: [said("[Ce l'ho].", 'יש לי'), said("Non [ce l'ho].", 'אין לי')],
      },
      {
        ruleL1: 'שתי מילים קטנות ביחד: קודם למי, אחר כך מה, ו-{mi, ti} הופכות ל-{me, te}. ״לו״ ו״לה״ נבלעות: {glielo}.',
        examples: [example('[Me lo] dici?', 'תגיד לי את זה?'), example('[Glielo] do domani.', 'אתן לו את זה מחר'), example("[Me ne] dai un'altra?", 'תן לי עוד אחת?')],
      },
    ],
    hebrewContrastL1: 'בעברית אומרים ״לקחתי שניים״, וזהו. באיטלקית {ho preso due} נשמע כמו משפט שנקטע באמצע. {ne ho presi due}.',
    drills: [
      hear("ce l'ho", ["ce l'ho", 'ce lo']),
      hear('ne prendo due', ['ne prendo due', 'ne prendo dodici']),
      build('אני הולך לשם מחר', '___ vado domani', ['ne', 'lo', 'ci'], 'ci'),
      build('אתן לה את זה', '___ do io', ['glielo', 'le lo', 'la lo'], 'glielo'),
      build('תן לי שניים מהם', '___ dai due', ['mi ne', 'me ne', 'me li'], 'me ne'),
    ],
  },
  {
    id: 'verbs-with-tails',
    trackId: 'patterns',
    targetTrackLevel: 6,
    titleL1: 'פעלים עם זנב: {farcela, andarsene, volerci}',
    summaryL1: 'הזנב לא מתורגם, ומשנה את המשמעות. לומדים כל אחד כמשפט שלם.',
    relatedTags: ['trap:pronominal', 'pattern:manage-farcela', 'pattern:leaving-time', 'pattern:coping'],
    explanationBlocks: [
      {
        ruleL1: '{fare} הוא לעשות, {farcela} הוא להצליח: {ce la faccio, non ce la faccio più, ce l\'ho fatta}.',
        examples: [example('Non [ce la] faccio più!', 'אני לא יכול יותר!'), example("[Ce l']ho fatta!", 'הצלחתי!')],
      },
      {
        ruleL1: '{andare} הוא ללכת, {andarsene} הוא להסתלק: {me ne vado}.',
        examples: [example('È tardi, [me ne] vado.', 'מאוחר, אני זז')],
      },
      {
        ruleL1: 'זמן: {ci vuole, ci vogliono} לכולם. {ci metto} כמה זה לוקח לי.',
        examples: [example('[Ci vogliono] due ore.', 'זה לוקח שעתיים'), example('[Ci metto] cinque minuti.', 'לוקח לי חמש דקות')],
      },
      {
        ruleL1: '{cavarsela} להסתדר, {prendersela} להיעלב.',
        examples: [example('[Me la] cavo bene.', 'אני מסתדר טוב'), example('Non [te la] prendere!', 'אל תיקח ללב!')],
      },
    ],
    hebrewContrastL1: 'גם לנו יש ״זנבות״ בלי פירוש: ״דפק את זה״, ״עשה את זה בגדול״, ״לך לך״. אף אחד לא שואל מה ה״זה״.',
    drills: [
      hear('me ne vado', ['me ne vado', 'ne vado']),
      hear('ce la faccio', ['ce la faccio', 'la faccio']),
      build('הצלחתי!', "ce l'ho ___", ['fatto', 'fatta', 'fare'], 'fatta'),
      build('זה לוקח שעתיים (לכולם)', '___ due ore', ['ci vogliono', 'ci metto', 'ci vuole'], 'ci vogliono'),
      build('אל תיקחי ללב', 'non ___ prendere', ['ti', 'te la', 'te lo'], 'te la'),
    ],
  },
  {
    id: 'two-pasts',
    trackId: 'patterns',
    targetTrackLevel: 7,
    titleL1: 'שני עברים, ושני פועלי עזר',
    summaryL1: 'מה קרה מול מה היה. ומי לוקח {essere}: מי שזז או השתנה.',
    relatedTags: ['trap:auxiliary', 'pattern:essere-or-avere', 'pattern:i-ate-it', 'pattern:ran-two-ways', 'pattern:background-event'],
    explanationBlocks: [
      {
        ruleL1: 'אירוע שנגמר: {ho mangiato, è arrivato}. רקע, הרגל או מצב: {mangiavo, ero, faceva caldo}.',
        examples: [example('Mentre [mangiavo], [è arrivato] Marco.', 'בזמן שאכלתי הגיע מרקו'), example('Quando [ero] piccolo [andavo] al mare.', 'כשהייתי קטן נסעתי לים')],
      },
      {
        ruleL1: 'סולם: שינוי מקום הוא הכי קרוב ל-{essere}: {è arrivata, è partita}. אחריו להישאר ולהיות: {è rimasta, è stata}. בקצה השני פעולה בלי יעד: {ho camminato, ho lavorato}.',
        examples: [example('Mia sorella [è] partit[a].', 'אחותי נסעה'), example('[È] rimast[a] a casa.', 'היא נשארה בבית'), example('[Ho] camminato tanto.', 'הלכתי הרבה ברגל')],
      },
      {
        ruleL1: 'באמצע יש פעלים שעוברים צד. {ha corso}: רצה, כפעילות. {è corsa a casa}: רצה ליעד.',
        examples: [example('Maria [ha corso] alle Olimpiadi.', 'מריה רצה באולימפיאדה'), example('Maria [è corsa] a casa.', 'מריה רצה הביתה')],
      },
      {
        ruleL1: 'עם {essere} הסוף מתאים למי שעשה. עם {avere} הוא קפוא, אלא אם {lo, la, li, le} באו לפניו: {l\'ho mangiata}.',
        examples: [example('Ho mangiat[o] la pizza.', 'אכלתי את הפיצה'), example("L'ho mangiat[a].", 'אכלתי אותה')],
      },
    ],
    hebrewContrastL1: '״הלכתי לים״ יכול להיות פעם אחת או כל קיץ. בעברית ההקשר עושה את העבודה, באיטלקית הפועל: {sono andato} או {andavo}.',
    drills: [
      hear('è partita', ['è partita', 'è partito']),
      hear('andavo al mare', ['andavo al mare', 'andiamo al mare']),
      build('היא הגיעה', '___ arrivata', ['ha', 'è', 'era stato'], 'è'),
      build('הלכתי ברגל', '___ camminato', ['ho', 'sono', 'è'], 'ho'),
      build('העוגה? אכלתי אותה', "l'ho ___", ['mangiato', 'mangiata', 'mangiati'], 'mangiata'),
    ],
  },
  {
    id: 'hope-and-think',
    trackId: 'patterns',
    targetTrackLevel: 8,
    titleL1: 'תקווה ודעה: {congiuntivo} בתשע צורות',
    summaryL1: 'קודם בודקים אם בכלל צריך. אם כן, תשע צורות מכסות כמעט כל שיחה.',
    relatedTags: ['trap:verb_mood', 'pattern:i-think-di', 'pattern:hope-that', 'pattern:important-that', 'pattern:sorry-that', 'pattern:i-guess'],
    explanationBlocks: [
      {
        ruleL1: 'אותו אדם בשני החלקים? בלי הצורה הזאת. {di} ושם הפועל: {penso di avere ragione}.',
        examples: [example('Penso [di avere] ragione.', 'אני חושב שאני צודק'), example('Spero [di arrivare] presto.', 'אני מקווה להגיע מוקדם')],
      },
      {
        ruleL1: 'אדם אחר? {che}, ואז: {sia, abbia, stia, vada, venga, faccia, possa, dica, sappia}. אותה צורה ל״אני״, ״את״ ו״הוא״, ולכן אומרים את הכינוי.',
        examples: [example('Spero che tu [stia] bene.', 'אני מקווה שאתה בסדר'), example('È importante che tu [venga].', 'חשוב שתבוא'), example('È meglio che lo [dica] subito.', 'כדאי שיגיד את זה מיד')],
      },
      {
        ruleL1: 'בשיחה יש דרך עוקפת: {mi sa che}, ״נראה לי ש״, עם פועל רגיל. גם {penso che è} נשמע ברחוב, אבל בריאיון עבודה או במייל עדיף {sia}.',
        examples: [example('[Mi sa che] non viene.', 'נראה לי שהוא לא בא'), example('Penso che [sia] tardi.', 'אני חושבת שמאוחר')],
      },
    ],
    hebrewContrastL1: '״חשוב שתבוא״, לא ״חשוב שאתה בא״. גם בעברית משהו משתנה אחרי ״חשוב ש״. כאן זה קורה גם אחרי ״אני חושב ש״.',
    drills: [
      hear('che tu venga', ['che tu venga', 'che tu vada']),
      hear('spero che sia', ['spero che sia', 'spero che stia']),
      build('אני חושב שאני צודק', 'penso ___ ragione', ['di avere', 'che avere', 'di ho'], 'di avere'),
      build('אני מקווה שאתה בסדר', 'spero che tu ___ bene', ['stai', 'stia', 'stare'], 'stia'),
      build('נראה לי שהוא לא בא', 'mi sa che non ___', ['venga', 'venire', 'viene'], 'viene'),
    ],
  },
  {
    id: 'talk-glue',
    trackId: 'patterns',
    targetTrackLevel: 9,
    titleL1: 'דבק שיחה, ומנגינה של שאלה',
    summaryL1: '{allora, dai, magari, mica, boh}: מילים קטנות שעושות מכם חלק מהשיחה.',
    relatedTags: ['trap:discourse', 'pattern:not-at-all', 'pattern:call-figurati', 'pattern:call-ma-dai', 'pattern:call-in-bocca-al-lupo', 'pattern:call-crepi'],
    explanationBlocks: [
      {
        ruleL1: 'לפתוח ולסגור: {allora} ״אז״, {cioè} ״כלומר״, {insomma} ״בקיצור״, {comunque} ״בכל מקרה״.',
        examples: [example('[Allora], andiamo?', 'אז הולכים?'), example('[Insomma], non viene.', 'בקיצור, הוא לא בא')],
      },
      {
        ruleL1: 'להגיב: {dai!} נו, בחייך. {magari!} הלוואי. {boh} אין לי מושג. {vabbè} טוב, לא נורא. {figurati!} שטויות.',
        examples: [example('[Ma dai!] Sul serio?', 'לא נכון! ברצינות?'), example('Al mare? [Magari!]', 'לים? הלוואי!'), example('[Boh], non lo so.', 'אין לי מושג')],
      },
      {
        ruleL1: 'בשאלה הסדר לא משתנה, רק המנגינה: היא עולה על ההברה המוטעמת האחרונה, ולא על סוף המשפט.',
        examples: [example('Vieni a cena.', 'אתה בא לארוחת ערב.'), example('Vieni a [cena]?', 'אתה בא לארוחת ערב?')],
      },
      {
        ruleL1: 'המבטא הישראלי כמעט שטוח. הגזימו: באיטלקית התנועה המוטעמת ארוכה וגבוהה, והשאר קל.',
        examples: [example('Non è [mi]ca facile!', 'זה בכלל לא קל!'), example('In bocca al [lu]po!', 'בהצלחה!')],
      },
    ],
    hebrewContrastL1: 'גם ״נו״, ״יאללה״ ו״די נו״ לא נמצאות בספרי לימוד, ובלעדיהן אי אפשר לדבר עברית. זה בדיוק אותו דבר.',
    drills: [
      hear('Vieni a cena?', ['Vieni a cena.', 'Vieni a cena?'], 'שאלה או קביעה?'),
      hear('ma dai', ['ma dai', 'ma vai']),
      build('הלוואי!', 'Al mare? ___!', ['Mica', 'Boh', 'Magari'], 'Magari'),
      build('זה בכלל לא קל', 'non è ___ facile', ['mica', 'dai', 'ecco'], 'mica'),
      build('אין לי מושג', '___, non lo so', ['Vabbè', 'Boh', 'Allora'], 'Boh'),
    ],
  },
]
