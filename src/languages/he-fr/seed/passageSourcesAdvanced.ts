import type { PassageSource } from './passageSources'

export const advancedPassages: readonly PassageSource[] = [
  {
    id: 'the-wrong-party',
    fromStage: 6,
    title: 'La fête au numéro deux',
    speakerId: 'fr-m1',
    text: `
Samedi soir, mon téléphone sonne. | בשבת בערב הטלפון שלי מצלצל. | Sam'di soir, mon téléphone sonne | סָמְדִי סוּאָר, מוֹ~ טֶלֶפוֹן סוֹן
C'est Julie, ma collègue. | זאת ז׳ולי, העמיתה שלי לעבודה.
« Salut ! Tu fais quoi ? » | ״היי! מה את עושה?״
« Rien, je suis sur le canapé. » | ״כלום, אני על הספה.״ | Rien, chuis sur l'canapé | רְיֶ~, שְׁוִּוי סִוּר לְקָנָפֶּה
« Il y a une fête chez Thomas. | ״יש מסיבה אצל תומא. | Y'a une fête chez Thomas | יָא אִוּן פֶט שֶׁה טוֹמָא
Tu viens avec moi ? » | תבוא איתי?״
« Je ne sais pas. | ״אני לא יודע. | Chais pas | שֶׁה פָּא
Je suis un peu fatigué. » | אני קצת עייף.״ | Chuis un peu fatigué | שְׁוִּוי אֶ~ פֶּוּ פָטִיגֶה
« Allez ! Il faut sortir un peu ! | ״קדימה! צריך לצאת קצת! | Allez ! Faut sortir un peu | אָלֶה! פוֹ סוֹרְטִיר אֶ~ פֶּוּ
Il n'y a que des gens sympas. » | יש שם רק אנשים נחמדים.״ | Y'a que des gens sympas | יָא קֶה דֶה ז׳ָ~ סֶ~פָּא
Bon, d'accord. J'y vais. | טוב, בסדר. אני הולך.
On‿arrive devant la maison. | אנחנו מגיעים לבית.
Il y a de la musique, | יש מוזיקה, | Y'a d'la musique | יָא דְלָה מִוּזִיק
mais il n'y a pas beaucoup de lumière. | אבל אין הרבה אור. | mais y'a pas beaucoup d'lumière | מֶה יָא פָּא בּוֹקוּ דְלִוּמְיֶר
On frappe, on‿attend. | דופקים, מחכים.
« Tu es sûre que c'est‿ici ? » | ״את בטוחה שזה כאן?״ | T'es sûre que c'est ici | טֶה סִוּר קֶה סֶה טִיסִי
« Ben oui… enfin, je crois. » | ״נו כן... כלומר, אני חושבת.״ | Ben oui, enfin, j'crois | בֶּ~ ווּאִי, אָ~פֶ~, שְׁקְרוּאָה
Une vieille dame ouvre la porte. | אישה זקנה פותחת את הדלת.
« Ah, vous voilà ! dit la dame. | ״אה, הנה אתם!״ אומרת האישה.
Entrez, entrez, on vous‿attend. » | ״היכנסו, היכנסו, מחכים לכם.״
Julie me regarde. Je regarde Julie. | ז׳ולי מסתכלת עליי. אני מסתכל על ז׳ולי.
Dans le salon, il y a di(x) personnes. | בסלון יש עשרה אנשים. | Dans l'salon, y'a dix personnes | דָ~ לְסָלוֹ~, יָא דִי פֶּרְסוֹן
Elles‿ont toutes plus de soixante-dix ans. | כולן בנות יותר משבעים.
Elles jou(ent) aux cartes. | הן משחקות בקלפים.
« Vous‿êtes les nouveaux, c'est ça ? | ״אתם החדשים, נכון?
Vous savez jouer, au moins ? » | אתם לפחות יודעים לשחק?״
« Euh… non, pas vraiment », dit Julie. | ״אהה... לא, לא ממש״, אומרת ז׳ולי.
« Ce n'est pas grave. On va vous‿apprendre. » | ״לא נורא. אנחנו נלמד אתכם.״ | C'est pas grave. On va vous apprendre | סֶה פָּא גְרָאב. אוֹ~ וָוה ווּ זָפְּרָ~דְר
On‿est restés jusqu'à minuit. | נשארנו עד חצות.
J'ai perdu huit‿euros, | הפסדתי שמונה אירו,
et j'ai mangé trois parts de gâteau. | ואכלתי שלוש פרוסות עוגה.
À minuit, Thomas appelle. | בחצות תומא מתקשר.
« Mais vous‿êtes‿où ? | ״איפה אתם?
Moi, j'habite au numéro douze ! » | אני גר במספר שתים-עשרה!״
« Nous, on‿est au numéro deux. | ״אנחנו במספר שתיים.
Et on revient samedi prochain. » | ואנחנו חוזרים בשבת הבאה.״ | Et on r'vient sam'di prochain | אֶה אוֹ~ רְוְיֶ~ סָמְדִי פְּרוֹשֶׁ~`,
    shadowingSentenceIndices: [4, 8, 12, 17],
    speakingPromptL1: 'ספרו על ערב שהשתבש לטובה: לאן התכוונתם להגיע, איפה הייתם בסוף ומה עשיתם שם.',
    speakingCues: ['fête', 'samedi', 'fatigué', 'salon', 'jouer'],
    comprehensionQuestions: [
      {
        id: 'the-wrong-party-1',
        prompt: 'מה הייתה הטעות של ז׳ולי ושל המספר?',
        expectedConcepts: [
          ['numéro', 'deux', 'douze', 'maison', 'כתובת', 'מספר', 'בית', 'הבית', 'בית לא נכון', 'טעו בבית', 'שתיים', 'מספר שתיים'],
        ],
        modelAnswer: 'Ils sont au numéro deux, et la fête est au numéro douze.',
      },
      {
        id: 'the-wrong-party-2',
        prompt: 'מה עשו שם, ומתי הם חוזרים?',
        expectedConcepts: [
          ['cartes', 'jouer', 'קלפים', 'שיחקו', 'בקלפים', 'שיחקו קלפים'],
          ['samedi', 'prochain', 'שבת', 'בשבת', 'בשבת הבאה', 'שבת הבאה'],
        ],
        modelAnswer: 'Ils ont joué aux cartes. Ils reviennent samedi prochain.',
      },
    ],
  },
  {
    id: 'stone-soup',
    fromStage: 7,
    title: 'La soupe de pierre',
    speakerId: 'fr-f1',
    text: `
Un voyageur arrive dans‿un village. | נוסע מגיע לכפר.
Il a froid et il a faim. | קר לו והוא רעב.
Dans son sac, il n'a pas de pain, | בתיק שלו אין לחם, | Dans son sac, il a pas d'pain | דָ~ סוֹ~ סָק, אִיל אָה פָּא דְפֶּ~
pas de fromage, rien du tout. | אין גבינה, אין כלום. | pas d'fromage, rien du tout | פָּא דְפְרוֹמָאז׳, רְיֶ~ דִוּ טוּ
Il frappe à une porte. | הוא דופק בדלת.
« Bonjour, madame. Vous‿avez de la soupe ? » | ״שלום, גברתי. יש לך מרק?״ | Bonjour, madame. Vous avez d'la soupe | בּוֹ~ז׳וּר, מָדָאם. ווּ זָווה דְלָה סוּפּ
« Non, monsieur. Il n'y a rien ici. » | ״לא, אדוני. אין פה כלום.״ | Non, monsieur. Y'a rien ici | נוֹ~, מֶסְיֶוּ. יָא רְיֶ~ אִיסִי
« Ce n'est pas grave. | ״לא נורא.
Moi, je fais de la soupe avec une pierre. | אני מכין מרק מאבן. | Moi, j'fais d'la soupe avec une pierre | מוּאָה, שְׁפֶה דְלָה סוּפּ אָוֶוק אִוּן פְּיֶר
Il me faut seulement de l'eau | אני צריך רק מים | Il m'faut seulement de l'eau | אִיל מְפוֹ סֶלְמָ~ דֶה לוֹ
et une grande casserole. » | וסיר גדול.״
La femme est curieuse. | האישה סקרנית.
Elle apporte de l'eau, | היא מביאה מים,
et le voyageur met la pierre dedans. | והנוסע שם בפנים את האבן.
Les voisins vienn(ent) voir. | השכנים באים לראות.
Il goûte la soupe. | הוא טועם את המרק.
« Elle est bonne ! Dommage… | ״הוא טוב! חבל...
avec un peu de sel, elle serait meilleure. » | עם קצת מלח הוא היה טוב יותר.״ | avec un peu d'sel, elle s'rait meilleure | אָוֶוק אֶ~ פֶּוּ דְסֶל, אֶל סְרֶה מֶיֶוּר
Un voisin va chercher du sel. | שכן הולך להביא מלח.
« Avec des carottes, ce serait parfait. » | ״עם גזר זה היה מושלם.״ | Avec des carottes, ça s'rait parfait | אָוֶוק דֶה קָרוֹט, סָה סְרֶה פָּרְפֶה
Quelqu'un apporte des carottes. | מישהו מביא גזר.
Puis une autre personne apporte du beurre, | אחר כך מישהו אחר מביא חמאה,
des pommes de terre, de la viande | תפוחי אדמה, בשר
et même une bouteille de vin. | ואפילו בקבוק יין.
Une heure après, tout le village | אחרי שעה כל הכפר
est‿autour de la table. | סביב השולחן.
La soupe est‿excellente. | המרק מצוין.
« Et on fait ça avec une pierre ! » | ״ועושים את זה מאבן!״
dis(ent) les gens. | אומרים האנשים.
Le lendemain matin, | למחרת בבוקר
le voyageur reprend la route. | הנוסע חוזר לדרך.
La femme court derrière lui. | האישה רצה אחריו.
« Monsieur ! Vous‿oubliez votre pierre ! » | ״אדוני! שכחת את האבן שלך!״
« Gardez la pierre, madame. | ״תשמרי את האבן, גברתי.
Le plus‿important, | הכי חשוב
ce n'était pas la pierre. | זו לא הייתה האבן. | c'était pas la pierre | סֶטֶה פָּא לָה פְּיֶר
C'ét(aient) les voisins. » | אלה היו השכנים.״`,
    shadowingSentenceIndices: [1, 5, 12, 15],
    speakingPromptL1: 'ספרו איך מכינים אוכל שאתם אוהבים, ומה כל אחד מביא כשמבשלים יחד.',
    speakingCues: ['soupe', 'pain', 'carottes', 'table', 'voisins'],
    comprehensionQuestions: [
      {
        id: 'stone-soup-1',
        prompt: 'מה הנוסע ביקש בהתחלה?',
        expectedConcepts: [
          ['eau', 'מים', 'רק מים'],
          ['casserole', 'סיר', 'וסיר', 'סיר גדול'],
        ],
        modelAnswer: "Il demande de l'eau et une grande casserole.",
      },
      {
        id: 'stone-soup-2',
        prompt: 'לפי הנוסע, מה היה באמת חשוב?',
        expectedConcepts: [['voisins', 'village', 'שכנים', 'השכנים', 'הכפר', 'האנשים', 'לעשות יחד']],
        modelAnswer: 'Le plus important, ce sont les voisins.',
      },
    ],
  },
  {
    id: 'stuck-in-the-lift',
    fromStage: 8,
    title: "Une panne d'ascenseur",
    speakerId: 'fr-f1',
    text: `
Il était huit‿heures du soir. | השעה הייתה שמונה בערב.
Dehors, il pleuvait, | בחוץ ירד גשם,
et je rentrais du travail. | ואני חזרתי מהעבודה.
J'étais fatiguée | הייתי עייפה
et je ne voulais parler à personne. | ולא רציתי לדבר עם אף אחד. | et j'voulais parler à personne | אֶה ז׳ווּלֶה פָּרְלֶה אָה פֶּרְסוֹן
Dans l'ascenseur, il y avait un‿homme. | במעלית היה איש. | Dans l'ascenseur, y'avait un homme | דָ~ לָסָ~סֶוּר, יָוֶוה אֶ~ נוֹם
Il tenait un‿énorme bouquet de fleurs. | הוא החזיק זר פרחים ענקי. | Il t'nait un énorme bouquet d'fleurs | אִיל טְנֶה אֶ~ נֶנוֹרְם בּוּקֶה דְפְלֶוּר
On montait tranquillement | עלינו בשקט
quand l'ascenseur s'est‿arrêté. | כשהמעלית נעצרה.
La lumière s'est‿éteinte. | האור כבה.
« Ah non, pas ce soir ! » a crié l'homme. | ״אוי לא, לא הערב!״ צעק האיש.
J'ai appuyé sur tou(s) les boutons, | לחצתי על כל הכפתורים,
mais rien n'a marché. | אבל שום דבר לא עבד.
On‿a attendu. On‿a parlé un peu. | חיכינו. דיברנו קצת.
Il s'appelait Marc. | קראו לו מארק.
Il allait demander sa copine en mariage. | הוא עמד להציע נישואים לחברה שלו.
Elle habitait au sixième étage, | היא גרה בקומה השישית,
et le dîner était déjà prêt. | וארוחת הערב כבר הייתה מוכנה.
« Et si elle dit non ? » | ״ואם היא תגיד לא?״
Je ne savais pas quoi répondre. | לא ידעתי מה לענות. | J'savais pas quoi répondre | שְׁסָוֶוה פָּא קוּאָה רֶפּוֹ~דְר
Alors, j'ai voulu l'aider. | אז ניסיתי לעזור לו.
« Montrez-moi. Qu'est-ce que vous‿allez dire ? » | ״תראה לי. מה תגיד?״
Il a posé un genou par terre. | הוא הניח ברך על הרצפה.
Il tremblait, c'était très beau. | הוא רעד, זה היה יפה מאוד.
À ce moment-là, | באותו רגע
l'ascenseur est reparti | המעלית המשיכה
et la porte s'est‿ouverte. | והדלת נפתחה.
Devant nous, il y avait une jeune femme. | מולנו עמדה אישה צעירה. | Devant nous, y'avait une jeune femme | דֶוָ~ נוּ, יָוֶוה אִוּן ז׳ֶוּן פָאם
Elle a vu Marc à genoux. | היא ראתה את מארק על הברכיים.
Elle m'a vue, avec les fleurs dans les bras. | היא ראתה אותי, עם הפרחים בידיים.
Personne n'a bougé. | אף אחד לא זז. | Personne a bougé | פֶּרְסוֹן אָה בּוּז׳ֶה
« Je peux tout‿expliquer », a dit Marc. | ״אני יכול להסביר הכול״, אמר מארק.
Ils se sont mariés au mois de juin. | הם התחתנו ביוני.
J'étais‿invitée. | הייתי מוזמנת.
J'ai pris l'escalier. | עליתי במדרגות.`,
    shadowingSentenceIndices: [0, 4, 14, 19],
    speakingPromptL1: 'ספרו על יום שבו משהו השתבש: מה היה הרקע, ומה פתאום קרה.',
    speakingCues: ['ascenseur', 'lumière', 'fleurs', 'porte', 'escalier'],
    comprehensionQuestions: [
      {
        id: 'stuck-in-the-lift-1',
        prompt: 'מה מארק תכנן לעשות באותו ערב?',
        expectedConcepts: [
          ['mariage', 'demander', 'נישואים', 'נישואין', 'להציע נישואים', 'להציע נישואין', 'להתחתן'],
        ],
        modelAnswer: 'Il allait demander sa copine en mariage.',
      },
      {
        id: 'stuck-in-the-lift-2',
        prompt: 'מה החברה ראתה כשהדלת נפתחה?',
        expectedConcepts: [
          ['genou', 'genoux', 'ברכיים', 'ברך', 'על הברכיים', 'כורע', 'כרע'],
          ['fleurs', 'femme', 'פרחים', 'הפרחים', 'אישה', 'אישה אחרת', 'עם הפרחים'],
        ],
        modelAnswer: 'Marc était à genoux devant une autre femme, avec les fleurs.',
      },
    ],
  },
  {
    id: 'notes-on-the-door',
    fromStage: 9,
    title: 'Des mots sur la porte',
    speakerId: 'fr-m1',
    text: `
Dans notre immeuble, | בבניין שלנו
on ne se parle pas : on s'écrit. | לא מדברים: כותבים. | on s'parle pas : on s'écrit | אוֹ~ סְפָּרְל פָּא: אוֹ~ סֶקְרִי
Lundi, j'ai trouvé un mot sur ma porte. | ביום שני מצאתי פתק על הדלת.
« Cher voisin, | ״שכן יקר,
je ne voudrais pas vous déranger, | לא הייתי רוצה להפריע לך,
mais il faudrait que vous fassiez | אבל כדאי שתעשה
un peu moins de bruit le soir. | קצת פחות רעש בערב.
Merci d'avance. Le quatrième étage. » | תודה מראש. הקומה הרביעית.״
Moi, je ne fais jamais de bruit. | אני אף פעם לא עושה רעש. | Moi, j'fais jamais d'bruit | מוּאָה, שְׁפֶה ז׳ָמֶה דְבְּרִוּאִי
J'ai donc répondu tout de suite : | אז עניתי מיד:
« Je comprends, mais ce n'est pas moi. | ״אני מבין, אבל זה לא אני. | J'comprends, mais c'est pas moi | שְׁקוֹ~פְּרָ~, מֶה סֶה פָּא מוּאָה
Il faut que vous demandiez au cinquième. » | צריך לשאול בקומה החמישית.״
Mardi, deuxième mot. | ביום שלישי, פתק שני.
« Je vois ce que vous voulez dire, | ״אני מבין למה אתה מתכוון, | J'vois c'que vous voulez dire | ז׳ווּאָה סְקֶה ווּ ווּלֶה דִיר
mais au cinquième, il n'y a personne. » | אבל בחמישית אין אף אחד.״ | mais au cinquième, y'a personne | מֶה אוֹ סֶ~קְיֶם, יָא פֶּרְסוֹן
Mercredi, j'ai écrit au gardien. | ביום רביעי כתבתי לשומר הבניין.
« Je voulais savoir si quelqu'un | ״רציתי לדעת אם מישהו
jouait du piano la nuit. » | מנגן בפסנתר בלילה.״
Jeudi, tout l'immeuble écrivait à tout l'immeuble. | ביום חמישי כל הבניין כתב לכל הבניין.
L'escalier ressemblait à un journal. | חדר המדרגות נראה כמו עיתון.
Le gardien en‿a eu assez. | לשומר נמאס.
Il a mis une grande feuille en bas : | הוא שם דף גדול למטה:
« Il faut que tout le monde vienne | ״צריך שכולם יבואו | Faut qu'tout l'monde vienne | פוֹ קְטוּ לְמוֹ~ד וְיֶן
dans la cour, samedi à six‿heures, | לחצר, בשבת בשש,
avant que je perde patience. » | לפני שאאבד את הסבלנות.״
On‿est venus. | באנו.
Personne ne connaissait personne. | אף אחד לא הכיר אף אחד.
Puis une petite fille a levé la main. | ואז ילדה קטנה הרימה יד.
« C'est moi, le piano. | ״זאת אני, הפסנתר.
Je joue la nuit, parce que j'ai peur | אני מנגנת בלילה, כי אני מפחדת | J'joue la nuit, pasque j'ai peur | ז׳ז׳וּ לָה נְוִּוי, פָּסְקֶה ז׳ֶה פֶּוּר
que les gens m'écout(ent). » | שאנשים יקשיבו לי.״
Il y a eu un grand silence. | השתררה דממה גדולה. | Y'a eu un grand silence | יָא אִוּ אֶ~ גְרָ~ סִילָ~ס
« Je veux que tu joues maintenant », | ״אני רוצה שתנגני עכשיו״, | J'veux qu'tu joues maintenant | שְׁוֶוּ קְטִוּ ז׳וּ מֶ~טְנָ~
a dit le monsieur du quatrième. | אמר האיש מהרביעית.
Depuis, elle joue le samedi à six‿heures. | מאז היא מנגנת בשבת בשש.
Et on ne s'écrit plus. On se parle. | ואנחנו כבר לא כותבים. מדברים. | Et on s'écrit plus. On s'parle | אֶה אוֹ~ סֶקְרִי פְּלִוּ. אוֹ~ סְפָּרְל`,
    shadowingSentenceIndices: [2, 5, 9, 15],
    speakingPromptL1: 'ספרו על משהו שמפריע לכם אצל שכן או עמית, ואיך הייתם מבקשים ממנו בעדינות לשנות.',
    speakingCues: ['immeuble', 'bruit', 'voisin', 'escalier', 'samedi'],
    comprehensionQuestions: [
      {
        id: 'notes-on-the-door-1',
        prompt: 'מי ניגן בפסנתר, ולמה דווקא בלילה?',
        expectedConcepts: [
          ['fille', 'ילדה', 'ילדה קטנה', 'הילדה'],
          ['peur', 'פחד', 'מפחדת', 'פחדה', 'מתביישת', 'שלא ישמעו', 'מפחדת שישמעו'],
        ],
        modelAnswer: "Une petite fille joue la nuit, parce qu'elle a peur que les gens l'écoutent.",
      },
      {
        id: 'notes-on-the-door-2',
        prompt: 'מה השתנה בבניין בסוף?',
        expectedConcepts: [['parle', 'parler', 'מדברים', 'מדברים אחד עם השני', 'הם מדברים', 'לא כותבים']],
        modelAnswer: 'Maintenant, les voisins se parlent.',
      },
    ],
  },
  {
    id: 'the-job-interview',
    fromStage: 10,
    title: "Bref, j'ai trouvé du travail",
    speakerId: 'fr-m1',
    text: `
Bon, je te raconte. | טוב, אני אספר לך. | Bon, j'te raconte | בּוֹ~, שְׁטֶה רָקוֹ~ט
Lundi dernier, j'avais‿un‿entretien. | ביום שני שעבר היה לי ריאיון.
Un‿entretien important, tu vois. | ריאיון חשוב, אתה מבין.
Du coup, je me suis levé à cinq heures. | אז קמתי בחמש. | Du coup, j'me suis l'vé à cinq heures | דִוּ קוּ, ז׳מֶה סְוִּוי לְוֶוה אָה סֶ~ קֶוּר
J'avais préparé toutes mes réponses : | הכנתי את כל התשובות שלי:
« Je souhaiterais rejoindre votre équipe », | ״אשמח להצטרף לצוות שלכם״,
« Je vous remercie de votre accueil », | ״תודה על קבלת הפנים״,
enfin, des phrases comme ça. | בקיצור, משפטים כאלה.
Dans le métro, il y avait un monde fou. | במטרו היה המון אנשים. | Dans l'métro, y'avait un monde fou | דָ~ לְמֶטְרוֹ, יָוֶוה אֶ~ מוֹ~ד פוּ
Un type m'a marché sur le pied. | איזה טיפוס דרך לי על הרגל.
Moi, j'étais déjà stressé, | אני כבר הייתי לחוץ,
alors je lui ai dit : | אז אמרתי לו: | alors j'ui ai dit | אָלוֹר ז׳ְוִּוי אֶה דִי
« Hé, tu peux faire attention, quoi ! » | ״היי, אתה יכול לשים לב, מה?״
Lui, il a rigolé. | הוא צחק.
« Ça va, ce n'est pas grave. » | ״בסדר, לא נורא.״ | Ça va, c'est pas grave | סָה וָוה, סֶה פָּא גְרָאב
Bref, on s'est‿un peu disputés. | בקיצור, קצת התווכחנו.
J'arrive au bureau. J'attends. | אני מגיע למשרד. מחכה.
La porte s'ouvre, et là… | הדלת נפתחת, ואז...
voilà, tu as déjà compris. | זהו, כבר הבנת. | voilà, t'as déjà compris | ווּאָלָה, טָא דֶזָ׳ה קוֹ~פְּרִי
C'était lui. Le type du métro. | זה היה הוא. הטיפוס מהמטרו.
Costume, cravate, grand sourire. | חליפה, עניבה, חיוך גדול.
« Bonjour, monsieur. Asseyez-vous, je vous‿en prie. | ״שלום, אדוני. שב, בבקשה.
Vous‿avez fait bon voyage ? » | הגעת בשלום?״
Moi, j'étais rouge comme une tomate. | אני הייתי אדום כמו עגבנייה.
« Excellent, je vous remercie. | ״מצוין, תודה.
Et votre pied ? » | ומה שלום הרגל שלך?״
Non, attends, c'était mon pied ! | לא, רגע, זאת הייתה הרגל שלי!
Enfin bref, on‿a éclaté de rire. | בקיצור, פרצנו בצחוק.
Après ça, l'entretien était facile. | אחרי זה הריאיון היה קל.
C'est-à-dire que je n'ai pas‿utilisé | כלומר, לא השתמשתי | C't-à-dire que j'ai pas utilisé | סְטָדִיר קֶה ז׳ֶה פָּא זִוּטִילִיזֶה
une seule de mes belles phrases. | אפילו באחד מהמשפטים היפים שלי.
À la fin, il m'a dit : | בסוף הוא אמר לי:
« Ici, on cherche des gens‿honnêtes. | ״כאן מחפשים אנשים ישרים.
Et puis, on peut se tutoyer, non ? » | וחוץ מזה, אפשר לעבור ל״אתה״, לא?״
Du coup, je commence lundi prochain. | אז אני מתחיל ביום שני הבא. | Du coup, j'commence lundi prochain | דִוּ קוּ, שְׁקוֹמָ~ס לֶ~דִי פְּרוֹשֶׁ~
Et je prends le vélo. | ואני בא באופניים. | Et j'prends l'vélo | אֶה שְׁפְּרָ~ לְוֶולוֹ`,
    shadowingSentenceIndices: [3, 6, 14, 19],
    speakingPromptL1: 'ספרו לחבר על פגישה או ריאיון שהלכו אחרת ממה שתכננתם. השתמשו במילות קישור של שיחה.',
    speakingCues: ['entretien', 'métro', 'bureau', 'pied', 'phrases'],
    comprehensionQuestions: [
      {
        id: 'the-job-interview-1',
        prompt: 'מי ראיין אותו?',
        expectedConcepts: [
          ['type', 'métro', 'מטרו', 'מהמטרו', 'האיש מהמטרו', 'הטיפוס מהמטרו', 'מי שדרך עליו'],
        ],
        modelAnswer: "C'était le type du métro.",
      },
      {
        id: 'the-job-interview-2',
        prompt: 'איך הוא יגיע לעבודה מיום שני, ומה הסוג של אנשים שמחפשים שם?',
        expectedConcepts: [
          ['vélo', 'אופניים', 'באופניים'],
          ['honnêtes', 'ישרים', 'כנים', 'אנשים ישרים', 'אנשים כנים'],
        ],
        modelAnswer: 'Il prend le vélo. Au bureau, on cherche des gens honnêtes.',
      },
    ],
  },
]
