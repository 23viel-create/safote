import { numberRows } from './numberSources'
import type { SpokenForm } from '../../../engine/types'
import { advancedRows } from './lexiconSourcesAdvanced'
import { markedText } from './silent'

export type TrapTag =
  | 'false_friend'
  | 'gender_flip'
  | 'silent_letter'
  | 'nasal_vowel'
  | 'rounded_vowel'
  | 'e_muet'
  | 'spoken_reduction'
  | 'verb_aspect'
  | 'social_formula'
  | 'number'

/** The 215 words of the he-fr pack. Every noun comes with its article, so with its gender. */
export interface LexiconEntry {
  id: string
  text: string
  /** Positions of letters in `text` that are not heard. */
  silentIndices: readonly number[]
  heard: SpokenForm
  /** What the Hebrew or English habit is most likely to get wrong, if anything. */
  trap?: TrapTag
  meaningL1: string
  tipL1: string
  example: string
  categories: readonly [string, string]
  answer: 0 | 1
  /** Learning order: 1 before 2 before 3. */
  tier: 1 | 2 | 3
}

/**
 * One word in a line: `id | text | trap | meaning | sound | tip | example | concepts | answer`.
 * A form that everyday speech shortens follows the text after `>`. Round brackets mark silent
 * letters where the rules in `silent.ts` would not find them.
 */
