import { type ExchangeSource, type PatternSource, drill, imitate } from './patternSourceTypes'
import { advancedPatterns } from './patternSourcesAdvanced'

/** Twelve social exchanges. Where people of Portugal speak, their own voices say it. */
export const exchangeSources: readonly ExchangeSource[] = [
  {
    id: 'call-tudo-bem',
    call: 'Oi, tudo bem?', callL1: 'היי, מה שלומך?',
    reply: 'Tudo bem! E você?', replyL1: 'הכול טוב! ואצלך?',
    noteL1: 'השאלה והתשובה הן אותן מילים. בברזיל לא מתחילים ישר לעניין: קודם {oi, tudo bem?}, גם לפקיד.',
  },
  {
    id: 'call-quanto-custa',
    call: 'Quanto custa este livro?', callL1: 'כמה עולה הספר הזה?',
    reply: 'Vinte e dois reais e cinquenta.', replyL1: '22,50 ריאל',
    noteL1: 'בכל מקום {e}: בין עשרות ליחידות, וגם לפני הסנטים.',
  },
  {
    id: 'call-que-horas',
    call: 'Com licença, que horas são?', callL1: 'סליחה, מה השעה?',
    reply: 'São duas e meia.', replyL1: 'שתיים וחצי',
    noteL1: 'שעות הן נקבה, ולכן {duas} ולא {dois}. רק אחת, צהריים וחצות הן ביחיד: {é uma hora}.',
  },
  {
    id: 'call-obrigado',
    call: 'Muito obrigada pela ajuda!', callL1: 'תודה רבה על העזרה!',
    reply: 'Imagina!', replyL1: 'שטויות, אין על מה!',
    noteL1: '{obrigada} כי אישה מדברת. {imagina} חמה יותר מ-{de nada}. בפורטוגל עונים {de nada} או {ora essa}.',
  },
  {
    id: 'call-aceita-cafezinho',
    call: 'Aceita um cafezinho?', callL1: 'תרצה קפה?',
    reply: 'Aceito, obrigado!', replyL1: 'אשמח, תודה!',
    noteL1: '{obrigado} לבד, כתשובה להצעה, נשמע ״לא, תודה״. רוצים? קודם {aceito} או {sim, por favor}.',
  },
  {
    id: 'call-a-conta',
    call: 'Moço, a conta, por favor!', callL1: 'סליחה, אפשר חשבון?',
    reply: 'Já trago.', replyL1: 'כבר מביא',
    noteL1: 'למלצר בברזיל קוראים {moço}, ולמלצרית {moça}. בפורטוגל אומרים {se faz favor}.',
  },
  {
    id: 'call-onde-fica',
    call: 'Oi, onde fica o banheiro?', callL1: 'היי, איפה השירותים?',
    reply: 'Fica ali, à direita.', replyL1: 'שם, מימין',
    noteL1: 'מה שלא זז {fica}. בספרדית היה {está}, וכאן זה מסגיר {portunhol}.',
  },
  {
    id: 'call-bora',
    tier: 2,
    call: 'Bora comer? Estou=Tô com fome.', callL1: 'הולכים לאכול? אני רעב',
    reply: 'Bora! Vamos=Vamo comer=comê!', replyL1: 'יאללה! בוא נאכל!',
    noteL1: 'ה-{s} של {vamos} וה-{r} של {comer} נעלמות ברחוב. כותבים אותן תמיד.',
  },
  {
    id: 'call-poxa',
    tier: 2,
    call: 'Vamos ao cinema hoje?', callL1: 'הולכים לסרט היום?',
    reply: 'Poxa, hoje está=tá meio corrido, mas vamos marcar outro dia!', replyL1: 'אוי, היום קצת לחוץ, אבל בוא נקבע ליום אחר!',
    noteL1: 'זה ״לא״ ברזילאי: צער, סיבה כללית והבטחה פתוחה. {não posso} לבד נשמע כמו דלת שנטרקה, ו״יום אחר״ הוא לא תאריך.',
  },
  {
    id: 'call-ajudinha',
    tier: 2,
    call: 'Você=Cê me dá uma ajudinha rapidinho?', callL1: 'תעזור לי רגע קטן?',
    reply: 'Claro, pode falar!', replyL1: 'ברור, דבר!',
    noteL1: 'פעמיים {-inho} במשפט אחד: הבקשה מתכווצת, ואי אפשר לסרב.',
  },
  {
    id: 'call-podia-ajudar-me',
    tier: 3,
    dialect: 'pt_pt',
    call: 'Desculpe, podia ajudar-me?', callL1: 'סליחה, אפשר לעזור לי?',
    reply: 'Claro. Diga, se faz favor.', replyL1: 'בטח. כן, בבקשה',
    noteL1: 'בפורטוגל ה-{me} בא אחרי הפועל: {ajudar-me}. בברזיל לפניו: {pode me ajudar?} להבין חייבים, לומר אפשר כמו בברזיל.',
  },
  {
    id: 'call-queres-um-cafe',
    tier: 3,
    dialect: 'pt_pt',
    call: 'Queres um café?', callL1: 'רוצה קפה? (לחבר, בפורטוגל)',
    reply: 'Quero, obrigado.', replyL1: 'כן, תודה',
    noteL1: 'לחבר אומרים {tu queres}. {você quer} עלול להישמע שם קר, ולזר אומרים {o senhor quer}. ״כן״ הוא חזרה על הפועל: {quero}.',
  },
]

