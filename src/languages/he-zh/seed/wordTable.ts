import { syllablesOf } from '../sounds'
import { lexiconSources } from './lexiconSources'

/**
 * Every word that a text of the pack uses, with its pronunciation and what it means there. The
 * core words come from the lexicon; these are the rest, as `word pinyin gloss`. Texts are split
 * into words with this list alone, so a word that is missing here falls apart into characters.
 */

export interface WordEntry {
  /** Tones as digits, see `sounds.ts`. */
  numbered: string
  glossL1: string
}

const everydayWords = `
丹娜 dan1na4 דנה
的 de5 של, ש־
晚 wan3 מאוחר
了 le5 (נעשה, השתנה)
不 bu4 לא
吗 ma5 (מילת שאלה)
饭 fan4 אוכל, ארוחה
吧 ba5 (הצעה), בוא
她 ta1 היא
这个 zhe4ge5 זה
上 shang4 על, לעלות
中文 zhong1wen2 סינית
离 li2 (מרחק) מ־
位 wei4 (מילת מנייה מכובדת)
些 xie1 כמה
这 zhe4 זה
件 jian4 (מילת מנייה לבגד, לעניין)
部 bu4 (מילת מנייה לסרט)
台 tai2 (מילת מנייה למכשיר)
给 gei3 לתת, ל־
打 da3 להכות, להתקשר
开 kai1 לפתוח, לנסוע
辆 liang4 (מילת מנייה לרכב)
那 na4 ההוא
座 zuo4 (מילת מנייה להר, לבניין)
里 li3 בתוך
这里 zhe4li3 כאן
叫 jiao4 להיקרא
回 hui2 לחזור
请问 qing3wen4 סליחה, אפשר לשאול
碗 wan3 קערה
做 zuo4 לעשות, להכין
长 chang2 ארוך
音乐 yin1yue4 מוזיקה
度 du4 מעלה (חום)
起床 qi3chuang2 לקום (מהמיטה)
学生 xue2sheng5 תלמיד
三十五 san1shi2wu3 שלושים וחמש
十五 shi2wu3 חמש עשרה
苹果 ping2guo3 תפוח
前面 qian2mian4 לפנים, לפני
场 chang3 (מילת מנייה לאירוע)
雨 yu3 גשם
一起 yi1qi3 ביחד
一下 yi1xia4 רגע, קצת
这儿 zher4 כאן
没 mei2 לא (לא קרה)
有点儿 you3dianr3 קצת (לא נעים)
得 de5 (איך נעשה)
一点儿 yi1dianr3 קצת
车站 che1zhan4 תחנה
真 zhen1 באמת
见到 jian4dao4 לפגוש
到 dao4 להגיע
架 jia4 (מילת מנייה למטוס)
去过 qu4guo5 היה פעם ב־
套 tao4 (מילת מנייה לדירה)
开着 kai1zhe5 פתוח
扇 shan4 (מילת מנייה לדלת, לחלון)
关着 guan1zhe5 סגור
呢 ne5 ומה עם, הרי
贵姓 gui4xing4 שם המשפחה (בכבוד)
点儿 dianr3 קצת
爱 ai4 לאהוב
再 zai4 שוב, ואז
下次 xia4ci4 בפעם הבאה
还 hai2 עוד, גם
睡觉 shui4jiao4 לישון
先 xian1 קודם
种 zhong3 סוג
早饭 zao3fan4 ארוחת בוקר
走路 zou3lu4 ללכת ברגל
分钟 fen1zhong1 דקה
上午 shang4wu3 לפני הצהריים
跟 gen1 עם
常常 chang2chang2 לעיתים קרובות
那儿 nar4 שם
也 ye3 גם
或者 huo4zhe3 או
看着 kan4zhe5 מסתכל
写 xie3 לכתוב
字 zi4 תו, אות
十一 shi2yi1 אחת עשרה
进 jin4 להיכנס
咖啡店 ka1fei1dian4 בית קפה
里面 li3mian4 בפנים
安静 an1jing4 שקט
年轻 nian2qing1 צעיר
二十五 er4shi2wu3 עשרים וחמש
三十 san1shi2 שלושים
又 you4 שוב
哪 na3 איזה
国 guo2 מדינה
笑 xiao4 לצחוק
蛋糕 dan4gao1 עוגה
每天 mei3tian1 כל יום
都 dou1 כולם, הכול
市场 shi4chang3 שוק
星期六 xing1qi1liu4 שבת
和 he2 ו־, עם
有人 you3ren2 מישהו
鱼 yu2 דג
花 hua1 פרח
斤 jin1 חצי קילו
甜 tian2 מתוק
它 ta1 הוא (לא אדם)
旁边 pang2bian1 ליד
一直 yi1zhi2 כל הזמן
四四 si4si4 ארבע־ארבע (שם)
五五 wu3wu3 חמש־חמש (שם)
着 zhe5 (המצב נמשך)
楼 lou2 קומה, בניין
紧张 jin3zhang1 לחוץ
小王 xiao3wang2 שיאו־ואנג (שם)
打不开 da3bu5kai1 לא נפתח
以后 yi3hou4 אחרי
大家 da4jia1 כולם
一半 yi1ban4 חצי
话 hua4 דברים, מילים
有时候 you3shi2hou5 לפעמים
上个 shang4ge4 הקודם
坐着 zuo4zhe5 יושב
老人 lao3ren2 אדם זקן
带 dai4 להביא, לקחת
包 bao1 תיק
儿子 er2zi5 בן
外边 wai4bian5 בחוץ
山 shan1 הר
河 he2 נהר
还有 hai2you3 ויש גם
四十 si4shi2 ארבעים
十四 shi2si4 ארבע עשרה
就 jiu4 אז, מיד
过 guo4 לעבור
懂 dong3 להבין
完 wan2 לסיים
看过 kan4guo5 ראה פעם
客气 ke4qi5 מנומס
别的 bie2de5 אחר
对 dui4 נכון
不对 bu4dui4 לא נכון
饿 e4 רעב
为什么 wei4shen2me5 למה
妈 ma1 אימא
麻 ma2 קנבוס
马 ma3 סוס
骂 ma4 לקלל
糖 tang2 סוכר
汤 tang1 מרק
水饺 shui3jiao3 כיסוני בצק
怕 pa4 לפחד
春天 chun1tian1 אביב
爸 ba4 אבא
清 qing1 צלול
入口 ru4kou3 כניסה
那边 na4bian5 שם, בצד ההוא
来晚 lai2wan3 לאחר
刚 gang1 הרגע
麻烦 ma2fan5 טרחה, אפשר לבקש
稍微 shao1wei1 טיפה
一点 yi1dian3 קצת
最 zui4 הכי
修好 xiu1hao3 לתקן
感谢 gan3xie4 להודות
啦 la5 (קריאה חמה)
改天 gai3tian1 ביום אחר
不错 bu4cuo4 לא רע
医生 yi1sheng1 רופא, רופאה
十二 shi2er4 שתים עשרה
一共 yi1gong4 בסך הכול
四十四 si4shi2si4 ארבעים וארבע
二十八 er4shi2ba1 עשרים ושמונה
分 fen1 דקה
第一 di4yi1 ראשון
第二 di4er4 שני
生日 sheng1ri4 יום הולדת
天 tian1 יום
一口 yi1kou3 ביס
星期 xing1qi1 שבוע
星期二 xing1qi1er4 יום שלישי
星期四 xing1qi1si4 יום חמישי
星期五 xing1qi1wu3 יום שישי
他们 ta1men5 הם
她们 ta1men5 הן
你们 ni3men5 אתם
出门 chu1men2 לצאת מהבית
时候 shi2hou5 זמן, כש־
突然 tu1ran2 פתאום
门口 men2kou3 פתח, כניסה
等着 deng3zhe5 מחכה
女孩 nv3hai2 ילדה, בחורה
聊天 liao2tian1 לפטפט
楼上 lou2shang4 בקומה למעלה
一样 yi1yang4 אותו דבר
从来 cong2lai2 אף פעם (עם לא)
见过 jian4guo5 ראה, פגש פעם
这时候 zhe4shi2hou5 באותו רגע
过来 guo4lai2 לבוא לכאן
过去 guo4qu4 לעבור לשם
地铁站 di4tie3zhan4 תחנת רכבת תחתית
湿 shi1 רטוב
可是 ke3shi4 אבל
带着 dai4zhe5 נושא איתו
不见 bu4jian4 נעלם
拿 na2 לקחת
出 chu1 החוצה
说话 shuo1hua4 לדבר
听见 ting1jian4 לשמוע
从 cong2 מ־
厨房 chu2fang2 מטבח
坏 huai4 להתקלקל, מקולקל
外婆 wai4po2 סבתא
外公 wai4gong1 סבא
树 shu4 עץ
棵 ke1 (מילת מנייה לעץ)
种的 zhong4de5 שתל
小时候 xiao3shi2hou5 בילדות
每 mei3 כל, בכל
每个 mei3ge4 כל אחד
夏天 xia4tian1 קיץ
下 xia4 למטה, לרדת
一边 yi1bian1 תוך כדי
去年 qu4nian2 בשנה שעברה
今年 jin1nian2 השנה
久 jiu3 הרבה זמן
吃不完 chi1bu5wan2 לא מצליח לגמור לאכול
吃完 chi1wan2 לגמור לאכול
老王 lao3wang2 לאו־ואנג (שם)
付钱 fu4qian2 לשלם
付 fu4 לשלם
马上 ma3shang4 מיד
小李 xiao3li3 שיאו־לי (שם)
小张 xiao3zhang1 שיאו־ג׳אנג (שם)
上次 shang4ci4 בפעם הקודמת
这次 zhe4ci4 הפעם
大声 da4sheng1 בקול רם
吵架 chao3jia4 לריב
后来 hou4lai2 אחר כך
先生 xian1sheng5 אדון
慢慢 man4man4 לאט
出来 chu1lai2 לצאת
火车站 huo3che1zhan4 תחנת רכבת
车 che1 רכב
走不了 zou3bu5liao3 אי אפשר לנסוע
两边 liang3bian1 שני הצדדים
面条 mian4tiao2 אטריות
六十 liu4shi2 שישים
别 bie2 אל
买过 mai3guo5 קנה פעם
吃着 chi1zhe5 באמצע אכילה
吃过 chi1guo5 אכל פעם
走着 zou3zhe5 הולך
忙过 mang2guo5 היה עסוק פעם
穿 chuan1 ללבוש
去着 qu4zhe5 (צורה שאינה קיימת)
次 ci4 פעם
关过 guan1guo5 נסגר פעם
关 guan1 לסגור
坐过 zuo4guo5 נסע פעם ב־
写着 xie3zhe5 כתוב
写过 xie3guo5 כתב פעם
开过 kai1guo5 נפתח פעם
拿过 na2guo5 לקח פעם
拿着 na2zhe5 מחזיק
放着 fang4zhe5 מונח
放 fang4 לשים
特拉维夫 te4la1wei2fu1 תל אביב
地方 di4fang5 מקום
看完 kan4wan2 לסיים לקרוא
做懂 zuo4dong3 (צורה שאינה קיימת)
做好 zuo4hao3 להכין, מוכן
事 shi4 עניין
声调 sheng1diao4 טון
想好 xiang3hao3 להחליט
更 geng4 עוד יותר
小林 xiao3lin2 שיאו־לין (שם)
忘 wang4 לשכוח
站 zhan4 תחנה, לעמוד
下车 xia4che1 לרדת (מרכב)
座位 zuo4wei4 מושב
下面 xia4mian4 מתחת
最后 zui4hou4 בסוף, אחרון
妹妹 mei4mei5 אחות קטנה
做过 zuo4guo5 עשה פעם
小时 xiao3shi2 שעה
黑 hei1 שחור
咸 xian2 מלוח
盐 yan2 מלח
钢琴 gang1qin2 פסנתר
住着 zhu4zhe5 גר
弹 tan2 לנגן
好听 hao3ting1 נעים לשמיעה
睡不着 shui4bu5zhao2 לא מצליח להירדם
修 xiu1 לתקן
修过 xiu1guo5 תיקן פעם
第一次 di4yi1ci4 בפעם הראשונה
跑步 pao3bu4 לרוץ
跑 pao3 לרוץ
运动 yun4dong4 ספורט
公园 gong1yuan2 פארק
奶奶 nai3nai5 סבתא
八十 ba1shi2 שמונים
七十 qi1shi2 שבעים
岁 sui4 (בן כמה) שנים
停 ting2 לעצור
下来 xia4lai5 לרדת, למטה
慢慢来 man4man4lai2 לאט לאט
晚饭 wan3fan4 ארוחת ערב
啊 a5 (קריאה)
雪 xue3 שלג
南方 nan2fang1 הדרום
北方 bei3fang1 הצפון
冬天 dong1tian1 חורף
同学 tong2xue2 חבר ללימודים
飞 fei1 לעוף
白色 bai2se4 לבן
着急 zhao2ji2 לחוץ, ממהר
只有 zhi3you3 רק
只是 zhi3shi4 רק
自行车 zi4xing2che1 אופניים
店 dian4 חנות
奇怪 qi2guai4 מוזר
那时候 na4shi2hou5 אז
欠 qian4 להיות חייב
公共汽车 gong1gong4qi4che1 אוטובוס
怎么办 zen3me5ban4 מה עושים
弟弟 di4di5 אח קטן
下班 xia4ban1 לסיים לעבוד
早 zao3 מוקדם
糟 zao1 רע
哪里 na3li5 איפה
好喝 hao3he1 טעים (לשתות)
元 yuan2 יואן (בכתב)
日 ri4 יום
准 zhun3 מדויק
困 kun4 ישנוני
绿 lv4 ירוק
女 nv3 אישה
牛 niu2 פרה
高 gao1 גבוה
中 zhong1 אמצע
谢 xie4 להודות
学 xue2 ללמוד
九月 jiu3yue4 ספטמבר
骂人 ma4ren2 לקלל
未来 wei4lai2 עתיד
猜 cai1 לנחש
情 qing2 רגש
晴 qing2 בהיר
码 ma3 קוד
抱 bao4 לחבק
饱 bao3 שבע (לא רעב)
树木 shu4mu4 עצים
洗 xi3 לשטוף
海 hai3 ים
时 shi2 זמן
昨 zuo2 אתמול
明 ming2 בהיר
机 ji1 מכונה
铁 tie3 ברזל
钟 zhong1 שעון
馆 guan3 מסעדה, בית
饮 yin3 לשתות (בכתב)
餐 can1 ארוחה
们 men5 (ריבוי)
子 zi5 (סיומת)
`

