import { numberPatterns } from './numberSources'
import { type ExchangeSource, type PatternSource, drill, heardForm, imitate } from './patternSourceTypes'
import { advancedPatterns } from './patternSourcesAdvanced'

/** Eight social exchanges: the four steps of a visit to a shop, and four with people. */
export const exchangeSources: readonly ExchangeSource[] = [
  {
    id: 'call-bonjour',
    call: 'Bonjour, madame !', callL1: 'שלום, גברתי!',
    reply: 'Bonjour, vous désirez ?', replyL1: 'שלום, מה תרצו?',
    noteL1: 'צעד 1 מתוך 4. בלי {bonjour} לפני הבקשה, גם בקשה מנומסת נשמעת כמו פקודה.',
  },
  {
    id: 'call-je-voudrais',
    call: "Je voudrais une baguette, s'il vous plaît.", callL1: 'הייתי רוצה באגט, בבקשה',
    callHeard: ["J'voudrais une baguette, s'vous plaît.", 'ז׳ְווּדְרֶה אִוּן בָּגֶט, סְווּ פְּלֶה'],
    reply: 'Bien sûr. Et avec ceci ?', replyL1: 'בטח. ועוד משהו?',
    noteL1: 'צעד 2 מתוך 4. {je veux} הוא ״אני רוצה״ של ילד. לבקש אומרים {je voudrais}.',
  },
  {
    id: 'call-merci',
    call: 'Merci beaucoup !', callL1: 'תודה רבה!',
    reply: 'Je vous en prie.', replyL1: 'בבקשה (תשובה לתודה)',
    noteL1: 'צעד 3 מתוך 4. ״בבקשה״ אחרי תודה הוא {je vous en prie} או {de rien}, אף פעם לא {s\'il vous plaît}.',
  },
  {
    id: 'call-bonne-journee',
    call: 'Merci, au revoir, bonne journée !', callL1: 'תודה, להתראות, יום טוב!',
    callHeard: ["Merci, au r'voir, bonne journée !", 'מֶרְסִי, אוֹרְווּאָר, בּוֹן ז׳וּרְנֶה'],
    reply: 'Bonne journée à vous aussi !', replyL1: 'יום טוב גם לך!',
    noteL1: 'צעד 4 מתוך 4. לא יוצאים מחנות בשתיקה, גם אם לא קניתם כלום.',
  },
  {
    id: 'call-tutoyer',
    call: 'On peut se tutoyer ?', callL1: 'אפשר לדבר ב״אתה״ חברי?',
    callHeard: ["On peut s'tutoyer ?", 'אוֹ~ פֶּוּ סְטִוּטוּאָיֶה'],
    reply: 'Avec plaisir !', replyL1: 'בשמחה!',
    noteL1: 'בעברית אין מה לשאול. בצרפתית המעבר מ-{vous} ל-{tu} הוא רגע, ומי שמבוגר או בכיר מציע אותו.',
  },
  {
    id: 'call-ca-va',
    call: 'Salut, ça va ?', callL1: 'היי, מה נשמע?',
    reply: 'Ça va, et toi ?', replyL1: 'בסדר, ואתה?',
    noteL1: 'אותן שתי מילים הן גם שאלה וגם תשובה. זה חלק מהשלום, לא שאלה על הבריאות.',
  },
  {
    id: 'call-votre-nom', tier: 2,
    call: 'Vous vous appelez comment ?', callL1: 'איך קוראים לך? (בנימוס)',
    reply: "Je m'appelle Dana, enchantée.", replyL1: 'קוראים לי דנה, נעים מאוד',
    noteL1: 'לחבר או לילד: {tu t\'appelles comment ?}. מילת השאלה יושבת בסוף, כמו ברוב השיחות.',
  },
  {
    id: 'call-deranger', tier: 2,
    call: 'Excusez-moi de vous déranger.', callL1: 'סליחה על ההפרעה',
    callHeard: ["Excusez-moi d'vous déranger.", 'אֶקְסְקִוּזֶה מוּאָה דְווּ דֶרָ~ז׳ֶה'],
    reply: 'Non, non, allez-y.', replyL1: 'לא, לא, בבקשה',
    noteL1: 'משפט הפתיחה הכי שימושי מול פקיד, שכן או עובר אורח. {pardon} לבד הוא ״אופס״.',
  },
]

