import { createFsrsState } from '../../../engine/fsrs'
import type { LexicalUnit } from '../../../engine/types'
import type { UnitLearningMetadata } from '../../types'
import { audioUrl } from './audioPaths'
import { print } from './chineseText'
import { type LexiconEntry, lexiconSources } from './lexiconSources'

export const wordPath = (id: string) => `words/${id}`

/** Nothing is presumed known. */
export const createSeedUnits = (): LexicalUnit[] =>
  lexiconSources.map((entry) => ({
    id: entry.id,
    pairId: 'he-zh',
    text: entry.text,
    glossL1: entry.meaningL1,
    transferTrapTag: entry.trap,
    introducedAtIso: null,
    fsrs: createFsrsState(),
    recentRtMs: [],
    recentOutcomes: [],
    meanRtMs: null,
    cvrt: null,
    stage: 'target_i_plus_1',
    tier: entry.tier,
    firstAutomatedIso: null,
  }))

/** Characters that are easily taken for one another, by a stroke or by a shared part. */
const LOOK_ALIKES = [
  '人入八大', '大太天犬', '买卖头实', '未末木本', '妈吗骂码马', '清情晴请青', '抱饱跑包', '他她也地', '你您尔称',
  '我找钱线', '是足走定', '日目口白', '问间门们', '千干十午', '牛午年半', '几机九儿', '块快决缺', '说话课谁',
  '喝渴吃唱', '住往位主', '听近所新', '车东乐本', '电申由甲', '手毛看着', '火灭伙灯', '水冰永小', '老考者都',
  '师帅归币', '学字觉写', '见贝现视', '过还这远', '开井并关', '左右在友', '今令念会', '明朋阴萌', '早旱草章',
  '晚免说换', '上下止土', '中钟冲种', '国图因四', '果课东棵', '好妈如她', '忙忘慢怕', '热熟然照', '冷令冰次',
  '两雨丙再', '百白自首', '万方力刀', '点店占战', '刻孩该刀', '差着看羊', '月用甲肉', '号另易哥', '期其棋朝',
  '谢说请射', '很银狠跟', '累果里田', '桌卓草早', '喜善舌古', '爸爷父色', '家字安宝', '市布巾车', '厅斤丁听',
  '司可同句', '院完远元', '茶菜草苦', '啡非排韭', '饭饮饿馆', '书韦乐东', '去云丢公', '来米末未', '有右肉左',
  '想意思念', '要安妻票', '么公什去', '怎作昨乍', '零雪雷雨', '一二三十', '五王玉互', '七匕九七', '多名夕外',
  '少小沙步', '个介合今', '经轻红径', '等答第竹', '坐座土庄', '帮邦绑挂', '诉斥证识', '道首导边', '识只织职',
  '以似从认', '能熊龙态', '宜直且宣', '贵贱责员', '旧旦归田', '兴头关共', '亮高京壳', '列刻别到', '子字了予',
  '户尸护卢', '伞命会令', '姨娘妹姑', '叔又取权', '女如好安', '事争书李', '面而直回', '气汽吃乞', '理里埋果',
  '那哪部邮', '正止下王', '挺庭停拉', '对时村树', '越起赶趣', '法去汰注', '验检脸险', '惯贯惯愤', '划刘列戈',
  '把吧爸巴', '比北此化',
  '条杂冬各', '杯怀坏环', '只兄职六', '张长章掌', '纸低氏张', '路跑跟踢', '猫猜狗狼', '鱼角渔兔', '衣依农服',
]

/** Up to three characters to offer beside the missing one. */
export function rivalsOf(character: string): string[] {
  const near = LOOK_ALIKES.filter((group) => group.includes(character)).flatMap((group) => [...group])
  return [...new Set(near)].filter((other) => other !== character).slice(0, 3)
}

/** The blank is the last character that has a look-alike, or simply the last one. */
export function characterSlots({ text }: Pick<LexiconEntry, 'text'>) {
  const characters = [...text]
  const at = characters.findLastIndex((character) => rivalsOf(character).length > 0)
  const slot = at === -1 ? characters.length - 1 : at
  return {
    slots: characters.map((character, i) => (i === slot ? '_' : character)).join(''),
    rivals: rivalsOf(characters[slot]!),
  }
}

export const seedCatalog: Readonly<Record<string, UnitLearningMetadata>> = Object.fromEntries(
  lexiconSources.map((entry) => {
    const { slots, rivals } = characterSlots(entry)
    const counted = entry.counted && `סופרים: {${print(entry.counted)}}.`
    return [
      entry.id,
      {
        meaningL1: entry.meaningL1,
        tipL1: [entry.tipL1, counted].filter(Boolean).join(' '),
        exampleSentence: print(entry.example),
        vowelSlots: slots,
        semanticCategories: entry.categories,
        semanticAnswer: entry.answer,
        audioUrl: audioUrl(wordPath(entry.id)),
        heard: entry.heard,
        ...(entry.partsL1 && { partsL1: entry.partsL1 }),
        ...(rivals.length > 0 && { slotRivals: rivals }),
      },
    ]
  }),
)
