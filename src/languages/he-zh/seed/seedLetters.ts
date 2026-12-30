import type { ScriptSymbol, ScriptSystem, SymbolRole } from '../../../engine/types'
import { audioUrl, textSlug } from './audioPaths'

/** The clip says the word, so what is spoken comes from the script and not from the pinyin. */
export const letterAudioPath = (script: string) => `letters/${textSlug(script)}`

interface Word {
  /** The pronunciation, or the parts of a character, with what is missing in brackets. */
  marked: string
  script: string
  glossL1: string
  rivals: readonly string[]
}

const VOWEL_TONES = ['āáǎà', 'ēéěè', 'īíǐì', 'ōóǒò', 'ūúǔù', 'ǖǘǚǜ']

/** The same vowel with its other tones. */
const otherTones = (vowel: string) =>
  [...(VOWEL_TONES.find((row) => row.includes(vowel)) ?? '')].filter((mark) => mark !== vowel)

/** @param rivals Separated by spaces. Without them the other three tones of the marked vowel. */
const word = (marked: string, script: string, glossL1: string, rivals?: string): Word => ({
  marked,
  script,
  glossL1,
  rivals: rivals?.split(' ') ?? otherTones(/\[(.+)\]/.exec(marked)![1]!),
})

const role = (soundLabelL1: string, whenL1: string, ...words: [Word, ...Word[]]): SymbolRole => {
  const [first, ...rest] = words.map(({ marked, script, glossL1, rivals }) => ({
    word: marked,
    script,
    glossL1,
    rivals,
    audioUrl: audioUrl(letterAudioPath(script)),
  }))
  return {
    soundLabelL1,
    whenL1,
    exampleWord: first!.word,
    exampleScript: first!.script,
    exampleGlossL1: first!.glossL1,
    rivals: first!.rivals,
    audioUrl: first!.audioUrl,
    moreWords: rest,
  }
}

type SymbolSource = Omit<ScriptSymbol, 'groupId' | 'order'>

const symbol = (
  id: string,
  [glyph, ...others]: readonly [string, ...string[]],
  nameL1: string,
  hebrewContrastL1: string,
  confusableWith: string[],
  roles: SymbolRole[],
): SymbolSource => ({
  id,
  glyph,
  ...(others.length > 0 && { forms: others.map((form) => ({ labelL1: 'באותה משפחה', glyph: form })) }),
  nameL1,
  hebrewContrastL1,
  confusableWith,
  roles,
})

const ALWAYS_L1 = 'תמיד.'