const firstPatterns: readonly PatternSource[] = [
  {
    id: 'numbers-prices',
    frame: '[Vinte] e [dois] reais e [cinquenta]',
    contrastTipL1: '{e} בין עשרות ליחידות, וגם לפני הסנטים. {dois reais} בזכר, {duas pessoas} בנקבה.',
    intro: { chunks: ['São', 'vinte e seis', 'reais', 'e cinquenta.'], slotIndices: [1, 3], meaningL1: 'זה 26,50 ריאל' },
    drills: [
      drill('22 ריאל', '___ reais', ['vinte dois', 'vinte e dois', 'doze'], 'vinte e dois'),
      drill('14 ריאל', '___ reais', ['quarenta', 'quatro', 'quatorze'], 'quatorze'),
      drill('70 ריאל', '___ reais', ['sessenta', 'setenta', 'sete'], 'setenta'),
      drill('12 אירו', '___ euros', ['dois', 'dez', 'doze'], 'doze'),
      drill('2 אנשים (נקבה)', '___ pessoas', ['dois', 'duas', 'doze'], 'duas'),
    ],
    imitations: [
      imitate('São sessenta e dois reais.', 'כמה זה עולה?', ['62', '72']),
      imitate('O café custa quatro euros e vinte.', 'כמה עולה הקפה?', ['14,20', '4,20'], 1),
    ],
  },
  {
    id: 'telling-time',
    frame: '[São / É] X [e] Y',
    contrastTipL1: 'שעות הן נקבה: {uma, duas}. ״בשעה״ הוא {às}, ו״מ... עד״ הוא {das... às}.',
    intro: { chunks: ['São', 'duas', 'e meia.'], slotIndices: [0, 1], meaningL1: 'השעה שתיים וחצי' },
    drills: [
      drill('01:00', '___ uma hora.', ['São', 'É', 'Está'], 'É'),
      drill('02:30', 'São ___ e meia.', ['dois', 'doze', 'duas'], 'duas'),
      drill('בשמונה', 'A festa é ___ oito.', ['as', 'às', 'nas'], 'às'),
      drill('משמונה עד שש', '___ oito ___ seis', ['das', 'às', 'de', 'para'], 'das', 'às'),
      drill('בצהריים', '___ meio-dia', ['à', 'às', 'ao'], 'ao'),
    ],
    imitations: [
      imitate('Trabalho das oito às seis.', 'מתי מתחילים?', ['בשמונה', 'בשש']),
      imitate('O ônibus sai às sete e quinze.', 'מתי האוטובוס?', ['06:15', '07:15'], 1),
    ],
  },
  {
    id: 'phone-number',
    frame: 'Meu telefone é [meia-dois]...',
    contrastTipL1: 'בטלפון שש הוא {meia}, מ״חצי תריסר״, כי {seis} ו-{sete} נשמעים דומה. רק בברזיל, ורק ספרה אחרי ספרה.',
    intro: { chunks: ['Meu telefone é', 'nove, oito,', 'meia, dois.'], slotIndices: [2], meaningL1: 'הטלפון שלי הוא 9-8-6-2' },
    drills: [
      drill('6 במספר טלפון', 'nove, ___, cinco', ['sete', 'meia', 'média'], 'meia'),
      drill('7 במספר טלפון', 'oito, ___, um', ['meia', 'seis', 'sete'], 'sete'),
      drill('שישה ימים (לא טלפון)', '___ dias', ['meia', 'seis', 'meio'], 'seis'),
      drill('שתיים וחצי', 'duas e ___', ['meia', 'seis', 'meio'], 'meia'),
      drill('6 ואז 2 במספר טלפון', '___, ___', ['duas', 'meia', 'sete', 'dois'], 'meia', 'dois'),
    ],
    imitations: [
      imitate('Meu telefone é nove, oito, meia, três.', 'מה הספרה השלישית?', ['6', '7']),
      imitate('Liga pra um, meia, sete, zero.', 'איזה מספר?', ['7-6-1-0', '1-6-7-0'], 1),
    ],
  },
  {
    id: 'do-da-no-na',
    frame: 'Saí [do] X, estou [na] Y',
    contrastTipL1: '{de o} ו-{em o} לא קיימות. {de} נדבקת ל-{do, da}, ו-{em} ל-{no, na}, כמו ש״ב-״ ו״ה-״ נעשות ״בַּ-״.',
    intro: { chunks: ['Saí', 'do carro', 'e estou', 'na praia.'], slotIndices: [1, 3], meaningL1: 'יצאתי מהמכונית ואני בחוף' },
    drills: [
      drill('יצאתי מהמכונית', 'Saí ___ carro.', ['de o', 'do', 'no'], 'do'),
      drill('אני בחוף', 'Estou ___ praia.', ['em a', 'no', 'na'], 'na'),
      drill('אני בעבודה', 'Estou ___ trabalho.', ['do', 'no', 'em o'], 'no'),
      drill('המפתח של הבית', 'a chave ___ casa', ['do', 'de a', 'da'], 'da'),
      drill('אני גר בבניין אחד', 'Moro ___ prédio.', ['num', 'no um', 'numa'], 'num'),
    ],
    imitations: [
      imitate('A chave do carro está na mesa.', 'איפה המפתח?', ['על השולחן', 'במכונית']),
      imitate('O irmão dela mora no Rio.', 'של מי האח?', ['שלו', 'שלה'], 1),
    ],
  },
  {
    id: 'pelo-pela',
    frame: 'Obrigado [pela] ajuda',
    contrastTipL1: '{por} ועוד {o} הם {pelo}. מי שיודע ספרדית שומע ״שיער״, וצריך להתגבר: כאן זה ״דרך ה-״ או ״תודה על ה-״.',
    intro: { chunks: ['Obrigado', 'pela', 'ajuda.'], slotIndices: [1], meaningL1: 'תודה על העזרה' },
    drills: [
      drill('תודה על העזרה', 'Obrigado ___ ajuda.', ['por a', 'pela', 'para'], 'pela'),
      drill('תודה על הקפה', 'Obrigada ___ café.', ['pela', 'por o', 'pelo'], 'pelo'),
      drill('עברתי דרך הפארק', 'Passei ___ parque.', ['pelo', 'pro', 'por el'], 'pelo'),
      drill('הלכתי דרך הרחובות', 'Andei ___ ruas.', ['pelos', 'pelas', 'nas de'], 'pelas'),
      drill('בגלל הגשם', '___ chuva não saí.', ['Pelo', 'Para a', 'Pela'], 'Pela'),
    ],
    imitations: [
      imitate('Obrigada pelo presente!', 'על מה מודים?', ['על המתנה', 'על העזרה']),
      imitate('O ônibus passa pela praia.', 'דרך איפה עוברים?', ['דרך הפארק', 'דרך החוף'], 1),
    ],
  },
  {
    id: 'ao-a-crase',
    frame: 'Vou [ao] parque → Vou [à] praia',
    contrastTipL1: 'בדיקה של שנייה: החליפו במילה בזכר. יצא {ao}? בנקבה כותבים {à}. לפני פועל אין סימן אף פעם: {comecei a estudar}.',
    intro: { chunks: ['Vou', 'à', 'praia.'], slotIndices: [1], meaningL1: 'אני הולך לחוף' },
    drills: [
      drill('אני הולך לפארק', 'Vou ___ parque.', ['à', 'ao', 'no'], 'ao'),
      drill('אני הולך לחוף', 'Vou ___ praia.', ['a', 'ao', 'à'], 'à'),
      drill('התחלתי ללמוד (לפני פועל)', 'Comecei ___ estudar.', ['à', 'a', 'ao'], 'a'),
      drill('אני הולך לחוף בשמונה', 'Vou ___ praia ___ oito.', ['ao', 'à', 'às', 'as'], 'à', 'às'),
      drill('אני הולך לעבודה (בדיבור)', 'Vou ___ trabalho.', ['pra', 'à', 'pro'], 'pro'),
    ],
    imitations: [
      imitate('Vou à praia às oito.', 'מתי הולכים לחוף?', ['בשמונה', 'בשתיים']),
      imitate('Amanhã a Ana vai ao médico.', 'לאן אנה הולכת?', ['לשוק', 'לרופא'], 1),
    ],
  },
  {
    id: 'ser-identity',
    frame: 'X [é / sou / são] Y',
    contrastTipL1: '״אני רופאה״ בעברית הוא משפט שלם. כאן חסר לו פועל: {sou médica}. ובלי {uma}: מקצוע בא לבדו.',
    intro: { chunks: ['Eu', 'sou', 'de Israel.'], slotIndices: [1], meaningL1: 'אני מישראל' },
    drills: [
      drill('אני מישראל', '___ de Israel.', ['Estou', 'Sou', 'Fico'], 'Sou'),
      drill('אחותי רופאה', 'Minha irmã ___ médica.', ['está', 'fica', 'é'], 'é'),
      drill('הם אחים', 'Eles ___ irmãos.', ['estão', 'são', 'ficam'], 'são'),
      drill('המסיבה בשבת', 'A festa ___ no sábado.', ['é', 'está', 'fica'], 'é'),
      drill('אנחנו חברים', '___ amigos.', ['Estamos', 'Nós', 'Somos'], 'Somos'),
    ],
    imitations: [
      imitate('Meu pai é do Rio e minha mãe é daqui.', 'מי מריו?', ['אבא', 'אמא']),
      imitate('A reunião é na segunda-feira.', 'מתי הפגישה?', ['יום ראשון', 'יום שני'], 1),
    ],
  },
  {
    id: 'gostar-de',
    frame: 'Gosto [de / do / da] X',
    contrastTipL1: '{gostar} תמיד עם {de}, והיא נדבקת: {gosto do Rio}. זה לא ״מוצא חן״ של ספרדית: אני הוא שאוהב.',
    intro: { chunks: ['Eu', 'gosto', 'de café.'], slotIndices: [1, 2], meaningL1: 'אני אוהב קפה' },
    drills: [
      drill('אני אוהב קפה', 'Gosto ___ café.', ['o', 'de', 'em'], 'de'),
      drill('היא אוהבת את ריו', 'Ela gosta ___ Rio.', ['do', 'o', 'de o'], 'do'),
      drill('אני אוהב את הבית הזה', 'Eu ___ desta casa.', ['me gusta', 'gosta', 'gosto'], 'gosto'),
      drill('את אוהבת לרקוד?', 'Você gosta ___ dançar?', ['a', 'de', 'para'], 'de'),
      drill('אנחנו אוהבים את החוף', 'A gente gosta ___ praia.', ['a', 'na', 'da'], 'da'),
    ],
    imitations: [
      imitate('Eu gosto muito da sua casa.', 'מה מוצא חן?', ['הבית', 'המכונית']),
      imitate('Ele não gosta de peixe.', 'מה הוא לא אוהב?', ['לחם', 'דג'], 1),
    ],
  },
]