const firstRows = `
bonjour | bonjour | social_formula | שלום, בוקר טוב | בּוֹ~ז׳וּר | בצרפת כל פנייה מתחילה במילה הזאת, גם בחנות ובאוטובוס. ה-{n} לא נשמעת: האוויר יוצא דרך האף. | Bonjour, madame ! | פתיחה/סיום | 0
bonsoir | bonsoir | social_formula | ערב טוב | בּוֹ~סוּאָר | מהשעה שש בערך היא מחליפה את {bonjour}. | Bonsoir, monsieur. | בוקר/ערב | 1
au-revoir | au revoir > au r'voir | e_muet | להתראות | אוֹרְווּאָר | בדיבור ה-{e} נופלת, ושתי ה-{r} נצמדות. | Au revoir, à demain ! | הגעה/עזיבה | 1
merci | merci | | תודה | מֶרְסִי | ה-{r} היא ר׳ עברית רגילה, רק רכה יותר. | Merci beaucoup ! | תודה/התנצלות | 0
s-il-vous-plait | s'il vous plaît > s'vous plaît | silent_letter | בבקשה (כשמבקשים) | סִיל ווּ פְּלֶה | ה-{t} בסוף לא נשמעת. לחבר אומרים {s'il te plaît}. | Un café, s'il vous plaît. | בקשה/סירוב | 0
de-rien | de rien | nasal_vowel | על לא דבר | דֶה רְיֶ~ | אחרי {merci}. מנומס יותר: {je vous en prie}. | De rien, monsieur. | תשובה לתודה/תשובה לשלום | 0
excusez-moi | excusez-moi | social_formula | סליחה (כשפונים) | אֶקְסְקִוּזֶה מוּאָה | פותחת פנייה לאדם זר. אחרי שנתקעתם במישהו אומרים {pardon}. | Excusez-moi, monsieur. | פנייה/פרידה | 0
oui | oui | | כן | ווּאִי | בדיבור רפוי שומעים גם {ouais}. | Oui, bien sûr. | הסכמה/סירוב | 0
non | non | nasal_vowel | לא | נוֹ~ | עוצרים לפני ה-{n}: הלשון לא נוגעת בחיך. | Non, merci. | הסכמה/סירוב | 1
le-cafe | le café | | קפה, בית קפה | לֶה קָפֶה | ״קפה״ וגם ״בית קפה״, כמו בעברית של פעם. | Je voudrais un café. | לשתייה/ללבישה | 0
le-pain | le pain | nasal_vowel | לחם | לֶה פֶּ~ | {ain} היא תנועה אחת באף. ה-{n} עצמה לא נשמעת. | J'achète du pain. | לאכילה/לקריאה | 0
l-eau | l'eau | rounded_vowel | מים | לוֹ | שלוש אותיות, צליל אחד: ״אוֹ״. בצרפתית זו מילת נקבה ביחיד. | Je bois de l'eau. | נוזל/כלי | 0
le-gateau | le gâteau | | עוגה | לֶה גָטוֹ | {eau} בסוף היא תמיד ״אוֹ״. בעברית נקבה, וכאן זכר. | Le gâteau est au chocolat. | מתוק/חריף | 0
le-croissant | le croissant | nasal_vowel | קרואסון | לֶה קְרוּאָסָ~ | בסוף תנועת אף פתוחה, ולא ״סוֹן״ כמו בעברית. | Un croissant, s'il vous plaît. | מאפה/משקה | 0
le-the | le thé | silent_letter | תה | לֶה טֶה | ה-{h} לא נשמעת אף פעם אחרי {t}. | Le thé est chaud. | משקה/מאכל | 0
le-sucre | le sucre | rounded_vowel | סוכר | לֶה סִוּקְר | {u} היא לא ״אוּ״: אומרים ״אִי״ ומעגלים שפתיים. | Sans sucre, merci. | מתוק/מלוח | 0
le-sel | le sel | | מלח | לֶה סֶל | ה-{l} בסוף נשמעת, כמו ברוב המילים שמסתיימות ב-{l}. | Il n'y a pas de sel. | מתוק/מלוח | 1
la-maison | la maison | nasal_vowel | בית | לָה מֶזוֹ~ | {s} בין שתי תנועות היא ז׳. בעברית זכר, וכאן נקבה. | La maison est grande. | מקום/זמן | 0
la-table | la table | gender_flip | שולחן | לָה טָאבְּל | שולחן הוא זכר, ו-{table} היא נקבה. שומרים את {la} צמוד למילה. | Le café est sur la table. | רהיט/בגד | 0
le-soleil | le soleil | gender_flip | שמש | לֶה סוֹלֶיי | שמש היא נקבה, ו-{soleil} הוא זכר. | Le soleil est chaud. | ביום/בלילה | 0
la-lune | la lune | gender_flip | ירח | לָה לִוּן | ירח הוא זכר, ו-{lune} היא נקבה. | La lune est belle ce soir. | ביום/בלילה | 1
la-voiture | la voiture | gender_flip | מכונית | לָה ווּאָטִוּר | {oi} היא תמיד ״וּאָה״. | Ma voiture est bleue. | תחבורה/מזון | 0
le-livre | le livre | | ספר | לֶה לִיבְר | {un livre} הוא ספר. {une livre} היא חצי קילו או לירה. | Je lis un livre. | לקריאה/לאכילה | 0
le-probleme | le problème | gender_flip | בעיה | לֶה פְּרוֹבְּלֶם | בעיה היא נקבה, ו-{problème} הוא זכר, למרות ה-{e} בסוף. | Il y a un problème. | קושי/הצלחה | 0
la-porte | la porte | gender_flip | דלת | לָה פּוֹרְט | ה-{e} שבסוף שותקת, אבל בגללה שומעים את ה-{t}. | La porte est ouverte. | בבית/בטבע | 0
la-fenetre | la fenêtre > la f'nêtre | e_muet | חלון | לָה פְנֶטְר | ה-{e} הראשונה נופלת, כי נשארים רק שני עיצורים. | Ouvrez la fenêtre. | בבית/בגוף | 0
la-chaise | la chaise | gender_flip | כיסא | לָה שֶׁז | {ch} היא שׁ׳, לא צ׳ כמו באנגלית. | La chaise est à côté de la table. | לשבת/לשתות | 0
le-sac | le sac | | תיק, שקית | לֶה סָק | ה-{c} בסוף נשמעת כאן. | Mon sac est sur la chaise. | נושאים בו/אוכלים אותו | 0
la-rue | la rue | rounded_vowel | רחוב | לָה רִוּ | {rue} הוא רחוב, {roue} היא גלגל. ההבדל כולו ב-{u} מול {ou}. | J'habite dans cette rue. | בחוץ/בבית | 0
la-ville | la ville | | עיר | לָה וִיל | כאן {ll} היא ל׳ רגילה, ולא י׳ כמו ב-{fille}. | C'est une belle ville. | מקום/אדם | 0
le-marche | le marché | | שוק | לֶה מָרְשֶׁה | {ch} היא שׁ׳. ה-{é} בסוף נשמעת בבירור. | Je vais au marché. | קונים שם/ישנים שם | 0
le-chat | le chat | silent_letter | חתול | לֶה שָׁה | {ch} היא שׁ׳, וה-{t} שותקת. ב-{chatte}, חתולה, היא חוזרת. | Le chat dort. | חיה/חפץ | 0
le-chien | le chien | nasal_vowel | כלב | לֶה שְׁיֶ~ | בנקבה {chienne}, התנועה כבר לא באף ושומעים את ה-{n}. | Le chien est gentil. | חיה/חפץ | 0
l-oiseau | un‿oiseau | rounded_vowel | ציפור | אֶ~ נוּאָזוֹ | ה-{n} של {un} עוברת למילה הבאה. ציפור היא נקבה, וכאן זכר. | Un oiseau chante. | עף/שוחה | 0
l-enfant | un‿enfant | nasal_vowel | ילד | אֶ~ נָ~פָ~ | שתי תנועות אף זהות: {en} ו-{an}. | Un enfant joue dans la rue. | צעיר/זקן | 0
l-homme | un‿homme | silent_letter | איש, גבר | אֶ~ נוֹם | ה-{h} שותקת, ולכן {un} מתחבר ישר לתנועה. | Un homme attend le bus. | אדם/חיה | 0
la-femme | la femme | | אישה | לָה פָאם | נכתב {e}, אבל נשמע ״אַ״. | Une femme ouvre la porte. | אדם/חיה | 0
la-mere | la mère | | אימא | לָה מֶר | ה-{è} פתוחה. | Ma mère habite ici. | משפחה/עבודה | 0
le-pere | le père | | אבא | לֶה פֶּר | בבית אומרים {papa}. | Mon père travaille. | משפחה/עבודה | 0
la-soeur | la sœur | rounded_vowel | אחות | לָה סֶוּר | {œu}: אומרים ״אֶה״ ומעגלים שפתיים. | Ma sœur est là. | משפחה/עבודה | 0
le-frere | le frère | | אח | לֶה פְרֶר | שתי ה-{r} גרוניות ורכות. | J'ai un frère. | משפחה/עבודה | 0
l-ami | un‿ami | | חבר | אֶ~ נָמִי | בחיבור שומעים ״נָמִי״. חברה, {une amie}, נשמעת כמעט אותו דבר. | C'est un ami. | קרוב/זר | 0
le-jour | le jour | | יום | לֶה ז׳וּר | {j} היא ז׳ רכה, לא ג׳ כמו באנגלית. | Il vient tous les jours. | זמן/מקום | 0
la-nuit | la nuit | silent_letter | לילה | לָה נְוִּוי | {ui}: מתחילים ב-{u} וגולשים מהר ל״אִי״. לילה הוא זכר, וכאן נקבה. | Il joue la nuit. | אור/חושך | 1
le-matin | le matin | nasal_vowel | בוקר | לֶה מָטֶ~ | בסוף תנועת אף, כמו ב-{pain}. | Chaque matin, je bois un café. | התחלה/סוף | 0
le-soir | le soir | | ערב | לֶה סוּאָר | {ce soir} הוא ״הערב״. | Le soir, il est fatigué. | בוקר/ערב | 1
aujourd-hui | aujourd'hui | silent_letter | היום | אוֹז׳וּרְדְוִּוי | נכתבת עם גרש באמצע, ונאמרת כמילה אחת. | Aujourd'hui, c'est lundi. | עכשיו/פעם | 0
maintenant | maintenant > maint'nant | nasal_vowel | עכשיו | מֶ~טְנָ~ | ה-{e} באמצע נופלת, וה-{t} בסוף שותקת. | Je comprends maintenant. | עכשיו/אחר כך | 0
toujours | toujours | silent_letter | תמיד | טוּז׳וּר | מ-{tous les jours}, כל הימים. ה-{s} שותקת. | Elle est toujours là. | תמיד/אף פעם | 0
beaucoup | beaucoup | silent_letter | הרבה | בּוֹקוּ | ה-{p} שותקת. אף פעם לא אומרים {très beaucoup}. | Merci beaucoup. | הרבה/מעט | 0
un-peu | un peu | rounded_vowel | קצת | אֶ~ פֶּוּ | {eu} היא לא ״אוּ״ ולא ״אוֹ״: ״אֶה״ בשפתיים עגולות. | Je parle un peu français. | הרבה/מעט | 1
tres | très | silent_letter | מאוד | טְרֶה | ה-{s} שותקת, אבל לפני תנועה היא הופכת ל-ז׳: {très intéressant}. | C'est très bon. | חזק/חלש | 0
bon | bon | nasal_vowel | טוב | בּוֹ~ | בנקבה {bonne} האף נסגר ושומעים נ׳. | Le café est bon. | טוב/רע | 0
beau | beau | | יפה | בּוֹ | {beau} ו-{bon} נבדלות רק באף. בנקבה: {belle}. | Il fait beau. | יפה/מכוער | 0
petit | petit > p'tit | silent_letter | קטן | פֶּטִי | ה-{t} שותקת, וחוזרת בנקבה: {petite}. | Un petit café. | גדול/קטן | 1
grand | grand | silent_letter | גדול | גְרָ~ | ה-{d} שותקת, וחוזרת בנקבה: {grande}. | Un grand verre d'eau. | גדול/קטן | 0
chaud | chaud | silent_letter | חם | שׁוֹ | ה-{d} חוזרת בנקבה: {chaude}. כשחם לכם אומרים {j'ai chaud}. | Le thé est chaud. | חם/קר | 0
froid | froid | silent_letter | קר | פְרוּאָה | כמו בעברית, הקור הוא משהו שיש: {j'ai froid}. | Il a froid. | חם/קר | 1
triste | triste | | עצוב | טְרִיסְט | ה-{r} גרונית, גם אחרי {t}. | Une chanson triste. | שמח/עצוב | 1
fatigue | fatigué | | עייף | פָטִיגֶה | בנקבה נוספת {e} שלא נשמעת: {fatiguée}. | Je suis fatigué ce soir. | מצב/מקום | 0
gentil | genti(l) | silent_letter | נחמד | ז׳ָ~טִי | לא {gentle}. ה-{l} שותקת, ובנקבה {gentille} שומעים י׳. | Il est très gentil. | נחמד/רע | 0
deux | deux | rounded_vowel | שניים | דֶוּ | {deux} היא שניים, {doux} היא רך. רק התנועה שונה. | Deux cafés, s'il vous plaît. | מספר/צבע | 0
trois | trois | silent_letter | שלושה | טְרוּאָה | ה-{s} חוזרת כ-ז׳ לפני תנועה: {trois enfants}. | J'ai trois enfants. | מספר/צבע | 0
dans | dans | nasal_vowel | בתוך | דָ~ | בלי נ׳ ובלי ס׳ בסוף, רק תנועת אף. | Il est dans la maison. | בפנים/בחוץ | 0
avec | avec | | עם | אָוֶוק | ה-{c} בסוף נשמעת. | Je viens avec toi. | יחד/לבד | 0
sans | sans | nasal_vowel | בלי | סָ~ | {sans} היא ״בלי״, {son} היא ״שלו״. פתוחה מול עגולה. | Un café sans sucre. | יש/אין | 1
chez | chez | silent_letter | אצל | שֶׁה | לפני אדם, לא לפני מקום: {chez moi}, {chez le médecin}. | Je suis chez moi. | אצל אדם/בתוך חפץ | 0
etre | être | | להיות | אֶטְר | {je suis}, {tu es}, {il est}. בדיבור {je suis} הופך ל-{chuis}. | Je veux être là. | מצב/כמות | 0
avoir | avoir | | להיות ל... (יש לי) | אָווּאָר | בצרפתית ״יש לי״ הוא פועל: {j'ai}, {tu as}. | Je voudrais avoir un chien. | שייכות/תנועה | 0
aller | aller | silent_letter | ללכת, לנסוע | אָלֶה | ה-{r} בסוף פעלי {-er} שותקת. {je vais}, {on va}. | Je veux aller à Paris. | תנועה/מנוחה | 0
venir | venir > v'nir | e_muet | לבוא | וֶנִיר | ב-{-ir} דווקא כן שומעים את ה-{r}. {je viens}, {il vient}. | Tu peux venir ? | לבוא/לעזוב | 0
faire | faire | | לעשות | פֶר | בהווה הצליל מתקצר: {je fais}, {on fait}. | Je ne sais pas quoi faire. | פעולה/מצב רוח | 0
manger | manger | silent_letter | לאכול | מָ~ז׳ֶה | {g} לפני {e} היא ז׳ רכה. | On va manger ensemble. | אוכל/שינה | 0
boire | boire | | לשתות | בּוּאָר | בהווה: {je bois}, {on boit}. | Je voudrais boire un thé. | לאכול/לשתות | 1
parler | parler | silent_letter | לדבר | פָּרְלֶה | {ils parlent} נשמע בדיוק כמו {il parle}: ה-{ent} שותקת. | Je veux parler français. | קול/מבט | 0
regarder | regarder > r'garder | e_muet | להסתכל | רֶגָרְדֶה | בלי מילת יחס: {je regarde la mer}. | J'aime regarder la rue. | עיניים/אוזניים | 0
travailler | travailler | silent_letter | לעבוד | טְרָוָויֶה | {ill} היא י׳. | Il aime travailler ici. | עבודה/חופשה | 0
la-boulangerie | la boulangerie | gender_flip | מאפייה | לָה בּוּלָ~ז׳ְרִי | כל מילה שמסתיימת ב-{-erie} היא נקבה. | La boulangerie est ouverte. | לחם/ספרים | 0
la-baguette | la baguette | | באגט | לָה בָּגֶט | בעברית זכר, וכאן נקבה. ה-{tte} נשמעת. | Une baguette, s'il vous plaît. | לחם/בשר | 0
la-journee | la journée | | יום (על כל מהלכו) | לָה ז׳וּרְנֶה | {jour} הוא יום בלוח, {journée} היא היום שעובר עליכם. | Bonne journée ! | זמן/אוכל | 0
le-roi | le roi | | מלך | לֶה רוּאָה | {oi} היא ״וּאָה״. ר׳ עברית רגילה. | Le roi habite dans une grande maison. | אדם/חפץ | 0
attendre | attendre | false_friend | לחכות | אָטָ~דְר | לא {attend} האנגלי. להשתתף במשהו זה {assister à}. | Je vais attendre ici. | לחכות/להשתתף | 0
demander | demander > d'mander | false_friend | לבקש, לשאול | דֶמָ~דֶה | לא לדרוש. לדרוש זה {exiger}. | Je voudrais demander un café. | לבקש/לדרוש | 0
rester | rester | false_friend | להישאר | רֶסְטֶה | לא לנוח. לנוח זה {se reposer}. | Je veux rester à la maison. | להישאר/לנוח | 0
la-librairie | la librairie | false_friend | חנות ספרים | לָה לִיבְּרֶרִי | לא {library}. ספרייה היא {bibliothèque}. | J'achète un livre à la librairie. | קונים ספרים/שואלים ספרים | 0
la-bibliotheque | la bibliothèque | | ספרייה | לָה בִּיבְּלִיוֹטֶק | שואלים שם ספרים ומחזירים. קונים אותם ב-{librairie}. | La bibliothèque est fermée. | קונים ספרים/שואלים ספרים | 1
`

/** Reads the rows of one tier. */
export function readRows(rows: string, tier: 1 | 2 | 3): LexiconEntry[] {
  return rows
    .trim()
    .split('\n')
    .map((row) => {
      const cells = row.split(/\s*\|\s*/)
      const [id, forms, trap, meaningL1, soundL1, tipL1, example, categories, answer] = cells
      if (cells.length !== 9) throw new Error(`Row "${id}" has ${cells.length} cells`)
      const [marked, spoken] = forms!.split(' > ')
      const { text, silentIndices } = markedText(marked!)
      return {
        id: id!,
        text,
        silentIndices,
        heard: { spoken: spoken ?? text, soundL1: soundL1! },
        ...(trap && { trap: trap as TrapTag }),
        meaningL1: meaningL1!,
        tipL1: tipL1!,
        example: example!,
        categories: categories!.split('/') as [string, string],
        answer: Number(answer) as 0 | 1,
        tier,
      }
    })
}

export const lexiconSources: readonly LexiconEntry[] = [
  ...readRows(firstRows, 1),
  ...readRows(advancedRows.tier2, 2),
  ...readRows(advancedRows.tier3, 3),
  ...readRows(numberRows.tier1, 1),
  ...readRows(numberRows.tier2, 2),
]
