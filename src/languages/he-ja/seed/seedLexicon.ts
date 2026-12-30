import { createFsrsState } from '../../../engine/fsrs'
import type { LexicalUnit } from '../../../engine/types'
import type { UnitLearningMetadata } from '../../types'
import { audioUrl } from './audioPaths'
import { print } from './japaneseText'
import { type LexiconEntry, lexiconSources } from './lexiconSources'

export const wordPath = (id: string) => `words/${id}`

/** Nothing is presumed known. */
export const createSeedUnits = (): LexicalUnit[] =>
  lexiconSources.map((entry) => ({
    id: entry.id,
    pairId: 'he-ja',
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

/** Beats that a Hebrew ear loses. They are what is left out, wherever a word has one. */
const SPECIAL_BEATS: Readonly<Record<string, string>> = {
  っ: 'つんう',
  ッ: 'ツンー',
  ー: 'ッンウ',
  ん: 'っうむ',
  ン: 'ッーソ',
}

/** Signs that are easily taken for one another, by a stroke, by sound or by a shared part. */
const LOOK_ALIKES = [
  // Kana
  'あおえ', 'いりこ', 'うつふ', 'えんれ', 'おあを', 'かがや', 'きさち', 'くへし', 'けげは', 'こごい', 'さちき', 'しじつ',
  'すずむ', 'せぜや', 'そぞて', 'ただな', 'ちしさ', 'つすう', 'てでと', 'とども', 'なたは', 'にこけ', 'ぬめね', 'ねれわ',
  'のめぬ', 'はほば', 'ひびい', 'ふぶう', 'まもほ', 'みねむ', 'めぬの', 'もまと', 'やかゆ', 'ゆよや', 'よまゆ',
  'らろち', 'りいる', 'るろれ', 'れねわ', 'ろるら', 'わねれ',
  'ビヒピ', 'ルレノ', 'スヌフ', 'クケタ', 'ホポボ', 'テチラ', 'タクケ', 'シツン', 'レルノ', 'エコヨ', 'トドイ', 'バハパ', 'イトレ', 'ラフウ', 'ロコヨ', 'チテラ',
  // Kanji
  '人入八大', '大犬太天', '本木休体', '水木氷永', '肉内円月', '魚鳥馬角', '野里理黒', '菜茶草花', '茶菜草薬', '飯飲食館',
  '友反右左', '先生年洗', '生先年主', '名多各夕', '前朝首刊', '卵印卯柳', '手毛牛羊', '紙低氏絵', '家宅字室', '駅験訳釈',
  '学字覚栄', '校林枚机', '会合今全', '社仕祈杜', '店広床居', '部陪郡都', '屋室居層', '電雪雷雲', '車東軍事', '話語読詩',
  '切力刀初', '山出川小', '川三山小', '雨両雪電', '飴飯飲給', '箸著者筆', '橋稿僑喬', '花化草茶', '犬大太天', '猫描苗犯',
  '朝明胡潮', '夜液校衣', '今会令合', '日目白口', '明朋晴暗', '昨作暗昭', '毎海母梅', '時持寺待', '間問開聞', '食良飯飲',
  '飲飯飴館', '行往役何', '来米末未', '見貝目覚', '聞間問開', '読話語続', '書事昼筆', '買員貝質', '分今刀公', '住往注主',
  '好妹姉始', '小少水川', '高京亭向', '安案宅女', '寒塞実案', '暑署者著', '何向可同', '誰推詩進', '私和払仏', '願頭原題',
  '一二三十', '二三一工', '三二一王', '四西匹回', '五三王互', '六八穴立', '七九匕十', '八入人六', '九七丸力', '十千七木',
  '百白自目', '千十干万', '万方刀力', '円内丹月', '枚牧校板', '杯林坏怀', '匹四西兄', '月日目用', '半羊平米', '通道送遠', '通週適道',
  '脱説税服', '靴鞄較靫', '帰掃婦師', '起赴超越', '寝侵家宿', '働動仕勤', '仕任社住', '事書車争', '勉晩免勤', '強弱張引',
  '語話読誌', '気汽米風', '天夫大犬', '火水人灯', '新親断近', '旅族放施', '写与号字', '真具直県', '病症疲痛', '院完陰陽',
  '銀鉄根録', '図国回区', '館飯官食', '議義識講', '傘会令企', '頭顔題願', '痛病疲症', '降除際院', '待持特侍', '入人八大',
  '出山世止', '使便仕伺', '作昨使件', '教数枚孝', '忘忙亡志', '近返遅道', '緒諸結者', '少小歩省', '文支父大', '化花北代',
  '忙忘亡快', '楽薬集果', '上土止下', '夫天失大', '族旅放家', '疲痛病披', '様洋橋株', '丈大夫史', '難勤雑誰', '都部者郡', '合会今令',
  '検験険倹', '討計訂詩', '確権雑碓', '認忍誌読', '予矛了子', '定足宝実', '約的紙級', '束東来速', '召名呂各', '申甲由田',
  '伺何同司', '物牧特場', '客各容宮', '長張表帳', '司同可伺', '員買貝見', '迷米逃道', '惑感或域', '相想箱和', '談説話炎',
  '考老者孝', '方万刀放', '意音息思', '実美寒案', '例列倒便', '空究突窓', '残銭浅桟', '念今忘息', '経径軽紹', '説話税読',
  '遅達送近', '違偉建送', '思恩男田',
]

/** Three signs, or a few less, to offer beside the missing one. */
export function rivalsOf(sign: string): string[] {
  const near =
    SPECIAL_BEATS[sign] ??
    LOOK_ALIKES.find((group) => group.startsWith(sign)) ??
    LOOK_ALIKES.filter((group) => group.includes(sign)).join('')
  return [...new Set(near)].filter((other) => other !== sign).slice(0, 3)
}

/** The blank is a beat that is easily missed, or else the last kanji, or else the last sign. */
export function signSlots({ text }: Pick<LexiconEntry, 'text'>) {
  const signs = [...text]
  const places = [
    signs.findIndex((sign) => 'っッー'.includes(sign)),
    signs.findLastIndex((sign) => /\p{Script=Han}/u.test(sign) && rivalsOf(sign).length > 1),
    signs.findLastIndex((sign) => rivalsOf(sign).length > 1),
  ]
  const slot = places.find((at) => at !== -1) ?? signs.length - 1
  return {
    slots: signs.map((sign, i) => (i === slot ? '_' : sign)).join(''),
    rivals: rivalsOf(signs[slot]!),
  }
}

export const seedCatalog: Readonly<Record<string, UnitLearningMetadata>> = Object.fromEntries(
  lexiconSources.map((entry) => {
    const { slots, rivals } = signSlots(entry)
    return [
      entry.id,
      {
        meaningL1: entry.meaningL1,
        tipL1: entry.tipL1,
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