export const patternSources: readonly PatternSource[] = [...firstPatterns, ...advancedPatterns]

/** Greeting, paying and asking the way are of use on the first day. The rest comes by theme. */
export const teachingOrder: readonly string[] = [
  'call-tudo-bem', 'call-obrigado', 'numbers-prices', 'call-quanto-custa', 'ser-identity',
  'do-da-no-na', 'call-onde-fica', 'telling-time', 'call-que-horas', 'gostar-de', 'phone-number',
  'pelo-pela', 'ao-a-crase', 'call-aceita-cafezinho', 'call-a-conta',
  'big-prices', 'ficar-place', 'ser-estar-ficar', 'spoken-to-ta', 'a-gente', 'cade-bora', 'call-bora',
  'por-path', 'para-goal', 'event-or-scene', 'queria-polite', 'call-poxa', 'call-ajudinha',
  'quando-eu-for', 'se-voce-quiser',
  'quando-tudo-der', 'estar-com', 'softened-inho', 'para-nos-fazermos', 'antes-de-chegarem',
  'estou-a-falar', 'tu-queres', 'call-podia-ajudar-me', 'call-queres-um-cafe', 'false-friend-swaps',
]

export const patternIntroPath = (id: string) => `patterns/${id}_intro`
export const patternImitationPath = (id: string, index: number) => `patterns/${id}_eit-${index + 1}`
export const callPath = (id: string) => `patterns/${id}_call`
export const replyPath = (id: string) => `patterns/${id}_reply`