const pinyinTraps = [
  symbol('q', ['q'], '{q}', 'לא ק׳. צ׳ בחיוך: קצה הלשון למטה, אחרי השיניים, ועם נשיפה.', ['j', 'x', 'zh-ch-sh'], [
    role('צ׳ בחיוך, עם נשיפה', 'רק לפני {i} או {ü}.', word('[q]ī', '七', 'שבע', 'j x ch'), word('[q]ián', '钱', 'כסף', 'j x ch'), word('[q]ù', '去', 'ללכת אל', 'j x ch')),
  ]),
  symbol('x', ['x'], '{x}', 'לא קס. שׁ בחיוך, כמעט סְי: הלשון קדימה ונמוכה.', ['zh-ch-sh', 'q', 'j'], [
    role('שׁ בחיוך', 'רק לפני {i} או {ü}.', word('[x]iǎo', '小', 'קטן', 'sh s q'), word('[x]iè', '谢', 'להודות', 'sh s j'), word('[x]ué', '学', 'ללמוד', 'sh s q')),
  ]),
  symbol('j', ['j'], '{j}', 'לא י׳ ולא ז׳. כמו {q}, אבל בלי נשיפה. בשם {北京} היא רכה, לא ״ז׳ינג״.', ['q', 'x', 'zh-ch-sh'], [
    role('ג׳ בחיוך, בלי נשיפה', 'רק לפני {i} או {ü}.', word('[j]iā', '家', 'בית', 'q x zh'), word('[j]iǔ', '九', 'תשע', 'q x zh'), word('běi[j]īng', '北京', 'בייג׳ינג', 'q zh x')),
  ]),
  symbol('zh-ch-sh', ['zh', 'ch', 'sh'], '{zh}, {ch}, {sh}', 'שלושתם עם קצה הלשון מורם לאחור. אין את זה בעברית, ולכן נוטים לומר אותם כמו {j}, {q}, {x}.', ['j', 'q', 'x', 'z-c'], [
    role('{zh}: ג׳, הלשון מאחור', 'בלי נשיפה.', word('[zh]ù', '住', 'לגור', 'j z ch'), word('[zh]ōng', '中', 'אמצע', 'j z ch'), word('[zh]ǐ', '纸', 'נייר', 'z ch sh')),
    role('{ch}: צ׳, הלשון מאחור', 'עם נשיפה.', word('[ch]á', '茶', 'תה', 'c zh q'), word('[ch]ī', '吃', 'לאכול', 'c sh zh'), word('[ch]ē', '车', 'רכב', 'c zh sh')),
    role('{sh}: שׁ, הלשון מאחור', 'שפתיים בלי חיוך.', word('[sh]ū', '书', 'ספר', 's x ch'), word('[sh]ì', '是', 'הוא, היא', 's zh ch'), word('[sh]uǐ', '水', 'מים', 's x ch')),
  ]),
  symbol('r', ['r'], '{r}', 'לא ר׳, לא גרונית ולא מתגלגלת. {sh} עם קול: בין ז׳ ל-{r} אנגלית.', ['zh-ch-sh', 'z-c', 'j'], [
    role('ז׳ רכה, הלשון מאחור', ALWAYS_L1, word('[r]è', '热', 'חם', 'l zh sh'), word('[r]én', '人', 'אדם', 'l sh zh'), word('[r]ì', '日', 'יום', 'l sh zh')),
  ]),
  symbol('z-c', ['z', 'c'], '{z} ו-{c}', '{z} איננה ז׳, ו-{c} איננה ק׳. שתיהן קרובות ל״צ״ של ״ציפור״, ורק {c} עם נשיפה.', ['zh-ch-sh', 'r', 'q'], [
    role('{z}: בין דְז ל״צ״', 'בלי נשיפה.', word('[z]ài', '在', 'נמצא ב־', 'c s zh'), word('[z]ì', '字', 'תו', 'c s zh'), word('[z]uò', '坐', 'לשבת', 'c s zh')),
    role('{c}: ״צ״ עם משב אוויר', 'עם נשיפה.', word('[c]ài', '菜', 'אוכל, מנה', 'z s ch'), word('[c]ān', '餐', 'ארוחה', 'z s ch'), word('[c]óng', '从', 'מ־', 'z s ch')),
  ]),
  symbol('b-p', ['b', 'p'], '{b} מול {p}', 'ההבדל הוא אוויר, לא קול. יד מול הפה: רק {p} מזיזה אוויר. ב׳ עברית מלאה איננה כאן.', ['d-t', 'g-k', 'z-c'], [
    role('{b}: בלי אוויר', 'קרובה לפ׳ רכה.', word('[b]à', '爸', 'אבא', 'p m f'), word('[b]ā', '八', 'שמונה', 'p m d'), word('[b]ēi', '杯', 'כוס', 'p f m')),
    role('{p}: עם משב אוויר', 'חזק יותר מפ׳ עברית.', word('[p]à', '怕', 'לפחד', 'b m f'), word('[p]ǎo', '跑', 'לרוץ', 'b m f'), word('[p]iào', '票', 'כרטיס', 'b m d')),
  ]),
  symbol('d-t', ['d', 't'], '{d} מול {t}', 'כמו {b} ו-{p}: רק {t} עם משב אוויר. {d} איננה ד׳ מלאה.', ['b-p', 'g-k', 'z-c'], [
    role('{d}: בלי אוויר', 'קרובה לט׳ רכה.', word('[d]à', '大', 'גדול', 't b n'), word('[d]uō', '多', 'הרבה', 't g n'), word('[d]iǎn', '点', 'שעה, נקודה', 't j n')),
    role('{t}: עם משב אוויר', 'חזק יותר מט׳ עברית.', word('[t]ā', '他', 'הוא', 'd p k'), word('[t]ài', '太', 'יותר מדי', 'd p k'), word('[t]īng', '听', 'להקשיב', 'd p q')),
  ]),
  symbol('g-k', ['g', 'k'], '{g} מול {k}', 'אותו כלל: רק {k} עם משב אוויר. {g} איננה ג׳ מלאה.', ['b-p', 'd-t', 'j'], [
    role('{g}: בלי אוויר', 'קרובה לק׳ רכה.', word('[g]ǒu', '狗', 'כלב', 'k h d'), word('[g]āo', '高', 'גבוה', 'k h d'), word('[g]uì', '贵', 'יקר', 'k h d')),
    role('{k}: עם משב אוויר', 'חזק יותר מק׳ עברית.', word('[k]àn', '看', 'להסתכל', 'g h t'), word('[k]āi', '开', 'לפתוח', 'g h t'), word('[k]uài', '快', 'מהר', 'g h t')),
  ]),
  symbol('u-umlaut', ['ü', 'u'], '{ü}', 'אמרו ״אִי״, ועכשיו עגלו רק את השפתיים. אחרי {j, q, x, y} כותבים סתם {u}, אבל זו {ü}.', ['iu', 'ui', 'un'], [
    role('אִי בשפתיים עגולות', 'עם נקודות רק אחרי {n} ו-{l}.', word('n[ǚ]', '女', 'אישה', 'ǔ iǔ ǐ'), word('l[ǜ]', '绿', 'ירוק', 'ù iù ì')),
    role('אותו צליל, בלי הנקודות', 'אחרי {j}, {q}, {x} או {y}.', word('q[ù]', '去', 'ללכת אל', 'ì iù ié'), word('y[ú]', '鱼', 'דג', 'óu í uán'), word('y[ǔ]', '雨', 'גשם', 'ǒu ǐ uǎn')),
  ]),
  symbol('iu', ['iu'], '{iu}', 'כתיב מקוצר של {iou}. יש ״אוֹ״ באמצע שלא כתובה: {六} היא ״לְיוֹאוּ״, לא ״לְיוּ״.', ['u-umlaut', 'ui', 'un'], [
    role('יוֹאוּ', 'ה-{o} נשמעת, ולא נכתבת.', word('l[iù]', '六', 'שש', 'ù ǜ iào'), word('j[iǔ]', '九', 'תשע', 'ǔ iǎo ǐ'), word('n[iú]', '牛', 'פרה', 'ú iáo í')),
  ]),
  symbol('ui', ['ui'], '{ui}', 'כתיב מקוצר של {uei}. {水} היא ״שְׁווֵיי״, לא ״שׁוּאִי״.', ['iu', 'un', 'u-umlaut'], [
    role('ווֵיי', 'ה-{e} נשמעת, ולא נכתבת.', word('sh[uǐ]', '水', 'מים', 'ǔ uǎi ǒu'), word('d[uì]', '对', 'נכון', 'ù uò òu'), word('h[uì]', '会', 'יודע', 'ù uài uò')),
  ]),
  symbol('un', ['un'], '{un}', 'כתיב מקוצר של {uen}. יש ״אֶ״ קצרה באמצע: {春} היא ״צ׳וּאֶן״.', ['ui', 'iu', 'u-umlaut'], [
    role('וּאֶן', 'ה-{e} נשמעת, ולא נכתבת.', word('ch[ūn]', '春', 'אביב', 'ōng uān uāng'), word('k[ùn]', '困', 'ישנוני', 'òng uàn àn'), word('zh[ǔn]', '准', 'מדויק', 'ǒng uǎn uǎng')),
  ]),
]

