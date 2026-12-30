import { numberCard } from './numberSources'
import { type FoundationSource, build, example } from './foundationSourceTypes'

/** Cards on sentences and on how people speak. */
export const sentenceCards: readonly FoundationSource[] = [
  {
    id: 'bonjour-ritual',
    trackId: 'patterns',
    targetTrackLevel: 2,
    titleL1: 'טקס ה-{Bonjour}, {tu}/{vous} וריכוך הדוגרי',
    summaryL1: 'למה בקשה טובה בלי {bonjour} נגמרת בפרצוף חמוץ.',
    relatedTags: [
      'trap:social_formula', 'pattern:je-voudrais', 'pattern:est-ce-que-je-pourrais', 'pattern:je-voulais-savoir', 'pattern:desaccord-poli', 'pattern:tu-ou-vous', 'pattern:changer-de-registre',
    ],
    explanationBlocks: [
      {
        ruleL1: 'קודם מכירים באדם, ורק אז מבקשים: {bonjour}, בקשה, {merci}, {au revoir}. בכל חנות, בכל פעם.',
        examples: [example('Bonjour, monsieur !', 'שלום, אדוני!'), example('Merci, bonne journée !', 'תודה, יום טוב!')],
      },
      {
        ruleL1: '{vous} לכל מבוגר שאינכם מכירים. {tu} לחברים, לילדים ולעמיתים קרובים. עוברים רק אחרי שמציעים.',
        examples: [example('On peut se tutoyer ?', 'אפשר לדבר ב״אתה״?'), example('Vous vous appelez comment ?', 'איך קוראים לך?')],
      },
      {
        ruleL1: 'מרככים בעזרת עבר או תנאי: ״רציתי״, ״הייתי רוצה״. הפועל נשאר אותו פועל, רק הטון משתנה.',
        examples: [
          example('Je [voudrais] un café.', 'הייתי רוצה קפה'),
          example('Je [voulais] savoir si c\'est ouvert.', 'רציתי לדעת אם פתוח'),
          example("J'[aurais voulu] un renseignement.", 'הייתי מבקש פרט אחד'),
        ],
      },
    ],
    hebrewContrastL1: 'בישראל ישירות היא חמימות: לא מבזבזים זמן. בצרפת הטקס הוא החמימות, ומי שמדלג עליו נשמע כועס.',
    drills: [
      build('נכנסתם למאפייה. מה קודם?', '___, madame !', ['Une baguette', 'Bonjour', 'Merci'], 'Bonjour'),
      build('הייתי רוצה לחם', '___ du pain.', ['Je veux', 'Je voudrais', 'Donnez'], 'Je voudrais'),
      build('סליחה על ההפרעה', '___ de vous déranger.', ['Pardon', 'Excusez-moi', 'Désolé que'], 'Excusez-moi'),
      build('בבקשה (לחבר)', "___, un café.", ["S'il vous plaît", "S'il te plaît"], "S'il te plaît"),
      build('יום טוב!', 'Bonne ___ !', ['jour', 'journée', 'matin'], 'journée'),
    ],
  },
  numberCard,
  {
    id: 'spoken-french',
    trackId: 'patterns',
    targetTrackLevel: 4,
    titleL1: 'צרפתית של ספר מול צרפתית של רחוב',
    summaryL1: '{on} במקום {nous}, {ne} שנעלם, ומילים שנדחסות.',
    relatedTags: [
      'trap:spoken_reduction', 'pattern:on-va', 'pattern:pas-sans-ne', 'pattern:il-y-a-tu-as', 'pattern:questions-parlees', 'pattern:colle-de-conversation',
    ],
    explanationBlocks: [
      {
        ruleL1: '״אנחנו״ בשיחה הוא {on}, עם פועל של יחיד. {nous} נשאר לכתב ולהדגשה.',
        examples: [example('[On va] au marché.', 'אנחנו הולכים לשוק'), example('[On est] là.', 'אנחנו כאן')],
      },
      {
        ruleL1: 'ה-{ne} של השלילה נעלם. את ה״לא״ שומעים רק ב-{pas}. בכתב מחזירים אותו.',
        examples: [
          example("C'est [pas] grave.", 'לא נורא', 'סֶה פָּא גְרָאב'),
          example('Je sais [pas].', 'אני לא יודע', 'ז׳ֶה סֶה פָּא'),
        ],
      },
      {
        ruleL1: 'מילים נפוצות נדחסות. לא חייבים לדבר כך, אבל בלי זה לא מבינים אף אחד.',
        examples: [
          example('[Chuis] là.', 'אני כאן ({je suis})', 'שְׁוִּוי לָה'),
          example("[Y'a] un problème.", 'יש בעיה ({il y a})', 'יָא אֶ~ פְּרוֹבְּלֶם'),
          example("[T'as] raison.", 'אתה צודק ({tu as})', 'טָא רֶזוֹ~'),
          example('[Faut] partir.', 'צריך ללכת ({il faut})', 'פוֹ פָּרְטִיר'),
        ],
      },
      {
        ruleL1: 'שלוש דרכים לשאול: בטון, עם {est-ce que}, ועם מילת שאלה בסוף. ההיפוך נשמע כמו מכתב.',
        examples: [example('Tu viens ?', 'אתה בא?'), example('Est-ce que tu viens ?', 'אתה בא?'), example('Tu vas où ?', 'לאן אתה הולך?')],
      },
    ],
    hebrewContrastL1: 'גם אנחנו כותבים ״אני לא יודע״ ואומרים ״אנ׳לודע״. ההבדל הוא שכאן רוב הלומדים פוגשים רק את הגרסה הכתובה.',
    drills: [
      build('אנחנו הולכים', 'On ___.', ['allons', 'va', 'vont'], 'va'),
      build('לא נורא (בכתב)', "Ce ___ pas grave.", ['est', "n'est", 'ne'], "n'est"),
      build('איפה אתה? (בשיחה)', 'Tu es ___ ?', ['quoi', 'où', 'que'], 'où'),
      build('יש מקום (בכתב)', '___ de la place.', ["Y'a", 'Il y a', 'Il est'], 'Il y a'),
      build('בכתב, במקום {chuis}', '___ fatigué.', ['Je suis', "J'ai", 'Je sais'], 'Je suis'),
    ],
  },
  {
    id: 'articles-and-gender',
    trackId: 'patterns',
    targetTrackLevel: 6,
    titleL1: '{le}, {un}, {du}: שלוש תוויות, ומין הפוך',
    summaryL1: 'שום שם עצם לא הולך לבד, ושמש היא זכר.',
    relatedTags: [
      'trap:gender_flip', 'pattern:genre-articles', 'pattern:partitif', 'pattern:contractions',
    ],
    explanationBlocks: [
      {
        ruleL1: '{un}/{une} אחד מתוך כמה, {le}/{la} זה המוכר או הדבר באופן כללי, {du}/{de la} כמות בלי מספר.',
        examples: [example("J'aime [le] café.", 'אני אוהב קפה'), example('Je bois [du] café.', 'אני שותה קפה'), example('Je prends [un] café.', 'אני לוקח קפה (כוס)')],
      },
      {
        ruleL1: 'אחרי שלילה כולן הופכות ל-{de}.',
        examples: [example("Je n'ai [pas de] voiture.", 'אין לי מכונית'), example("Il n'y a [pas de] pain.", 'אין לחם')],
      },
      {
        ruleL1: '{à} ו-{de} נדבקות ל-{le} ול-{les}, כמו ״ב״ ו״ה״ שהופכות ל״בַּ״. ל-{la} הן לא נדבקות.',
        examples: [example('Je vais [au] bureau.', 'אני הולך למשרד'), example('la porte [du] café', 'הדלת של בית הקפה'), example('Je suis [à la] maison.', 'אני בבית')],
      },
      {
        ruleL1: 'המין לא עובר מעברית. לומדים את התווית יחד עם המילה, כאילו הן מילה אחת.',
        examples: [example('[le] soleil', 'שמש (זכר)'), example('[la] lune', 'ירח (נקבה)'), example('[la] table', 'שולחן (נקבה)'), example('[le] problème', 'בעיה (זכר)')],
      },
    ],
    hebrewContrastL1: 'בעברית ״אכלתי לחם״ שלם. {j\'ai mangé pain} נשמע חתוך, כאילו נפלה מילה.',
    drills: [
      build('אני שותה מים', 'Je bois ___ eau.', ['du', "de l'", 'la'], "de l'"),
      build('אין לי חתול', "Je n'ai pas ___ chat.", ['un', 'le', 'de'], 'de'),
      build('אני הולך לשוק', 'Je vais ___ marché.', ['à le', 'au', 'à la'], 'au'),
      build('השמש', '___ soleil', ['la', 'le', 'une'], 'le'),
      build('המכונית', '___ voiture', ['le', 'un', 'la'], 'la'),
    ],
  },
  {
    id: 'faux-amis',
    trackId: 'patterns',
    targetTrackLevel: 9,
    titleL1: '11 מילים שנראות אנגלית ומטעות',
    summaryL1: 'חלקן מביכות, חלקן סתם מבלבלות. לכל אחת יש תחליף.',
    relatedTags: ['trap:false_friend'],
    explanationBlocks: [
      {
        ruleL1: 'המביכות: {excité} נשמע מיני, ו-{préservatif} הוא קונדום. אומרים {j\'ai hâte} ו-{conservateur}.',
        examples: [example("J'ai [hâte] de te voir.", 'אני מתרגש לראות אותך'), example('un pain sans [conservateur]', 'לחם בלי חומר משמר')],
      },
      {
        ruleL1: '{actuellement} הוא ״כרגע״, ו״בעצם״ הוא {en fait}. {sensible} הוא רגיש, והגיוני הוא {raisonnable}.',
        examples: [example('[En fait], je reste.', 'בעצם אני נשאר'), example("C'est [raisonnable].", 'זה הגיוני')],
      },
      {
        ruleL1: '{attendre} לחכות, {assister à} להשתתף. {demander} לבקש, {exiger} לדרוש. {rester} להישאר, {se reposer} לנוח.',
        examples: [example("J'[attends] le bus.", 'אני מחכה לאוטובוס'), example("J'[assiste] à la réunion.", 'אני משתתף בישיבה'), example('Je [reste] ici.', 'אני נשאר כאן')],
      },
      {
        ruleL1: '{blesser} לפצוע, {bénir} לברך. {supporter} לסבול, {soutenir} לתמוך. {librairie} חנות ספרים, {bibliothèque} ספרייה.',
        examples: [example('Je ne [supporte] pas le bruit.', 'אני לא סובל רעש'), example('Je te [soutiens].', 'אני תומך בך'), example('la [bibliothèque]', 'הספרייה')],
      },
      {
        ruleL1: '{passer un examen} הוא רק לגשת. לעבור אותו זה {réussir}.',
        examples: [example("J'ai [passé] un examen.", 'ניגשתי למבחן'), example("J'ai [réussi] mon examen.", 'עברתי את המבחן')],
      },
    ],
    hebrewContrastL1: 'גם העברית שאלה חלק מהמילים האלה, ולכן הן מרגישות מוכרות פעמיים. דווקא אז כדאי לעצור.',
    drills: [
      build('אני מתרגש לבוא', "J'ai ___ de venir.", ['excité', 'hâte', 'hâté'], 'hâte'),
      build('בעצם, אני מעדיף תה', '___, je préfère le thé.', ['Actuellement', 'En fait'], 'En fait'),
      build('עברתי את המבחן!', "J'ai ___ l'examen !", ['passé', 'réussi'], 'réussi'),
      build('אני שואל ספר מהספרייה', 'à la ___', ['librairie', 'bibliothèque'], 'bibliothèque'),
      build('אני תומך בך', 'Je te ___.', ['supporte', 'soutiens'], 'soutiens'),
    ],
  },
  {
    id: 'two-pasts',
    trackId: 'patterns',
    targetTrackLevel: 13,
    titleL1: 'שני עברים: תמונה מול אירוע',
    summaryL1: '{imparfait} מצייר את הרקע, {passé composé} מזיז את הסיפור.',
    relatedTags: ['trap:verb_aspect', 'pattern:passe-ou-imparfait', 'pattern:croisements'],
    explanationBlocks: [
      {
        ruleL1: 'מה היה מסביב, מה היה תמיד, איך הרגשתם: {imparfait}. הסיפור עומד במקום.',
        examples: [example('Il [pleuvait].', 'ירד גשם'), example("Quand j'[étais] petit, je [jouais] ici.", 'כשהייתי קטן שיחקתי כאן')],
      },
      {
        ruleL1: 'מה קרה, ונגמר: {passé composé}. אפשר לשאול ״ואז מה?״.',
        examples: [example('Il [est tombé].', 'הוא נפל'), example("J'[ai fermé] la porte.", 'סגרתי את הדלת')],
      },
      {
        ruleL1: 'כמה פעלים מחליפים משמעות. המצב נמשך, והרגע משנה משהו.',
        examples: [
          example('Je [savais].', 'ידעתי'), example("J'[ai su].", 'נודע לי'),
          example('Je [voulais] partir.', 'רציתי ללכת'), example("J'[ai voulu] partir.", 'ניסיתי ללכת'),
        ],
      },
    ],
    hebrewContrastL1: '״ידעתי״ ו״נודע לי״: בעברית מחליפים פועל, בצרפתית מחליפים זמן. חשבו על סרט: מצלמה שעומדת, ואז משהו קורה.',
    drills: [
      build('ירד גשם כשהגעתי', "Il ___ quand je suis arrivé.", ['a plu', 'pleuvait'], 'pleuvait'),
      build('פתאום הטלפון צלצל', 'Soudain, le téléphone ___.', ['a sonné', 'sonnait'], 'a sonné'),
      build('נודע לי אתמול', "___ hier.", ['Je savais', "J'ai su"], "J'ai su"),
      build('ניסיתי לקום', '___ me lever.', ['Je voulais', "J'ai voulu"], "J'ai voulu"),
      build('כל יום שתינו קפה', 'Chaque jour, on ___ un café.', ['a bu', 'buvait'], 'buvait'),
    ],
  },
  {
    id: 'subjunctive-chunks',
    trackId: 'patterns',
    targetTrackLevel: 19,
    titleL1: 'שמונה צירופים במקום טבלת {subjonctif}',
    summaryL1: 'אחרי ״צריך ש״, ״רוצה ש״ ו״לפני ש״ בא פועל אחר. לומדים אותו שלם.',
    relatedTags: ['pattern:il-faut-que', 'pattern:je-veux-que'],
    explanationBlocks: [
      {
        ruleL1: 'אחרי {il faut que}, הצירופים שתשמעו כל הזמן:',
        examples: [
          example("Il faut que j'[y aille].", 'אני צריך ללכת'),
          example('Il faut que je [fasse] ça.', 'אני צריך לעשות את זה'),
          example("Il faut que tu [sois] là.", 'אתה צריך להיות שם'),
          example("Il faut qu'on [ait] le temps.", 'צריך שיהיה לנו זמן'),
        ],
      },
      {
        ruleL1: 'אותם צירופים באים גם אחרי ״רוצה ש״, ״לפני ש״ ו״כדי ש״.',
        examples: [
          example('Je veux que tu [viennes].', 'אני רוצה שתבוא'),
          example("avant qu'il [parte]", 'לפני שהוא הולך'),
          example('pour que tu [comprennes]', 'כדי שתבין'),
          example('Je veux que tu [saches].', 'אני רוצה שתדע'),
        ],
      },
      {
        ruleL1: 'כשאותו אדם עושה את שני הדברים, אין צורך בזה: שם פועל רגיל.',
        examples: [example('Je veux [partir].', 'אני רוצה ללכת'), example('avant de [partir]', 'לפני שאני הולך')],
      },
    ],
    hebrewContrastL1: 'גם בעברית ״אני רוצה שתבוא״ ולא ״שאתה בא״. התחושה ש״משהו מתחלף אחרי ש״ כבר אצלכם.',
    drills: [
      build('אני צריך ללכת', "Il faut que j'y ___.", ['vais', 'aille', 'aller'], 'aille'),
      build('אני רוצה שתבוא', 'Je veux que tu ___.', ['viens', 'venir', 'viennes'], 'viennes'),
      build('אני צריך לעשות את זה', 'Il faut que je ___ ça.', ['fais', 'fasse', 'faire'], 'fasse'),
      build('לפני שהוא הולך', "avant qu'il ___", ['part', 'partir', 'parte'], 'parte'),
      build('אני רוצה ללכת', 'Je veux ___.', ['que je parte', 'partir', 'pars'], 'partir'),
    ],
  },
]
