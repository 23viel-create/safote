import type { ComprehensionQuestion } from '../../../engine/types'

/** Texts for measuring only, with a space between words that is never displayed. */
export const probeSources: readonly {
  id: string
  title: string
  paragraphs: readonly string[]
  comprehensionQuestions: ComprehensionQuestion[]
}[] = [
  {
    id: 'probe-red-bag',
    title: '赤い かばん',
    paragraphs: [
      '空港 で 、 母 は 赤い かばん を 取りました 。 ホテル で 開けて みる と 、 中 に 子供 の おもちゃ が たくさん ありました 。 母 の かばん では ありません 。',
      'すぐ 空港 に 電話 を しました 。 一時間 後 、 若い 男 の 人 が ホテル に 来ました 。 手 に は 母 の 赤い かばん が あります 。 「 娘 が おもちゃ を 待って います 」 と 男 の 人 は 笑いました 。',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-red-bag-1',
        prompt: 'מה היה בתוך התיק?',
        expectedConcepts: [['おもちゃ', 'צעצועים', 'צעצוע', 'משחקים']],
        modelAnswer: '子供 の おもちゃ が ありました 。',
      },
      {
        id: 'probe-red-bag-2',
        prompt: 'מי הגיע למלון?',
        expectedConcepts: [['男 の 人', '若い', 'איש', 'גבר', 'בחור', 'אבא']],
        modelAnswer: '若い 男 の 人 が 来ました 。',
      },
    ],
  },
  {
    id: 'probe-old-clock',
    title: '祖父 の 時計',
    paragraphs: [
      '祖父 は 古い 時計 を 持って います 。 時計 は いつも 五分 遅れて います 。 私 は 「 直しましょう か 」 と 聞きました 。 祖父 は 「 いいえ 」 と 言いました 。',
      '「 この 時計 は 、 初めて おばあさん に 会った 日 に 買った 。 あの 日 、 私 は 五分 遅れて 、 おばあさん は 待って いて くれた 。 だから 、 この まま で いい 。 」',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-old-clock-1',
        prompt: 'מה לא בסדר בשעון?',
        expectedConcepts: [['遅れて', '五分', 'מאחר', 'מפגר', 'חמש דקות']],
        modelAnswer: 'いつも 五分 遅れて います 。',
      },
      {
        id: 'probe-old-clock-2',
        prompt: 'מתי הוא קנה אותו?',
        expectedConcepts: [['会った 日', '初めて', 'פגש', 'פגישה', 'הסבתא', 'סבתא']],
        modelAnswer: '初めて おばあさん に 会った 日 です 。',
      },
    ],
  },
  {
    id: 'probe-night-bakery',
    title: '夜 の パン屋',
    paragraphs: [
      '家 の 近く に 、 夜 だけ 開く パン屋 が あります 。 店 の 人 は 昼 、 学校 で 音楽 を 教えて います 。 夜 十時 から 、 一人 で パン を 焼きます 。',
      '「 いつ 寝ます か 」 と 聞く と 、 「 日曜日 に 寝ます 」 と 答えました 。 パン は 毎日 、 一時間 で 全部 なくなります 。 でも 日曜日 は 、 店 も 店 の 人 も 休み です 。',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-night-bakery-1',
        prompt: 'מה עושה האופה ביום?',
        expectedConcepts: [['音楽', '学校', 'מוזיקה', 'מלמד', 'מורה', 'בית ספר']],
        modelAnswer: '学校 で 音楽 を 教えて います 。',
      },
      {
        id: 'probe-night-bakery-2',
        prompt: 'מתי החנות סגורה?',
        expectedConcepts: [['日曜日', 'יום ראשון', 'ראשון']],
        modelAnswer: '日曜日 は 休み です 。',
      },
    ],
  },
  {
    id: 'probe-wrong-train',
    title: '反対 の 電車',
    paragraphs: [
      '大切 な 会議 の 日 、 山田 さん は 急いで 電車 に 乗りました 。 三十分 後 、 窓 の 外 に 海 が 見えました 。 会社 の 近く に 海 は ありません 。 反対 の 電車 です 。',
      '山田 さん は 次 の 駅 で 降りて 、 部長 に 電話 を しました 。 「 すみません 、 今 、 海 の 前 に います 。 」 部長 は 言いました 。 「 私 も です 。 どこ に います か 。 」',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-wrong-train-1',
        prompt: 'איך הבין שטעה?',
        expectedConcepts: [['海', 'ים', 'הים']],
        modelAnswer: '窓 の 外 に 海 が 見えました 。',
      },
      {
        id: 'probe-wrong-train-2',
        prompt: 'איפה היה המנהל?',
        expectedConcepts: [['海', 'גם', 'ים', 'ליד הים', 'אותה טעות']],
        modelAnswer: '部長 も 海 の 前 に いました 。',
      },
    ],
  },
  {
    id: 'probe-library-letter',
    title: '本 の 中 の 紙',
    paragraphs: [
      '図書館 で 借りた 本 の 中 に 、 小さい 紙 が ありました 。 「 この 本 を 読んだ 人 へ 。 五十 ページ で 泣きました か 」 と 書いて あります 。 私 は 五十 ページ で 笑いました 。',
      '私 は 紙 の 裏 に 「 笑いました 」 と 書いて 、 本 を 返しました 。 半年 後 、 もう 一度 その 本 を 借りました 。 紙 に は 、 十人 の 答え が ありました 。',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-library-letter-1',
        prompt: 'מה שאלו בפתק?',
        expectedConcepts: [['泣きました', 'בכו', 'בכית', 'בכה', 'לבכות']],
        modelAnswer: '五十 ページ で 泣きました か 。',
      },
      {
        id: 'probe-library-letter-2',
        prompt: 'מה היה בפתק אחרי חצי שנה?',
        expectedConcepts: [['十人', '答え', 'תשובות', 'עשר', 'עשרה']],
        modelAnswer: '十人 の 答え が ありました 。',
      },
    ],
  },
  {
    id: 'probe-first-snow',
    title: '初めて の 雪',
    paragraphs: [
      '娘 は 暑い 国 で 生まれました 。 去年 の 冬 、 初めて 雪 を 見ました 。 「 空 から 砂糖 が 降って いる ！ 」 と 言って 、 口 を 大きく 開けました 。 でも 、 甘く ありません でした 。',
      '娘 は 小さい 雪 を 箱 に 入れて 、 冷蔵庫 に 入れました 。 夏 に 国 の おじいさん に 見せたい から です 。 箱 は 今 も 冷蔵庫 の 中 に あります 。',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-first-snow-1',
        prompt: 'מה היא חשבה שיורד מהשמיים?',
        expectedConcepts: [['砂糖', 'סוכר']],
        modelAnswer: '砂糖 だ と 思いました 。',
      },
      {
        id: 'probe-first-snow-2',
        prompt: 'למי היא שומרת את השלג?',
        expectedConcepts: [['おじいさん', 'סבא']],
        modelAnswer: '国 の おじいさん に 見せたい です 。',
      },
    ],
  },
  {
    id: 'probe-quiet-neighbor',
    title: '隣 の 部屋 の ピアノ',
    paragraphs: [
      '隣 の 部屋 から 、 毎晩 ピアノ の 音 が 聞こえます 。 上手 では ありません が 、 同じ 曲 を 何度 も 弾きます 。 私 は その 曲 を 覚えて しまいました 。',
      '先月 、 音 が 止まりました 。 心配 して 、 隣 の 人 に 聞きました 。 「 手 が 痛くて 、 休んで いる ん です 。 」 静か な 夜 は 、 少し 寂しい です 。 早く 良く なって ほしい です 。',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-quiet-neighbor-1',
        prompt: 'למה הפסיקה המוזיקה?',
        expectedConcepts: [['手', '痛く', 'יד', 'כואבת', 'כאב']],
        modelAnswer: '隣 の 人 の 手 が 痛い から です 。',
      },
      {
        id: 'probe-quiet-neighbor-2',
        prompt: 'איך מרגיש המספר עכשיו בלילות?',
        expectedConcepts: [['寂しい', '静か', 'בודד', 'עצוב', 'חסר', 'מתגעגע']],
        modelAnswer: '少し 寂しい です 。',
      },
    ],
  },
  {
    id: 'probe-map-from-child',
    title: '子供 の 地図',
    paragraphs: [
      '知らない 町 で 、 携帯 の 電池 が なくなりました 。 近く の 子供 に 駅 を 聞く と 、 紙 に 地図 を 描いて くれました 。 地図 に は 、 道 の 名前 が ありません 。 「 怖い 犬 」 「 優しい 犬 」 「 おいしい 木 」 だけ です 。',
      '私 は 怖い 犬 の 前 を 走って 、 優しい 犬 の 角 を 曲がりました 。 本当 に 駅 が ありました 。 こんな に いい 地図 は 、 初めて です 。',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-map-from-child-1',
        prompt: 'מה היה מסומן במפה במקום שמות רחובות?',
        expectedConcepts: [['犬', 'כלב', 'כלבים'], ['犬', '木', 'עץ', 'כלב', 'מפחיד']],
        modelAnswer: '犬 と 木 が 描いて ありました 。',
      },
      {
        id: 'probe-map-from-child-2',
        prompt: 'האם המפה עזרה?',
        expectedConcepts: [['駅 が ありました', 'いい', 'כן', 'עזרה', 'הגיע', 'מצא']],
        modelAnswer: 'はい 、 駅 が ありました 。',
      },
    ],
  },
]