const firstPatterns: readonly PatternSource[] = [
  {
    id: 'je-voudrais',
    frame: "Je voudrais [X], s'il vous plaît",
    contrastTipL1: '״אני רוצה קפה״ בעברית הוא משפט רגיל. בצרפתית {je veux un café} נשמע גס, ו-{je voudrais} נשמע רגיל.',
    intro: {
      chunks: ['Je voudrais', 'un café', "s'il vous plaît"], slotIndices: [1],
      meaningL1: 'הייתי רוצה קפה, בבקשה',
      ...heardForm(["J'voudrais un café, s'vous plaît", 'ז׳ְווּדְרֶה אֶ~ קָפֶה, סְווּ פְּלֶה']),
    },
    drills: [
      drill('בקשו תה, בנימוס', "___ un thé, s'il vous plaît.", ['Je veux', 'Je voudrais', 'Donnez'], 'Je voudrais'),
      drill('בקשו מים, מאדם זר', "Je voudrais de l'eau, ___.", ["s'il te plaît", 'merci bien', "s'il vous plaît"], "s'il vous plaît"),
      drill('הייתי רוצה לשלם', 'Je voudrais ___.', ['paie', 'payer', 'je paie'], 'payer'),
      drill('הייתי רוצה שולחן לשניים', 'Je voudrais ___ deux.', ['un table pour', 'une table de', 'une table pour'], 'une table pour'),
      drill('היינו רוצים להזמין', '___ commander.', ['On veut', 'On voudrait', 'On voudrais'], 'On voudrait'),
    ],
    imitations: [
      imitate('Je voudrais deux croissants et un café.', 'כמה קרואסונים הוא מזמין?', ['שניים', 'שלושה'], 0, ["J'voudrais deux croissants et un café.", 'ז׳ְווּדְרֶה דֶוּ קְרוּאָסָ~ אֶה אֶ~ קָפֶה']),
      imitate("Bonjour, je voudrais une table près de la fenêtre.", 'איפה הוא רוצה לשבת?', ['ליד הדלת', 'ליד החלון'], 1),
    ],
  },
  {
    id: 'est-ce-que-je-pourrais',
    frame: 'Est-ce que je pourrais [X] ?',
    contrastTipL1: '״אפשר מים?״ בעברית מספיק. בצרפתית שואלים אם ״אני יכול לקבל״: {est-ce que je pourrais avoir}.',
    intro: {
      chunks: ['Est-ce que je pourrais', 'avoir un verre d\'eau ?'], slotIndices: [1],
      meaningL1: 'אפשר לקבל כוס מים?',
      ...heardForm(["Est-ce que j'pourrais avoir un verre d'eau ?", 'אֶסְקֶה ז׳ְפּוּרֶה אָווּאָר אֶ~ וֶר דוֹ']),
    },
    drills: [
      drill('אפשר לקבל את החשבון?', "Est-ce que je pourrais ___ l'addition ?", ['prendre', 'avoir', 'ai'], 'avoir'),
      drill('אפשר לשבת כאן?', '___ m\'asseoir ici ?', ['Est-ce que je', 'Est-ce que je pourrais', 'Est-ce que je veux'], 'Est-ce que je pourrais'),
      drill('אפשר לפתוח את החלון?', 'Est-ce que je pourrais ___ ?', ["j'ouvre la fenêtre", 'ouvrir la fenêtre', 'ouvert la fenêtre'], 'ouvrir la fenêtre'),
      drill('תוכל לעזור לי? (בנימוס)', "Est-ce que vous pourriez ___ ?", ["m'aider", "aider moi", "m'aidez"], "m'aider"),
      drill('אפשר לשלם בכרטיס?', 'Est-ce que je pourrais payer ___ ?', ['avec carte', 'par carte', 'en la carte'], 'par carte'),
    ],
    imitations: [
      imitate("Est-ce que je pourrais avoir du pain, s'il vous plaît ?", 'מה הוא מבקש?', ['לחם', 'יין'], 0, ["Est-ce que j'pourrais avoir du pain, s'vous plaît ?", 'אֶסְקֶה ז׳ְפּוּרֶה אָווּאָר דִוּ פֶּ~, סְווּ פְּלֶה']),
      imitate('Est-ce que vous pourriez parler plus lentement ?', 'מה הוא רוצה שיעשו?', ['ידברו חזק יותר', 'ידברו לאט יותר'], 1),
    ],
  },
  {
    id: 'on-va',
    frame: 'On va [X]',
    contrastTipL1: 'בכיתה מלמדים {nous allons}, אבל בשיחה ״אנחנו״ הוא {on}, עם פועל של יחיד: {on va}, {on est}, {on a}.',
    intro: {
      chunks: ['On va', 'manger ensemble', 'ce soir'], slotIndices: [1],
      meaningL1: 'הערב נאכל ביחד',
    },
    drills: [
      drill('אנחנו הולכים לשוק', 'On ___ au marché.', ['allons', 'vont', 'va'], 'va'),
      drill('אנחנו בבית', '___ à la maison.', ['On sommes', 'On est', 'On sont'], 'On est'),
      drill('יש לנו שלושה ילדים', '___ trois enfants.', ['On a', 'On avons', 'On ont'], 'On a'),
      drill('בוא נצא הערב', 'On ___ ce soir ?', ['sortons', 'sort', 'sortir'], 'sort'),
      drill('אנחנו עומדים להישאר כאן', 'On va ___ ici.', ['reste', 'restons', 'rester'], 'rester'),
    ],
    imitations: [
      imitate("On est fatigués, on va rentrer.", 'מה הם יעשו?', ['ילכו הביתה', 'יישארו'], 0),
      imitate('On a faim, on va au restaurant ?', 'למה הם רוצים לצאת?', ['משעמם להם', 'הם רעבים'], 1),
    ],
  },
  {
    id: 'pas-sans-ne',
    frame: 'Je [X] pas',
    contrastTipL1: 'בעברית ״לא״ בא לפני הפועל. בצרפתית המילה שנשמעת, {pas}, באה אחריו. ה-{ne} שלפניו נשאר בכתב ונעלם בדיבור.',
    intro: {
      chunks: ['Je ne sais', 'pas', 'où il est'], slotIndices: [0],
      meaningL1: 'אני לא יודע איפה הוא',
      ...heardForm(['Chais pas où il est', 'שֶׁה פָּא אוּ אִילֶה']),
    },
    drills: [
      drill('אני לא מבין', 'Je ne ___.', ['pas comprends', 'comprends pas', 'comprends non'], 'comprends pas'),
      drill('לא נורא', "Ce ___ grave.", ["n'est pas", 'pas est', "n'est non"], "n'est pas"),
      drill('הוא לא אוכל בשר', 'Il ne mange ___ viande.', ['pas la', 'pas une', 'pas de'], 'pas de'),
      drill('אני אף פעם לא שותה קפה', 'Je ne bois ___ de café.', ['pas jamais', 'jamais', 'toujours pas'], 'jamais'),
      drill('כבר אין לחם', "Il n'y a ___ de pain.", ['pas plus', 'encore', 'plus'], 'plus'),
    ],
    imitations: [
      imitate('Je ne comprends pas la question.', 'מה הוא לא מבין?', ['את התשובה', 'את השאלה'], 1, ["J'comprends pas la question.", 'שְׁקוֹ~פְּרָ~ פָּא לָה קֶסְטְיוֹ~']),
      imitate("Ce n'est pas grave, on n'est pas pressés.", 'האם הם ממהרים?', ['לא', 'כן'], 0, ["C'est pas grave, on est pas pressés.", 'סֶה פָּא גְרָאב, אוֹ~נֶה פָּא פְּרֶסֶה']),
    ],
  },
  {
    id: 'il-y-a-tu-as',
    frame: 'Il y a [X]',
    contrastTipL1: '״יש״ אחת בעברית, שתי תבניות בצרפתית: {il y a} כשמשהו קיים, {tu as} כשמשהו שייך. בדיבור הן {y\'a} ו-{t\'as}.',
    intro: {
      chunks: ['Il y a', 'un problème', 'avec la porte'], slotIndices: [1],
      meaningL1: 'יש בעיה עם הדלת',
      ...heardForm(["Y'a un problème avec la porte", 'יָא אֶ~ פְּרוֹבְּלֶם אָוֶוק לָה פּוֹרְט']),
    },
    drills: [
      drill('יש פה הרבה אנשים', '___ beaucoup de monde ici.', ['Il est', 'Il y a', 'Il a'], 'Il y a'),
      drill('יש לך רגע?', '___ une minute ?', ['Il y a toi', 'Tu es', 'Tu as'], 'Tu as'),
      drill('אין בעיה', "Il n'y a ___ problème.", ['pas un', 'pas de', 'pas le'], 'pas de'),
      drill('לפני שעה', '___ une heure', ['Avant', 'Il y a', 'Pendant'], 'Il y a'),
      drill('אתה רעב?', 'Tu ___ faim ?', ['es', 'as', 'a'], 'as'),
    ],
    imitations: [
      imitate("Il n'y a plus de lait dans la cuisine.", 'מה חסר?', ['חלב', 'סוכר'], 0, ["Y'a plus de lait dans la cuisine.", 'יָא פְּלִוּ דְלֶה דָ~ לָה קְוִּויזִין']),
      imitate('Tu as raison, il faut attendre.', 'מה הוא אומר?', ['שאתה טועה', 'שאתה צודק'], 1, ["T'as raison, faut attendre.", 'טָא רֶזוֹ~, פוֹ אָטָ~דְר']),
    ],
  },
  {
    id: 'questions-parlees',
    frame: 'Tu [X] où ?',
    contrastTipL1: 'בשיחה מילת השאלה נשארת בסוף: {tu vas où ?}. ההיפוך {où vas-tu ?} שמור לכתב, והעברית לא עוזרת כאן: אצלנו היא תמיד ראשונה.',
    intro: { chunks: ['Tu vas', 'où ?'], slotIndices: [0], meaningL1: 'לאן אתה הולך?' },
    drills: [
      drill('מה אתה עושה? (לחבר)', 'Tu fais ___ ?', ['que', 'quoi', "qu'est-ce"], 'quoi'),
      drill('איפה אתם גרים?', 'Vous habitez ___ ?', ['quand', 'où', 'qui'], 'où'),
      drill('מה אתם עושים? (ניטרלי)', '___ vous faites ?', ['Est-ce que', "Qu'est-ce que", 'Quoi que'], "Qu'est-ce que"),
      drill('אתה בא? (שאלת כן או לא)', '___ tu viens ?', ['Est-ce que', 'Quoi', "Qu'est-ce que"], 'Est-ce que'),
      drill('כמה זה עולה?', 'Ça coûte ___ ?', ['comment', 'combien', 'quoi'], 'combien'),
    ],
    imitations: [
      imitate('Tu fais quoi ce soir ?', 'על מה הוא שואל?', ['על מחר', 'על הערב'], 1),
      imitate("Qu'est-ce que vous cherchez, madame ?", 'מה הוא רוצה לדעת?', ['מה היא מחפשת', 'מה השם שלה'], 0, ["Qu'est-ce que vous cherchez, madame ?", 'קֶסְקֶה ווּ שֶׁרְשֶׁה, מָדָאם']),
    ],
  },
  {
    id: 'genre-articles',
    frame: '[Le/La] X est [Y]',
    contrastTipL1: 'המין של כל מילה מתחלף בלי היגיון: שמש היא זכר, וירח הוא נקבה, ולכן לומדים {le soleil} כמילה אחת, ולא {soleil}.',
    intro: { chunks: ['Le soleil', 'est', 'beau'], slotIndices: [0, 2], meaningL1: 'השמש יפה' },
    drills: [
      drill('השולחן קטן', '___ est petite.', ['Le table', 'La table', 'Un table'], 'La table'),
      drill('הירח יפה', 'La lune est ___.', ['beau', 'belle', 'bel'], 'belle'),
      drill('זו בעיה גדולה', "C'est ___ problème.", ['une grande', 'un grande', 'un grand'], 'un grand'),
      drill('המכונית ירוקה', 'La voiture est ___.', ['vert', 'verte', 'verts'], 'verte'),
      drill('הקול שלה יפה', '___ est belle.', ['Son voix', 'Le voix', 'Sa voix'], 'Sa voix'),
    ],
    imitations: [
      imitate('La table est petite, mais elle est belle.', 'איך השולחן?', ['גדול ומכוער', 'קטן ויפה'], 1),
      imitate('Le livre est sur la chaise, à côté du sac.', 'איפה הספר?', ['על הכיסא', 'בתיק'], 0),
    ],
  },
  {
    id: 'partitif',
    frame: 'Je prends [du / de la / de l\'] X',
    contrastTipL1: '״אני אוכל לחם״ בעברית בלי שום מילה לפניו. בצרפתית חייבים לומר ״קצת מה״: {du pain}, {de la soupe}, {de l\'eau}.',
    intro: {
      chunks: ['Je prends', 'du pain', 'et', 'de la soupe'], slotIndices: [1, 3],
      meaningL1: 'אני לוקח לחם ומרק',
      ...heardForm(["J'prends du pain et d'la soupe", 'שְׁפְּרָ~ דִוּ פֶּ~ אֶה דְלָה סוּפּ']),
    },
    drills: [
      drill('אני שותה מים', 'Je bois ___.', ['eau', "de l'eau", 'du eau'], "de l'eau"),
      drill('היא אוכלת בשר', 'Elle mange ___.', ['viande', 'du viande', 'de la viande'], 'de la viande'),
      drill('אין לי זמן', "Je n'ai pas ___.", ['du temps', 'de temps', 'temps'], 'de temps'),
      drill('אני אוהב קפה (באופן כללי)', "J'aime ___.", ['du café', 'le café', 'café'], 'le café'),
      drill('יש ביצים?', 'Il y a ___ ?', ['les œufs', 'œufs', 'des œufs'], 'des œufs'),
    ],
    imitations: [
      imitate("Je voudrais du fromage et de l'eau.", 'מה הוא מזמין?', ['גבינה ומים', 'לחם ומים'], 0, ["J'voudrais du fromage et d'l'eau.", 'ז׳ְווּדְרֶה דִוּ פְרוֹמָאז׳ אֶה דְלוֹ']),
      imitate("Il n'y a pas de pain, mais il y a du gâteau.", 'מה יש?', ['לחם', 'עוגה'], 1, ["Y'a pas d'pain, mais y'a du gâteau.", 'יָא פָּא דְפֶּ~, מֶה יָא דִוּ גָטוֹ']),
    ],
  },
  {
    id: 'contractions',
    frame: 'Je vais [au / à la / aux] X',
    contrastTipL1: 'כמו ״ב״ + ״ה״ = ״בַּ״ בעברית, כך {à} + {le} = {au}, ו-{de} + {le} = {du}. אבל {à la} ו-{de la} נשארות שתיים.',
    intro: { chunks: ['Je vais', 'au marché'], slotIndices: [1], meaningL1: 'אני הולך לשוק' },
    drills: [
      drill('אנחנו הולכים לקולנוע', 'On va ___ cinéma.', ['à le', 'à la', 'au'], 'au'),
      drill('הוא חוזר מהעבודה', 'Il rentre ___ travail.', ['de le', 'du', 'de la'], 'du'),
      drill('אני בבית', 'Je suis ___ maison.', ['au', 'à la', 'dans'], 'à la'),
      drill('עוגה עם תפוחים', 'une tarte ___ pommes', ['à les', 'aux', 'au'], 'aux'),
      drill('הדלת של המשרד', 'la porte ___ bureau', ['du', 'de le', 'de'], 'du'),
    ],
    imitations: [
      imitate('Elle va au bureau à vélo.', 'איך היא מגיעה לעבודה?', ['באוטובוס', 'באופניים'], 1),
      imitate("Le chat du voisin est dans la cour.", 'של מי החתול?', ['של השכן', 'של הילדה'], 0),
    ],
  },
]

export const patternSources: readonly PatternSource[] = [
  ...firstPatterns,
  ...numberPatterns,
  ...advancedPatterns,
]

export const patternIntroPath = (id: string) => `patterns/${id}_intro`
export const patternImitationPath = (id: string, index: number) => `patterns/${id}_eit-${index + 1}`
export const callPath = (id: string) => `patterns/${id}_call`
export const replyPath = (id: string) => `patterns/${id}_reply`
