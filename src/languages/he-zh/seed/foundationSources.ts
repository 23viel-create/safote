import { textSlug } from './audioPaths'
import { type FoundationSource, build, example, hear } from './foundationSourceTypes'
import { sentenceCards } from './foundationSourcesSentences'

const soundCards: readonly FoundationSource[] = [
  {
    id: 'four-tones',
    trackId: 'letters_sounds',
    targetTrackLevel: 1,
    titleL1: 'ארבעה טונים, ולמה טון 3 הוא הנמוך',
    summaryL1: 'גבוה, עולה, נמוך, נופל. טון 3 הוא לא רכבת הרים.',
    relatedTags: ['sound:tone-1-4', 'sound:tone-2-3', 'sound:tone-1-2', 'sound:tone-3-4', 'sound:tone-1-2-tang'],
    explanationBlocks: [
      {
        ruleL1: 'הטון הוא חלק מהמילה, כמו תנועה בעברית. ״סֵפֶר״ ו״סַפָּר״ כתובים אותו דבר, ואף אחד לא מתבלבל ביניהם בשמיעה.',
        examples: [example('妈', 'אימא: גבוה וישר'), example('麻', 'קנבוס: עולה'), example('马', 'סוס: נמוך'), example('骂', 'לקלל: נופל')],
      },
      {
        ruleL1: 'בספרים טון 3 מצויר כירידה ועלייה. בדיבור הוא כמעט תמיד רק נמוך (21), ונשאר למטה. אם תעלו בסוף, ישמעו טון 2.',
        examples: [example('[买] 书', 'לקנות ספר: נמוך, ואז גבוה'), example('[好] 看', 'יפה: נמוך, ואז נופל'), example('[美] 国', 'ארצות הברית: נמוך, ואז עולה')],
      },
      {
        ruleL1: 'הברה בלי טון היא קצרה וקלה, ולא מתאמצים בה.',
        examples: [example('妈 [妈]', 'אימא'), example('桌 [子]', 'שולחן')],
      },
    ],
    hebrewContrastL1: 'בעברית הגובה שייך למשפט: שאלה עולה, קביעה יורדת. כאן הוא שייך להברה. צריך להעביר אותו מהמשפט אל תוך המילה.',
    drills: [
      hear('买', ['买', '卖'], 'לקנות או למכור?'),
      hear('麻', ['马', '麻'], 'טון 2 או טון 3?'),
      hear('妈', ['妈', '骂'], 'ישר או נופל?'),
      hear('糖', ['汤', '糖'], 'מרק או סוכר?'),
      build('איך נשמע טון 3 לפני טון 1, ב-{老师}?', '___ shī', ['láo', 'lǎo', 'lào'], 'lǎo'),
    ],
  },
  {
    id: 'tone-pairs',
    trackId: 'letters_sounds',
    targetTrackLevel: 2,
    titleL1: '20 זוגות טונים וארבעה חוקי {Sandhi}',
    summaryL1: 'רוב המילים הן שתי הברות. לומדים את המנגינה של הזוג, לא שני טונים.',
    relatedTags: [
      'sound:tones-41-33', 'sound:tones-31-32', 'sound:tones-33-23', 'sound:tones-23-31', 'sound:tones-14-24',
      'trap:tone_pair', 'trap:sandhi', 'pattern:sandhi-chunks',
    ],
    explanationBlocks: [
      {
        ruleL1: 'יש 20 זוגות. לכל אחד מילה אחת שזוכרים, וכל מילה חדשה נשמעת כמוה.',
        examples: [example('今天', '1+1: היום'), example('中国', '1+2: סין'), example('工作', '1+4: עבודה'), example('学校', '2+4: בית ספר'), example('老师', '3+1: מורה'), example('电影', '4+3: סרט')],
      },
      {
        ruleL1: 'שני טון 3 ברצף: הראשון עולה. לכן {水果} נשמע בדיוק במנגינה של {牛奶}.',
        examples: [example('[水] 果', 'פירות'), example('[你] 好', 'שלום'), example('[可] 以', 'אפשר')],
      },
      {
        ruleL1: '{不} לפני טון 4 עולה: {bú shì}. {一} לפני טון 4 עולה: {yí gè}. לפני שאר הטונים {一} נופלת: {yì tiān}.',
        examples: [example('[不] 是', 'לא'), example('[不] 忙', 'לא עסוק'), example('[一] 个', 'אחד'), example('[一] 天', 'יום אחד')],
      },
    ],
    hebrewContrastL1: 'גם בעברית צליל משתנה ליד שכן ואף אחד לא כותב את זה: ״הִתְזַקֵּן״ נעשה ״הִזְדַּקֵּן״. כאן הכתב נשאר, ורק הפה משתנה.',
    drills: [
      hear('水果', ['水果', '老师']),
      hear('学校', ['工作', '学校']),
      build('{不是}, כמו שזה נשמע', '___ shì', ['bù', 'bū', 'bú'], 'bú'),
      build('{一天}, כמו שזה נשמע', '___ tiān', ['yí', 'yì', 'yī'], 'yì'),
      build('{你好}, כמו שזה נשמע', '___ hǎo', ['nǐ', 'ní', 'nì'], 'ní'),
    ],
  },
  {
    id: 'pinyin-traps',
    trackId: 'letters_sounds',
    targetTrackLevel: 4,
    titleL1: 'מלכודות פין־יין',
    summaryL1: 'אותיות לטיניות, צלילים אחרים. קוראים אותן כמו סימנים חדשים.',
    relatedTags: [
      'sound:air-b-p', 'sound:air-z-c', 'sound:sound-q-zh', 'sound:sound-sh-s', 'sound:sound-iu-u', 'sound:sound-ui-u',
      'trap:pinyin_trap',
    ],
    explanationBlocks: [
      {
        ruleL1: '{q}, {x}, {j} בחיוך, הלשון קדימה. {zh}, {ch}, {sh}, {r} עם קצה הלשון לאחור. לעברית יש רק שורה אחת, באמצע.',
        examples: [example('去', 'ללכת אל: {qù}'), example('住', 'לגור: {zhù}'), example('小', 'קטן: {xiǎo}'), example('热', 'חם: {rè}')],
      },
      {
        ruleL1: '{b/p}, {d/t}, {g/k}: ההבדל הוא משב אוויר, לא קול. שימו יד מול הפה.',
        examples: [example('爸爸', 'אבא: בלי אוויר'), example('怕', 'לפחד: עם אוויר'), example('在', 'נמצא: בלי אוויר'), example('菜', 'אוכל: עם אוויר')],
      },
      {
        ruleL1: 'שלוש תנועות מסתתרות: {iu} היא {iou}, {ui} היא {uei}, {un} היא {uen}. ו-{u} אחרי {j, q, x, y} היא {ü}.',
        examples: [example('六', 'שש: {liou}'), example('水', 'מים: {shuei}'), example('春天', 'אביב: {chuen}'), example('去', 'ללכת אל: {qü}')],
      },
    ],
    hebrewContrastL1: 'מי שלמד אנגלית קורא {q} כמו ק׳ ו-{x} כמו קס. הכלל: קודם שומעים, ורק אז מסתכלים על האותיות.',
    drills: [
      hear('怕', ['爸', '怕']),
      hear('四', ['是', '四']),
      hear('六', ['六', '路']),
      hear('菜', ['在', '菜']),
      build('{水}: מה נשמע באמת?', 'sh___', ['ū', 'uǐ (uěi)', 'uī'], 'uǐ (uěi)'),
    ],
  },
  {
    id: 'question-melody',
    trackId: 'letters_sounds',
    targetTrackLevel: 5,
    titleL1: 'שאלה בלי לעלות: הרגל עברי שמשנה מילים',
    summaryL1: 'במחקר, 80.5% מהשאלות יצאו עם עלייה מיותרת. {吗} כבר שואלת בשבילכם.',
    relatedTags: ['sound:question-mang', 'sound:question-re', 'pattern:ma-question', 'pattern:a-not-a'],
    explanationBlocks: [
      {
        ruleL1: 'בעברית ״חם היום?״ שונה מ״חם היום״ רק בעלייה. בסינית {吗} בסוף עושה את העבודה, והטונים נשארים במקומם.',
        examples: [example('今天 [热] 。', 'חם היום.'), example('今天 [热] 吗 ？', 'חם היום? (עדיין נופל)')],
      },
      {
        ruleL1: 'אם מעלים בסוף, טון 4 נשמע כמו טון 2, והמילה נעלמת. השאלה כולה יכולה להיות קצת גבוהה יותר, אבל כל מילה שומרת על צורתה.',
        examples: [example('你 [累] 吗 ？', 'אתה עייף? (נופל)'), example('这个 [贵] 吗 ？', 'זה יקר? (נופל)')],
      },
      {
        ruleL1: 'עוד דרך שמכריחה את הקול להישאר: ״עסוק לא עסוק?״.',
        examples: [example('你 [忙 不 忙] ？', 'אתה עסוק?'), example('[是 不是] 他 ？', 'זה הוא?')],
      },
    ],
    hebrewContrastL1: 'תרגיל קטן: אמרו את המשפט כקביעה, ורק הוסיפו {吗} קלה בסוף. אם זה מרגיש קר מדי, אתם במקום הנכון.',
    drills: [
      hear('今天热吗？', ['今天热吗？', '今天热。'], 'שאלה או קביעה?'),
      hear('他忙。', ['他忙吗？', '他忙。'], 'שאלה או קביעה?'),
      build('בשאלה {今天热吗？}, איך נשמע {热}?', '___', ['ré', 'rè', 'rě'], 'rè'),
      build('בשאלה {他忙吗？}, איך נשמע {忙}?', '___', ['máng', 'mǎng', 'màng'], 'máng'),
      build('אתה עסוק? (בלי {吗})', '你 ___ ？', ['不 忙', '忙 忙', '忙 不 忙'], '忙 不 忙'),
    ],
  },
  {
    id: 'components',
    trackId: 'letters_sounds',
    targetTrackLevel: 6,
    titleL1: 'תווים כמו שורשים: משמעות וצליל',
    summaryL1: 'כ-80% מהתווים בנויים מחלק שרומז על המשמעות ומחלק שרומז על הצליל. לא מציירים, מפרקים.',
    relatedTags: ['trap:look_alike', 'trap:compound'],
    explanationBlocks: [
      {
        ruleL1: 'הרדיקל אומר במה מדובר, החלק השני איך זה נשמע. קוראים לזה {形声字}.',
        examples: [example('清', 'צלול: מים + {青}'), example('请', 'בבקשה: דיבור + {青}'), example('妈', 'אימא: אישה + {马}')],
      },
      {
        ruleL1: 'גם מילים בנויות משורשים שקופים. מי שמכיר {电}, חשמל, כבר חצי מכיר שלוש מילים.',
        examples: [example('[电] 脑', 'מחשב: חשמל + מוח'), example('[电] 话', 'טלפון: חשמל + דיבור'), example('[火] 山', 'הר געש: אש + הר')],
      },
      {
        ruleL1: 'רמז, לא הבטחה: {猜}, לנחש, נשמע {cāi}. ויש זוגות שנבדלים בקו אחד.',
        examples: [example('买', 'לקנות'), example('卖', 'למכור'), example('人', 'אדם'), example('入口', 'כניסה')],
      },
    ],
    hebrewContrastL1: 'אתם כבר חושבים כך: מ״כתב״ מגיעים ל״מכתב״, ״כתובת״ ו״הכתבה״. הרדיקל הוא השורש, והחלק השני הוא כמו משקל.',
    drills: [
      build('הרדיקל של דיבור, ב״בבקשה״', '___ + 青 = 请', ['氵', '讠', '忄'], '讠'),
      build('הרדיקל של מים, ב״נהר״', '___ + 可 = 河', ['亻', '口', '氵'], '氵'),
      build('״מוח חשמלי״ הוא מחשב', '电___', ['话', '脑', '影'], '脑'),
      hear('卖', ['买', '卖']),
      build('״מכונת יד״ היא טלפון נייד', '手___', ['机', '纸', '子'], '机'),
    ],
  },
  {
    id: 'fading-spaces',
    trackId: 'letters_sounds',
    targetTrackLevel: 7,
    titleL1: 'לקרוא בלי רווחים',
    summaryL1: 'סינית נדפסת ברצף. בהתחלה נעזור, ואז נתרחק.',
    relatedTags: [],
    explanationBlocks: [
      {
        ruleL1: 'אין רווח בין מילים, והעין לא יודעת איפה לעצור. בקריאה הראשונה יש אצלנו רווחים ופין־יין, בשנייה הם מתכווצים, ובשלישית הטקסט כמו בספר.',
        examples: [example('我 今天 很 忙 。', 'אני עסוק היום')],
      },
      {
        ruleL1: 'רוב המילים הן שני תווים. מילים קטנות הן עוגנים: אחרי {的} יבוא לרוב שם עצם, ואחרי {了} נגמרה פעולה.',
        examples: [example('我 [的] 手机', 'הטלפון שלי'), example('他 走 [了] 。', 'הוא הלך'), example('我 [在] 家 。', 'אני בבית')],
      },
      {
        ruleL1: 'מילה שזכרתם שלוש פעמים נפרדת מהפין־יין שלה. לא בטוחים? הקשה עליה תמיד תראה הכול.',
        examples: [example('中国', 'סין'), example('朋友', 'חבר')],
      },
    ],
    hebrewContrastL1: 'גם בעברית נפרדתם פעם מהניקוד. בהתחלה זה הרגיש איטי, והיום הניקוד רק מפריע.',
    drills: [
      build('סדרו: אני עסוק היום', '我 ___ ___ 。', ['很 忙', '今天', '是 忙'], '今天', '很 忙'),
      build('איפה נגמרת המילה? המורה שלי', '我 的 ___', ['老', '老师', '的 老'], '老师'),
      build('השלימו: הוא כבר הלך', '他 已经 走 ___ 。', ['的', '吗', '了'], '了'),
      hear('我的手机', ['我的手机', '我的电脑']),
      hear('中国朋友', ['美国朋友', '中国朋友']),
    ],
  },
]

/** The 13 cards in teaching order: sound and script first, then sentences. */
export const foundationSources: readonly FoundationSource[] = [...soundCards, ...sentenceCards]

/** Without the brackets around what matters. */
export const withoutMarks = (text: string) => text.replace(/[[\]]/g, '')

export const foundationAudioPath = (target: string) =>
  `foundations/${textSlug(withoutMarks(target))}`

/** Every word and sentence that needs a clip, once. */
export const foundationAudioTexts: readonly string[] = [
  ...new Map(
    foundationSources
      .flatMap(({ explanationBlocks, drills }) => [
        ...explanationBlocks.flatMap(({ examples }) => examples.map(({ target }) => withoutMarks(target))),
        ...drills.flatMap((drill) => (drill.type === 'sound_pick' ? [drill.word] : [])),
      ])
      .map((text) => [foundationAudioPath(text), text]),
  ).values(),
]
