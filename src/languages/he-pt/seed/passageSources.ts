import type { Dialect } from '../sounds'
import { advancedPassages } from './passageSourcesAdvanced'

export interface PassageSource {
  id: string
  fromStage: number
  title: string
  speakerId: string
  /** Where it takes place, if the learner is meant to get used to another way of speaking. */
  dialect?: Dialect
  /** One phrase in a line: `text | meaning`. For `‿` and `=` see `spokenText.ts`. */
  text: string
  shadowingSentenceIndices: number[]
  speakingPromptL1: string
  speakingCues: string[]
}

export const passageSources: readonly PassageSource[] = [
  {
    id: 'the-last-bread',
    fromStage: 1,
    title: 'O último pão',
    speakerId: 'pt-br-m',
    text: `
Meu nome é João | קוראים לי ז׳ואאו
e eu moro em São Paulo. | ואני גר בסאו פאולו.
Todo dia, às sete da manhã, | כל יום, בשבע בבוקר,
eu vou à padaria. | אני הולך למאפייה.
A padaria é pequena, | המאפייה קטנה,
mas o pão é muito bom. | אבל הלחם טוב מאוד.
"Bom dia, seu João!" | ״בוקר טוב, אדון ז׳ואאו!״
"Bom dia, dona Conceição! | ״בוקר טוב, גברת קונססאו!
Um café com leite | קפה עם חלב
e um pão, por favor." | ולחם אחד, בבקשה.״
"Hoje só tem um pão." | ״היום יש רק לחם אחד.״
Atrás de mim tem uma menina. | מאחוריי יש ילדה.
Ela olha para o pão. | היא מסתכלת על הלחם.
Depois ela olha para mim. | אחר כך היא מסתכלת עליי.
"Você quer o pão?", pergunto. | ״את רוצה את הלחם?״, אני שואל.
"Não, obrigada", diz ela. | ״לא, תודה״, היא אומרת.
"O pão é para o meu cão." | ״הלחם בשביל הכלב שלי.״
O cão está na rua. | הכלב ברחוב.
Ele é grande e está com fome. | הוא גדול והוא רעב.
Meu coração não é de pedra. | הלב שלי לא מאבן.
"Dona Conceição, | ״גברת קונססאו,
o pão é para o cão." | הלחם הוא בשביל הכלב.״
"E para o senhor?" | ״ובשביל אדוני?״
"Para mim, só o café." | ״בשבילי, רק הקפה.״
A menina sai com o pão. | הילדה יוצאת עם הלחם.
O cão come tudo | הכלב אוכל הכול
em dois segundos. | בשתי שניות.
Amanhã eu volto mais cedo. | מחר אני חוזר יותר מוקדם.
Às seis e meia. | בשש וחצי.
Mas quem está na porta | אבל מי ליד הדלת
às seis e meia? | בשש וחצי?
O cão, claro. | הכלב, ברור.
Ele olha para mim | הוא מסתכל עליי
e sorri. | ומחייך.
"Dona Conceição", digo, | ״גברת קונססאו״, אני אומר,
"dois pães, por favor." | ״שני לחמים, בבקשה.״`,
    shadowingSentenceIndices: [1, 2, 14, 19],
    speakingPromptL1: 'ספרו על הבוקר שלכם: מתי אתם קמים, מה אתם שותים ואוכלים ואת מי אתם פוגשים.',
    speakingCues: ['bom dia', 'todo dia', 'um café com leite', 'o pão', 'às sete'],
  },
  {
    id: 'grandma-or-grandpa',
    fromStage: 2,
    title: 'Avó ou avô?',
    speakerId: 'pt-br-f',
    text: `
Meu filho Pedro tem sete anos | הבן שלי פדרו בן שבע
e escreve muito rápido. | והוא כותב מהר מאוד.
Hoje ele escreveu uma lista | היום הוא כתב רשימה
para a festa da família. | למסיבה של המשפחה.
"Mãe, o carro novo | ״אמא, המכונית החדשה
é para o avô | היא בשביל סבא
e a bola é para a avó." | והכדור בשביל סבתא.״
"A bola é para a avó?" | ״הכדור בשביל סבתא?״
"É. Ela joga muito bem." | ״כן. היא משחקת טוב מאוד.״
Minha mãe tem setenta anos. | אמא שלי בת שבעים.
Ela mora no Rio, perto da praia, | היא גרה בריו, ליד החוף,
e nunca joga bola. | ואף פעם לא משחקת בכדור.
"Pedro, você quer dizer o avô." | ״פדרו, אתה מתכוון לסבא.״
"Não, mãe. A avó. | ״לא, אמא. סבתא.
Com a boca aberta: avó!" | עם פה פתוח: סבתא!״
No sábado, a família chega. | בשבת המשפחה מגיעה.
Meu pai abre a caixa pequena | אבא שלי פותח את הקופסה הקטנה
e olha o carro vermelho. | ומסתכל על המכונית האדומה.
"Que bonito!", diz ele. | ״איזה יופי!״, הוא אומר.
"Mas é um pouco pequeno para mim." | ״אבל היא קצת קטנה עליי.״
Minha mãe abre a caixa grande. | אמא שלי פותחת את הקופסה הגדולה.
Ela olha a bola nova | היא מסתכלת על הכדור החדש
e não fala nada. | ולא אומרת כלום.
Depois tira os sapatos. | אחר כך היא חולצת נעליים.
"Quem joga comigo?" | ״מי משחק איתי?״
Uma hora depois, | שעה אחר כך,
as crianças estão cansadas, | הילדים עייפים,
os vizinhos estão na janela | השכנים בחלון
e minha mãe tem cinco gols. | ולאמא שלי יש חמישה גולים.
"Mãe, onde a senhora aprendeu?" | ״אמא, איפה למדת?״
"Na praia, filha. | ״בחוף, בתי.
Todo domingo, às seis da manhã." | כל יום ראשון, בשש בבוקר.״
Pedro olha para mim. | פדרו מסתכל עליי.
"Eu falei, mãe. | ״אמרתי לך, אמא.
Com a boca aberta." | עם פה פתוח.״`,
    shadowingSentenceIndices: [1, 5, 10, 14],
    speakingPromptL1: 'ספרו על סבא או סבתא: בני כמה הם, איפה הם גרים, ומה הם יודעים לעשות.',
    speakingCues: ['minha avó', 'meu avô', 'mora', 'tem setenta anos', 'todo domingo'],
  },
  {
    id: 'box-in-the-taxi',
    fromStage: 3,
    title: 'A caixa no táxi',
    speakerId: 'pt-br-m',
    text: `
São dez e meia da noite | השעה עשר וחצי בלילה
e o meu táxi está vazio. | והמונית שלי ריקה.
Eu quero ir para casa. | אני רוצה ללכת הביתה.
Mas no banco de trás | אבל במושב האחורי
tem uma caixa. | יש קופסה.
Não é minha. | היא לא שלי.
Na caixa tem um número: | על הקופסה יש מספר:
nove, oito, sete, meia, | תשע, שמונה, שבע, שש,
cinco, cinco, um, dois. | חמש, חמש, אחת, שתיים.
Eu ligo. Ninguém atende. | אני מתקשר. אף אחד לא עונה.
Ligo mais uma vez | אני מתקשר עוד פעם
às onze horas. | באחת עשרה.
"Alô?", diz uma mulher. | ״הלו?״, אומרת אישה.
"Boa noite. A senhora deixou | ״ערב טוב. השארת
uma caixa no meu táxi?" | קופסה במונית שלי?״
"Minha caixa! O senhor é um anjo! | ״הקופסה שלי! אתה מלאך!
Onde o senhor está?" | איפה אתה?״
"Perto do mercado. | ״ליד השוק.
E a senhora?" | ואת?״
"Na rua Quinze, número sessenta." | ״ברחוב חמש עשרה, מספר שישים.״
"Sessenta ou setenta?" | ״שישים או שבעים?״
"Sessenta! Seis, zero! | ״שישים! שש, אפס!
Meia, zero!" | שש, אפס!״
Às onze e vinte | באחת עשרה ועשרים
eu chego na porta dela. | אני מגיע לדלת שלה.
Ela abre a caixa na minha frente. | היא פותחת את הקופסה מולי.
Tem um peixe. | יש שם דג.
Um peixe vivo, na água, | דג חי, במים,
muito tranquilo. | רגוע מאוד.
"O nome dele é Máximo", diz ela. | ״קוראים לו מקסימו״, היא אומרת.
"Quanto é o táxi?" | ״כמה עולה המונית?״
"Quatorze reais." | ״ארבעה עשר ריאל.״
Ela paga cinquenta. | היא משלמת חמישים.
"O senhor trouxe o Máximo para casa. | ״הבאת את מקסימו הביתה.
O troco é seu." | העודף שלך.״
Agora, quando alguém pergunta | עכשיו, כשמישהו שואל
quem é o meu melhor cliente, | מי הלקוח הכי טוב שלי,
eu tenho um exemplo: | יש לי דוגמה:
ele não fala, | הוא לא מדבר,
não tem pressa | הוא לא ממהר
e mora numa caixa. | והוא גר בקופסה.`,
    shadowingSentenceIndices: [1, 2, 17, 18],
    speakingPromptL1: 'ספרו על משהו ששכחתם או מצאתם: איפה זה היה, באיזו שעה, ומה עשיתם.',
    speakingCues: ['uma caixa', 'o táxi', 'às onze horas', 'o número', 'quanto é'],
  },
  {
    id: 'the-car-key',
    fromStage: 4,
    title: 'A chave do carro',
    speakerId: 'pt-br-f',
    text: `
São sete e quarenta da manhã | השעה שבע וארבעים בבוקר
e a chave do carro | והמפתח של המכונית
não está na mesa. | לא על השולחן.
"Alguém viu a minha chave?" | ״מישהו ראה את המפתח שלי?״
"Olha no bolso da calça", | ״תסתכלי בכיס של המכנסיים״,
diz meu marido. | אומר בעלי.
No bolso da calça | בכיס של המכנסיים
tem dois reais e um papel. | יש שני ריאל ודף.
"Olha na bolsa da academia." | ״תסתכלי בתיק של חדר הכושר.״
Na bolsa tem um sapato só. | בתיק יש רק נעל אחת.
Eu olho nas gavetas, | אני מסתכלת במגירות,
no banheiro, na geladeira. | בשירותים, במקרר.
Nada. | כלום.
Passo pelo jardim. | אני עוברת דרך הגינה.
Passo pela casa do vizinho. | אני עוברת ליד הבית של השכן.
"Obrigada pela ajuda, seu Carlos, | ״תודה על העזרה, אדון קרלוס,
mas aqui também não está." | אבל גם כאן זה לא.״
São oito e dez. | השעה שמונה ועשרה.
Meu trabalho começa às oito e meia. | העבודה שלי מתחילה בשמונה וחצי.
"Vai de ônibus", diz meu marido. | ״סעי באוטובוס״, אומר בעלי.
"Do ponto até o trabalho | ״מהתחנה עד לעבודה
são cinco minutos a pé." | זה חמש דקות ברגל.״
Eu vou ao ponto. | אני הולכת לתחנה.
O ônibus passa pelo parque, | האוטובוס עובר דרך הפארק,
pela praia e pelas ruas do centro. | דרך החוף ודרך רחובות המרכז.
O sol está no mar | השמש בים
e as pessoas estão nas mesas dos cafés. | והאנשים ליד השולחנות של בתי הקפה.
Que cidade bonita! | איזו עיר יפה!
Do carro eu nunca vejo nada disso. | מהמכונית אני אף פעם לא רואה את כל זה.
Às oito e meia eu chego ao trabalho. | בשמונה וחצי אני מגיעה לעבודה.
O telefone toca. | הטלפון מצלצל.
"Achei a chave!", diz meu marido. | ״מצאתי את המפתח!״, אומר בעלי.
"Está no carro, na porta." | ״הוא במכונית, בדלת.״
"Ótimo", respondo. | ״מצוין״, אני עונה.
"Pode deixar a chave aí. | ״אתה יכול להשאיר את המפתח שם.
Amanhã eu vou de ônibus também." | מחר אני שוב נוסעת באוטובוס.״`,
    shadowingSentenceIndices: [0, 9, 15, 20],
    speakingPromptL1: 'תארו את הדרך שלכם לעבודה או ללימודים: ממה יוצאים, דרך איפה עוברים ולאן מגיעים.',
    speakingCues: ['a chave do carro', 'passo pelo', 'pela praia', 'ao trabalho', 'de ônibus'],
  },
  {
    id: 'where-is-the-party',
    fromStage: 5,
    title: 'Onde é a festa?',
    speakerId: 'pt-br-m',
    text: `
A festa é no sábado, às nove, | המסיבה בשבת, בתשע,
na casa da Júlia. | בבית של ז׳וליה.
A Júlia é minha colega. | ז׳וליה היא הקולגה שלי.
Ela é do Recife, é professora | היא מרסיפה, היא מורה
e é muito engraçada. | והיא מצחיקה מאוד.
Eu estou na rua dela, | אני ברחוב שלה,
mas estou perdido. | אבל אני אבוד.
"Com licença", pergunto a um homem, | ״סליחה״, אני שואל איש אחד,
"onde fica o número vinte?" | ״איפה נמצא מספר עשרים?״
"Fica perto do banco. | ״הוא ליד הבנק.
O banco fica na esquina." | הבנק נמצא בפינה.״
O banco está fechado, | הבנק סגור,
a rua está escura | הרחוב חשוך
e eu fico um pouco nervoso. | ואני נעשה קצת עצבני.
No número vinte tem música. | במספר עשרים יש מוזיקה.
A porta está aberta | הדלת פתוחה
e a comida está ótima. | והאוכל מצוין.
Todo mundo é simpático. | כולם נחמדים.
"Você é o primo da noiva?", | ״אתה בן הדוד של הכלה?״,
pergunta uma senhora. | שואלת גברת אחת.
Da noiva? | של הכלה?
Olho para a sala. | אני מסתכל על הסלון.
A Júlia não está aqui. | ז׳וליה לא כאן.
Tem um bolo enorme | יש עוגה ענקית
e um homem de terno branco. | ואיש בחליפה לבנה.
Fico vermelho. | אני מסמיק.
"Desculpa, eu acho que errei de festa." | ״סליחה, אני חושב שטעיתי במסיבה.״
"Meu filho", diz ela, | ״בני״, היא אומרת,
"ninguém erra de festa. | ״אף אחד לא טועה במסיבה.
Fica aqui e come um bolo." | תישאר פה ותאכל עוגה.״
Às onze a Júlia me liga. | באחת עשרה ז׳וליה מתקשרת אליי.
"Onde você está?" | ״איפה אתה?״
"Estou numa festa." | ״אני במסיבה.״
"Mas a minha festa é amanhã! | ״אבל המסיבה שלי מחר!
Hoje é sexta-feira." | היום יום שישי.״
Fico feliz. | אני שמח.
Amanhã tem bolo também. | מחר יש שוב עוגה.`,
    shadowingSentenceIndices: [0, 3, 9, 10],
    speakingPromptL1: 'הזמינו חבר למסיבה: מתי היא, איפה היא, איך מגיעים ומה יהיה שם.',
    speakingCues: ['a festa é', 'fica perto do', 'estou perdido', 'na esquina', 'Fico feliz'],
  },
  ...advancedPassages,
]