/** Characters that only appear as parts of a word, so that parts can be shown with a sound. */
const characters = `
美 mei3; 桌 zhuo1; 果 guo3; 可 ke3; 以 yi3; 天 tian1; 电 dian4; 脑 nao3; 火 huo3; 青 qing1;
口 kou3; 影 ying3; 手 shou3; 老 lao3; 心 xin1; 木 mu4; 末 mo4; 未 wei4; 入 ru4; 十 shi2;
气 qi4; 春 chun1; 犭 quan3; 石 shi2; 足 zu2; 住 zhu4; 好 hao3; 不 bu4; 或 huo4; 奶 nai3; 吃 chi1; 冰 bing1; 便 bian4
`

const rows = everydayWords
  .trim()
  .split('\n')
  .map((row): readonly [string, WordEntry] => {
    const [word, numbered, ...gloss] = row.split(' ')
    return [word!, { numbered: numbered!, glossL1: gloss.join(' ') }]
  })

/** The characters of the core words, each as it sounds in the first word that has it. */
const partsOfWords = lexiconSources.flatMap(({ text, numbered }) => {
  const syllables = syllablesOf(numbered)
  if (syllables.length !== text.length) return []
  return syllables.flatMap(({ letters, tone }, i) =>
    tone === 5 ? [] : [[text[i]!, { numbered: `${letters}${tone}`, glossL1: '' }] as const],
  )
})

/** A gloss is missing for a character that is no word by itself. */
export const wordTable: ReadonlyMap<string, WordEntry> = new Map<string, WordEntry>([
  ...partsOfWords.reverse(),
  ...characters
    .trim()
    .split(/;\s*/)
    .map((entry): readonly [string, WordEntry] => {
      const [character, numbered] = entry.split(' ')
      return [character!, { numbered: numbered!, glossL1: '' }]
    }),
  ...rows,
  ...lexiconSources.map(({ text, numbered, meaningL1 }) => [text, { numbered, glossL1: meaningL1 }] as const),
])

/** Words that may count as known in a text: all but the bare characters. */
export const knownWords: ReadonlySet<string> = new Set(
  [...wordTable].filter(([, { glossL1 }]) => glossL1 !== '').map(([word]) => word),
)
