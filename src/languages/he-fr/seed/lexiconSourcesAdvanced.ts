/** Words for stages 5 to 12. See `lexiconSources.ts` for the format. */
const tier2 = `
je-suis | je suis > chuis | spoken_reduction | אני (נמצא, כזה) | שְׁוִּוי | כותבים {je suis}, ובשיחה כמעט תמיד שומעים {chuis}. | Je suis en retard. | אני/הם | 0
je-ne-sais-pas | je ne sais pas > chais pas | spoken_reduction | אני לא יודע | שֶׁה פָּא | ה-{ne} נעלמת, ו-{je sais} נדחס ל-{chais}. | Je ne sais pas où il est. | ידע/חוסר ידע | 1
il-y-a | il y a > y'a | spoken_reduction | יש | יָא | בדיבור נשאר רק {y'a}. ״אין״: {y'a pas de}. | Il y a du monde. | יש/אין | 0
tu-as | tu as > t'as | spoken_reduction | יש לך | טָא | ה-{u} של {tu} נופלת לפני תנועה. | Tu as faim ? | אתה/אנחנו | 0
il-faut | il faut > faut | spoken_reduction | צריך | פוֹ | בלי גוף, כמו ״צריך״ בעברית. בדיבור ה-{il} נעלמת. | Il faut partir. | חובה/רשות | 0
on-va | on va | spoken_reduction | אנחנו הולכים, בוא נלך | אוֹ~ וָוה | {on} מחליפה את {nous} כמעט בכל שיחה, והפועל ביחיד. | On va au cinéma ? | אנחנו/הם | 0
ce-n-est-pas-grave | ce n'est pas grave > c'est pas grave | spoken_reduction | לא נורא | סֶה פָּא גְרָאב | התשובה הרגילה להתנצלות. | Ce n'est pas grave, merci. | הרגעה/כעס | 0
du-coup | du coup | social_formula | אז, בעקבות זה | דִוּ קוּ | הדבק של השיחה הצרפתית. ה-{p} שותקת. | Du coup, on part demain. | תוצאה/סיבה | 0
voila | voilà | social_formula | הנה, זהו | ווּאָלָה | דומה ל״וואלה״ רק בצליל. מגישה משהו, או סוגרת עניין. | Voilà, madame. | הגשה/שאלה | 0
bah | bah | social_formula | נו, טוב | בָּה | פותחת תשובה מובנת מאליה: {bah oui}. | Bah oui, bien sûr. | דיבור רפוי/מכתב רשמי | 0
enfin | enfin | nasal_vowel | סוף סוף, כלומר | אָ~פֶ~ | לתיקון עצמי: {demain, enfin, lundi}. | Enfin, il est là ! | דיוק/ברכה | 0
bref | bref | social_formula | בקיצור | בְּרֶף | כאן ה-{f} נשמעת. | Bref, on est partis. | קיצור/הארכה | 0
quoi | quoi | social_formula | מה, כאילו | קוּאָה | בסוף משפט זו שאלה: {tu fais quoi ?}. או סיומת כמו ״בקיצור״. | Tu fais quoi ? | שאלה/תשובה | 0
bien-sur | bien sûr | nasal_vowel | בטח | בְּיֶ~ סִוּר | חם יותר מ-{oui} לבד. | Oui, bien sûr. | הסכמה/סירוב | 0
d-accord | d'accord | silent_letter | בסדר, מסכים | דָקוֹר | ה-{d} בסוף שותקת. | D'accord, on y va. | הסכמה/סירוב | 0
excite | excité | false_friend | מגורה | אֶקְסִיטֶה | נשמע מיני. כשמתרגשים לקראת משהו אומרים {j'ai hâte}. | Le chien est trop excité. | גירוי/מנוחה | 0
avoir-hate-de | avoir hâte de | | לחכות בקוצר רוח | אָווּאָר אָט דֶה | {j'ai hâte} היא הדרך לומר {I'm excited}. | J'ai hâte de te voir. | ציפייה/אדישות | 0
le-preservatif | le préservatif | false_friend | קונדום | לֶה פְּרֶזֶרְוָוטִיף | לא חומר משמר. באוכל יש {conservateur}. | Le préservatif est à la pharmacie. | בית מרקחת/ספרייה | 0
le-conservateur | le conservateur | nasal_vowel | חומר משמר | לֶה קוֹ~סֶרְוָוטֶוּר | זה מה שמחפשים על האריזה: {sans conservateur}. | Ce pain est sans conservateur. | מזון/רהיט | 0
actuellement | actuellement | false_friend | כרגע, בימים אלה | אָקְטִוּאֶלְמָ~ | לא {actually}. ״בעצם״ הוא {en fait}. | Il travaille actuellement à Lyon. | בזמן הזה/לפני שנים | 0
en-fait | en fait‿ | nasal_vowel | בעצם, למעשה | אָ~ פֶט | זה {actually}. כאן ה-{t} דווקא נשמעת. | En fait, je préfère le thé. | תיקון/ברכה | 0
assister-a | assister à | | להשתתף, להיות נוכח | אָסִיסְטֶה אָה | לישיבה או להופעה. {attendre} הוא לחכות. | Je vais assister à la réunion. | לחכות/להשתתף | 1
exiger | exiger | silent_letter | לדרוש | אֶגְזִיזֶ׳ה | חזק, כמו דרישה רשמית. לבקש זה {demander}. | Le client peut exiger une réponse. | לבקש/לדרוש | 1
se-reposer | se reposer > s'reposer | e_muet | לנוח | סֶה רֶפּוֹזֶה | {je me repose}. {rester} הוא להישאר. | Je vais me reposer. | להישאר/לנוח | 1
sensible | sensible | false_friend | רגיש | סָ~סִיבְּל | לא {sensible} האנגלי. הגיוני הוא {raisonnable}. | Cet enfant est très sensible. | רגש/היגיון | 0
raisonnable | raisonnable | | הגיוני, סביר | רֶזוֹנָאבְּל | {nn} אחרי {o} סוגרת את האף: שומעים נ׳. | C'est un prix raisonnable. | רגש/היגיון | 1
blesser | blesser | false_friend | לפצוע, לפגוע | בְּלֶסֶה | לא {bless}. לברך זה {bénir}. | Je ne veux pas te blesser. | פגיעה/ברכה | 0
le-bureau | le bureau | | משרד, שולחן עבודה | לֶה בִּוּרוֹ | {eau} שוב ״אוֹ״, אחרי {u} מעוגלת. | Je suis au bureau. | עבודה/חופשה | 0
la-reunion | la réunion | nasal_vowel | ישיבה | לָה רֶאִוּנְיוֹ~ | מילים ב-{-ion} הן נקבה. | La réunion commence à neuf heures. | עבודה/חופשה | 0
le-travail | le travail | | עבודה | לֶה טְרָוָואי | {ail} היא ״אַיי״. עבודה היא נקבה, וכאן זכר. | J'ai beaucoup de travail. | עבודה/חופשה | 0
le-collegue | le collègue | | עמית לעבודה | לֶה קוֹלֶג | אפשר גם {la collègue}. ה-{ue} שותקת. | Mon collègue est en vacances. | בעבודה/במשפחה | 0
le-rendez-vous | le rendez-vous | silent_letter | פגישה | לֶה רָ~דֶה ווּ | גם פגישה עם רופא, לא רק רומנטית. | J'ai rendez-vous à midi. | פגישה/מתנה | 0
le-train | le train | nasal_vowel | רכבת | לֶה טְרֶ~ | רכבת היא נקבה, וכאן זכר. | Le train part à six heures. | תחבורה/מזון | 0
l-avion | un‿avion | nasal_vowel | מטוס | אֶ~ נָוְיוֹ~ | {ion} היא תנועת אף עגולה. | Un avion arrive de Paris. | באוויר/במים | 0
le-billet | le billet | silent_letter | כרטיס | לֶה בִּיֶה | {ill} היא י׳, וה-{t} שותקת. גם שטר כסף. | Voilà votre billet. | לנסיעה/לאכילה | 0
la-valise | la valise | gender_flip | מזוודה | לָה וָולִיז | {s} בין תנועות היא ז׳. | Ma valise est lourde. | לנסיעה/לאכילה | 0
l-hotel | un‿hôtel | silent_letter | מלון | אֶ~ נוֹטֶל | {h} שותקת, ולכן {l'hôtel}, בלי עצירה. | Il cherche un hôtel. | לישון/לבשל | 0
le-restaurant | le restaurant | nasal_vowel | מסעדה | לֶה רֶסְטוֹרָ~ | מסעדה היא נקבה, וכאן זכר. | Le restaurant est plein. | אוכל/ספרים | 0
l-addition | l'addition | nasal_vowel | חשבון (במסעדה) | לָדִיסְיוֹ~ | {tion} נשמעת ״סיוֹ~״, לא ״שן״. מילת נקבה. | L'addition, s'il vous plaît. | תשלום/הזמנה | 0
le-fromage | le fromage | | גבינה | לֶה פְרוֹמָאז׳ | גבינה היא נקבה. מילים ב-{-age} הן כמעט תמיד זכר. | J'adore le fromage. | מאכל/משקה | 0
le-vin | le vin | nasal_vowel | יין | לֶה וֶ~ | {vin} בשפתיים מתוחות. {vent}, רוח, בפה פתוח. | Un verre de vin rouge. | מאכל/משקה | 1
la-viande | la viande | nasal_vowel | בשר | לָה וְיָ~ד | בשר הוא זכר, וכאן נקבה. ה-{e} מחייה את ה-{d}. | Je ne mange pas de viande. | מאכל/משקה | 0
le-verre | le verre | | כוס | לֶה וֶר | כוס היא נקבה, וכאן זכר. {vert}, ירוק, נשמעת אותו דבר. | Un verre d'eau, merci. | כלי/מאכל | 0
la-soupe | la soupe | gender_flip | מרק | לָה סוּפּ | מרק הוא זכר, ו-{soupe} היא נקבה. | La soupe est chaude. | אוכל/בגד | 0
le-voisin | le voisin | nasal_vowel | שכן | לֶה ווּאָזֶ~ | בנקבה {voisine} האף נסגר ושומעים ״אִין״. | Le voisin joue du piano. | ליד הבית/בחוץ לארץ | 0
la-fille | la fille | | ילדה, בת | לָה פִיי | כאן {ill} היא י׳. | Ma fille a six ans. | בן/בת | 1
le-garcon | le garçon | nasal_vowel | ילד, בחור | לֶה גָרְסוֹ~ | הזנב של {ç} שומר על ס׳ לפני {o}. | Ce garçon est gentil. | בן/בת | 0
les-gens | les gens | silent_letter | אנשים | לֶה ז׳ָ~ | תמיד ברבים. | Les gens attendent dehors. | בני אדם/חפצים | 0
le-monde | le monde | nasal_vowel | עולם | לֶה מוֹ~ד | {tout le monde} הוא ״כולם״, עם פועל ביחיד. | Il y a du monde ce soir. | גדול/קטן | 0
le-temps | le temps | silent_letter | זמן, מזג אוויר | לֶה טָ~ | {p} ו-{s} שותקות. | Je n'ai pas le temps. | זמן/מקום | 0
la-semaine | la semaine > la s'maine | e_muet | שבוע | לָה סְמֶן | שבוע הוא זכר, וכאן נקבה. | Je travaille toute la semaine. | זמן/מקום | 0
le-bruit | le bruit | silent_letter | רעש | לֶה בְּרְוִּוי | {ui} מהירה, וה-{t} שותקת. | Il y a trop de bruit. | שומעים/רואים | 0
la-lumiere | la lumière | gender_flip | אור | לָה לִוּמְיֶר | אור הוא זכר, וכאן נקבה. | La lumière est belle. | שומעים/רואים | 1
la-voix | la voix | silent_letter | קול | לָה ווּאָה | קול הוא זכר, וכאן נקבה. ה-{x} שותקת. | Elle a une belle voix. | שומעים/רואים | 0
vieux | vieux | rounded_vowel | זקן, ישן | וְיֶוּ | לפני תנועה: {un vieil ami}. בנקבה: {vieille}. | Un vieux livre. | ישן/חדש | 0
nouveau | nouveau | | חדש | נוּבוֹ | לפני תנועה: {un nouvel ami}. בנקבה: {nouvelle}. | J'ai un nouveau travail. | ישן/חדש | 1
heureux | heureux | rounded_vowel | שמח, מאושר | אֶרֶוּ | {eu} פעמיים, וה-{h} וה-{x} שותקות. | Elle est heureuse, il est heureux. | שמח/עצוב | 0
facile | facile | | קל (לא קשה) | פָסִיל | קל במשקל הוא {léger}. | C'est facile à faire. | קל/קשה | 0
dormir | dormir | | לישון | דוֹרְמִיר | {je dors}, {il dort}: ה-{m} נעלמת ביחיד. | Je veux dormir. | לישון/לאכול | 0
sortir | sortir | | לצאת | סוֹרְטִיר | {je sors}, {on sort}. לצאת לבלות, וגם לצאת מהבית. | On va sortir ce soir. | להיכנס/לצאת | 1
apporter | apporter | silent_letter | להביא | אָפּוֹרְטֶה | דברים מביאים עם {apporter}, ואנשים עם {amener}. | Tu peux apporter du pain ? | להביא/לזרוק | 0
chercher | chercher | silent_letter | לחפש | שֶׁרְשֶׁה | {aller chercher} הוא ״ללכת להביא״. | Je vais chercher mon sac. | לחפש/לשכוח | 0
oublier | oublier | silent_letter | לשכוח | אוּבְּלִיֶה | {j'ai oublié} נשמע בדיוק כמו {oublier}. | Il ne faut pas oublier le pain. | לזכור/לשכוח | 1
`

