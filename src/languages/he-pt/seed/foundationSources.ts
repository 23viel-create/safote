import type { Dialect } from '../sounds'
import { textSlug } from './audioPaths'
import { type FoundationSource, build, hear, said } from './foundationSourceTypes'
import { sentenceCards } from './foundationSourcesSentences'

const soundCards: readonly FoundationSource[] = [
  {
    id: 'two-countries',
    trackId: 'letters_sounds',
    targetTrackLevel: 1,
    titleL1: 'מדברים כמו בברזיל, מבינים גם בפורטוגל',
    summaryL1: 'הפה לומד מבטא אחד. האוזן לומדת שניים.',
    relatedTags: [
      'sound:region-vowels', 'sound:region-ti-di', 'sound:region-s', 'sound:region-gerund', 'trap:br_pt',
      'pattern:estou-a-falar', 'pattern:tu-queres', 'pattern:call-podia-ajudar-me', 'pattern:call-queres-um-cafe',
    ],
    explanationBlocks: [
      {
        ruleL1: 'ברזילאית היא נקודת הפתיחה: התנועות מלאות, ויש פי עשרים דוברים. בפורטוגל גדלו על טלנובלות מברזיל, ולכן מבינים אתכם בלי מאמץ.',
        examples: [said('bom [dia], gen[te]', 'בוקר טוב לכולם'), said('p[e]qu[e]no', 'קטן'), said('doi[s] pap[éis]', 'שני ניירות')],
      },
      {
        ruleL1: 'בכיוון ההפוך זה קשה: פורטוגל בולעת תנועות חלשות, אומרת {s} בסוף כמו שׁ׳, ולא מרככת {t} ו-{d}. לכן יש כאן גם קולות משם, וכל אחד מסומן.',
        examples: [said('bom [dia], gen[te]', 'בוקר טוב לכולם', 'pt_pt'), said('p[e]qu[e]no', 'קטן', 'pt_pt'), said('doi[s] pap[éis]', 'שני ניירות', 'pt_pt')],
      },
      {
        ruleL1: 'גם מילים: {ônibus} הוא {autocarro}, {celular} הוא {telemóvel}, {banheiro} הוא {casa de banho}. ובמקום {estou falando} אומרים {estou a falar}.',
        examples: [said('Estou [falando].', 'אני מדבר'), said('Estou [a falar].', 'אני מדבר', 'pt_pt'), said('o [telemóvel]', 'הטלפון הנייד', 'pt_pt')],
      },
    ],
    hebrewContrastL1: 'זה כמו לשמוע ח׳ ו-ע׳ תימניות: אתם מבינים, ולא מתחילים לדבר כך. הבנה דורשת רק חשיפה, לא חיקוי.',
    drills: [
      build('בליסבון אמרו {casa de banho}. איך תשאלו בברזיל?', 'Onde fica o ___?', ['banho', 'banheiro', 'bairro'], 'banheiro'),
      build('בליסבון אמרו {autocarro}. מה זה בברזיל?', 'o ___', ['ônibus', 'carro', 'trem'], 'ônibus'),
      build('שמעתם {estou a trabalhar}. איך תגידו אתם?', 'Estou ___', ['trabalhar', 'a trabalhando', 'trabalhando'], 'trabalhando'),
      hear('três dias', ['três dias', 'trinta dias'], 'pt_pt'),
      hear('pessoa', ['passo', 'pessoa'], 'pt_pt'),
    ],
  },
  {
    id: 'nasal-vowels',
    trackId: 'letters_sounds',
    targetTrackLevel: 2,
    titleL1: 'האף: חמש תנועות בלי שום נ׳',
    summaryL1: 'אצבע על גשר האף. רוטט? נכון. השפתיים או הלשון נסגרו? עוד פעם.',
    relatedTags: ['sound:nasal-pao', 'sound:nasal-la', 'sound:nasal-canto', 'sound:nasal-falam', 'sound:nasal-som'],
    explanationBlocks: [
      {
        ruleL1: 'שימו אצבע על גשר האף ואמרו {lá}. שקט. עכשיו {lã}: האף רוטט, והלשון לא זזה. האוויר יוצא משני מקומות יחד.',
        examples: [said('l[á]', 'שם'), said('l[ã]', 'צמר'), said('maç[ã]', 'תפוח')],
      },
      {
        ruleL1: '{m} ו-{n} אחרי תנועה הן לא עיצור אלא הוראה: ״דרך האף״. {bom} נגמרת בפה פתוח. עצרו לפני שהשפתיים נפגשות.',
        examples: [said('b[om]', 'טוב'), said('s[im]', 'כן'), said('c[an]to', 'אני שר')],
      },
      {
        ruleL1: 'שתי תנועות יחד באף: {ão}, {ãe}, {ões}, {em}. {ão} היא אַ שגולשת לאוּ, ולא ״אוֹן״ כמו בספרדית: {coração}, ולא {corazón}.',
        examples: [said('p[ão]', 'לחם'), said('m[ãe]', 'אמא'), said('avi[ões]', 'מטוסים'), said('tamb[ém]', 'גם')],
      },
      {
        ruleL1: 'בלי האף המשפט משתנה. {fala} הוא מדבר, {falam} הם מדברים. {pau} הוא מקל, וברחוב גם מילה גסה. במאפייה שווה לדייק.',
        examples: [said('fal[a]', 'הוא מדבר'), said('fal[am]', 'הם מדברים'), said('p[au]', 'מקל')],
      },
    ],
    hebrewContrastL1: 'בעברית מ׳ ונ׳ תמיד נסגרות: ״חם״, ״לבן״. ההרגל הזה חזק, ולכן כדאי להגזים בהתחלה: פה פתוח עד סוף המילה.',
    drills: [
      hear('pão', ['pau', 'pão']),
      hear('lã', ['lá', 'lã']),
      hear('falam', ['falam', 'fala']),
      build('לב', 'coraç___', ['on', 'ão', 'am'], 'ão'),
      build('הם גרים', 'mor___', ['a', 'ão', 'am'], 'am'),
    ],
  },
  {
    id: 'open-and-closed',
    trackId: 'letters_sounds',
    targetTrackLevel: 3,
    titleL1: 'סבא או סבתא: תנועות פתוחות, ועיצורי מפתח',
    summaryL1: '{é} ו-{ó} עם לסת למטה, {ê} ו-{ô} כמעט סגורות. והח׳ שלכם שווה זהב.',
    relatedTags: ['sound:open-avo', 'sound:open-pode', 'sound:open-sede', 'sound:open-novo', 'sound:r-caro', 'trap:sound_spelling'],
    explanationBlocks: [
      {
        ruleL1: 'הסימן אומר כמה לפתוח. {avó}, סבתא: לסת למטה. {avô}, סבא: שפתיים עגולות. {pode} יכול, {pôde} היה יכול.',
        examples: [said('av[ó]', 'סבתא'), said('av[ô]', 'סבא'), said('p[o]de', 'יכול'), said('p[ô]de', 'היה יכול')],
      },
      {
        ruleL1: 'בלי סימן, הנטייה היא: זכר יחיד סגור, וכל השאר פתוחים. לכן ב-{novo} וב-{novos} משתנה גם התנועה, לא רק הסוף.',
        examples: [said('n[o]vo', 'חדש'), said('n[o]va', 'חדשה'), said('n[o]vos', 'חדשים')],
      },
      {
        ruleL1: '{rr}, ו-{r} בתחילת מילה, הן ח׳. {r} אחת בין תנועות היא הקשה של הלשון. {carro} מכונית, {caro} יקר.',
        examples: [said('ca[rr]o', 'מכונית'), said('ca[r]o', 'יקר'), said('[r]ua', 'רחוב')],
      },
      {
        ruleL1: 'לפני אִי, {t} היא צ׳ ו-{d} היא דְז׳, גם כשכתוב {e}. {l} בסוף היא {w}. {lh} לְי, {nh} נְי, ו-{ch} תמיד שׁ׳.',
        examples: [said('noi[t]e', 'לילה'), said('Brasi[l]', 'ברזיל'), said('fi[lh]o', 'בן'), said('[ch]ave', 'מפתח')],
      },
    ],
    hebrewContrastL1: 'בעברית יש אֶ אחת ואוֹ אחת, באמצע. לכן האוזן מאחדת את {avó} ו-{avô}. מתחילים מהלסת, לא מהאוזן: הרגישו אותה יורדת.',
    drills: [
      hear('avó', ['avó', 'avô']),
      hear('carro', ['caro', 'carro']),
      hear('nova', ['novo', 'nova']),
      build('סבא', 'av___', ['ó', 'ô', 'o'], 'ô'),
      build('בן: הצליל לְי', 'fi___o', ['ll', 'nh', 'lh'], 'lh'),
    ],
  },
  {
    id: 'four-sounds-of-x',
    trackId: 'letters_sounds',
    targetTrackLevel: 4,
    titleL1: 'ארבעת הצלילים של {x}',
    summaryL1: 'שׁ׳ כברירת מחדל, ז׳ אחרי {e} בהתחלה, ס׳ לפני עיצור. ושלוש מילים לזכור.',
    relatedTags: ['sound:x-exame', 'sound:push-pull'],
    explanationBlocks: [
      {
        ruleL1: 'בלי מידע אחר, {x} היא שׁ׳: {peixe}, {caixa}, {xícara}. וגם {puxar}, שנשמע כמו {push} ופירושו למשוך.',
        examples: [said('pei[x]e', 'דג'), said('cai[x]a', 'קופסה'), said('pu[x]ar', 'למשוך')],
      },
      {
        ruleL1: 'מילה שמתחילה ב-{ex}? לפני תנועה ז׳, לפני עיצור ס׳.',
        examples: [said('e[x]ame', 'בדיקה'), said('e[x]emplo', 'דוגמה'), said('e[xc]elente', 'מצוין'), said('te[x]to', 'טקסט')],
      },
      {
        ruleL1: 'שלוש מילות לב, שאין להן כלל והן בכל שיחה: {próximo} הבא, {máximo} מקסימום, {trouxe} הביא. כולן ס׳.',
        examples: [said('pró[x]imo', 'הבא'), said('má[x]imo', 'מקסימום'), said('trou[x]e', 'הביא')],
      },
      {
        ruleL1: 'מילה בין-לאומית? קס, כמו באנגלית.',
        examples: [said('tá[x]i', 'מונית'), said('fi[x]o', 'קבוע'), said('comple[x]o', 'מורכב')],
      },
    ],
    hebrewContrastL1: 'גם ב׳ היא פעם ב׳ ופעם ו׳, ואף אחד לא חושב על זה. אחרי עשרים מילים גם {x} נקראת לבד, כי קוראים מילה ולא אות.',
    drills: [
      hear('exame', ['exame', 'enxame']),
      hear('puxar', ['puxar', 'buscar']),
      build('איזו מילה נקראת עם שׁ׳?', '___', ['exame', 'peixe', 'táxi'], 'peixe'),
      build('איזו מילה נקראת עם קס?', '___', ['próximo', 'caixa', 'fixo'], 'fixo'),
      build('איזו מילה נקראת עם ס׳?', '___', ['próximo', 'exemplo', 'puxar'], 'próximo'),
    ],
  },
]

/** The 13 cards in teaching order: sound and reading first, then sentences. */
export const foundationSources: readonly FoundationSource[] = [...soundCards, ...sentenceCards]

/** Without the brackets around what matters and the arcs between words. */
export const withoutMarks = (text: string) => text.replace(/[[\]]/g, '').replaceAll('‿', ' ')

/** The same word can be said in both countries, so the country is part of the name. */
export const foundationAudioPath = (target: string, dialect: Dialect = 'pt_br') =>
  `foundations/${textSlug(withoutMarks(target))}${dialect === 'pt_pt' ? '_pt' : ''}`

/** Every word and sentence that needs a clip, once. */
export const foundationAudioTexts: readonly { text: string; dialect?: Dialect }[] = [
  ...new Map(
    foundationSources
      .flatMap(({ explanationBlocks, drills }) => [
        ...explanationBlocks.flatMap(({ examples }) =>
          examples.map(({ target, dialect }) => ({ text: withoutMarks(target), dialect })),
        ),
        ...drills.flatMap((drill) =>
          drill.type === 'sound_pick' ? [{ text: drill.word, dialect: drill.dialect }] : [],
        ),
      ])
      .map((item) => [foundationAudioPath(item.text, item.dialect), item]),
  ).values(),
]
