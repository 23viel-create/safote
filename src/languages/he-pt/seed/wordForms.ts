import { withoutArticle } from './articles'
import { lexiconSources } from './lexiconSources'

/**
 * Word forms of the stories and the probe passages, by dictionary form: `form=meaning in Hebrew`,
 * separated by `;`. The words of the lexicon itself are added below.
 */
const TABLE = `
a: a=ה (נקבה); אותה; אל
aberto: aberta=פתוחה
abrir: abre=פותח, פותחת; abrir=לפתוח; abrirem=(ש)תפתחו, יפתחו; abriu=פתח, פתחה, נפתחה
acabar: acabou=נגמר
academia: academia=חדר כושר
achar: achei=מצאתי; acho=אני חושב
acordar: acordar=להתעורר
acreditar: acreditar=להאמין
afinal: afinal=בסוף, בעצם
agora: agora=עכשיו
agradecer: agradeceu=הודה
água: água=מים
aí: aí=שם (לידך)
ainda: ainda=עדיין
ajuda: ajuda=עזרה
alguém: alguém=מישהו
ali: ali=שם
almoçar: almoça=אוכלת צהריים; almoçar=לאכול צהריים
alô: alô=הלו
amigo: amigos=חברים
andar: andar=קומה
anjo: anjo=מלאך
ano: ano=שנה; anos=שנים
antes: antes=לפני
antônio: antônio=אנטוניו
apenas: apenas=רק
aposentadoria: aposentadoria=פנסיה
aprender: aprender=ללמוד; aprendeu=למד, למדה
assim: assim=ככה, כך
assinatura: assinaturas=חתימות
até: até=עד
atender: atende=עונה (לטלפון)
atrás: atrás=מאחור
atraso: atraso=איחור
aumentar: aumenta=מגביר
avental: avental=סינר
azul: azul=כחול, כחולה
banco: banco=בנק; מושב, ספסל
banho: banho=מקלחת
barulho: barulho=רעש
bater: bateu=פגע, פגעה
bebê: bebés=תינוקות (כתיב של פורטוגל)
beber: bebem=שותים
bem: bem=טוב, היטב
beto: beto=בטו
bica: bica=אספרסו (בליסבון)
bicicleta: bicicleta=אופניים
bilhete: bilhete=פתק
biquíni: biquíni=ביקיני
bom: boa=טובה; bom=טוב
boca: boca=פה
bola: bola=כדור
bolo: bolo=עוגה
bolsa: bolsa=תיק
bolso: bolso=כיס
bonito: bonita=יפה; bonito=יפה
branco: branco=לבן
brasil: brasil=ברזיל
cá: cá=כאן (פורטוגל)
cabeça: cabeça=ראש
cachorro: cachorro=כלב
cada: cada=כל
café: café=קפה, בית קפה; cafés=בתי קפה
calça: calça=מכנסיים
calmo: calma=רגועה
campeonato: campeonato=אליפות
cansado: cansadas=עייפות; cansado=עייף
cantar: cantam=שרים
cão: cão=כלב
carlos: carlos=קרלוס
carol: carol=קרול
carregar: carregaram=נשאו, סחבו
carta: carta=מכתב
cartão: cartão=כרטיס
casaco: casaco=מעיל
centro: centro=מרכז
certo: certo=נכון, בסדר
chamar: chamo-me=קוראים לי (פורטוגל)
chegar: chega=מגיע, מגיעה; chegando=מגיע (עכשיו); chego=אני מגיע; chegou=הגיע, הגיעה
chover: chover=לרדת גשם; chovia=ירד גשם
cidadão: cidadão=אזרח
cidade: cidade=עיר
cima: cima=למעלה
claro: claro=ברור, כמובן
cliente: cliente=לקוח; clientes=לקוחות
coisa: coisa=דבר
colega: colega=קולגה; colegas=קולגות
colocar: colocou=שם, הניח
começar: começa=מתחיל, מתחילה; começas=אתה מתחיל; começou=התחיל
comer: come=אוכל, אוכלת; תאכל; comem=אוכלים; comemos=אכלנו; comia=אכל, היה אוכל
comida: comida=אוכל
comigo: comigo=איתי
como: como=איך, כמו
comprar: comprei=קניתי; comprou=קנה, קנתה
conceição: conceição=קונססאו
conhecer: conhece=מכיר; conhecer=להכיר; conhecia=הכיר, הכירה
conta: conta=חשבון
contar: contar=לספר
contente: contente=שמח, מרוצה
continuar: continuou=המשיך
contrato: contrato=חוזה
conversar: conversamos=דיברנו, פטפטנו
coração: coração=לב
correio: correio=דואר
correr: correndo=בריצה, רץ
cozinha: cozinha=מטבח
criança: crianças=ילדים
cuidar: cuidar=לטפל, לשמור
curso: curso=קורס, לימודים
dançar: dança=רוקד, רוקדת
daquele: daquela=מההיא, של ההיא
dar: dar=לתת; להתאפשר; dê-me=תן לי (פורטוגל); der=ייתן; יתאפשר; deu=נתן, נתנה; dou-lhe=אני נותנת לו
de: de=של, מ, מן
deixar: deixar=להשאיר; deixava=השאיר, היה משאיר; deixou=השאיר, השארת
dele: deles=שלהם
dentro: dentro=בפנים, בתוך
depois: depois=אחר כך
depressa: depressa=מהר
descer: desce=יורדת; descemos=אנחנו יורדים; desceu=ירד, ירדה
desculpa: desculpa=סליחה; desculpe=סליחה (מנומס)
desde: desde=מאז
deus: deus=אלוהים
devagar: devagar=לאט
dezembro: dezembro=דצמבר
dia: dia=יום; dias=ימים
dirigir: dirige=נוהג
disco: disco=תקליט
dizer: digo=אני אומר; disse=אמר, אמרה; diz=אומר, אומרת; dizem=אומרים; dizer=לומר; dizia=אמר, היה כתוב
isso: disso=מזה; isso=זה
domingo: domingos=ימי ראשון
dona: dona=גברת (לפני שם)
dormir: dorme=ישן, ישנה; dormia=ישנתי, הייתי ישן; dormindo=ישן (עכשיו); dormir=לישון; dormiu=ישן, ישנה; durmo=אני ישן
durante: durante=במשך
e: e=ו
ser: é=הוא, היא (פועל); כן; era=היה, הייתה; eram=היו; foi=היה, היית; for=(כש)יהיה, אלך; são=הם (פועל); sou=אני (פועל)
ele: ela=היא; ele=הוא; eles=הם
elevador: elevador=מעלית
em: em=ב
embaixo: embaixo=מתחת
encontrar: encontrou=מצא
endereço: endereço=כתובת
engraçado: engraçada=מצחיקה
enorme: enorme=ענק, ענקית
entender: entender=להבין
entrar: entra=נכנס, נכנסת; entrei=נכנסתי; entrou=נכנס, נכנסה
entre: entre=בין
envelope: envelope=מעטפה
errar: erra=טועה; errei=טעיתי; errou=טעה, טעית
errado: errado=לא נכון, שגוי
escrever: escreve=כותב; escreveu=כתב; escrito=כתוב
escuro: escura=חשוכה
esperar: espera=מחכה
esquecer: esqueça=(אל) תשכח
esquina: esquina=פינה
estação: estação=תחנה
estar: está=הוא, היא (עכשיו); estão=הם (עכשיו); estás=אתה (עכשיו, פורטוגל); estava=היה, הייתה; estavam=היו; estou=אני (עכשיו)
estudar: estuda=לומד
estudante: estudante=סטודנט, סטודנטית
eu: eu=אני; me=אותי, לי; mim=אותי (אחרי מילת יחס)
exemplo: exemplo=דוגמה
falar: fala=מדבר, אומר, אומרת; falando=מדבר (עכשיו); falaram=דיברו; falas=אתה מדבר (פורטוגל); falei=אמרתי, דיברתי; falo=אני מדבר
faltar: falta=חסר; falta-nos=חסר לנו (פורטוגל); faltou=היה חסר
favor: favor=טובה, בקשה
fazer: faz=עושה; fazer=לעשות; fez=עשה, עשתה
fechar: fecha=סוגר, עוצמת
fechado: fechada=סגורה; fechado=סגור
feliz: feliz=שמח
ficar: fica=נמצא; נשאר, נעשה; ficavam=נשארו; fico=אני נעשה, נשאר; ficou=נשאר, נשארה; fiquei=נשארתי, נעשיתי
filho: filha=בת; filho=בן
fim: fim=סוף
flor: flores=פרחים
fora: fora=חוץ
forte: forte=חזק
foto: foto=תמונה; fotos=תמונות
frase: frase=משפט
frente: frente=חזית, מול
fundo: fundo=סוף, עומק
ganhar: ganhado=ניצח, זכה
gaveta: gavetas=מגירות
geladeira: geladeira=מקרר
gente: gente=אנשים; חלק מ״אנחנו״
gerais: gerais=ז׳ראיס (חלק משם המדינה)
gol: gol=שער, גול; gols=גולים
gostar: gostava=אהב
graça: graça=חן; חינם
grande: grande=גדול, גדולה
gravata: gravata=עניבה
gritar: gritou=צעק
haver: havia=היה, היו
história: história=סיפור
homem: homem=איש
hora: hora=שעה; horas=שעות
importante: importante=חשוב, חשובה
importar: importava=היה אכפת
inês: inês=אינש
inverno: inverno=חורף
ir: fui=הלכתי; ir=ללכת; irem=(ש)תלכו, ילכו; vai=הולך, הולכת; תלך; vamos=בוא נלך, אנחנו הולכים; vou=אני הולך
já: já=כבר
janela: janela=חלון
jardim: jardim=גינה
joão: joão=ז׳ואאו
jogar: joga=משחק, משחקת
jogador: jogador=שחקן
jogo: jogo=משחק; jogos=משחקים
julho: julho=יולי
júlia: júlia=ז׳וליה
lá: lá=שם
laranja: laranja=תפוז; laranjas=תפוזים
leite: leite=חלב
ler: lê=קורא, קוראת; ler=לקרוא
levantar: levanta=מרים, מרימה
licença: licença=רשות; סליחה
ligar: liga=מתקשר, מתקשרת; ligo=אני מתקשר
lisboa: lisboa=ליסבון
lista: lista=רשימה
logo: logo=מיד, מהר
loja: loja=חנות
lúcia: lúcia=לוסיה
lugar: lugar=מקום
machucado: machucada=פצועה
mãe: mãe=אמא
mais: mais=יותר, עוד
mala: mala=מזוודה
manhã: manhã=בוקר; manhãs=בקרים
mão: mão=יד
mar: mar=ים
marido: marido=בעל
marta: marta=מרטה
mas: mas=אבל
máximo: máximo=מקסימו (שם), מקסימום
médico: médica=רופאה
melhor: melhor=הכי טוב, עדיף
menino: menina=ילדה; menino=ילד
mensagem: mensagem=הודעה
mercado: mercado=שוק
mesa: mesas=שולחנות
mesmo: mesma=אותה; mesmo=אותו
meu: meu=שלי; meus=שלי (רבים); minha=שלי (נקבה)
minas: minas=מינאס (שם מדינה)
minuto: minuto=דקה; minutos=דקות
moderno: moderno=מודרני
molhado: molhada=רטובה; molhado=רטוב
morar: mora=גר, גרה; morava=גר, גרה (בעבר); moro=אני גר
mudar: mudaram=השתנו
mundo: mundo=עולם; חלק מ״כולם״
música: música=מוזיקה
nada: nada=כלום; שוחה
nadar: nadar=לשחות
nata: nata=שמנת
natal: natal=חג המולד
nervoso: nervoso=עצבני
ninguém: ninguém=אף אחד
noite: noite=לילה, ערב
noiva: noiva=כלה
nome: nome=שם; nomes=שמות
nordeste: nordeste=צפון-מזרח
nossa: nossa=וואו
nosso: nosso=שלנו
notícia: notícias=חדשות
novo: nova=חדשה; novo=חדש; שוב
número: número=מספר
o: o=ה (זכר); אותו; os=ה (זכר, רבים); as=ה (נקבה, רבים)
olhar: olha=מסתכל, מסתכלת; olhava=הסתכלתי; olho=אני מסתכל; olhou=הסתכל, הסתכלה
olho: olhos=עיניים
ombro: ombros=כתפיים
onde: onde=איפה
ônibus: ônibus=אוטובוס
ótimo: ótima=מצוינת; ótimo=מצוין
ou: ou=או
outro: outra=אחרת, עוד אחת; outro=אחר
ouvir: ouviu=שמע
paciência: paciência=סבלנות
pacote: pacote=חבילה
padaria: padaria=מאפייה
pagar: paga=משלם, משלמת; pagar=לשלם; pagavam=שילמו
pai: pai=אבא
pão: pão=לחם; pães=לחמים
papel: papéis=ניירות; papel=נייר, דף
parar: parava=הפסיק; parou=עצר
parque: parque=פארק
passado: passada=שעברה
passagem: passagens=כרטיסי נסיעה
passar: passa=עובר; passava=עברתי; passo=אני עובר; passou=עבר
pastel: pastel=מאפה
paulo: paulo=פאולו
pé: pé=כף רגל; ברגל
pedir: pede=מבקש, מבקשים; pedia=ביקש
pedra: pedra=אבן
pedro: pedro=פדרו
pegar: pegava=קלט; pegou=לקח
pensar: pensou=חשב
pequeno: pequena=קטנה
perceber: percebeste=הבנת (פורטוגל); percebeu=שמה לב; percebi=הבנתי (פורטוגל)
perder: perdemos=הפסדנו; perdeu=הפסיד
perdido: perdido=אבוד
perguntar: pergunta=שואל, שואלת; perguntei=שאלתי; pergunto=אני שואל; perguntou=שאל, שאלה
perna: perna=רגל
perto: perto=קרוב
pessoa: pessoa=אדם; pessoas=אנשים
piada: piadas=בדיחות
pior: pior=הכי גרוע
pizza: pizza=פיצה
placa: placa=שלט
planta: plantas=צמחים
poder: pode=יכול, אפשר; puder=יוכל, תוכלי
ponto: ponto=תחנה
porque: porque=כי
porta: porta=דלת
porto: porto=נמל
português: português=פורטוגזית
pouco: pouco=קצת
precisar: preciso=צריך, אני צריך
prédio: prédio=בניין
pressa: pressa=מהירות, חיפזון
primeiro: primeira=ראשונה; primeiro=ראשון
primo: primo=בן דוד
procura: procura=חיפוש; מחפש
procurar: procuraram=חיפשו; procurava=חיפש; procurou=חיפשה
professor: professora=מורה
pronto: pronta=מוכנה
provar: prova=טועמת; provar=לטעום
quando: quando=כש, מתי
quanto: quantas=כמה (נקבה); quanto=כמה
quase: quase=כמעט
que: que=ש, מה; quê=מה
quem: quem=מי
querer: quer=רוצה; queremos=אנחנו רוצים; queres=אתה רוצה (פורטוגל); queria=רציתי; quero=אני רוצה; quiser=ירצה, תרצי
quinto: quinto=חמישי
rádio: rádio=רדיו
ramo: ramo=זר, ענף
rapaz: rapaz=בחור
rápido: rápido=מהר
real: reais=ריאל (רבים)
recife: recife=רסיפה
reclamar: reclamava=התלונן
relógio: relógio=שעון
respirar: respira=נושמת
responder: respondi=עניתי; respondo=אני עונה
restaurante: restaurante=מסעדה
reunião: reunião=פגישה
rir: ri=צוחק, צוחקים; riam=צחקו; riu=צחקה
rio: rio=ריו
rua: ruas=רחובות
saber: sabe=יודע; saber=לדעת; sabes=אתה יודע (פורטוגל); sabia=ידע, ידעת; sei=אני יודע
saco: saco=שקית
sair: sai=יוצא, יוצאת; saírem=(ש)תצאו, יצאו; saiu=יצא
sala: sala=סלון
sapato: sapato=נעל; sapatos=נעליים
se: se=אם; את עצמו
seguinte: seguinte=הבא
segundo: segundo=שני; segundos=שניות
sem: sem=בלי
semana: semana=שבוע
senha: senha=מספר בתור, סיסמה
senhor: senhor=אדוני, אדון; senhora=גברת, את (בנימוס)
sérgio: sérgio=סרז׳יו
sétimo: sétimo=שביעי
seu: seu=שלך, שלו; אדון (לפני שם)
sexta-feira: sexta=יום שישי; sexta-feira=יום שישי
sexto: sexto=שישי
silêncio: silêncio=שקט
simpático: simpático=נחמד
só: só=רק
subir: sobe=עולה
sofá: sofá=ספה
sorrir: sorri=מחייך, מחייכת
sozinho: sozinho=לבד
sumo: sumo=מיץ (פורטוגל)
também: também=גם
tarde: tarde=מאוחר; אחר הצהריים
táxi: táxi=מונית
telefone: telefone=טלפון
ter: tem=יש, יש לו; temos=יש לנו; tenho=יש לי; ter=להיות ל...; להיות חייב; termos=(ש)יהיה לנו; tinha=היה לו, היה; tiver=יהיה לי
tempo: tempo=זמן
terça-feira: terças=ימי שלישי
terminar: terminando=מסיים; terminou=סיים, סיימה
terno: terno=חליפה
time: time=קבוצה
tirar: tira=חולצת, מוציאה; tiravam=צילמו, הוציאו; tirei=צילמתי, הוצאתי
tocar: toca=מצלצל; tocou=צלצל
todo: toda=כל (נקבה); todas=כל (נקבה, רבים); todo=כל; todos=כל, כולם
tomar: toma=שותה, שותים; tomar=לשתות
trabalhar: trabalhar=לעבוד; trabalhou=עבדה
trabalho: trabalho=עבודה; אני עובד
tranquilo: tranquilo=רגוע
trás: trás=אחורה
tratar: trato=אני מטפל, מסדרת
trazer: trazerem=(ש)תביאו, יביאו; trouxe=הביא, הבאתי, הבאת
treinador: treinador=מאמן
triste: triste=עצוב
troco: troco=עודף
tudo: tudo=הכול
turista: turistas=תיירים
último: última=אחרונה; último=אחרון
vazio: vazio=ריק
velho: velho=ישן
ver: vejo=אני רואה; vir=(כש)תראי; לבוא; viu=ראה
verde: verde=ירוק
vermelho: vermelho=אדום
vez: vez=פעם; vezes=פעמים
viagem: viagem=נסיעה
vir: vem=בא, באה; vim=באתי; vinha=בא, באתי
vivo: vivo=חי
vizinho: vizinhas=שכנות; vizinhos=שכנים
você: vocês=אתם, אתן
vogal: vogais=תנועות (אותיות)
voltar: volta=חוזר, חוזרת; voltavam=חזרו; voltei=חזרתי; volto=אני חוזר; voltou=חזר
voz: voz=קול
`

interface WordForm {
  lemma: string
  glossL1: string
}

const forms = new Map<string, WordForm>()

const add = (form: string, lemma: string, glossL1: string) => {
  if (!forms.has(form)) forms.set(form, { lemma, glossL1 })
}

for (const line of TABLE.trim().split('\n')) {
  const [lemma, entries] = line.split(/: (.*)/s) as [string, string]
  // A gloss may hold a `;` of its own, so an entry begins where a form and `=` do.
  for (const entry of entries.split(/; (?=[\p{Script=Latin}-]+=)/u)) {
    const [form, glossL1] = entry.split('=') as [string, string]
    add(form, lemma, glossL1)
  }
}

for (const { text, meaningL1 } of lexiconSources) {
  const word = withoutArticle(text)
  if (/^[\p{L}-]+$/u.test(word)) add(word.toLowerCase(), word, meaningL1)
}

export const wordForm = (word: string): WordForm | undefined => forms.get(word.toLowerCase())

/** Every word of the table and of the lexicon, for a verdict on the pack's own texts. */
export const knownLemmas: ReadonlySet<string> = new Set([...forms.values()].map(({ lemma }) => lemma))