const tones = [
  symbol('tone-1', ['ˉ'], 'טון 1: גבוה וישר', 'שירו צליל אחד גבוה, והחזיקו. הקול הישראלי נוטה לרדת בסוף, וכאן אסור.', ['tone-2', 'tone-4', 'tone-0'], [
    role('גבוה, 55', 'נשאר למעלה עד הסוף.', word('m[ā]', '妈', 'אימא'), word('t[ā]ng', '汤', 'מרק'), word('sh[ū]', '书', 'ספר')),
  ]),
  symbol('tone-2', ['ˊ'], 'טון 2: עולה', 'כמו ״מה?״ מופתע. מתחילים באמצע, ועולים מיד.', ['tone-3', 'tone-1', 'tone-4'], [
    role('עולה, 35', 'העלייה מתחילה מיד.', word('m[á]', '麻', 'קנבוס'), word('t[á]ng', '糖', 'סוכר'), word('ch[á]', '茶', 'תה')),
  ]),
  symbol('tone-3', ['ˇ'], 'טון 3: הטון הנמוך', 'לא רכבת הרים! בספרים מציירים ירידה ועלייה, אבל בדיבור הוא פשוט נמוך, ונשאר שם. לפעמים הקול חורק.', ['tone-2', 'tone-4', 'tone-0'], [
    role('נמוך, 21', 'כמעט תמיד: לפני כל טון אחר, ולרוב גם בסוף.', word('m[ǎ]', '马', 'סוס'), word('h[ǎ]o', '好', 'טוב'), word('m[ǎ]i', '买', 'לקנות')),
  ]),
  symbol('tone-4', ['ˋ'], 'טון 4: נופל', 'קצר וחד, כמו ״די!״. זה לא כעס, זו פשוט המילה.', ['tone-3', 'tone-1', 'tone-2'], [
    role('נופל, 51', 'מלמעלה עד למטה.', word('m[à]', '骂', 'לקלל'), word('m[à]i', '卖', 'למכור'), word('r[è]', '热', 'חם')),
  ]),
  symbol('tone-0', ['·'], 'טון ניטרלי', 'הברה קלה וקצרה, בלי טון משלה. דומה לתנועה חטופה בעברית.', ['tone-1', 'tone-4', 'tone-3'], [
    role('קל וקצר', 'אף פעם לא בהברה ראשונה.', word('mām[a]', '妈妈', 'אימא', 'ā á à'), word('bàb[a]', '爸爸', 'אבא', 'ā á à'), word('xièxi[e]', '谢谢', 'תודה', 'ē é è')),
  ]),
  symbol('sandhi-33', ['ˇ+ˇ'], 'חוק 1: שני טון 3', 'שני נמוכים ברצף קשה לומר, אז הראשון עולה. הכתיב נשאר {nǐ hǎo}, והפה אומר {ní hǎo}.', ['tone-2', 'tone-3', 'sandhi-bu', 'sandhi-yi'], [
    role('הראשון נעשה טון 2', 'כשטון 3 בא לפני טון 3.', word('n[í] hǎo', '你好', 'שלום'), word('shu[í]guǒ', '水果', 'פירות'), word('k[é]yǐ', '可以', 'אפשר')),
  ]),
  symbol('sandhi-bu', ['不'], 'חוק 2: {不}', 'המילה ״לא״ משנה טון לפי מה שבא אחריה, והתו נשאר אותו תו.', ['sandhi-yi', 'sandhi-33', 'tone-4', 'tone-2'], [
    role('{bú}, עולה', 'לפני טון 4.', word('b[ú] shì', '不是', 'לא (זה לא)'), word('b[ú]cuò', '不错', 'לא רע')),
    role('{bù}, נופל', 'לפני כל טון אחר.', word('b[ù] máng', '不忙', 'לא עסוק'), word('b[ù] hǎo', '不好', 'לא טוב')),
  ]),
  symbol('sandhi-yi', ['一'], 'חוק 3: {一}', 'אותה ״אחת״ בשלושה טונים. זה נשמע הרבה, אבל לומדים אותם בתוך צירופים: {一个}, {一天}.', ['sandhi-bu', 'sandhi-33', 'tone-1', 'tone-4'], [
    role('{yī}, ישר', 'לבד, בספירה ובתאריך.', word('xīngqīy[ī]', '星期一', 'יום שני'), word('dì-y[ī]', '第一', 'ראשון')),
    role('{yí}, עולה', 'לפני טון 4, וגם לפני {个}.', word('y[í] gè', '一个', 'אחד'), word('y[í]yàng', '一样', 'אותו דבר')),
    role('{yì}, נופל', 'לפני טון 1, 2 או 3.', word('y[ì] tiān', '一天', 'יום אחד'), word('y[ì]qǐ', '一起', 'ביחד')),
  ]),
]