const tier3 = `
je-savais | je savais > j'savais | verb_aspect | ידעתי (כבר) | שְׁסָוֶוה | ידע שהיה לי. הרגע שבו נודע לי: {j'ai su}. | Je savais déjà. | רקע/רגע אחד | 0
j-ai-su | j'ai su | verb_aspect | נודע לי | ז׳ֶה סִוּ | רגע אחד שבו זה הגיע אליי. | J'ai su hier soir. | רקע/רגע אחד | 1
je-voulais | je voulais > j'voulais | verb_aspect | רציתי | ז׳ווּלֶה | גם נימוס: {je voulais savoir si}. | Je voulais te parler. | רצון שנמשך/ניסיון | 0
j-ai-voulu | j'ai voulu | verb_aspect | ניסיתי | ז׳ֶה ווּלִוּ | רציתי וגם עשיתי משהו. | J'ai voulu ouvrir la porte. | רצון שנמשך/ניסיון | 1
soudain | soudain | nasal_vowel | פתאום | סוּדֶ~ | אחריה בא אירוע, כלומר {passé composé}. | Soudain, il a plu. | פתאומי/קבוע | 0
d-habitude | d'habitude | silent_letter | בדרך כלל | דָבִּיטִוּד | מתאימה להרגל, ולכן ל-{imparfait}. | D'habitude, il dormait tard. | פתאומי/קבוע | 1
pendant | pendant | nasal_vowel | במשך | פָּ~דָ~ | זמן שהתחיל ונגמר. {depuis} הוא זמן שעוד נמשך. | J'ai attendu pendant une heure. | זמן/מקום | 0
depuis | depuis > d'puis | e_muet | מאז, כבר | דֶפְּוִּוי | עם הווה: {j'habite ici depuis un an}. | Il travaille ici depuis lundi. | עוד נמשך/כבר נגמר | 0
c-est-a-dire | c'est-à-dire > c't-à-dire | spoken_reduction | כלומר | סְטָדִיר | נכתבת במקפים, ונאמרת במכה אחת. | Il part, c'est-à-dire demain. | הבהרה/ברכה | 0
d-ailleurs | d'ailleurs | silent_letter | אגב, דרך אגב | דָיֶוּר | מוסיפה פרט צדדי. | D'ailleurs, il arrive demain. | תוספת/סיום | 0
quand-meme | quand même | nasal_vowel | בכל זאת | קָ~ מֶם | ה-{d} שותקת כאן. | Il est venu quand même. | למרות הכול/בגלל זה | 0
franchement | franchement | nasal_vowel | בכנות | פְרָ~שְׁמָ~ | פותחת דעה ישירה, וכדאי לרכך אחריה. | Franchement, je préfère partir. | דעה/שעה | 0
le-truc | le truc | rounded_vowel | דבר, עניין | לֶה טְרִוּק | הקיצור של כל שם עצם ששכחתם. | C'est quoi, ce truc ? | סתמי/מדויק | 0
le-boulot | le boulot | silent_letter | עבודה (בדיבור) | לֶה בּוּלוֹ | בין חברים. במכתב כותבים {le travail}. | Je suis au boulot. | בין חברים/במכתב רשמי | 0
le-type | le type | | טיפוס, בחור | לֶה טִיפּ | סתמי, לפעמים מזלזל קצת. | Un type m'a parlé. | אדם/חיה | 0
rigoler | rigoler | silent_letter | לצחוק (בדיבור) | רִיגוֹלֶה | {je rigole} הוא גם ״אני צוחק איתך״. | On va bien rigoler. | צחוק/בכי | 0
souhaiter | souhaiter | silent_letter | לאחל, לבקש (רשמי) | סוּאֶטֶה | {je souhaiterais} מתאים למכתב ולריאיון. | Je souhaite vous parler. | בין חברים/במכתב רשמי | 1
remercier | remercier > r'mercier | e_muet | להודות | רֶמֶרְסִיֶה | {je vous remercie} רשמי יותר מ-{merci}. | Je voudrais remercier l'équipe. | תודה/תלונה | 0
deranger | déranger | nasal_vowel | להפריע | דֶרָ~ז׳ֶה | {excusez-moi de vous déranger} פותח כל בקשה מאדם זר. | Je ne veux pas déranger. | להפריע/לעזור | 0
se-tutoyer | se tutoyer > s'tutoyer | social_formula | לדבר ב״אתה״ חברי | סֶה טִוּטוּאָיֶה | מציעים: {on peut se tutoyer ?}. ההפך: {se vouvoyer}. | On peut se tutoyer ? | קרוב/רשמי | 0
proposer | proposer | silent_letter | להציע | פְּרוֹפּוֹזֶה | לא להציע נישואים. את זה אומרים {demander en mariage}. | Je peux proposer une idée ? | להציע/לסרב | 0
eviter | éviter | silent_letter | להימנע | אֶוִויטֶה | {il vaut mieux éviter} הוא ״לא״ מנומס. | Il faut éviter le bruit. | להימנע/להתקרב | 0
soutenir | soutenir > sout'nir | e_muet | לתמוך | סוּטְנִיר | זה {support} האנגלי. {supporter} הוא לסבול. | Je veux soutenir mon ami. | לסבול/לתמוך | 1
supporter | supporter | false_friend | לסבול | סִוּפּוֹרְטֶה | {je ne supporte pas} הוא ״אני לא סובל״. לתמוך זה {soutenir}. | Je ne peux pas supporter ce bruit. | לסבול/לתמוך | 0
benir | bénir | | לברך | בֶּנִיר | לברכה של טקס או של דת. {blesser} הוא לפצוע. | Il veut bénir ses enfants. | פגיעה/ברכה | 1
passer-un-examen | passer un‿examen | false_friend | לגשת למבחן | פָּסֶה אֶ~ נֶגְזָמֶ~ | לא לעבור אותו. לעבור זה {réussir}. | Je vais passer un examen demain. | לגשת/להצליח | 0
reussir-un-examen | réussir un‿examen | nasal_vowel | לעבור מבחן | רֶאִוּסִיר אֶ~ נֶגְזָמֶ~ | {réussir} הוא להצליח. | Elle va réussir son examen. | לגשת/להצליח | 1
le-doigt | le doi(gt) | silent_letter | אצבע | לֶה דוּאָה | {g} ו-{t} שותקות. אצבע היא נקבה, וכאן זכר. | J'ai mal au doigt. | בגוף/בבית | 0
vingt | vingt | silent_letter | עשרים | וֶ~ | לבד שתי האותיות שותקות. ב-{vingt ans} ה-{t} חוזרת. | Il a vingt ans. | מספר/צבע | 0
le-corps | le corps | silent_letter | גוף | לֶה קוֹר | {p} ו-{s} שותקות. | Le corps a besoin de repos. | גוף/נפש | 0
la-tete | la tête | gender_flip | ראש | לָה טֶט | ראש הוא זכר, וכאן נקבה. | J'ai mal à la tête. | בגוף/בבית | 0
la-main | la main | nasal_vowel | יד | לָה מֶ~ | {main} באף, {mai}, החודש, בלי. | Donne-moi la main. | בגוף/בבית | 0
le-coeur | le cœur | rounded_vowel | לב | לֶה קֶוּר | כמו {sœur}: {œu} פתוחה ועגולה. | Il a bon cœur. | בגוף/בבית | 0
la-peur | la peur | rounded_vowel | פחד | לָה פֶּוּר | {j'ai peur} הוא ״אני מפחד״. פחד הוא זכר, וכאן נקבה. | J'ai peur du noir. | רגש/חפץ | 0
la-chance | la chance | nasal_vowel | מזל | לָה שָׁ~ס | לא {chance} במובן סיכוי. {bonne chance !} הוא ״בהצלחה״. | Tu as de la chance. | מזל/עצב | 0
l-histoire | une histoire | silent_letter | סיפור, היסטוריה | אִוּן אִיסְטוּאָר | {une} מתחבר לתנועה: ״אִוּנִיסְטוּאָר״. | C'est une longue histoire. | מספרים/אוכלים | 0
le-souvenir | le souvenir > le souv'nir | e_muet | זיכרון | לֶה סוּבְנִיר | גם מזכרת מטיול. | C'est un beau souvenir. | עבר/עתיד | 0
l-avenir | l'avenir > l'av'nir | e_muet | עתיד | לָבְנִיר | ״מה שיבוא״: {à venir}. בצרפתית זכר. | Il pense à l'avenir. | עבר/עתיד | 1
le-reve | le rêve | | חלום | לֶה רֶב | הגג על {ê} הוא זכר ל-{s} שנעלמה. | J'ai fait un rêve. | בלילה/בבוקר | 0
le-pays | le pays | silent_letter | ארץ, מדינה | לֶה פֶּאִי | שתי הברות: ״פֶּ-אִי״. ארץ היא נקבה, וכאן זכר. | C'est un beau pays. | מקום/זמן | 0
la-vie | la vie | gender_flip | חיים | לָה וִי | בעברית זכר רבים, וכאן נקבה יחידה. | C'est la vie. | חיים/מוות | 0
la-verite | la vérité | | אמת | לָה וֶרִיטֶה | מילים ב-{-té} הן בדרך כלל נקבה. | Dis-moi la vérité. | נכון/שקר | 0
le-choix | le choix | silent_letter | בחירה | לֶה שׁוּאָה | בחירה היא נקבה, וכאן זכר. | Je n'ai pas le choix. | החלטה/מנוחה | 0
le-loyer | le loyer | silent_letter | שכר דירה | לֶה לוּאָיֶה | ה-{r} שותקת, כמו בפעלים. | Le loyer est trop cher. | תשלום/מתנה | 0
l-entretien | un‿entretien | nasal_vowel | ריאיון עבודה | אֶ~ נָ~טְרֶטְיֶ~ | שלוש תנועות אף ברצף. | J'ai un entretien demain. | עבודה/חופשה | 0
le-patron | le patron | nasal_vowel | בוס, בעל עסק | לֶה פָּטְרוֹ~ | לא פטרון. בנקבה {patronne} שומעים נ׳. | Le patron est en réunion. | בעבודה/במשפחה | 0
l-equipe | une équipe | | צוות | אִוּן אֶקִיפּ | צוות הוא זכר, וכאן נקבה. | On a une bonne équipe. | יחד/לבד | 0
ensemble | ensemble | nasal_vowel | ביחד | אָ~סָ~בְּל | שתי תנועות אף זהות, עם שני כתיבים: {en} ו-{em}. | On travaille ensemble. | יחד/לבד | 0
presque | presque | | כמעט | פְּרֶסְק | {que} בסוף היא ק׳ בלבד. | J'ai presque fini. | כמעט/בדיוק | 0
plutot | plutôt | silent_letter | דווקא, די | פְּלִוּטוֹ | מרככת דעה: {plutôt non} עדין מ-{non}. | Je suis plutôt fatigué. | ריכוך/הדגשה | 0
pourtant | pourtant | nasal_vowel | ובכל זאת, אבל | פּוּרְטָ~ | לא ״בגלל זה״. זה {pour ça}. | Il est tard, et pourtant il travaille. | ניגוד/סיבה | 0
`

export const advancedRows = { tier2, tier3 }
