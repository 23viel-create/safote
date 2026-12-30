import type { ComprehensionQuestion } from '../../../engine/types'

/** Texts for measuring only, with a space between words that is never displayed. */
export const probeSources: readonly {
  id: string
  title: string
  paragraphs: readonly string[]
  comprehensionQuestions: ComprehensionQuestion[]
}[] = [
  {
    id: 'probe-lost-book',
    title: '地铁 上 的 书',
    paragraphs: [
      '小林 在 地铁 上 看 一 本 书 。 书 很 好看 ， 他 忘 了 时间 。 到 站 了 ， 他 马上 下车 ， 可是 书 还 在 座位 上 。',
      '第二 天 ， 他 去 问 车站 的 人 。 那个 人 说 有 一 本 ， 从 桌子 下面 拿 出 了 书 。 小林 打开 一 看 ， 里面 有 一 张 纸 。 纸 上 写着 ： “ 对不起 ， 我 也 看完 了 。 最后 很 好看 ！ ”',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-lost-book-1',
        prompt: 'איפה הספר נשכח?',
        expectedConcepts: [['地铁', '座位', 'ברכבת', 'ברכבת התחתית', 'רכבת תחתית', 'רכבת', 'על המושב', 'מושב']],
        modelAnswer: '在 地铁 的 座位 上 。',
      },
      {
        id: 'probe-lost-book-2',
        prompt: 'מה היה כתוב בפתק?',
        expectedConcepts: [['看完', '也 看', '好看', 'קרא', 'קראתי', 'גם הוא קרא', 'הסוף יפה', 'סיים']],
        modelAnswer: '有人 也 看完 了 这 本 书 。',
      },
    ],
  },
  {
    id: 'probe-birthday-cake',
    title: '爸爸 的 蛋糕',
    paragraphs: [
      '今天 是 爸爸 的 生日 。 我 和 妹妹 想 给 他 做 一 个 蛋糕 。 我们 没 做过 ， 就 在 手机 上 看 怎么 做 。 一 个 小时 以后 ， 蛋糕 做好 了 ， 可是 很 小 ， 也 很 黑 。',
      '爸爸 回 家 了 。 他 吃 了 一口 ， 说 ： “ 真 好吃 ！ ” 我们 也 吃 了 一口 。 太 咸 了 ！ 我们 放 的 不是 糖 ， 是 盐 。 爸爸 笑 着 把 蛋糕 都 吃完 了 。',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-birthday-cake-1',
        prompt: 'מה השתבש בעוגה?',
        expectedConcepts: [['盐', '咸', 'מלח', 'מלוחה', 'מלוח', 'שמו מלח']],
        modelAnswer: '她们 放 了 盐 ， 没 放 糖 。',
      },
      {
        id: 'probe-birthday-cake-2',
        prompt: 'מה אבא עשה בסוף?',
        expectedConcepts: [['吃完', '都 吃', 'אכל', 'גמר', 'סיים', 'אכל הכול']],
        modelAnswer: '他 把 蛋糕 都 吃完 了 。',
      },
    ],
  },
  {
    id: 'probe-piano-upstairs',
    title: '楼上 的 钢琴',
    paragraphs: [
      '我 楼上 住着 一 位 老 先生 。 每天 晚上 九 点 ， 他 都 弹 钢琴 。 开始 的 时候 我 不 太 高兴 ， 因为 我 想 睡觉 。 后来 我 习惯 了 ， 还 觉得 很 好听 。',
      '上个 星期 ， 楼上 没有 音乐 。 一 天 ， 两 天 ， 三 天 ， 都 很 安静 。 我 睡不着 了 。 我 去 楼上 问 他 。 他 说 ： “ 钢琴 坏 了 ， 明天 有人 来 修 。 ” 我 说 ： “ 太 好 了 ！ ”',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-piano-upstairs-1',
        prompt: 'למה היה שקט בשבוע שעבר?',
        expectedConcepts: [['坏', '钢琴 坏', 'התקלקל', 'הפסנתר התקלקל', 'מקולקל', 'נשבר']],
        modelAnswer: '因为 钢琴 坏 了 。',
      },
      {
        id: 'probe-piano-upstairs-2',
        prompt: 'מה קרה לשכן כשהמוזיקה נעלמה?',
        expectedConcepts: [['睡不着', 'לא נרדם', 'לא הצליח להירדם', 'לא ישן', 'לא הצליח לישון']],
        modelAnswer: '他 睡不着 了 。',
      },
    ],
  },
  {
    id: 'probe-first-run',
    title: '第一次 跑步',
    paragraphs: [
      '医生 说 我 应该 多 运动 。 所以 星期六 早上 六 点 ， 我 去 公园 跑步 。 天气 很 冷 ， 公园 里 人 很 少 。 我 跑 了 五 分钟 就 很 累 了 。',
      '一 位 老 奶奶 从 我 旁边 跑 过去 。 她 已经 八十 岁 了 ， 跑 得 比 我 快 ！ 她 停 下来 等 我 。 “ 年轻 人 ， 慢慢来 ， ” 她 说 ， “ 我 开始 跑步 的 时候 ， 已经 七十 岁 了 。 ” 现在 我们 每个 星期六 一起 跑步 。',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-first-run-1',
        prompt: 'למה הוא התחיל לרוץ?',
        expectedConcepts: [['医生', '多 运动', 'רופא', 'הרופא', 'הרופאה', 'רופאה']],
        modelAnswer: '医生 说 他 应该 多 运动 。',
      },
      {
        id: 'probe-first-run-2',
        prompt: 'באיזה גיל האישה התחילה לרוץ?',
        expectedConcepts: [['七十', '70', 'שבעים']],
        modelAnswer: '七十 岁 。',
      },
    ],
  },
  {
    id: 'probe-wrong-door',
    title: '五 楼 还是 四 楼 ？',
    paragraphs: [
      '朋友 请 我 去 她 的 新 家 吃 晚饭 。 我 买 了 花 ， 七 点 到 了 她 的 楼 。 我 上 了 五 楼 ， 门 开着 ， 很 多 人 在 吃 饭 。 一 个 阿姨 说 ： “ 快 坐 ！ ” 我 坐 下来 ， 开始 吃 。',
      '菜 很 好吃 ， 但是 我 没 看见 我 的 朋友 。 这时候 她 打 电话 来 了 ： “ 你 在 哪儿 ？ 我们 都 在 等 你 。 ” “ 我 在 你 家 啊 ！ ” “ 我 家 在 四 楼 。 ” 阿姨 说 ： “ 没关系 ， 吃完 再 走 ！ ”',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-wrong-door-1',
        prompt: 'מה הייתה הטעות?',
        expectedConcepts: [['五 楼', '四 楼', '楼', 'קומה', 'הקומה', 'קומה לא נכונה', 'דירה לא נכונה', 'בית אחר']],
        modelAnswer: '朋友 的 家 在 四 楼 ， 不是 五 楼 。',
      },
      {
        id: 'probe-wrong-door-2',
        prompt: 'מה האישה הציעה בסוף?',
        expectedConcepts: [['吃完', '再 走', 'לגמור לאכול', 'לסיים לאכול', 'לאכול', 'להישאר']],
        modelAnswer: '吃完 再 走 。',
      },
    ],
  },
  {
    id: 'probe-first-snow',
    title: '第一次 看见 雪',
    paragraphs: [
      '我 是 南方 人 ， 从来 没 见过 雪 。 去年 冬天 ， 我 去 北方 看 同学 。 第一 天 没有 雪 ， 第二 天 也 没有 。 同学 说 ， 今年 冬天 不 太 冷 。',
      '最后 一 天 ， 我 去 机场 ， 有点儿 不 高兴 。 在 机场 ， 我 听见 有人 说 ： “ 飞机 不 能 飞 了 。 ” 为什么 ？ 我 看 了 看 外边 ， 外边 都 是 白色 的 。 大家 都 很 着急 ， 只有 我 一 个 人 在 笑 。',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-first-snow-1',
        prompt: 'למה המטוס לא המריא?',
        expectedConcepts: [['雪', '白色', 'שלג', 'ירד שלג', 'בגלל השלג']],
        modelAnswer: '因为 下 雪 了 。',
      },
      {
        id: 'probe-first-snow-2',
        prompt: 'למה המספר חייך?',
        expectedConcepts: [['看见 雪', '见过 雪', '雪', 'ראה שלג', 'שלג', 'לראות שלג']],
        modelAnswer: '因为 他 第一次 看见 雪 。',
      },
    ],
  },
  {
    id: 'probe-bicycle',
    title: '修 自行车 的 师傅',
    paragraphs: [
      '我 家 旁边 有 一 位 修 自行车 的 师傅 。 他 的 店 很 小 ， 没有 门 ， 也 没有 名字 。 上个 月 我 的 自行车 坏 了 ， 他 修 了 半 个 小时 。 我 问 多少 钱 ， 他 说 ： “ 两 块 。 ”',
      '太 便宜 了 ！ 我 觉得 很 奇怪 。 他 说 ： “ 你 爸爸 小时候 ， 我 也 给 他 修过 车 ， 那时候 也 是 两 块 。 ” 我 回 家 问 爸爸 。 爸爸 笑 了 ： “ 那时候 我 没 钱 ， 现在 还 欠 他 两 块 呢 ！ ”',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-bicycle-1',
        prompt: 'כמה ביקש המתקן?',
        expectedConcepts: [['两 块', '2', 'שני', 'שניים', 'שני יואן', 'שתיים']],
        modelAnswer: '两 块 。',
      },
      {
        id: 'probe-bicycle-2',
        prompt: 'מה אבא סיפר?',
        expectedConcepts: [['欠', '没 钱', 'חייב', 'חוב', 'לא שילם', 'לא היה לו כסף']],
        modelAnswer: '他 还 欠 师傅 两 块 。',
      },
    ],
  },
  {
    id: 'probe-last-bus',
    title: '最后 一 辆 车',
    paragraphs: [
      '晚上 十一 点 ， 最后 一 辆 公共汽车 走 了 。 我 站 在 那儿 ， 不 知道 怎么办 。 一 个 卖 面条 的 老板 在 关 门 。 他 看见 我 ， 问 ： “ 没 车 了 吧 ？ ”',
      '他 又 打开 门 ， 给 我 做 了 一 碗 面条 。 “ 吃 吧 ， 我 弟弟 十二 点 下班 ， 他 开 出租车 。 ” 半 个 小时 以后 ， 一 辆 出租车 来 了 。 我 想 给 老板 钱 ， 他 说 ： “ 下次 吧 。 下次 你 早 点儿 来 ！ ”',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-last-bus-1',
        prompt: 'איך הוא הגיע הביתה?',
        expectedConcepts: [['出租车', '弟弟', 'מונית', 'במונית', 'אח', 'האח']],
        modelAnswer: '老板 的 弟弟 开 出租车 来 了 。',
      },
      {
        id: 'probe-last-bus-2',
        prompt: 'מה בעל המקום הכין לו?',
        expectedConcepts: [['面条', 'אטריות', 'קערת אטריות', 'נודלס']],
        modelAnswer: '一 碗 面条 。',
      },
    ],
  },
]