const radical = (
  id: string,
  glyph: string,
  nameL1: string,
  contrastL1: string,
  confusableWith: string[],
  words: [Word, ...Word[]],
) => symbol(id, [glyph], nameL1, contrastL1, confusableWith, [role(nameL1, 'רומז על המשמעות, לא על הצליל.', ...words)])

const radicals = [
  radical('water', '氵', 'מים', 'כמו שורש עברי: רואים אותו, ויודעים בערך במה מדובר. שלוש טיפות.', ['speech', 'heart', 'metal'],
    [word('[氵] + 可', '河', 'נהר', '讠 亻 口'), word('[氵] + 先', '洗', 'לשטוף', '忄 钅 讠'), word('[氵] + 每', '海', 'ים', '忄 木 讠')]),
  radical('heart', '忄', 'לב, רגש', 'הלב {心} שנדחק הצידה. למטה הוא נשאר שלם: {想}.', ['water', 'hand', 'speech'],
    [word('[忄] + 亡', '忙', 'עסוק', '氵 讠 扌'), word('[忄] + 白', '怕', 'לפחד', '扌 氵 木'), word('[忄] + 曼', '慢', 'לאט', '氵 饣 扌')]),
  radical('speech', '讠', 'דיבור', 'כל מה שיוצא מהפה כמילים: לדבר, לבקש, להודות.', ['water', 'mouth', 'food'],
    [word('[讠] + 兑', '说', 'לדבר', '氵 口 饣'), word('[讠] + 舌', '话', 'דיבור', '氵 口 扌'), word('[讠] + 射', '谢', 'להודות', '口 忄 饣')]),
  radical('mouth', '口', 'פה', 'ריבוע פתוח. גם אכילה וגם קול.', ['sun', 'speech', 'food'],
    [word('[口] + 乞', '吃', 'לאכול', '日 讠 饣'), word('[口] + 曷', '喝', 'לשתות', '氵 日 讠'), word('[口] + 斤', '听', 'להקשיב', '讠 日 亻')]),
  radical('person', '亻', 'אדם', 'האדם {人} שעומד בצד. {他}, הוא, לעומת {她}, היא.', ['heart', 'woman', 'hand'],
    [word('[亻] + 也', '他', 'הוא', '女 扌 氵'), word('[亻] + 尔', '你', 'אתה', '女 讠 忄'), word('[亻] + 主', '住', 'לגור', '氵 木 忄')]),
  radical('hand', '扌', 'יד', 'כל מה שעושים בידיים.', ['wood', 'heart', 'metal'],
    [word('[扌] + 丁', '打', 'להכות, להתקשר', '木 钅 亻'), word('[扌] + 戈', '找', 'לחפש', '木 钅 讠'), word('[扌] + 巴', '把', 'לתפוס', '木 口 氵')]),
  radical('woman', '女', 'אישה', 'קרובות משפחה, וגם ״טוב״ {好}: אישה וילד.', ['person', 'mouth', 'heart'],
    [word('[女] + 马', '妈', 'אימא', '口 亻 忄'), word('[女] + 子', '好', 'טוב', '亻 口 木'), word('[女] + 也', '她', 'היא', '亻 扌 氵')]),
  radical('sun', '日', 'שמש, זמן', 'השמש היא השעון: מילים של זמן ושל אור.', ['mouth', 'wood', 'food'],
    [word('[日] + 寸', '时', 'זמן', '口 讠 木'), word('[日] + 乍', '昨', 'אתמול', '口 亻 木'), word('[日] + 月', '明', 'בהיר', '口 女 氵')]),
  radical('wood', '木', 'עץ', 'צמחים, ומה שעשו פעם מעץ.', ['hand', 'sun', 'metal'],
    [word('[木] + 不', '杯', 'כוס', '扌 口 钅'), word('[木] + 几', '机', 'מכונה', '扌 钅 饣'), word('[木] + 对', '树', 'עץ', '扌 日 氵')]),
  radical('walk', '辶', 'הליכה, דרך', 'מקיף מלמטה, כמו שביל. קרוב, רחוק ולאן.', ['person', 'hand', 'speech'],
    [word('[辶] + 元', '远', 'רחוק', '亻 扌 讠'), word('[辶] + 斤', '近', 'קרוב', '口 扌 日'), word('[辶] + 文', '这', 'זה', '讠 忄 口')]),
  radical('metal', '钅', 'מתכת', 'מטבעות, רכבות וכלים.', ['food', 'hand', 'wood'],
    [word('[钅] + 戋', '钱', 'כסף', '饣 扌 氵'), word('[钅] + 失', '铁', 'ברזל', '饣 木 扌'), word('[钅] + 中', '钟', 'שעון', '饣 氵 忄')]),
  radical('food', '饣', 'אוכל', 'דומה מאוד למתכת. לאוכל אין קו באמצע.', ['metal', 'speech', 'mouth'],
    [word('[饣] + 反', '饭', 'ארוחה, אורז', '钅 讠 扌'), word('[饣] + 官', '馆', 'מסעדה, בית', '钅 讠 亻'), word('[饣] + 欠', '饮', 'לשתות (בכתב)', '钅 口 氵')]),
]

