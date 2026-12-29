import type { ComprehensionQuestion } from '../../../engine/types'
import { advancedPassages } from './passageSourcesAdvanced'

export interface PassageSource {
  id: string
  fromStage: number
  title: string
  speakerId: 'fr-f1' | 'fr-m1'
  /**
   * One phrase in a line: `text | meaning`, and where speech parts from spelling also
   * `| as it is said | how that sounds`. In the text, `‿` marks a letter that is only heard
   * because of the next word, and round brackets mark silent letters that the rules in
   * `silent.ts` would not find.
   */
  text: string
  shadowingSentenceIndices: number[]
  speakingPromptL1: string
  speakingCues: string[]
  comprehensionQuestions: ComprehensionQuestion[]
}

export const passageSources: readonly PassageSource[] = [
  {
    id: 'morning-at-the-cafe',
    fromStage: 1,
    title: 'Un matin au café',
    speakerId: 'fr-f1',
    text: `
Je m'appelle Nina. | קוראים לי נינה.
J'habite à Lyon | אני גרה בליון
avec mon chat, Gaston. | עם החתול שלי, גסטון.
Chaque matin, | בכל בוקר
je vais au café | אני הולכת לבית הקפה
en bas de chez moi. | שמתחת לבית שלי.
Je dis : « Bonjour, monsieur ! » | אני אומרת: ״שלום, אדוני!״
Le serveur dit : « Bonjour, madame ! » | המלצר אומר: ״שלום, גברתי!״
Je voudrais un café | הייתי רוצה קפה | J'voudrais un café | ז׳ווּדְרֶה אֶ~ קָפֶה
et un croissant, s'il vous plaît. | וקרואסון, בבקשה. | et un croissant, s'vous plaît | אֶה אֶ~ קְרוּאָסָ~, סְווּ פְּלֶה
Le café est très bon, | הקפה טוב מאוד,
et le croissant est chaud. | והקרואסון חם.
Ce matin, il y a un problème. | הבוקר יש בעיה. | Ce matin, y'a un problème | סֶה מָטֶ~, יָא אֶ~ פְּרוֹבְּלֶם
Gaston est dans le café ! | גסטון בתוך בית הקפה!
Il est sur une chaise, | הוא על כיסא,
à côté de la fenêtre. | ליד החלון. | à côté d'la f'nêtre | אָה קוֹטֶה דְלָה פְנֶטְר
Il regarde mon croissant. | הוא מסתכל על הקרואסון שלי.
« C'est votre chat ? » | ״זה החתול שלך?״
demande le serveur. | שואל המלצר.
« Oui, c'est mon chat. | ״כן, זה החתול שלי.
Mais la porte de la maison est fermée ! » | אבל הדלת של הבית סגורה!״
Le serveur rit. | המלצר צוחק.
« Vous savez, madame, | ״את יודעת, גברתי,
il vient ici tou(s) les jours. | הוא בא לכאן כל יום.
Il vient à neuf‿heures, | הוא בא בתשע,
après vous. | אחרייך.
Il ne dit pas bonjour, | הוא לא אומר שלום, | Il dit pas bonjour | אִיל דִי פָּא בּוֹ~ז׳וּר
mais il est très gentil. | אבל הוא נחמד מאוד.
Il mange un peu de jambon | הוא אוכל קצת נקניק | Il mange un peu d'jambon | אִיל מָ~ז׳ אֶ~ פֶּוּ דְז׳ָ~בּוֹ~
et il dort au soleil. » | וישן בשמש.״
Je regarde Gaston. | אני מסתכלת על גסטון.
Gaston regarde la rue. | גסטון מסתכל על הרחוב.
Maintenant, je comprends : | עכשיו אני מבינה:
à la maison, il ne mange jamais le soir. | בבית הוא אף פעם לא אוכל בערב. | à la maison, il mange jamais l'soir | אָה לָה מֶזוֹ~, אִיל מָ~ז׳ ז׳ָמֶה לְסוּאָר
Le serveur apporte mon café | המלצר מביא את הקפה שלי
et une petite assiette pour Gaston. | וצלחת קטנה לגסטון.
« Merci beaucoup ! Bonne journée ! » | ״תודה רבה! יום טוב!״
Gaston ferme les‿yeux. | גסטון עוצם עיניים.`,
    shadowingSentenceIndices: [4, 7, 13, 15],
    speakingPromptL1: 'ספרו על המקום הקבוע שלכם בשכונה: מתי אתם שם, מה אתם מזמינים ומי עוד בא.',
    speakingCues: ['café', 'matin', 'chaise', 'fenêtre', 'gentil'],
    comprehensionQuestions: [
      {
        id: 'morning-at-the-cafe-1',
        prompt: 'מה הבעיה הבוקר?',
        expectedConcepts: [['chat', 'gaston', 'חתול', 'החתול', 'גסטון', 'החתול בבית הקפה', 'החתול שלה']],
        modelAnswer: 'Son chat est dans le café.',
      },
      {
        id: 'morning-at-the-cafe-2',
        prompt: 'למה גסטון לא אוכל בבית בערב?',
        expectedConcepts: [['mange', 'jambon', 'אוכל', 'נקניק', 'כבר אכל', 'אוכל בבית הקפה', 'שבע']],
        modelAnswer: 'Il mange du jambon au café, tous les jours.',
      },
    ],
  },
  {
    id: 'the-cake',
    fromStage: 2,
    title: 'Le gâteau de Lucas',
    speakerId: 'fr-m1',
    text: `
Aujourd'hui, c'est dimanche. | היום יום ראשון.
Lucas invite sa grand-mère. | לוקאס מזמין את סבתא שלו.
Il veut faire un bon gâteau. | הוא רוצה להכין עוגה טובה.
Il n'a pas de livre de cuisine, | אין לו ספר בישול, | Il a pas d'livre de cuisine | אִיל אָה פָּא דְלִיבְר דֶה קְוִּויזִין
mais il a une bonne idée : | אבל יש לו רעיון טוב:
il téléphone à sa mère. | הוא מתקשר לאימא שלו.
« Maman, qu'est-ce qu'il faut | ״אימא, מה צריך
pour faire un gâteau ? » | כדי להכין עוגה?״
« C'est facile, dit sa mère. | ״זה קל״, אומרת אימא שלו.
Il faut de la farine, du sucre, | ״צריך קמח, סוכר, | Faut d'la farine, du sucre | פוֹ דְלָה פָרִין, דִוּ סִוּקְר
du beurre et troi(s)‿œufs. » | חמאה ושלוש ביצים.״
Lucas va au marché. | לוקאס הולך לשוק.
Il achète tout, | הוא קונה הכול,
mais il oublie le(s)‿œufs. | אבל שוכח את הביצים.
Il retourne au marché, | הוא חוזר לשוק,
puis il rentre à la maison. | ואז חוזר הביתה.
Il travaille deux‿heures dans la cuisine. | הוא עובד שעתיים במטבח.
Le gâteau est beau, | העוגה יפה,
mais il est un peu dur. | אבל קצת קשה.
À quatre heures, sa grand-mère arrive. | בארבע סבתא שלו מגיעה.
Elle prend un petit morceau. | היא לוקחת חתיכה קטנה. | Elle prend un p'tit morceau | אֶל פְּרָ~ אֶ~ פְּטִי מוֹרְסוֹ
Elle ne dit rien. | היא לא אומרת כלום. | Elle dit rien | אֶל דִי רְיֶ~
Elle boit un grand verre d'eau. | היא שותה כוס מים גדולה.
« Lucas, mon chéri, | ״לוקאס, יקירי,
c'est du sucre ou c'est du sel ? » | זה סוכר או מלח?״
Lucas goûte le gâteau. | לוקאס טועם את העוגה.
C'est du sel ! | זה מלח!
Il est tout rouge. | הוא כולו אדום.
Mais sa grand-mère rit beaucoup. | אבל סבתא שלו צוחקת מאוד.
« Ce n'est pas grave. | ״לא נורא. | C'est pas grave | סֶה פָּא גְרָאב
Moi aussi, j'ai fait ça | גם אני עשיתי את זה
à ton‿âge. » | בגילך.״
Elle ouvre son sac. | היא פותחת את התיק שלה.
Dans le sac, il y a un gâteau au chocolat. | בתיק יש עוגת שוקולד. | Dans l'sac, y'a un gâteau au chocolat | דָ~ לְסָק, יָא אֶ~ גָטוֹ אוֹ שׁוֹקוֹלָה
« Une grand-mère sait toujours | ״סבתא תמיד יודעת
quand‿il faut apporter un gâteau. » | מתי צריך להביא עוגה.״`,
    shadowingSentenceIndices: [2, 5, 9, 13],
    speakingPromptL1: 'ספרו על משהו שניסיתם לבשל, מה צריך בשביל זה ואיך זה יצא.',
    speakingCues: ['gâteau', 'cuisine', 'marché', 'sucre', 'facile'],
    comprehensionQuestions: [
      {
        id: 'the-cake-1',
        prompt: 'מה לוקאס שם בעוגה בטעות?',
        expectedConcepts: [['sel', 'מלח', 'את המלח', 'המלח']],
        modelAnswer: 'Il a mis du sel.',
      },
      {
        id: 'the-cake-2',
        prompt: 'מה היה בתיק של סבתא?',
        expectedConcepts: [['gâteau', 'chocolat', 'עוגה', 'עוגת שוקולד', 'שוקולד', 'עוגה אחרת']],
        modelAnswer: 'Il y a un gâteau au chocolat dans son sac.',
      },
    ],
  },
  {
    id: 'the-voice-upstairs',
    fromStage: 3,
    title: 'La voix du troisième étage',
    speakerId: 'fr-f1',
    text: `
Madame Moreau habite au deuxième étage. | גברת מורו גרה בקומה השנייה.
Le soir, elle boit un thé | בערב היא שותה תה
et elle écoute le silence. | ומקשיבה לשקט.
Mais depuis trois semaines, | אבל כבר שלושה שבועות
il y a une voix au troisième étage. | יש קול בקומה השלישית. | y'a une voix au troisième étage | יָא אִוּן ווּאָה אוֹ טְרוּאָזְיֶם אֶטָאז׳
Une voix douce, un peu triste. | קול רך, קצת עצוב.
Elle chante toujours la même chanson. | הוא שר תמיד אותו שיר.
« Qui est-ce ? » pense madame Moreau. | ״מי זה?״ חושבת גברת מורו.
Le voisin du troisième vit seul. | השכן מהשלישית גר לבד.
Il est vieux | הוא זקן
et il ne parle pas beaucoup. | ולא מדבר הרבה. | et il parle pas beaucoup | אֶה אִיל פָּרְל פָּא בּוֹקוּ
Un soir, elle monte l'escalier. | ערב אחד היא עולה במדרגות.
Elle frappe à la porte. | היא דופקת בדלת.
« Bonsoir, monsieur. | ״ערב טוב, אדוני.
Excusez-moi de vous déranger. | סליחה שאני מפריעה.
Votre amie chante très bien. » | החברה שלך שרה יפה מאוד.״
Le voisin ouvre de grands‿yeux. | השכן פוקח עיניים גדולות.
« Mon‿amie ? Quelle amie ? » | ״החברה שלי? איזו חברה?״
Derrière lui, la voix commence à chanter. | מאחוריו הקול מתחיל לשיר.
Le vieux monsieur sourit. | האיש הזקן מחייך.
« Ah ! Entrez, je vous‿en prie. » | ״אה! היכנסי, בבקשה.״
Dans le salon, il n'y a personne. | בסלון אין אף אחד. | Dans l'salon, y'a personne | דָ~ לְסָלוֹ~, יָא פֶּרְסוֹן
Il y a seulement un‿oiseau bleu | יש רק ציפור כחולה | Y'a seulement un oiseau bleu | יָא סֶלְמָ~ אֶ~ נוּאָזוֹ בְּלֶוּ
dans‿une grande cage ouverte. | בכלוב גדול ופתוח.
« C'est l'oiseau de ma sœur. | ״זאת הציפור של אחותי.
Elle est à l'hôpital. | היא בבית החולים.
Cette chanson, c'est sa chanson à elle. » | השיר הזה הוא השיר שלה.״
Madame Moreau ne sait pas quoi dire. | גברת מורו לא יודעת מה לומר. | Madame Moreau sait pas quoi dire | מָדָאם מוֹרוֹ סֶה פָּא קוּאָה דִיר
Elle regarde l'oiseau, | היא מסתכלת על הציפור,
puis elle commence à chanter aussi. | ואז מתחילה לשיר גם היא.
Maintenant, tou(s) les jeudis soir, | עכשיו, בכל יום חמישי בערב,
ils sont trois à chanter. | הם שלושה ששרים.
Et dans deux semaines, | ובעוד שבועיים,
avec sa sœur, ils vont‿être quatre. | עם אחותו, הם יהיו ארבעה.`,
    shadowingSentenceIndices: [1, 4, 9, 17],
    speakingPromptL1: 'ספרו על השכנים שלכם: מי גר לידכם, מה שומעים מהדירה שלהם ומתי דיברתם לאחרונה.',
    speakingCues: ['voisin', 'soir', 'voix', 'porte', 'chanter'],
    comprehensionQuestions: [
      {
        id: 'the-voice-upstairs-1',
        prompt: 'של מי הקול ששר?',
        expectedConcepts: [['oiseau', 'ציפור', 'הציפור', 'של ציפור', 'ציפור כחולה']],
        modelAnswer: "C'est la voix d'un oiseau bleu.",
      },
      {
        id: 'the-voice-upstairs-2',
        prompt: 'איפה אחותו של השכן?',
        expectedConcepts: [['hôpital', 'חולים', 'בית חולים', 'בבית החולים', 'בית החולים']],
        modelAnswer: "Elle est à l'hôpital.",
      },
    ],
  },
  {
    id: 'the-magic-word',
    fromStage: 4,
    title: 'Le mot magique',
    speakerId: 'fr-m1',
    text: `
Dana vient d'arriver à Paris. | דנה הגיעה עכשיו לפריז.
Elle a faim, et elle voit une boulangerie. | היא רעבה, ורואה מאפייה.
Elle entre et elle dit tout de suite : | היא נכנסת ואומרת מיד: | Elle entre et elle dit tout d'suite | אֶל אָ~טְר אֶה אֶל דִי טוּטְסְוִּויט
« Une baguette, s'il vous plaît. » | ״באגט, בבקשה.״
La boulangère la regarde. | בעלת המאפייה מסתכלת עליה.
« Bonjour, madame. » | ״שלום, גברתי.״
« Oui, une baguette », répond Dana. | ״כן, באגט״, עונה דנה.
« Bonjour, madame », répète la boulangère. | ״שלום, גברתי״, חוזרת בעלת המאפייה.
Dana ne comprend pas. | דנה לא מבינה. | Dana comprend pas | דָנָה קוֹ~פְּרָ~ פָּא
Elle parle bien français ! | היא מדברת צרפתית טובה!
Elle paie et elle sort, un peu fâchée. | היא משלמת ויוצאת, קצת כועסת.
Le soir, elle raconte tout | בערב היא מספרת הכול
à son‿ami Karim. | לחבר שלה כרים.
Karim rit. | כרים צוחק.
« Tu n'as pas dit bonjour ! | ״לא אמרת שלום! | T'as pas dit bonjour | טָא פָּא דִי בּוֹ~ז׳וּר
Ici, c'est la première chose qu'on dit. | כאן זה הדבר הראשון שאומרים.
Sans bonjour, tu n'es pas‿un client, | בלי שלום את לא לקוחה, | Sans bonjour, t'es pas un client | סָ~ בּוֹ~ז׳וּר, טֶה פָּא זֶ~ קְלִיָ~
tu es un problème. » | את בעיה.״ | t'es un problème | טֶה אֶ~ פְּרוֹבְּלֶם
Le lendemain, Dana retourne à la boulangerie. | למחרת דנה חוזרת למאפייה.
Elle respire et elle dit : | היא נושמת עמוק ואומרת:
« Bonjour, madame ! | ״שלום, גברתי!
Je voudrais une baguette, s'il vous plaît. » | הייתי רוצה באגט, בבקשה.״
« Bonjour ! Bien sûr. | ״שלום! כמובן.
Et avec ceci ? » | ומה עוד?״
« C'est tout, merci beaucoup. » | ״זה הכול, תודה רבה.״
« Un‿euro vingt. Voilà, madame. » | ״אירו ועשרים. בבקשה, גברתי.״
« Merci, au revoir, bonne journée ! » | ״תודה, להתראות, יום טוב!״ | Merci, au r'voir, bonne journée | מֶרְסִי, אוֹרְווּאָר, בּוֹן ז׳וּרְנֶה
La boulangère sourit enfin. | בעלת המאפייה סוף סוף מחייכת.
« Attendez, madame ! » | ״רגע, גברתי!״
Elle met un petit croissant dans le sac. | היא שמה קרואסון קטן בשקית. | Elle met un p'tit croissant dans l'sac | אֶל מֶה אֶ~ פְּטִי קְרוּאָסָ~ דָ~ לְסָק
« C'est pour vous. C'est cadeau. » | ״זה בשבילך. זאת מתנה.״
Dans la rue, Dana appelle Karim. | ברחוב דנה מתקשרת לכרים.
« Tu as raison, c'est‿un mot magique. | ״אתה צודק, זאת מילת קסם. | T'as raison, c'est un mot magique | טָא רֶזוֹ~, סֶה טֶ~ מוֹ מָז׳ִיק
Combien de croissants est-ce que je gagne | כמה קרואסונים אני מרוויחה
si je dis bonjour deux fois ? » | אם אני אומרת שלום פעמיים?״`,
    shadowingSentenceIndices: [7, 12, 14, 18],
    speakingPromptL1: 'ספרו מה אומרים כשנכנסים לחנות בצרפת, ומה עושים אחרת בישראל.',
    speakingCues: ['bonjour', 'baguette', 'boulangerie', 'merci', 'journée'],
    comprehensionQuestions: [
      {
        id: 'the-magic-word-1',
        prompt: 'מה דנה שכחה לעשות ביום הראשון?',
        expectedConcepts: [['bonjour', 'שלום', 'לומר שלום', 'להגיד שלום', 'לברך']],
        modelAnswer: "Elle n'a pas dit bonjour.",
      },
      {
        id: 'the-magic-word-2',
        prompt: 'מה היא קיבלה ביום השני?',
        expectedConcepts: [['croissant', 'cadeau', 'קרואסון', 'מתנה', 'קרואסון במתנה', 'קרואסון קטן']],
        modelAnswer: 'La boulangère lui donne un petit croissant.',
      },
    ],
  },
  {
    id: 'three-children-one-plane',
    fromStage: 5,
    title: 'Trois enfants et un avion',
    speakerId: 'fr-m1',
    text: `
Mes‿amis ont troi(s)‿enfants. | לחברים שלי יש שלושה ילדים.
Cet été, ils prenn(ent) l'avion | בקיץ הזה הם טסים
pour la première fois. | בפעם הראשונה.
Ils‿arriv(ent) à l'aéroport | הם מגיעים לשדה התעופה
à six‿heures du matin. | בשש בבוקר.
Les‿enfants ont encore leurs pyjamas. | הילדים עדיין בפיג׳מות.
Le père a les billets, | לאבא יש הכרטיסים,
la mère a les passeports, | לאימא יש הדרכונים,
et chaque enfant a un petit sac. | ולכל ילד יש תיק קטן. | et chaque enfant a un p'tit sac | אֶה שָׁק אָ~פָ~ אָה אֶ~ פְּטִי סָק
« On‿est combien ? » demande la mère. | ״כמה אנחנו?״ שואלת אימא.
« Un, deux, trois, quatre, cinq. | ״אחת, שתיים, שלוש, ארבע, חמש.
Très bien, on‿y va ! » | יופי, הולכים!״
Dans l'avion, une hôtesse arrive. | במטוס מגיעה דיילת.
« Vous‿êtes‿ensemble ? | ״אתם ביחד?
Vous‿avez deux places ici | יש לכם שני מקומות כאן
et quatre places là-bas. » | וארבעה מקומות שם.״ | et quat' places là-bas | אֶה קָט פְּלָאס לָבָּא
« Quatre ? dit le père. Non, trois. » | ״ארבעה?״ אומר אבא. ״לא, שלושה.״
L'hôtesse compte les‿enfants. | הדיילת סופרת את הילדים.
« Un, deux, trois… quatre. » | ״אחד, שניים, שלושה... ארבעה.״
Un petit garçon est assis | ילד קטן יושב | Un p'tit garçon est assis | אֶ~ פְּטִי גָרְסוֹ~ אֶה טָסִי
entre les deux grands. | בין שני הגדולים.
Il mange un de leurs sandwichs. | הוא אוכל אחד מהכריכים שלהם.
« Et toi, tu es qui ? » | ״ומי אתה?״ | Et toi, t'es qui | אֶה טוּאָה, טֶה קִי
« Moi, c'est Hugo », dit l'enfant. | ״אני הוגו״, אומר הילד.
« Où sont tes parents, Hugo ? » | ״איפה ההורים שלך, הוגו?״
« Ils sont là-bas. | ״הם שם.
Mais vos‿enfants ont un chien. | אבל לילדים שלכם יש כלב.
Moi, je n'ai pas de chien. » | לי אין כלב.״ | Moi, j'ai pas d'chien | מוּאָה, ז׳ֶה פָּא דְשְׁיֶ~
Le plus petit ouvre son sac. | הקטן ביותר פותח את התיק שלו.
Deux‿oreilles sort(ent) du sac. | שתי אוזניים יוצאות מהתיק.
Les parents ne dis(ent) plus rien. | ההורים כבר לא אומרים כלום. | Les parents disent plus rien | לֶה פָּרָ~ דִיז פְּלִוּ רְיֶ~
L'hôtesse regarde le chien, | הדיילת מסתכלת על הכלב,
puis elle regarde les‿enfants. | ואז על הילדים.
« Bon… On‿est six, alors. » | ״טוב... אז אתם שישה.״`,
    shadowingSentenceIndices: [3, 8, 14, 16],
    speakingPromptL1: 'ספרו על טיסה או נסיעה עם המשפחה או עם חברים: מתי יצאתם, מי היה ומה קרה בדרך.',
    speakingCues: ['avion', 'enfants', 'billets', 'ensemble', 'parents'],
    comprehensionQuestions: [
      {
        id: 'three-children-one-plane-1',
        prompt: 'למה הוגו בא לשבת עם הילדים?',
        expectedConcepts: [['chien', 'כלב', 'הכלב', 'בגלל הכלב', 'יש להם כלב', 'אין לו כלב']],
        modelAnswer: "Il n'a pas de chien, et eux, ils ont un chien.",
      },
      {
        id: 'three-children-one-plane-2',
        prompt: 'איפה הכלב היה?',
        expectedConcepts: [['sac', 'תיק', 'בתיק', 'בתוך התיק', 'התיק']],
        modelAnswer: 'Il est dans le sac du plus petit.',
      },
    ],
  },
  ...advancedPassages,
]
