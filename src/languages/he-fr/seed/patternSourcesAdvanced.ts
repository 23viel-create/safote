import { type PatternSource, drill, heardForm, imitate } from './patternSourceTypes'

/** Patterns for stages 5 to 12. */
export const advancedPatterns: readonly PatternSource[] = [
  {
    id: 'liaison-obligatoire', tier: 2,
    frame: 'les‿[amis]',
    contrastTipL1: 'אחרי מילה קטנה שמסתיימת באות שותקת, תנועה מעירה אותה: {les amis} הוא ״לֶזָמִי״. הסימן {‿} מראה איפה מחברים, והקו {|} איפה לא.',
    intro: { chunks: ['Vous‿avez', 'deux‿enfants ?'], slotIndices: [0, 1], meaningL1: 'יש לכם שני ילדים?' },
    drills: [
      drill('החברים שלי', '___ sont là.', ['Mes | amis', 'Mes‿amis'], 'Mes‿amis'),
      drill('שני אירו', 'Ça fait ___.', ['deux | euros', 'deux‿euros'], 'deux‿euros'),
      drill('מעניין מאוד', "C'est ___.", ['très | intéressant', 'très‿intéressant'], 'très‿intéressant'),
      drill('ילד קטן', '___ joue dehors.', ['Un petit | enfant', 'Un petit‿enfant'], 'Un petit‿enfant'),
      drill('הם גרים כאן', '___ ici.', ['Ils | habitent', 'Ils‿habitent'], 'Ils‿habitent'),
    ],
    imitations: [
      imitate("Ils ont deux enfants et un petit appartement.", 'כמה ילדים יש להם?', ['שניים', 'שלושה'], 0, ['Ils‿ont deux‿enfants et un petit‿appartement.', 'אִיל זוֹ~ דֶוּ זָ~פָ~ אֶה אֶ~ פֶּטִי טָפָּרְטְמָ~']),
      imitate('Nos amis arrivent dans une heure.', 'מתי החברים מגיעים?', ['בעוד יום', 'בעוד שעה'], 1, ["Nos‿amis arrivent dans‿une heure.", 'נוֹ זָמִי אָרִיב דָ~ זִוּן אֶוּר']),
    ],
  },
  {
    id: 'liaison-interdite', tier: 2,
    frame: 'les | [héros]',
    contrastTipL1: 'מי שלמד לחבר נוטה לחבר יותר מדי. אחרי {et} לא מחברים אף פעם, וגם לא לפני {h} חוסמת, {onze}, או אחרי שם עצם ביחיד.',
    intro: { chunks: ['Les | héros', 'et | ils', 'arrivent'], slotIndices: [0, 1], meaningL1: 'הגיבורים, והם מגיעים' },
    drills: [
      drill('הגיבורים (לא האפסים!)', '___ du film', ['les‿héros', 'les | héros'], 'les | héros'),
      drill('שעועית', 'Je voudrais ___.', ['des‿haricots', 'des | haricots'], 'des | haricots'),
      drill('לחם וביצה', 'du pain ___', ['et‿un œuf', 'et | un œuf'], 'et | un œuf'),
      drill('אחד-עשר הילדים', '___ de la classe', ['les‿onze enfants', 'les | onze enfants'], 'les | onze enfants'),
      drill('הכלב נובח', '___ la nuit.', ['Le chien‿aboie', 'Le chien | aboie'], 'Le chien | aboie'),
    ],
    imitations: [
      imitate('Les héros du film sont très drôles.', 'מי מצחיק?', ['הגיבורים', 'השכנים'], 0),
      imitate('Il est tard et il est fatigué.', 'איך הוא מרגיש?', ['רעב', 'עייף'], 1),
    ],
  },
  {
    id: 'je-voulais-savoir', tier: 2,
    frame: 'Je voulais savoir si [X]',
    contrastTipL1: '״תגיד, יש לך…?״ הוא דוגרי טוב בעברית. בצרפתית הולכים צעד אחורה, לעבר: ״רציתי לדעת אם…״.',
    intro: {
      chunks: ['Je voulais savoir si', 'vous étiez libre', 'demain'], slotIndices: [1],
      meaningL1: 'רציתי לדעת אם אתה פנוי מחר',
      ...heardForm(["J'voulais savoir si vous étiez libre demain", 'ז׳ְווּלֶה סָווּאָר סִי ווּ זֶטְיֶה לִיבְר דְמֶ~']),
    },
    drills: [
      drill('רציתי לדעת אם יש מקום', '___ il y avait de la place.', ['Je sais si', 'Je voulais savoir si', 'Je veux que'], 'Je voulais savoir si'),
      drill('הייתי רוצה מידע (הכי עדין)', '___ un renseignement.', ["J'ai voulu", 'Je veux', "J'aurais voulu"], "J'aurais voulu"),
      drill('רציתי לשאול אותך משהו', 'Je voulais ___ quelque chose.', ['te demander', 'demande', 'tu demandes'], 'te demander'),
      drill('חשבתי שאולי נוכל להיפגש', '___ on pourrait se voir.', ['Je pense', 'Je me disais que', 'Tu dois'], 'Je me disais que'),
      drill('האם זה יהיה אפשרי מחר?', 'Est-ce que ce ___ possible demain ?', ['serait', 'est', 'sera pas'], 'serait'),
    ],
    imitations: [
      imitate("Je voulais savoir si le magasin était ouvert.", 'מה הוא רוצה לדעת?', ['אם החנות פתוחה', 'כמה זה עולה'], 0, ["J'voulais savoir si l'magasin était ouvert.", 'ז׳ְווּלֶה סָווּאָר סִי לְמָגָזֶ~ אֶטֶה אוּבֶר']),
      imitate("J'aurais voulu parler au directeur.", 'עם מי הוא רוצה לדבר?', ['עם השכן', 'עם המנהל'], 1),
    ],
  },
  {
    id: 'desaccord-poli', tier: 2,
    frame: 'Je vois ce que tu veux dire, mais [X]',
    contrastTipL1: '״לא נכון״ ו״אתה טועה״ הם פתיחה לריב. קודם אומרים מה הבנתם, ורק אחר כך {mais}.',
    intro: {
      chunks: ['Je vois ce que tu veux dire,', 'mais', "je ne suis pas d'accord"], slotIndices: [2],
      meaningL1: 'אני מבין למה אתה מתכוון, אבל אני לא מסכים',
      ...heardForm(["J'vois c'que tu veux dire, mais chuis pas d'accord", 'ז׳ְווּאָה סְקֶה טִוּ וֶוּ דִיר, מֶה שְׁוִּוי פָּא דָקוֹר']),
    },
    drills: [
      drill('אני מבין אותך, אבל זה יקר', '___, mais c\'est cher.', ['Tu as tort', 'Je vois ce que tu veux dire', 'Non'], 'Je vois ce que tu veux dire'),
      drill('אני לא לגמרי מסכים', "Je ne suis pas ___ d'accord.", ['tout à fait', 'très', 'beaucoup'], 'tout à fait'),
      drill('זה נכון, אבל אין לנו זמן', "C'est vrai, ___ on n'a pas le temps.", ['donc', 'mais', 'parce que'], 'mais'),
      drill('אתה בטוח? (עדין)', '___ sûr ?', ['Tu es', 'Tu as', 'Tu fais'], 'Tu es'),
      drill('מה דעתך על רעיון אחר?', "Et si ___ autrement ?", ['on fait', 'on faisait', 'on fera'], 'on faisait'),
    ],
    imitations: [
      imitate("Je vois ce que tu veux dire, mais c'est trop loin.", 'מה הבעיה?', ['זה רחוק', 'זה יקר'], 0, ["J'vois c'que tu veux dire, mais c'est trop loin.", 'ז׳ְווּאָה סְקֶה טִוּ וֶוּ דִיר, מֶה סֶה טְרוֹ לוּאֶ~']),
      imitate("Ce n'est pas une mauvaise idée, mais je préfère attendre.", 'מה היא מעדיפה?', ['להתחיל מיד', 'לחכות'], 1, ["C'est pas une mauvaise idée, mais j'préfère attendre.", 'סֶה פָּא זִוּן מוֹבֶז אִידֶה, מֶה שְׁפְּרֶפֶר אָטָ~דְר']),
    ],
  },
  {
    id: 'tu-ou-vous', tier: 2,
    frame: '[Tu / Vous] + verbe',
    contrastTipL1: '״אתה״ אחת בעברית לכולם. בצרפתית כל משפט מגלה כמה אתם קרובים, ומחליפים הכול יחד: {tu, te, ton} מול {vous, vous, votre}.',
    intro: {
      chunks: ['Vous pouvez', 'me donner', 'votre numéro ?'], slotIndices: [0, 2],
      meaningL1: 'אפשר את המספר שלך? (בנימוס)',
    },
    drills: [
      drill('איך קוראים לך? (לילד)', "___ comment ?", ['Vous vous appelez', "Tu t'appelles", 'Tu vous appelles'], "Tu t'appelles"),
      drill('יש לך את התיק שלך? (למנהלת)', 'Vous avez ___ ?', ['ton sac', 'votre sac', 'son sac'], 'votre sac'),
      drill('בבקשה (לחבר)', 'Un café, ___.', ["s'il vous plaît", "s'il te plaît", "s'il tu plaît"], "s'il te plaît"),
      drill('אתה יודע? (למוכר)', '___ où est la gare ?', ['Tu sais', 'Vous savez', 'Vous sais'], 'Vous savez'),
      drill('אפשר לעבור ל״אתה״?', 'On peut ___ ?', ['se vouvoyer', 'se tutoyer', 'tu parler'], 'se tutoyer'),
    ],
    imitations: [
      imitate('Vous pouvez me donner votre adresse ?', 'למי הוא מדבר?', ['לאדם זר', 'לחבר טוב'], 0, ["Vous pouvez m'donner votre adresse ?", 'ווּ פּוּבֶה מְדוֹנֶה ווֹטְר אָדְרֶס']),
      imitate("Tu me donnes ton numéro ?", 'למי היא מדברת?', ['לרופא', 'לחבר'], 1, ["Tu m'donnes ton numéro ?", 'טִוּ מְדוֹן טוֹ~ נִוּמֶרוֹ']),
    ],
  },
  {
    id: 'passe-ou-imparfait', tier: 2,
    frame: '[Imparfait], quand [passé composé]',
    contrastTipL1: 'עבר אחד בעברית, שניים בצרפתית. מה שהיה מסביב: {il pleuvait}. מה שקרה ונגמר: {il est tombé}.',
    intro: {
      chunks: ['Je dormais', 'quand', 'le téléphone a sonné'], slotIndices: [0, 2],
      meaningL1: 'ישנתי כשהטלפון צלצל',
      ...heardForm(["J'dormais quand l'téléphone a sonné", 'ז׳ְדוֹרְמֶה קָ~ לְטֶלֶפוֹן אָה סוֹנֶה']),
    },
    drills: [
      drill('ירד גשם כשיצאתי', '___ quand je suis sorti.', ['Il a plu', 'Il pleuvait', 'Il pleut'], 'Il pleuvait'),
      drill('אכלנו, ופתאום מישהו דפק', 'On mangeait, et soudain quelqu\'un ___.', ['frappait', 'a frappé', 'frappe'], 'a frappé'),
      drill('כשהייתי קטן, גרתי בחיפה', 'Quand ___ petit, j\'habitais à Haïfa.', ["j'ai été", "j'étais", 'je suis'], "j'étais"),
      drill('אתמול ראיתי סרט', 'Hier, ___ un film.', ['je voyais', "j'ai vu", 'je vois'], "j'ai vu"),
      drill('כל קיץ נסענו לים', 'Chaque été, on ___ à la mer.', ['est allés', 'allait', 'va'], 'allait'),
    ],
    imitations: [
      imitate("Il faisait beau, alors on est allés au parc.", 'מה הם עשו?', ['הלכו לפארק', 'נשארו בבית'], 0),
      imitate("Je lisais quand tu as appelé.", 'מה הוא עשה כשהתקשרת?', ['ישן', 'קרא'], 1, ["J'lisais quand t'as appelé.", 'ז׳ְלִיזֶה קָ~ טָא אָפְּלֶה']),
    ],
  },
  {
    id: 'croisements', tier: 2,
    frame: "[Je savais] / [j'ai su]",
    contrastTipL1: 'אותו פועל, שתי מילים בעברית: {je savais} הוא ״ידעתי״, {j\'ai su} הוא ״נודע לי״. {je voulais} הוא ״רציתי״, {j\'ai voulu} הוא ״ניסיתי״.',
    intro: {
      chunks: ['Je ne savais pas,', "je l'ai su", 'hier'], slotIndices: [0, 1],
      meaningL1: 'לא ידעתי, נודע לי אתמול',
      ...heardForm(["J'savais pas, j'l'ai su hier", 'שְׁסָוֶוה פָּא, ז׳ְלֶה סִוּ אִיֶר']),
    },
    drills: [
      drill('ידעתי את זה כל הזמן', '___ depuis le début.', ["Je l'ai su", 'Je le savais', 'Je le sais'], 'Je le savais'),
      drill('נודע לי הבוקר', '___ ce matin.', ['Je le savais', "Je l'ai su", 'Je savais'], "Je l'ai su"),
      drill('ניסיתי לפתוח, אבל זה היה סגור', "___ ouvrir, mais c'était fermé.", ['Je voulais', "J'ai voulu", 'Je veux'], "J'ai voulu"),
      drill('הוא היה מסוגל לבוא (אבל לא בא)', 'Il ___ venir.', ['a pu', 'pouvait', 'peut'], 'pouvait'),
      drill('הצלחתי לישון', '___ dormir.', ['Je pouvais', "J'ai pu", 'Je peux'], "J'ai pu"),
    ],
    imitations: [
      imitate("J'ai voulu l'appeler, mais il dormait.", 'מה קרה?', ['ניסיתי להתקשר', 'לא רציתי להתקשר'], 0),
      imitate("Je savais que tu allais venir.", 'מתי הוא ידע?', ['רק אחר כך', 'כבר קודם'], 1, ["J'savais que t'allais venir.", 'שְׁסָוֶוה קֶה טָלֶה וְנִיר']),
    ],
  },
  {
    id: 'il-faut-que', tier: 3,
    frame: 'Il faut que je [X]',
    contrastTipL1: 'גם בעברית ״צריך ש״ משנה את הפועל: ״שאלך״. לומדים את הצירופים שלמים: {que j\'y aille}, {que je fasse}, {que je sois}.',
    intro: {
      chunks: ['Il faut que', "j'y aille"], slotIndices: [1], meaningL1: 'אני צריך ללכת',
      ...heardForm(["Faut que j'y aille", 'פוֹ קֶה ז׳ִי אָיי']),
    },
    drills: [
      drill('אני צריך לעשות קניות', 'Il faut que je ___ les courses.', ['fais', 'fasse', 'faire'], 'fasse'),
      drill('אתה צריך לבוא', 'Il faut que tu ___.', ['viens', 'venir', 'viennes'], 'viennes'),
      drill('הוא צריך להיות שם', 'Il faut qu\'il ___ là.', ['est', 'soit', 'être'], 'soit'),
      drill('אנחנו צריכים ללכת', 'Il faut ___.', ["qu'on va", "qu'on y aille", 'on aller'], "qu'on y aille"),
      drill('צריך לחכות (כולם)', 'Il faut ___.', ['attend', "qu'attendre", 'attendre'], 'attendre'),
    ],
    imitations: [
      imitate("Il faut que je fasse un gâteau pour demain.", 'מה הוא צריך להכין?', ['עוגה', 'מרק'], 0, ["Faut qu'je fasse un gâteau pour demain.", 'פוֹ קְז׳ֶה פָאס אֶ~ גָטוֹ פּוּר דְמֶ~']),
      imitate("Il est tard, il faut que j'y aille.", 'מה הוא עומד לעשות?', ['להישאר', 'ללכת'], 1, ["Il est tard, faut que j'y aille.", 'אִילֶה טָר, פוֹ קֶה ז׳ִי אָיי']),
    ],
  },
  {
    id: 'je-veux-que', tier: 3,
    frame: 'Je veux que tu [X]',
    contrastTipL1: '״אני רוצה שתבוא״: גם בעברית זה עתיד ולא הווה. {je veux que}, {avant que} ו-{pour que} מבקשים את אותם צירופים כמו {il faut que}.',
    intro: { chunks: ['Je veux que', 'tu viennes', 'avec moi'], slotIndices: [1], meaningL1: 'אני רוצה שתבוא איתי',
      ...heardForm(["J'veux qu'tu viennes avec moi", 'ז׳ְוֶוּ קְטִוּ וְיֶן אָוֶוק מוּאָה']) },
    drills: [
      drill('אני רוצה שתהיה שמח', 'Je veux que tu ___ heureux.', ['es', 'sois', 'être'], 'sois'),
      drill('לפני שהוא הולך', "___ il parte", ['Avant de', "Avant qu'", 'Avant'], "Avant qu'"),
      drill('לפני שאני הולך (אותו אדם)', '___ partir, je ferme la porte.', ['Avant que', 'Avant', 'Avant de'], 'Avant de'),
      drill('כדי שתבין', 'pour que tu ___', ['comprends', 'comprennes', 'comprendre'], 'comprennes'),
      drill('היא רוצה שאדבר עם הבוס', 'Elle veut que je ___ au patron.', ['parle', 'parler', 'parlais'], 'parle'),
    ],
    imitations: [
      imitate("Je veux que tu viennes à la réunion.", 'לאן הוא רוצה שתבוא?', ['למסיבה', 'לישיבה'], 1, ["J'veux qu'tu viennes à la réunion.", 'ז׳ְוֶוּ קְטִוּ וְיֶן אָה לָה רֶאִוּנְיוֹ~']),
      imitate("Rentrons avant qu'il pleuve.", 'למה הם ממהרים?', ['עומד לרדת גשם', 'מאוחר'], 0),
    ],
  },
  {
    id: 'colle-de-conversation', tier: 3,
    frame: '[Du coup], …',
    contrastTipL1: '״אז״, ״בקיצור״, ״כלומר״ ו״טוב״ הם מילים שונות לתפקידים שונים. גם כאן: {du coup}, {bref}, {c\'est-à-dire}, {bah}.',
    intro: { chunks: ['Il pleuvait.', 'Du coup,', 'on est restés'], slotIndices: [1], meaningL1: 'ירד גשם, אז נשארנו' },
    drills: [
      drill('בקיצור, הוא לא בא', "___, il n'est pas venu.", ['Enfin', 'Bref', 'Voilà'], 'Bref'),
      drill('הרכבת איחרה, אז הלכתי ברגל', 'Le train était en retard. ___, j\'ai marché.', ['Bah', 'Du coup', "C'est-à-dire"], 'Du coup'),
      drill('הוא מגיע מחר, כלומר ביום שני', 'Il arrive demain, ___ lundi.', ["c'est-à-dire", 'du coup', 'bref'], "c'est-à-dire"),
      drill('נו, ברור', '___ oui, évidemment.', ['Bref', 'Enfin', 'Bah'], 'Bah'),
      drill('זהו, זה הכול', '___, c\'est tout.', ['Voilà', 'Bah', 'Du coup'], 'Voilà'),
    ],
    imitations: [
      imitate("Du coup, on se voit demain ?", 'מתי ייפגשו?', ['מחר', 'היום'], 0, ["Du coup, on s'voit demain ?", 'דִוּ קוּ, אוֹ~ סְווּאָה דְמֶ~']),
      imitate("Enfin bref, tout s'est bien passé.", 'איך זה נגמר?', ['רע', 'טוב'], 1),
    ],
  },
  {
    id: 'changer-de-registre', tier: 3,
    frame: '[Salut] → [Bonjour]',
    contrastTipL1: 'אותו דבר אומרים לחבר ולבוס במילים אחרות: {le boulot} מול {le travail}, {je peux} מול {je souhaiterais}. ערבוב באמצע משפט צורם.',
    intro: { chunks: ['Je vous remercie', 'de', 'votre réponse'], slotIndices: [0, 2], meaningL1: 'אני מודה לך על תשובתך (רשמי)' },
    drills: [
      drill('הייתי מבקש פגישה (במכתב)', '___ un rendez-vous.', ['Je veux', 'Je souhaiterais', 'Faut'], 'Je souhaiterais'),
      drill('אני בעבודה (לחבר)', 'Je suis au ___.', ['travail professionnel', 'emploi', 'boulot'], 'boulot'),
      drill('תודה על עזרתך (למנהל)', '___ de votre aide.', ['Merci à toi', 'Je vous remercie', 'Super'], 'Je vous remercie'),
      drill('זה לא אפשרי, לצערי (רשמי)', '___ ce ne sera pas possible.', ['Malheureusement,', 'Bah,', 'Quoi,'], 'Malheureusement,'),
      drill('מה זה הדבר הזה? (לחבר)', "C'est quoi, ce ___ ?", ['objet', 'truc', 'élément'], 'truc'),
    ],
    imitations: [
      imitate("Je vous remercie de votre patience.", 'איפה תשמעו את זה?', ['בפגישה רשמית', 'בין חברים'], 0),
      imitate("Franchement, ce boulot, c'est pas mon truc.", 'מה הוא אומר?', ['שהעבודה נהדרת', 'שהעבודה לא בשבילו'], 1),
    ],
  },
]