const families = [
  symbol('qing', ['青', '清', '情', '晴', '请', '猜'], 'משפחת {青}', 'צד אחד נותן צליל, צד שני משמעות. כמו משקל ושורש. אחד מהמשפחה יצא דופן: {猜} נשמע אחרת.', ['ma', 'bao', 'ren-ru'], [
    role('{qing}, והרדיקל מבדיל', 'ברוב המשפחה הצליל נשאר, ורק הטון זז.', word('[氵] + 青', '清', 'צלול', '忄 日 讠'), word('[讠] + 青', '请', 'בבקשה', '氵 日 忄'), word('[日] + 青', '晴', 'בהיר, שמשי', '忄 氵 讠'), word('[忄] + 青', '情', 'רגש', '氵 讠 日')),
    role('{cāi}, יוצא הדופן', 'הצליל השתנה עם השנים. את אלה פשוט זוכרים.', word('[犭] + 青', '猜', 'לנחש', '氵 讠 忄')),
  ]),
  symbol('ma', ['马', '妈', '吗', '骂', '码'], 'משפחת {马}', 'סוס שנותן רק צליל. בלי הרדיקל לא תדעו אם זו אימא או שאלה.', ['qing', 'bao', 'mai'], [
    role('{ma}, והרדיקל מבדיל', 'הצליל תמיד {ma}. הטון משתנה.', word('[女] + 马', '妈', 'אימא', '口 石 亻'), word('[口] + 马', '吗', 'מילת שאלה', '女 石 讠'), word('[石] + 马', '码', 'קוד', '口 女 日'), word('[口口] + 马', '骂', 'לקלל', '女 石 口')),
  ]),
  symbol('bao', ['包', '抱', '饱', '跑'], 'משפחת {包}', 'חבילה עטופה. {跑} שינתה את תחילת הצליל ל-{p}, אבל הסוף נשאר.', ['qing', 'ma', 'da-tai'], [
    role('{bao} או {pao}, והרדיקל מבדיל', 'הסוף {ao} נשאר בכולם.', word('[扌] + 包', '抱', 'לחבק', '饣 足 氵'), word('[饣] + 包', '饱', 'שבע', '扌 足 钅'), word('[足] + 包', '跑', 'לרוץ', '扌 饣 口')),
  ]),
  symbol('ren-ru', ['人', '入'], '{人} מול {入}', 'כמו ד׳ ור׳: פרט אחד. מי שבולט למעלה: ב-{人} הקו השמאלי, ב-{入} הימני.', ['da-tai', 'wei-mo', 'mai'], [
    role('{人}: אדם', 'שתי רגליים, הקו השמאלי ארוך.', word('一个[人]', '一个人', 'אדם אחד', '入 八 大')),
    role('{入}: להיכנס', 'הקו הימני מכסה מלמעלה.', word('[入]口', '入口', 'כניסה', '人 八 大')),
  ]),
  symbol('wei-mo', ['未', '末'], '{未} מול {末}', 'השוו בין שני הקווים: ב-{末} העליון ארוך, ב-{未} התחתון.', ['ren-ru', 'mai', 'da-tai'], [
    role('{末}: סוף', 'הקו העליון ארוך, כמו צמרת.', word('周[末]', '周末', 'סוף שבוע', '未 木 本')),
    role('{未}: עוד לא', 'הקו העליון קצר: העץ עוד לא גדל.', word('[未]来', '未来', 'עתיד', '末 木 本')),
  ]),
  symbol('mai', ['买', '卖'], '{买} מול {卖}', 'למכור הוא לקנות עם כובע {十}. גם הטון הפוך: נמוך מול נופל.', ['ren-ru', 'wei-mo', 'da-tai'], [
    role('{买}: לקנות', 'בלי כובע, טון 3.', word('[买]东西', '买东西', 'לקנות דברים', '卖 头 实')),
    role('{卖}: למכור', 'עם כובע, טון 4.', word('[卖]水果', '卖水果', 'למכור פירות', '买 头 实')),
  ]),
  symbol('da-tai', ['大', '太'], '{大} מול {太}', 'נקודה אחת הופכת ״גדול״ ל״יותר מדי״.', ['ren-ru', 'mai', 'wei-mo'], [
    role('{大}: גדול', 'אדם שפורש ידיים.', word('很[大]', '很大', 'גדול', '太 天 人')),
    role('{太}: יותר מדי', 'אותו אדם, עם נקודה.', word('[太]贵了', '太贵了', 'יקר מדי', '大 天 犬')),
  ]),
]

