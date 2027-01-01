/** Rows of tiers 2 and 3, written as in `lexiconSources.ts`. */
export const advancedRows = {
  tier2: `
trinta | number | 30, שלושים | {trinta e um}: ה-{e} תמיד נאמרת, ״אִי״. | Trinta dias. | פחות מחמישים/יותר מחמישים | 0
quarenta | number | 40, ארבעים | {-enta} הן עשרות. {quatorze} הוא 14. | Quarenta minutos de ônibus. | פחות מחמישים/יותר מחמישים | 0
cinquenta | number | 50, חמישים | כאן ה-{u} נשמעת: ״סִי~קוּאֶ~טָה״. | Cinquenta reais. | פחות מארבעים/יותר מארבעים | 1
sessenta | number | 60, שישים | ס׳ באמצע, כמו {seis}. עם ט׳ זה 70. | Meu pai tem sessenta anos. | פחות מחמישים/יותר מחמישים | 1
setenta | number | 70, שבעים | ט׳ באמצע, כמו {sete}. עם ס׳ זה 60. | Setenta reais. | פחות מחמישים/יותר מחמישים | 1
oitenta | number | 80, שמונים | מ-{oito}. | Oitenta pessoas. | פחות מחמישים/יותר מחמישים | 1
noventa | number | 90, תשעים | {nove} ועוד {-enta}. | Noventa minutos de jogo. | פחות מחמישים/יותר מחמישים | 1
cem | number | 100 בדיוק | ״סֵי״ דרך האף. נשמעת בדיוק כמו {sem}, ״בלי״. | Cem reais. | פחות מאלף/יותר מאלף | 0
cento | number | מאה ו... | כשיש המשך: {cento e vinte}. | Cento e vinte reais. | פחות מאלף/יותר מאלף | 0
duzentos | number | 200, מאתיים (זכר) | המאות משתנות במין: {duzentas pessoas}. | Duzentos reais. | פחות מאלף/יותר מאלף | 0
duzentas | number | 200, מאתיים (נקבה) | {duzentas gramas} שומעים, אבל {grama} במשקל הוא זכר. | Duzentas pessoas. | פחות מאלף/יותר מאלף | 0
quinhentos | number | 500, חמש מאות (זכר) | {nh} היא נְי. {quinze} הוא 15. | Quinhentos reais. | פחות מאלף/יותר מאלף | 0
quinhentas | number | 500, חמש מאות (נקבה) | {quinhentas pessoas}. | Quinhentas pessoas. | פחות מאלף/יותר מאלף | 0
mil | number | 1,000, אלף | בלי {um}. {l} בסוף היא {w}: ״מִיאוּ״. | Mil reais. | פחות ממאה/יותר ממאה | 1
tá | contraction | הוא, היא (עכשיו); בסדר | {está} שהתקצרה. לבדה היא ״אוקיי״: {tá bom}. | Tá frio hoje. | דיבור/מכתב רשמי | 0
tô | contraction | אני (עכשיו) | {estou} שהתקצרה: {tô com fome}, ״אני רעב״. | Tô chegando! | דיבור/מכתב רשמי | 0
cê | contraction | אתה, את | {você} שהתקצרה. רק לפני פועל: {cê vai?} | Cê vai hoje? | דיבור/מכתב רשמי | 0
cadê | discourse | איפה ה...? | במקום {onde está}. בלי פועל, כמו ״איפה המפתח?״ | Cadê minha chave? | לחפש/למצוא | 0
bora | discourse | יאללה, בוא נלך | {vamos embora} שהתקצרה. | Bora comer? | להזמין/לסרב | 0
né | discourse | נכון? לא? | {não é} שהתקצרה. בסוף כל משפט שני. | Tá frio, né? | לאשר/לסרב | 0
a gente | discourse | אנחנו (דיבור) | פירושה אנחנו, והפועל ביחיד: {a gente vai}. לא {vamos}. | A gente vai à praia. | אנחנו/הם | 0
você | br_pt | אתה, את | בברזיל לכל אחד. בפורטוגל {você} עלול להישמע קר או מזלזל. | Você quer café? | מולי/שלישי | 0
por | por_para | דרך, בגלל, תמורת | הסיבה והמסלול. עם {o} ו-{a}: {pelo}, {pela}. | Troquei por outro. | סיבה ודרך/יעד | 0
para | por_para | בשביל, כדי, אל | היעד. בדיבור {pra}. | Este presente é para você. | סיבה ודרך/יעד | 1
esquisito | false_friend | מוזר | בספרדית זה ״מעודן, טעים״. כאן זה מוזר. טעים הוא {gostoso}. | Que cheiro esquisito! | מוזר/טעים | 0
gostoso | portunol | טעים | זו המחמאה לאוכל. על אדם זה ״סקסי״, אז בזהירות. | O bolo está gostoso. | מוזר/טעים | 1
puxar | false_friend | למשוך | נשמע ״פּוּשַׁאר״, כמו {push}, והוא בדיוק ההפך! | É só puxar a porta. | אליי/ממני | 0
empurrar | sound_spelling | לדחוף | על דלת כתוב {empurre}. {rr} היא ח׳. | Tem que empurrar a porta. | אליי/ממני | 1
a propina | false_friend | שוחד (ברזיל); שכר לימוד (פורטוגל) | לא טיפ! טיפ הוא {gorjeta}. | Ele pagou propina. | אסור או אוניברסיטה/תודה למלצר | 0
a gorjeta | | טיפ | במסעדות בברזיל לרוב כבר בחשבון: עשרה אחוז. | Deixei uma gorjeta. | אסור או אוניברסיטה/תודה למלצר | 1
o escritório | false_friend | משרד | דומה ל-{escritorio}, שולחן כתיבה בספרדית. | Trabalho num escritório. | ניירות/מכוניות | 0
a oficina | false_friend | מוסך, סדנה | לא משרד! משרד הוא {escritório}. | O carro está na oficina. | ניירות/מכוניות | 1
a pasta | false_friend | תיקייה, תיק | לא פסטה. פסטה היא {macarrão} או {massa}. | O papel está na pasta. | מסמכים/אוכל | 0
o macarrão | | פסטה | {rr} היא ח׳, ו-{ão} באף. | Hoje tem macarrão. | מסמכים/אוכל | 1
o sobrenome | false_friend | שם משפחה (ברזיל) | בספרדית {sobrenombre} הוא כינוי. בפורטוגל שם משפחה הוא {apelido}. | Qual é seu sobrenome? | בדרכון/בין חברים | 0
o apelido | false_friend | כינוי (ברזיל); שם משפחה (פורטוגל) | אותה מילה, שני דברים הפוכים משני צדי האוקיינוס. | Meu apelido é Beto. | שם/מקום | 0
embaraçada | false_friend | נבוכה; מסובכת | לא בהיריון, כמו בספרדית. בהיריון היא {grávida}. | Fiquei embaraçada. | מבוכה/היריון | 0
grávida | | בהיריון | זו המילה, בשני הצדדים. | Minha irmã está grávida. | מבוכה/היריון | 1
o polvo | false_friend | תמנון | בספרדית {polvo} הוא אבק. כאן הוא בצלחת. | Comi polvo em Lisboa. | ים/רהיט | 0
o pó | sound_spelling | אבק; אבקה | {café em pó}, קפה טחון. {ó} פתוחה. | Tem pó na mesa. | לנקות/ללבוש | 0
a borracha | false_friend | מחק; גומי | בספרדית {borracha} היא שיכורה. | Me empresta a borracha? | למחוק/לשתות | 0
a salsa | false_friend | פטרוזיליה | רוטב הוא {molho}. | Arroz com salsa. | ירק/נוזל | 0
o molho | sound_spelling | רוטב | {lh} היא לְי. | Quero molho de tomate. | ירק/נוזל | 1
o café da manhã | br_pt | ארוחת בוקר (ברזיל) | ״הקפה של הבוקר״. בפורטוגל {pequeno-almoço}. | O café da manhã é às sete. | בוקר/ערב | 0
o suco | br_pt | מיץ (ברזיל) | בפורטוגל {sumo}. | Um suco de laranja. | לשתות/לאכול | 0
o almoço | portunol | ארוחת צהריים | {al} היא ״אַאוּ״. בפורטוגל, עם {pequeno}, זה בוקר. | O almoço está pronto. | אוכל/עבודה | 0
o cabelo | portunol | שיער | לא {pelo}, שכאן הוא ״דרך ה-״. | Cortei o cabelo. | ראש/רגל | 0
a cor | gender_flip | צבע | {a cor}, נקבה. בספרדית זכר: {el color}. | Que cor bonita! | לראות/לשמוע | 0
a viagem | gender_flip | נסיעה, טיול | כל {-agem} היא נקבה. בספרדית {el viaje}, זכר. | Boa viagem! | דרך/אוכל | 0
o nariz | gender_flip | אף | זכר, כמו בעברית. בספרדית נקבה. | Meu nariz está frio. | גוף/בגד | 0
o problema | gender_flip | בעיה | מסתיים ב-{a} ובכל זאת זכר: {um problema}. | Não tem problema. | קושי/פתרון | 0
a árvore | gender_flip | עץ | נקבה. בעברית ובספרדית זכר. | A árvore é alta. | צומח/חיה | 0
a ponte | gender_flip | גשר | נקבה. בעברית ובספרדית זכר. | A ponte é longa. | מבנה/חיה | 0
o vizinho | sound_spelling | שכן | {z} היא ז׳ ו-{nh} היא נְי. | Meu vizinho canta. | אדם/חפץ | 0
o presente | | מתנה | {pra presente?}, ״לעטוף למתנה?״ | Comprei um presente. | לתת/לאכול | 0
a chuva | sound_spelling | גשם | {ch} היא שׁ׳. | Saí na chuva. | רטוב/יבש | 0
a ajuda | sound_spelling | עזרה | {j} היא ז׳. | Obrigado pela ajuda. | לעזור/להפריע | 0
trazer | sound_spelling | להביא | {trouxe}, ״הבאתי״, עם {x} שהיא ס׳. | Pode trazer a conta? | להביא/לקחת | 0
levar | | לקחת (לשם) | מכאן והלאה. ההפך מ-{trazer}. | Vou levar o guarda-chuva. | להביא/לקחת | 1
esperar | | לחכות; לקוות | אותה מילה לשניהם. | Vou esperar aqui. | לחכות/למהר | 0
chegar | sound_spelling | להגיע | {cheguei}, ״הגעתי״. | Vou chegar às oito. | להגיע/לצאת | 0
sair | sound_spelling | לצאת | {sa-ir}, שתי הברות. {saí} יצאתי, {saiu} יצא. | Vou sair agora. | להגיע/לצאת | 1
enquanto | verb_tense | בזמן ש | פותחת רקע, ולכן אחריה לרוב {imperfeito}: {enquanto eu dormia}. | Leio enquanto espero. | זמן/מקום | 0
de repente | verb_tense | פתאום; אולי | בעבר ״פתאום״. בברזיל, על העתיד, גם ״אולי״. | De repente choveu. | לאט/בבת אחת | 1
queria | verb_tense | רציתי; הייתי רוצה | עבר שהוא נימוס, בדיוק כמו ״רציתי לבקש״. | Queria um café, por favor. | בקשה רכה/פקודה | 0
tarde | | מאוחר; אחר הצהריים | {boa tarde} מהצהריים עד החושך. | Já é tarde. | מוקדם/מאוחר | 1
cedo | sound_spelling | מוקדם | {ê} סגורה. | Acordo muito cedo. | מוקדם/מאוחר | 0
a festa | ser_estar_ficar | מסיבה | אירוע: {a festa é aqui}, ולא {está}. | A festa é no sábado. | לחגוג/לעבוד | 0
a saudade | social_formula | געגוע | {estou com saudade de você}, ״אני מתגעגע אליך״. | Que saudade! | געגוע/כעס | 0
`,
  tier3: `
constipado | false_friend | עצור (ברזיל); מצונן (פורטוגל) | לרופא בברזיל אומרים על צינון {gripado} או {resfriado}. | Estou constipado. | בריאות/כסף | 0
resfriado | | מצונן (ברזיל) | בפורטוגל {constipado}. | Estou resfriado. | בריאות/כסף | 0
pretender | false_friend | להתכוון, לתכנן | לא {pretend}. להעמיד פנים הוא {fingir}. | Pretendo viajar em maio. | לתכנן/לשחק תפקיד | 0
fingir | | להעמיד פנים | {fingi que não vi}, ״עשיתי עצמי לא רואה״. | Não vou fingir. | לתכנן/לשחק תפקיד | 1
o autocarro @pt | br_pt | אוטובוס (פורטוגל) | בברזיל {ônibus}. | O autocarro vem cheio. | תחבורה/אוכל | 0
o telemóvel @pt | br_pt | טלפון נייד (פורטוגל) | בברזיל {celular}. | Onde está o telemóvel? | לדבר/לאכול | 0
a casa de banho @pt | br_pt | שירותים (פורטוגל) | בברזיל {banheiro}. | Onde fica a casa de banho? | חדר/רחוב | 0
o sumo @pt | br_pt | מיץ (פורטוגל) | בברזיל {suco}. | Um sumo de laranja. | לשתות/לאכול | 0
o pequeno-almoço @pt | br_pt | ארוחת בוקר (פורטוגל) | ״הצהריים הקטנים״. בברזיל {café da manhã}. | Tomas o pequeno-almoço? | בוקר/ערב | 0
o comboio @pt | br_pt | רכבת (פורטוגל) | בברזיל {trem}. | O comboio chega às dez. | תחבורה/אוכל | 0
a rapariga @pt | br_pt | נערה (פורטוגל) | בפורטוגל תמים. בחלקים מברזיל זו קללה, ושם אומרים {moça}. | A rapariga é simpática. | אדם/חפץ | 0
a moça | sound_spelling | בחורה, נערה (ברזיל) | ככה פונים גם למוכרת: {moça, por favor}. | A moça me ajudou. | אדם/חפץ | 0
a bicha @pt | br_pt | תור, ותיק (פורטוגל) | בברזיל זו מילת גנאי. בשני הצדדים בטוח לומר {fila}. | Que bicha enorme! | לחכות/לאכול | 0
a fila | | תור | המילה הבטוחה בכל מקום. | A fila está grande. | לחכות/לאכול | 0
fixe @pt | br_pt | מגניב (פורטוגל) | {x} היא שׁ׳: ״פִישׁ״. בברזיל {legal}. | Que fixe! | התלהבות/אכזבה | 0
legal | discourse | מגניב, נחמד (ברזיל) | גם ״חוקי״. {l} בסוף היא {w}. | Que legal! | התלהבות/אכזבה | 0
o bocadinho @pt | br_pt | קצת (פורטוגל) | {um bocadinho}. בברזיל {um pouquinho}. | Espera um bocadinho. | מעט/הרבה | 0
pois é | discourse | כן, בדיוק; מה לעשות | מסכימים בלי להוסיף דבר. | Pois é, tá caro. | להסכים/להתווכח | 0
nossa | discourse | וואו, אלוהים | {Nossa Senhora} שהתקצרה. גם ״שלנו״. | Nossa, que calor! | הפתעה/שעמום | 0
beleza | discourse | סבבה (ברזיל) | גם ״יופי״. עונים בה על כמעט הכול. | Beleza, até amanhã. | להסכים/להתווכח | 0
valeu | discourse | תודה, אחי | תודה של חברים. לפקיד אומרים {obrigado}. | Valeu, cara! | תודה/סליחה | 0
imagina | social_formula | שטויות, אין על מה | תשובה חמה לתודה או להתנצלות. | Imagina, não foi nada! | לבקש/לענות לתודה | 1
de boa | discourse | בקטנה, רגוע | {tô de boa}, ״אני בסדר, לא צריך״. | Tô de boa. | רגוע/לחוץ | 0
o cara | discourse | בחור, גבר; אחי | {cara} בלי {o} היא פנייה. {a cara} היא הפנים. | Cara, que dia! | אדם/מקום | 0
olha só | discourse | תראה מה זה | פותחת הפתעה, או מושכת תשומת לב. | Olha só quem chegou! | תשומת לב/פרידה | 0
então | discourse | אז; טוב, אז... | בתחילת משפט היא קונה זמן, כמו ״אז...״. | Então, vamos? | מהסס/ממהר | 0
sei lá | discourse | לך תדע, לא יודע | ״אני יודע שם״ מילה במילה. רק בין חברים. | Sei lá, talvez. | בטוח/לא בטוח | 1
tipo | discourse | כאילו | בדיוק ה״כאילו״ שלנו, ובאותה תדירות. | Ele é, tipo, muito alto. | מהסס/ממהר | 0
poxa | social_formula | אוי, באסה | {x} היא שׁ׳. פותחת סירוב עדין. | Poxa, hoje não dá. | צער/שמחה | 0
corrido | social_formula | עמוס, לחוץ | {tá corrido} הוא ״לא״ מנומס. | Hoje o dia tá corrido. | עמוס/ריק | 0
marcar | social_formula | לקבוע (פגישה) | {vamos marcar!} לרוב אומר ״היה נחמד״, לא תאריך. | Vamos marcar um café! | לקבוע/לבטל | 0
o cafezinho | social_formula | קפה קטן | {-zinho} מקטין את הבקשה, לא את הכוס. | Aceita um cafezinho? | לשתות/ללבוש | 0
a ajudinha | social_formula | עזרה קטנה | {me dá uma ajudinha?} קשה לסרב לה. | Me dá uma ajudinha? | לעזור/להפריע | 0
rapidinho | social_formula | צ׳יק-צ׳ק | {rápido} עם {-inho}: מבטיחים שלא ייקח זמן. | É rapidinho! | מהר/לאט | 0
o minutinho | social_formula | רגע קטן | {um minutinho} רך בהרבה מ-{espera}. | Só um minutinho. | זמן/מקום | 0
o calor | portunol | חום | {estou com calor}, ״חם לי״. לא {estou quente}. | Que calor! | חם/קר | 0
a fome | portunol | רעב | {estou com fome}. ״אני עם רעב״, ולא {tenho}. | Estou com fome. | גוף/בגד | 0
aceitar | social_formula | לקבל, להסכים | הציעו לכם קפה? {aceito, obrigado!} {obrigado} לבד הוא ״לא״. | Vou aceitar um café. | לומר כן/לומר לא | 0
quando eu for | future_subjunctive | כשאלך (בעתיד) | אחרי {quando} על העתיד: {for}, לא {vou} ולא {vaya}. | Quando eu for, te aviso. | עוד לא קרה/כבר קרה | 0
se quiser | future_subjunctive | אם תרצה | {quiser}, מ-{quis}. {se quer} מדבר על עכשיו. | Se quiser, eu ajudo. | עוד לא קרה/כבר קרה | 0
se puder | future_subjunctive | אם תוכל | מרכך כל בקשה. | Se puder, me liga. | עוד לא קרה/כבר קרה | 0
se der | future_subjunctive | אם יתאפשר | מ-{dar}. {se der tempo}, ״אם יהיה זמן״. | Se der, eu vou. | עוד לא קרה/כבר קרה | 0
tomara | future_subjunctive | הלוואי | אחריה {que} והווה של משאלה: {tomara que dê certo}. | Tomara que sim! | תקווה/פחד | 0
dar certo | discourse | להצליח, להסתדר | {deu certo!}, ״הצליח!״. ההפך {deu errado}. | Vai dar certo. | הצלחה/כישלון | 0
talvez | future_subjunctive | אולי | אחריה משאלה: {talvez eu vá}. | Talvez amanhã. | בטוח/לא בטוח | 1
embora | discourse | מכאן; למרות ש | {vou embora}, ״אני הולך מכאן״. בכתב גם ״למרות״. | Vou embora. | לבוא/לעזוב | 1
o jeito | social_formula | דרך, אופן | {dar um jeito} הוא למצוא פתרון, גם כשאין. | A gente dá um jeito. | פתרון/בעיה | 0
o senhor | br_pt | אדוני, אתה (בנימוס) | בפורטוגל זו הפנייה הבטוחה לזר, לא {você}. | O senhor precisa de ajuda? | נימוס/חברות | 0
tu @pt | br_pt | אתה, את (פורטוגל) | לחברים ולמשפחה: {tu queres}. גם בחלקים מברזיל. | Tu queres um café? | נימוס/חברות | 1
percebi @pt | br_pt | הבנתי (פורטוגל) | בברזיל {entendi}. שם {percebi} הוא ״שמתי לב״. | Já percebi, obrigado. | להבין/לשכוח | 0
entendi | | הבנתי | {entendeu?}, ״הבנת?״ | Agora entendi. | להבין/לשכוח | 0
`,
}
