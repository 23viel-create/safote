/** Rows of tiers 2 and 3, written as `lexiconSources.ts` describes. */
export const tier2Rows = `
un telefon scump, două telefoane scumpe | neuter | טלפון יקר, שני טלפונים יקרים | {o} נפתחת ל-{oa} ברבים. | Telefonul scump e al meu. | יקר/זול | 0
un muzeu vechi, două muzee vechi | neuter | מוזיאון ישן, שני מוזיאונים ישנים | {vechi} נשמע {vek} עם לחישה, ולא משתנה. | Muzeul vechi e închis. | חדש/ישן | 1
un lucru simplu, două lucruri simple | neuter | דבר פשוט, שני דברים פשוטים | גם {lucrez}, אני עובד, מאותו שורש. | E un lucru simplu. | פשוט/מסובך | 0
un birou mic, două birouri mici | neuter | משרד קטן, שני משרדים קטנים | {birou} הוא גם שולחן כתיבה. | Biroul mic e al șefului. | עבודה/חופש | 0
o carte | root_change | ספר | ברבים {cărți}: {a} הופכת ל-{ă}, ו-{t} ל-{ț}. | O carte, două cărți. | לקרוא/לאכול | 0
o seară | root_change | ערב | ברבים {seri}: {ea} הופכת ל-{e}. | O seară, două seri. | בוקר/ערב | 1
o floare | root_change | פרח | ברבים {flori}: {oa} חוזרת ל-{o}. | O floare, două flori. | צמח/חיה | 0
o noapte | root_change | לילה | ברבים {nopți}. {noapte bună}: לילה טוב. | O noapte, două nopți. | יום/לילה | 1
o oră | number | שעה | {la ora opt}: בשעה שמונה. | Filmul are două ore. | זמן/מקום | 0
un minut | neuter | דקה | {un minut, două minute}. | Zece minute, vă rog. | זמן/מקום | 0
merg | final_i | אני הולך, אני נוסע | {eu merg, tu mergi}: ה-{i} הופכת את ה-{g} לג׳. | Merg la școală. | לזוז/לעמוד | 0
fac | final_i | אני עושה | {ce faci?}: מה אתה עושה, וגם מה שלומך. | Fac o cafea. | לעשות/לנוח | 0
mănânc | central_vowel | אני אוכל | שתי תנועות שונות: {ă} ואז {â}. {el mănâncă}. | Mănânc acasă. | לאכול/לשתות | 0
beau | | אני שותה | {el bea}, ואחרי {să}: {să bea}. | Beau apă. | לאכול/לשתות | 1
vorbesc | | אני מדבר | {el vorbește}, אבל {să vorbească}. | Vorbesc puțin românește. | לדבר/לשתוק | 0
lucrez | | אני עובד | {el lucrează}, אבל {să lucreze}. | Lucrez la București. | לעבוד/לנוח | 0
știu | diacritic | אני יודע | {șt} ואז {iu}. {nu știu}: אין לי מושג. | Nu știu unde e. | לדעת/לשכוח | 0
locuiesc | | אני גר | {el locuiește}. | Locuiesc la Haifa. | בית/עבודה | 0
vreau să merg | subjunctive | אני רוצה ללכת | אין שם פועל: {să} ואז פועל עם גוף. כמו בערבית ״בדי ארוח״. | Vreau să merg acasă. | לרצות/לשכוח | 0
trebuie să | subjunctive | צריך, חייב | {trebuie} לא משתנה. הפועל שאחרי {să} כן. | Trebuie să plec. | חובה/חופש | 0
pot să | subjunctive | אני יכול | {pot să intru?}: אפשר להיכנס? | Pot să intru? | יכולת/חובה | 0
să fie | subjunctive | שיהיה | חריג: {este} הופך ל-{să fie}. | Vreau să fie cald. | להיות/לאכול | 0
să aibă | subjunctive | שיהיה לו | חריג: {are} הופך ל-{să aibă}. | Vreau să aibă noroc. | להחזיק/לישון | 0
o să te sun | subjunctive | אני אתקשר אלייך | העתיד של השיחה: {o să} לכל הגופים. | O să te sun mâine. | עבר/עתיד | 1
am fost | past | הייתי | עבר הוא {am, ai, a, am, ați, au} ועוד צורה אחת קבועה. | Am fost la Cluj. | עבר/עתיד | 0
am mâncat | past | אכלתי | גם ״אכלנו״. הצורה {mâncat} לא משתנה. | Am mâncat bine. | עבר/עתיד | 0
am văzut | past | ראיתי | {l-am văzut}: ראיתי אותו. {am văzut-o}: ראיתי אותה. | Am văzut filmul. | לראות/לשמוע | 0
am uitat | past | שכחתי | לא ״ראיתי״: {a se uita} הוא להסתכל. | Am uitat cheile. | לזכור/לשכוח | 1
mi-am dat seama | false_friend | הבנתי פתאום, קלטתי | זה ה-{realize} האנגלי. {am realizat} הוא ״הגשמתי״. | Mi-am dat seama că e târziu. | להבין/לישון | 0
a realiza | false_friend | להגשים, לבצע | לא ״להבין פתאום״. זה {a-și da seama}. | Vrea să realizeze un film. | לבצע/להבין | 0
mi-e foame | dative | אני רעב | ״לי הוא רעב״: כמו ״קר לי״, גם עם רעב, צמא ושינה. | Mi-e foame, hai la masă. | אוכל/שינה | 0
mi-e sete | dative | אני צמא | {ți-e sete?}: אתה צמא? | Mi-e sete. Ai apă? | לשתות/לישון | 0
mi-e somn | dative | אני עייף, בא לי לישון | {obosit} הוא עייף מעבודה. {somn} הוא שינה. | Mi-e somn, noapte bună. | אוכל/שינה | 1
mi-e frică | dative | אני מפחד | {de} אחרי: {mi-e frică de câini}. | Mi-e frică de câini. | פחד/שמחה | 0
îmi place | dative | אני אוהב, מוצא חן בעיניי | כמו ״מוצא חן בעיניי״: הדבר הוא הנושא. ברבים {îmi plac}. | Îmi place cafeaua. | טוב/רע | 0
nimic | double_negation | כלום | תמיד עם {nu}: {nu văd nimic}, כמו בעברית. | Nu văd nimic. | הכול/כלום | 1
nimeni | double_negation | אף אחד | כמושא הוא מקבל {pe}: {nu văd pe nimeni}. | Nu e nimeni acasă. | כולם/אף אחד | 1
niciodată | double_negation | אף פעם | גם כאן {nu} נשאר: {nu merg niciodată}. | Nu întârzii niciodată. | תמיד/אף פעם | 1
o librărie | false_friend | חנות ספרים | לא ספרייה! ספרייה היא {bibliotecă}. | Cumpăr cărți de la librărie. | לקנות/לשאול | 0
o bibliotecă | false_friend | ספרייה | שם שואלים ספרים. קונים ב-{librărie}. | Biblioteca e închisă. | לקנות/לשאול | 1
o revistă | false_friend | מגזין, כתב עת | {magazin} הוא חנות. | Citesc o revistă. | לקרוא/לאכול | 0
un aparat foto | false_friend | מצלמה | {cameră} הוא חדר. | Un aparat foto, două aparate foto. | חדר/מכשיר | 1
chef | familiar | חשק, מצב רוח | {n-am chef}: אין לי חשק. מטורקית ומערבית, כמו ״כֵּיף״. | N-am chef azi. | רגש/כלי | 0
un bucătar-șef | false_friend | שף | {chef} לבדו הוא חשק. {șef} לבדו הוא בוס. | Bucătarul-șef e din Iași. | מטבח/משרד | 0
habar n-am | familiar | אין לי מושג | {habar} מערבית, כמו ״חבר״: ידיעה. | Habar n-am unde e. | לדעת/לא לדעת | 1
un bacșiș | familiar | טיפ | מטורקית, בדיוק כמו אצלנו. בדרך כלל עשרה אחוז. | Un bacșiș, două bacșișuri. | כסף/זמן | 0
un dușman | familiar | אויב | מטורקית ומפרסית, כמו ״דושמן״. | Nu e dușmanul meu. | חבר/אויב | 1
un musafir | familiar | אורח | מערבית, כמו ״מסאפר״: נוסע. | Avem musafiri diseară. | אורח/שוטר | 0
un tavan | familiar | תקרה | מטורקית. {un tavan, două tavane}. | Un tavan, două tavane. | למעלה/למטה | 0
o belea | familiar | צרה, תסבוכת | מטורקית, וגם בערבית {bala}. | Ce belea! | צרה/מתנה | 0
tembel | familiar | עצלן, טמבל | מטורקית. ברומנית: עצלן וקהה. לא אומרים לאדם זר. | Nu fi tembel! | מחמאה/עלבון | 1
o cafeluță | discourse | קפה קטן וחם | הקטנה היא חום, לא גודל. {cafea} הופכת ל-{cafeluță}. | Vrei o cafeluță? | חם/קר | 0
un minuțel | discourse | דקונת, רגע קט | {un minuțel, două minuțele}. מרכך המתנה. | Stai un minuțel. | זמן/מקום | 0
noroc | discourse | לחיים; מזל | בהרמת כוס, וגם אחרי עיטוש. | Noroc și sănătate! | לשתות/לבכות | 0
sănătate | central_vowel | בריאות; לבריאות | גם אחרי עיטוש. | Sănătate multă! | בריאות/מחלה | 0
hai să | subjunctive | בוא נ... | {hai să mergem}: בוא נלך. אחרי {să} בא פועל עם גוף. | Hai să mâncăm! | להציע/לסרב | 0
`
export const tier3Rows = `
domnule | formal | אדוני (בפנייה) | {domnul} הוא האדון, {domnule!} כשקוראים לו. | Domnule Popa, poftiți! | גבר/אישה | 0
doamnă | formal | גברתי | {oa} נשמע ״וָא״. ״הגברת״: {doamna}. | Bună ziua, doamnă. | גבר/אישה | 1
dumneavoastră | formal | אתה, את (רשמי) | פועל ברבים, אבל תואר ביחיד: {sunteți obosit?} | Dumneavoastră sunteți domnul Marin? | חבר/אדם זר | 1
dumneata | formal | אתה, את (ביניים) | מכובד אבל חם, לשכן מבוגר או לסבתא. הפועל כמו עם {tu}. | Dumneata ce faci? | חם/קר | 0
aș dori | formal | הייתי רוצה | מזמינים בנימוס. {vreau} מתאים לחבר. | Aș dori o cafea, vă rog. | לבקש/לדרוש | 0
scuzați-mă | formal | סליחה (לאדם זר) | פותח כל שאלה ברחוב. | Scuzați-mă, unde e gara? | חבר/אדם זר | 1
scuze că te deranjez | false_friend | סליחה שאני מפריע לך | {a deranja} הוא להפריע. לא קשור לשיגעון. | Scuze că te deranjez, ai un minut? | נימוס/כעס | 0
ne putem tutui | formal | אפשר לעבור ל״אתה״ | המבוגר מציע, והצעיר מסכים. | Ne putem tutui, sunt Ana. | קרבה/מרחק | 0
al băiatului | genitive | של הילד | {-ului} לזכר ולנייטרלי: ״של״ נכנס לסוף המילה. | Câinele e al băiatului. | שייכות/מקום | 0
fetei | genitive | לילדה, של הילדה | נבנה מהרבים {fete}, לא מ-{fată}. | Îi dau fetei o carte. | אדם/חפץ | 0
copiilor | genitive | לילדים, של הילדים | {-lor} לכל הרבים. | Jucăriile copiilor sunt aici. | אחד/רבים | 1
lui Ion | genitive | של יון, ליון | לפני שם של גבר: {lui}. שם של אישה משתנה: {Mariei}. | Casa lui Ion e mare. | גבר/אישה | 0
prietene | genitive | חבר! (בפנייה) | פנייה משנה את הסוף: {prieten} הופך ל-{prietene!} | Ce faci, prietene? | לקרוא/לספר | 0
frate | genitive | אח; אחי! | גם בפנייה, כמו ״אחי״ בעברית. ״האח״: {fratele}. | Frate, unde ești? | גבר/אישה | 0
îl văd pe Ion | pe_object | אני רואה את יון | לאדם מסוים: {pe}, ועוד {îl} לפני הפועל. | Îl văd pe Ion în parc. | לראות/לשמוע | 0
citesc cartea | pe_object | אני קורא את הספר | ״את״ לפני חפץ: כלום. בלי {pe}! | Citesc cartea ta. | לקרוא/לאכול | 0
o aștept | pe_object | אני מחכה לה | {o} היא ״אותה״: {o aștept pe sora mea}. | O aștept pe sora mea. | לחכות/לברוח | 0
am văzut-o | clitic | ראיתי אותה | רק {o} קופצת לסוף: {l-am văzut}, אבל {am văzut-o}. | Am văzut-o pe Ana. | גבר/אישה | 1
l-am văzut | clitic | ראיתי אותו | {îl} + {am} מתקצרים ל-{l-am}. | L-am văzut ieri. | גבר/אישה | 0
ți-am zis | clitic | אמרתי לך | {îți} + {am}. הכול הברה אחת: צְיַם. | Ți-am zis ieri. | לדבר/לישון | 0
ți-l dau | clitic | אני נותן לך אותו | קודם למי, אחר כך מה: {ți} ואז {l}. | Ți-l dau mâine. | לתת/לקחת | 0
n-am timp | clitic | אין לי זמן | {nu} + {am}. ככה אומרים, וככה גם כותבים. | N-am timp acum. | יש/אין | 1
pe care | pe_object | ש... (אותו, אותה) | {filmul pe care l-am văzut}: גם {pe} וגם {l}. | Filmul pe care l-am văzut e bun. | לחבר/לסיים | 0
sensibil | false_friend | רגיש | לא הגיוני! הגיוני הוא {rezonabil}. | E un copil sensibil. | רגש/היגיון | 0
rezonabil | false_friend | סביר, הגיוני | {un preț rezonabil}: מחיר סביר. | Prețul e rezonabil. | רגש/היגיון | 1
simpatic | false_friend | חביב, נחמד | לא ״מגלה הבנה״. זה {înțelegător}. | Vecinul e simpatic. | מחמאה/עלבון | 0
înțelegător | false_friend | מבין, מגלה הבנה | מ-{a înțelege}, להבין. | Șeful e înțelegător. | מחמאה/עלבון | 0
actual | false_friend | עכשווי, נוכחי | לא {actual} האנגלי. ״אמיתי״ הוא {real}. | Prețul actual e mare. | עכשיו/פעם | 0
real | false_friend | אמיתי | שתי הברות: רֶ-אַל. | E o poveste reală. | אמת/שקר | 0
eventual | false_friend | אולי, אם יהיה צורך | לא ״בסופו של דבר״. זה {în cele din urmă}. | Eventual, vin mâine. | אולי/בטוח | 0
în cele din urmă | false_friend | בסופו של דבר | {eventual} הוא רק ״אולי״. | În cele din urmă am găsit cheia. | התחלה/סוף | 1
un prezervativ | false_friend | קונדום | חומר משמר הוא {conservant}. אל תבלבלו על הצ׳ורבה. | Un prezervativ, două prezervative. | בית מרקחת/מאפייה | 0
un conservant | false_friend | חומר משמר | {fără conservanți}: בלי חומרים משמרים. | Pâinea e fără conservanți. | אוכל/בגד | 0
a asista | false_friend | להיות נוכח, לצפות | לא לעזור! לעזור הוא {a ajuta}. | Vreau să asist la ședință. | לראות/לעזור | 0
a ajuta | false_friend | לעזור | {mă ajuți?}: תעזור לי? | Vrea să mă ajute. | לראות/לעזור | 1
a pretinde | false_friend | לטעון, לדרוש | לא להעמיד פנים. זה {a se preface}. | Pretinde că are dreptate. | לטעון/לשתוק | 0
a se preface | false_friend | להעמיד פנים | {se preface că doarme}: עושה את עצמו ישן. | Se preface că doarme. | אמת/העמדת פנים | 1
păi | discourse | אז... ובכן | פותח תשובה ומרוויח זמן. | Păi, nu știu. | לחשוב/לצעוק | 0
adică | discourse | זאת אומרת | ההטעמה על {a} או על {di}. {cum adică?}: מה זאת אומרת? | Adică nu vii? | להסביר/לברך | 0
cum adică | discourse | מה זאת אומרת? | פליאה, או בקשה להסבר. | Cum adică nu mergem? | לשאול/לענות | 0
măi | discourse | אחי, נו | פנייה קרובה, כמו ״יא״. רק לחברים. | Măi, ce frumos! | חבר/אדם זר | 0
stai așa | discourse | רגע, חכה | מילולית ״עמוד ככה״. | Stai așa, nu înțeleg. | לעצור/לרוץ | 0
pe bune | discourse | ברצינות, באמת | {pe bune?}: באמת?! | Pe bune? Nu cred! | באמת/בצחוק | 0
doamne ajută | discourse | בעזרת השם | גם מי שאינו דתי אומר. עונים באותן מילים. | Doamne ajută, începem. | ברכה/קללה | 0
să trăiești | discourse | שתחיה! תודה | תודה חמה, וגם ברכת יום הולדת. | Să trăiești, prietene! | ברכה/קללה | 0
te pup | discourse | נשיקות | סוף שיחה עם קרובים ועם חברות. | Te pup, pe mâine! | פגישה/פרידה | 1
puiule | discourse | מותק, גוזל שלי | מסבתא לנכד. {pui} הוא אפרוח, וגם עוף בצלחת. | Mănâncă, puiule! | חיבה/כעס | 0
o întrebărică | discourse | שאלונת | מקטינים את הבקשה כדי לרכך אותה. | Am o întrebărică. | לשאול/לענות | 0
un păhărel | discourse | כוסית | {un păhărel, două păhărele}. גם למים. | Un păhărel de apă, te rog. | לשתות/לאכול | 0
o ciorbiță | discourse | צ׳ורבה, באהבה | הקטנה של חיבה. אי אפשר לסרב. | O ciorbiță caldă, puiule? | אוכל/בגד | 0
cartea lui | genitive | הספר שלו | {cartea ei} שלה. {cartea sa} היא שתיהן, בכתב. | Cartea lui e aici. | גבר/אישה | 0
`