const groups = [
  {
    id: 'pinyin-traps',
    titleL1: 'מלכודות פין־יין',
    descriptionL1: 'אותיות מוכרות עם צליל אחר, הבדלים של אוויר, ותנועות שלא נכתבות.',
    symbolNounL1: 'הצליל',
    symbols: pinyinTraps,
  },
  {
    id: 'tones',
    titleL1: '4 הטונים, הקל, וחוקי {Sandhi}',
    descriptionL1: 'חמישה גבהים, ומה קורה כשהם נפגשים.',
    symbolNounL1: 'הטון',
    symbols: tones,
  },
  {
    id: 'radicals',
    titleL1: '12 רדיקלים של משמעות',
    descriptionL1: 'החלק שמספר במה מדובר. לא מציירים, מזהים.',
    symbolNounL1: 'הרדיקל',
    isBasic: true,
    symbols: radicals,
  },
  {
    id: 'families',
    titleL1: 'משפחות של צליל, וצמדים מבלבלים',
    descriptionL1: 'חלק אחד לצליל, חלק אחד למשמעות. ואיפה קו אחד משנה הכול.',
    symbolNounL1: 'התו',
    symbols: families,
  },
]

export const seedScriptSystem: ScriptSystem = {
  copyL1: {
    tabL1: 'סימנים',
    titleL1: 'צלילים ורכיבים',
    introL1: 'לא משננים סדר של קווים. לומדים איך סינית בנויה: צליל, טון, ורכיבים שחוזרים באלפי תווים.',
    practiceL1: 'תרגול סימנים',
    backL1: 'חזרה לסימנים',
    missingL1: 'את התו החסר',
    spellingL1: 'הקשיבו והשלימו את התו החסר',
    spellingTitleL1: 'השלמת תווים',
  },
  groups: groups.map(({ symbols: _, ...group }, i) => ({ ...group, order: i + 1 })),
  symbols: groups
    .flatMap(({ id: groupId, symbols }) => symbols.map((source) => ({ ...source, groupId })))
    .map((source, index) => ({ ...source, order: index + 1 })),
  basicCardIds: ['components'],
}

/** Every word that needs a clip, once. */
export const letterAudioWords: readonly string[] = [
  ...new Map(
    seedScriptSystem.symbols
      .flatMap(({ roles }) =>
        roles.flatMap(({ exampleScript, moreWords = [] }) => [
          exampleScript!,
          ...moreWords.map(({ script }) => script!),
        ]),
      )
      .map((script) => [letterAudioPath(script), script]),
  ).values(),
]
