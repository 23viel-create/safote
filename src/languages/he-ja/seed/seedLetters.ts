import type { ScriptSymbol, ScriptSystem, SymbolRole } from '../../../engine/types'
import { audioUrl, textSlug } from './audioPaths'

/** The clip says the word as it is printed, so homophones keep their own melody. */
export const letterAudioPath = (script: string) => `letters/${textSlug(script)}`

interface Word {
  /** The reading or the melody, with what is missing in brackets. */
  marked: string
  /** The word as it is printed. */
  script: string
  glossL1: string
  rivals: readonly string[]
}

/** @param rivals Three, with spaces between them. */
const word = (marked: string, script: string, glossL1: string, rivals: string): Word => ({
  marked,
  script,
  glossL1,
  rivals: rivals.split(' '),
})

/** A word printed in kana only: nothing to show beside it. */
const kana = (marked: string, glossL1: string, rivals: string) =>
  word(marked, marked.replace(/[[\]]/g, ''), glossL1, rivals)

const role = (soundLabelL1: string, whenL1: string, ...words: [Word, ...Word[]]): SymbolRole => {
  const [first, ...rest] = words.map(({ marked, script, glossL1, rivals }) => ({
    word: marked,
    ...(script !== marked.replace(/[[\]]/g, '') && { script }),
    glossL1,
    rivals,
    audioUrl: audioUrl(letterAudioPath(script)),
  }))
  return {
    soundLabelL1,
    whenL1,
    exampleWord: first!.word,
    ...(first!.script && { exampleScript: first!.script }),
    exampleGlossL1: first!.glossL1,
    rivals: first!.rivals,
    audioUrl: first!.audioUrl,
    moreWords: rest,
  }
}

type SymbolSource = Omit<ScriptSymbol, 'groupId' | 'order'>

const symbol = (
  id: string,
  glyphs: string,
  nameL1: string,
  hebrewContrastL1: string,
  confusableWith: string,
  ...roles: SymbolRole[]
): SymbolSource => {
  const [glyph, ...others] = glyphs.split(' ')
  return {
    id,
    glyph: glyph!,
    ...(others.length > 0 && { forms: others.map((form) => ({ labelL1: 'באותה משפחה', glyph: form })) }),
    nameL1,
    hebrewContrastL1,
    confusableWith: confusableWith.split(' '),
    roles,
  }
}

const ALWAYS_L1 = 'תמיד.'

const hiragana = [
  symbol('vowels', 'あ い う え お', 'חמש התנועות', 'חמש, כמו בעברית, וקצרות. רק {う} שונה: השפתיים רפויות, לא מעוגלות כמו ״אוּ״.', 'hira-long hira-y-w hira-n-m',
    role('אָה, אִי, אֶה, אוֹ', 'כל אחת מורה שלמה.', word('[あ]さ', '朝', 'בוקר', 'お え い'), word('[い]ぬ', '犬', 'כלב', 'え う あ'), word('[え]き', '駅', 'תחנה', 'い あ お'), word('[お]と', '音', 'צליל', 'う あ え')),
    role('אוּ בשפתיים רפויות', '{う} לבדה, בתחילת מילה.', word('[う]み', '海', 'ים', 'お い あ'), word('[う]た', '歌', 'שיר', 'お あ え'))),
  symbol('hira-k', 'か き く け こ', 'שורת {か}', 'ק׳ רגילה. שימו לב ל-{き} ול-{さ}, שנראות דומות.', 'hira-s hira-t dakuten',
    role('ק׳ ותנועה', ALWAYS_L1, word('[か]わ', '川', 'נהר', 'が さ け'), word('[き]く', '聞く', 'לשמוע', 'ぎ さ く'), word('[く]つ', '靴', 'נעליים', 'ぐ き こ'), kana('[こ]こ', 'כאן', 'く け ご'))),
  symbol('hira-s', 'さ し す せ そ', 'שורת {さ}', 'ארבע פעמים ס׳, ופעם אחת שׁ׳: {し} היא ״שִׁי״. אין ״סִי״.', 'hira-k hira-t hira-long devoicing',
    role('ס׳ ותנועה', 'בכל השורה, חוץ מ-{し}.', word('[さ]かな', '魚', 'דג', 'き ち ざ'), word('[す]む', '住む', 'לגור', 'つ し ず'), word('み[せ]', '店', 'חנות', 'け て ぜ')),
    role('שִׁי', '{し}.', word('[し]ごと', '仕事', 'עבודה', 'ち す じ'), word('わた[し]', '私', 'אני', 'ち す じ'))),
  symbol('hira-t', 'た ち つ て と', 'שורת {た}', 'כאן העברית עוזרת: {つ} היא ״צ״ של ״צוּר״, צליל שאמריקאים מתקשים בו. {ち} היא ״צִ׳י״.', 'hira-s geminate hira-k',
    role('צִ׳י', '{ち}.', word('[ち]いさい', '小さい', 'קטן', 'し き じ'), kana('も[ち]', 'עוגת אורז', 'し き じ')),
    role('צוּ, כמו ב״צוּר״', '{つ}.', word('く[つ]', '靴', 'נעליים', 'す く ち'), word('[つ]くる', '作る', 'להכין', 'す ち ず')),
    role('ט׳ ותנועה', '{た}, {て}, {と}.', word('[た]かい', '高い', 'גבוה', 'だ さ な'), word('[て]がみ', '手紙', 'מכתב', 'で せ け'), word('お[と]', '音', 'צליל', 'ど そ こ'))),
  symbol('hira-n-m', 'な に ぬ ね の ま み む め も', 'שורות {な} ו-{ま}', 'נ׳ ומ׳ רגילות. {ぬ} ו-{め} נבדלות בלולאה קטנה, וגם {ね} ו-{れ}.', 'hira-r moraic-n hira-h',
    role('נ׳ ותנועה', ALWAYS_L1, word('[な]まえ', '名前', 'שם', 'た ま に'), word('い[ぬ]', '犬', 'כלב', 'め ね む'), word('[ね]こ', '猫', 'חתול', 'れ わ ぬ')),
    role('מ׳ ותנועה', ALWAYS_L1, word('[み]ず', '水', 'מים', 'に む め'), word('[の]む', '飲む', 'לשתות', 'め ぬ も'), word('や[ま]', '山', 'הר', 'も ほ な'))),
  symbol('hira-h', 'は ひ ふ へ ほ', 'שורת {は}', '{ふ} אינה פ׳ עם שיניים: נושפים בין השפתיים, כמו על נר. כחלקיקים {は} נשמעת {わ} ו-{へ} נשמעת {え}.', 'dakuten hira-n-m hira-y-w',
    role('ה׳ ותנועה', 'בתוך מילה.', word('[は]な', '花', 'פרח', 'ほ ば な'), word('[ほ]ん', '本', 'ספר', 'は ま ぼ'), word('[ひ]と', '人', 'אדם', 'し び ふ')),
    role('נשיפה בין השפתיים', '{ふ}.', word('[ふ]る', '降る', 'לרדת (גשם)', 'ぶ ほ う'), word('[ふ]たり', '二人', 'שני אנשים', 'ぶ う ほ'))),
  symbol('hira-y-w', 'や ゆ よ わ を', '{や}, {ゆ}, {よ}, {わ} ו-{を}', 'י׳ ו״וָה״. {を} נשמעת ״אוֹ״, ומופיעה רק אחרי המושא.', 'yoon vowels hira-n-m',
    role('י׳ ותנועה', ALWAYS_L1, word('[や]ま', '山', 'הר', 'わ ゆ よ'), word('[よ]る', '夜', 'לילה', 'や ゆ お'), word('[ゆ]き', '雪', 'שלג', 'よ や う')),
    role('וָה', '{わ}.', word('[わ]たし', '私', 'אני', 'は や ね'), word('か[わ]', '川', 'נהר', 'は れ や'))),
  symbol('hira-r', 'ら り る れ ろ', 'שורת {ら}', 'לא ר׳ גרונית ולא ל׳. הלשון נוקשת פעם אחת בחיך, כמו ר׳ של קריין רדיו ותיק, אבל קצרה.', 'hira-n-m dakuten hira-t',
    role('נקישה אחת של הלשון', ALWAYS_L1, word('よ[る]', '夜', 'לילה', 'ろ ぬ ど'), word('く[る]ま', '車', 'מכונית', 'ろ づ ぬ'), kana('こ[れ]', 'זה', 'ね で ろ'), word('ふた[り]', '二人', 'שני אנשים', 'い に る'))),
  symbol('dakuten', 'が ざ だ ば ぱ', 'שתי נקודות ועיגול', 'כמו הדגש בעברית: אותו סימן, צליל אחר. שני קווים נותנים קול, עיגול נותן פּ׳.', 'hira-h hira-k hira-t',
    role('שני קווים: עם קול', 'ק׳ לג׳, ס׳ לז׳, ט׳ לד׳, ה׳ לב׳.', word('[が]くせい', '学生', 'סטודנט', 'か ざ だ'), word('か[ぜ]', '風', 'רוח', 'せ げ べ'), word('[だ]れ', '誰', 'מי', 'た ざ が')),
    role('עיגול: פּ׳', 'רק בשורת {は}.', word('いっ[ぽ]ん', '一本', 'אחד ארוך', 'ぼ ほ こ'), word('いっ[ぴ]き', '一匹', 'חיה אחת', 'び ひ ち'))),
  symbol('yoon', 'きゃ しゅ ちょ', '{ゃ}, {ゅ}, {ょ} קטנות', 'סימן קטן נבלע בקודמו: יחד מורה אחת. {きょ} היא הברה אחת, {きよ} שתיים.', 'hira-y-w hira-long geminate',
    role('שני סימנים, מורה אחת', 'אחרי סימן של ״אִי״.', word('お[ちゃ]', 'お茶', 'תה', 'ちや しゃ ちょ'), word('[しゃ]しん', '写真', 'תמונה', 'しや ちゃ しゅ'), word('[りょ]こう', '旅行', 'טיול', 'りよ りゅ ろ'))),
  symbol('hira-long', 'ああ いい うう えい おう', 'תנועה ארוכה', 'הישראלי מאריך הברה כדי להטעים. כאן האורך הוא המילה: {おばさん} דודה, {おばあさん} סבתא.', 'vowels geminate yoon',
    role('מורה נוספת של אותה תנועה', '{う} אחרי {お}, ו-{い} אחרי {え}, רק מאריכות.', kana('おば[あ]さん', 'סבתא', 'っ ん い'), word('こう[こう]', '高校', 'תיכון', 'こ こっ くう'), word('せん[せい]', '先生', 'מורה', 'せ せっ すい'), kana('おじ[い]さん', 'סבא', 'っ ん え'))),
  symbol('geminate', 'っ', '{っ} קטנה', 'לא ״צוּ״, אלא שקט. עוצרים את האוויר למשך מורה שלמה, ואז משחררים. דגש חזק, כמו שהיה פעם בעברית.', 'hira-t hira-long moraic-n',
    role('עצירה של מורה', 'לפני ק׳, ס׳, ט׳ ופּ׳.', word('き[っ]て', '切手', 'בול', 'つ ん い'), word('い[っ]か', '一家', 'משפחה שלמה', 'つ ん い'), word('お[っ]と', '夫', 'בעלי', 'つ ん う'))),
  symbol('moraic-n', 'ん', '{ん}', 'נ׳ שהיא מורה בפני עצמה. לפני פּ׳, ב׳ ומ׳ היא נשמעת מ׳, ובסוף מילה היא עולה לאף.', 'hira-n-m geminate hira-long',
    role('נ׳ של מורה שלמה', 'אף פעם לא בתחילת מילה.', word('ほ[ん]', '本', 'ספר', 'う ぬ む'), word('で[ん]わ', '電話', 'טלפון', 'に う っ'), word('さ[ん]ぽ', '散歩', 'הליכה', 'む っ う'))),
  symbol('devoicing', 'す し く つ', '״אוּ״ ו״אִי״ בלחש', 'כמו שווא: בין שני עיצורים בלי קול, התנועה כמעט נעלמת. המורה נשארת. {です} נשמעת ״דֶס״.', 'hira-s hira-t vowels',
    role('״אוּ״ בלחש', 'ב-{です} וב-{ます} בסוף, ולפני עיצור בלי קול.', word('[す]き', '好き', 'אוהב', 'し つ く'), kana('で[す]', 'הוא, היא', 'し つ ず'), kana('いただきま[す]', 'בתיאבון', 'し つ ず')),
    role('״אִי״ בלחש', '{し}, {き} ו-{ち} לפני עיצור בלי קול.', word('あ[し]た', '明日', 'מחר', 'す ち き'), word('[ひ]とつ', '一つ', 'אחד', 'し ふ い'))),
]

const katakana = [
  symbol('kata-shi-tsu', 'シ ツ', '{シ} מול {ツ}', 'הקווים הקטנים: ב-{シ} הם שוכבים בצד, וב-{ツ} עומדים למעלה. הקו הארוך ב-{シ} עולה, וב-{ツ} יורד.', 'kata-so-n kata-ku-ta kata-epenthesis-u',
    role('שִׁי', '{シ}: קווים שוכבים.', kana('[シ]ャツ', 'חולצה', 'ツ ソ ン'), kana('タク[シ]ー', 'מונית', 'ツ ン ソ')),
    role('צוּ', '{ツ}: קווים עומדים.', kana('シャ[ツ]', 'חולצה', 'シ ソ ン'), kana('スポー[ツ]', 'ספורט', 'シ ン ソ'))),
  symbol('kata-so-n', 'ソ ン', '{ソ} מול {ン}', 'קו קטן אחד. עומד: {ソ}, הארוך יורד. שוכב: {ン}, הארוך עולה.', 'kata-shi-tsu kata-long kata-fu-wa',
    role('סוֹ', '{ソ}.', kana('[ソ]ース', 'רוטב', 'ン シ リ'), kana('パ[ソ]コン', 'מחשב אישי', 'ン ツ リ')),
    role('נ׳ של מורה', '{ン}.', kana('パ[ン]', 'לחם', 'ソ シ リ'), kana('レストラ[ン]', 'מסעדה', 'ソ ツ ノ'))),
  symbol('kata-ku-ta', 'ク タ ケ', '{ク}, {タ} ו-{ケ}', 'אותה צורת גג. ל-{タ} יש קו בפנים, ול-{ケ} הקו חוצה החוצה.', 'kata-fu-wa kata-shi-tsu kata-epenthesis-i',
    role('קוּ, טָה, קֶה', 'לפי הקו שבפנים.', kana('[ク]ロス', 'מפה', 'タ ケ ワ'), kana('[タ]クシー', 'מונית', 'ク ケ ナ'), kana('[ケ]ーキ', 'עוגה', 'ク タ テ'))),
  symbol('kata-fu-wa', 'フ ワ ウ ラ', '{フ}, {ワ}, {ウ} ו-{ラ}', 'מוסיפים קו אחד בכל פעם: {フ} ערומה, {ワ} עם קו בצד, {ウ} עם קו למעלה, {ラ} עם גג.', 'kata-ku-ta kata-so-n kata-small',
    role('פוּ, וָה, אוּ, רָה', 'לפי הקו הנוסף.', kana('[フ]ォーク', 'מזלג', 'ワ ウ ラ'), kana('[ワ]イン', 'יין', 'フ ウ ク'), kana('カメ[ラ]', 'מצלמה', 'フ ウ ヲ'))),
  symbol('kata-long', 'ー', '{ー}, קו ההארכה', 'בהיראגאנה מאריכים בסימן של תנועה. כאן קו אחד, והוא מורה שלמה. {ビル} בניין, {ビール} בירה.', 'kata-clipped kata-so-n kata-epenthesis-u',
    role('עוד מורה של אותה תנועה', 'במקום ״אֶר״ או ״אוֹר״ באנגלית, ובמקום ההטעמה.', kana('ビ[ー]ル', 'בירה', 'ッ ン イ'), kana('コ[ー]ヒー', 'קפה', 'ッ ン ウ'), kana('ス[ー]パー', 'סופרמרקט', 'ッ ン ウ'))),
  symbol('kata-epenthesis-u', 'ク ス ル', 'כלל 1: מוסיפים ״אוּ״', 'ביפנית עיצור לא עומד לבדו. ביותר מ-70% מהמקרים נוספת ״אוּ״. כדי לפענח, מוחקים אותה: {クロス} היא ״קרוֹס״.', 'kata-epenthesis-o kata-epenthesis-i kata-ku-ta',
    role('״אוּ״ נוספת', 'אחרי רוב העיצורים.', kana('[ク]ロス', 'מפה, צלב', 'コ キ カ'), kana('ホテ[ル]', 'מלון', 'ロ リ ラ'), kana('バ[ス]', 'אוטובוס', 'ソ シ サ'))),
  symbol('kata-epenthesis-o', 'ト ド', 'כלל 2: ״אוֹ״ אחרי ט׳ וד׳', '״טוּ״ ו״דוּ״ לא קיימות ביפנית הישנה, ולכן ט׳ וד׳ מקבלות ״אוֹ״. {ヒント} היא ״הִינְט״.', 'kata-epenthesis-u kata-epenthesis-i kata-small',
    role('״אוֹ״ נוספת', 'רק אחרי ט׳ וד׳.', kana('ヒン[ト]', 'רמז', 'ツ テ タ'), kana('ベッ[ド]', 'מיטה', 'ズ デ ダ'), kana('レス[ト]ラン', 'מסעדה', 'ツ テ タ'))),
  symbol('kata-epenthesis-i', 'チ ジ', 'כלל 3: ״אִי״ אחרי צ׳ וג׳', 'צ׳ וג׳ בסוף מילה מקבלות ״אִי״. {マッチ} היא ״מאץ׳״, ובדרך נוספה גם עצירה.', 'kata-epenthesis-u kata-epenthesis-o kata-shi-tsu',
    role('״אִי״ נוספת', 'אחרי צ׳ וג׳, ובכמה מילים ישנות גם אחרי ק׳.', kana('マッ[チ]', 'גפרור, משחק', 'ツ ト シ'), kana('ペー[ジ]', 'עמוד', 'ズ ド チ'), kana('ケー[キ]', 'עוגה', 'ク コ チ'))),
  symbol('kata-small', 'ファ ティ フォ', 'תנועה קטנה: צליל שיובא', 'צלילים שלא היו ביפנית נבנו מסימן גדול ותנועה קטנה: {ファ} היא ״פָה״, {ティ} היא ״טִי״.', 'kata-fu-wa kata-epenthesis-o kata-long',
    role('שני סימנים, מורה אחת', 'במילים שהגיעו מאנגלית.', kana('[フォ]ーク', 'מזלג', 'ホ フ ファ'), kana('パー[ティ]ー', 'מסיבה', 'チ テ ディ'), kana('ソ[ファ]ー', 'ספה', 'ハ フ フォ'))),
  symbol('kata-clipped', 'コン テレ パソ', 'מילים שנחתכו', 'מילה ארוכה נחתכת לשתיים, שלוש או ארבע מורות: {テレビ} היא ההתחלה של ״טלוויזיה״. לכן לא מזהים אותה מיד.', 'kata-long kata-epenthesis-u kata-epenthesis-o',
    role('רק ההתחלה נשארת', 'במילים יומיומיות.', kana('[テレ]ビ', 'טלוויזיה', 'テー テル デレ'), kana('[コン]ビニ', 'חנות נוחות', 'コー コソ ゴン'), kana('[パソ]コン', 'מחשב אישי', 'パン パー バソ'))),
]

const pitch = [
  symbol('pitch-flat', 'LHH-H', 'שטוח: {平板}', 'מתחיל נמוך, עולה, ונשאר למעלה גם על החלקיק. ישראלי נוטה להוריד בסוף. לא כאן.', 'pitch-last pitch-middle pitch-first',
    role('עולה ולא יורד', 'הדפוס הנפוץ ביותר.', word('さかなが [LHH-H]', '魚が', 'דג (נושא)', 'HLL-L LHL-L LHH-L'), word('みずが [LH-H]', '水が', 'מים (נושא)', 'HL-L LH-L LL-H'), word('あめが [LH-H]', '飴が', 'סוכרייה (נושא)', 'HL-L LH-L LL-H'))),
  symbol('pitch-first', 'HL', 'ראש גבוה: {頭高}', 'המורה הראשונה גבוהה, ומיד יורדים. זה דומה להטעמה מלעילית, אבל בלי להאריך ובלי להתחזק.', 'pitch-flat pitch-last pitch-middle',
    role('יורד אחרי המורה הראשונה', 'במילים קצרות רבות.', word('あめ [HL]', '雨', 'גשם', 'LH HH LL'), word('はし [HL]', '箸', 'מקלות אכילה', 'LH HH LL'), word('ねこ [HL]', '猫', 'חתול', 'LH HH LL'))),
  symbol('pitch-middle', 'LHL', 'אמצע גבוה: {中高}', 'עולה, ויורד לפני הסוף. המורה הגבוהה אינה ארוכה יותר מהאחרות.', 'pitch-first pitch-flat pitch-last',
    role('יורד בתוך המילה', 'בתארים ובפעלים רבים.', word('たまご [LHL]', '卵', 'ביצה', 'HLL LHH LLH'), word('たべる [LHL]', '食べる', 'לאכול', 'HLL LHH LLH'), word('たかい [LHL]', '高い', 'גבוה', 'HLL LHH LLH'))),
  symbol('pitch-last', 'LH-L', 'זנב גבוה: {尾高}', 'לבדה נשמעת כמו מילה שטוחה. הירידה מתגלה רק על החלקיק: {橋が} יורד, {端が} לא.', 'pitch-flat pitch-middle pitch-first',
    role('יורד רק על החלקיק', 'צריך {が}, {を} או {は} כדי לשמוע.', word('はしが [LH-L]', '橋が', 'גשר (נושא)', 'LH-H HL-L HH-H'), word('はなが [LH-L]', '花が', 'פרח (נושא)', 'LH-H HL-L HH-H'), word('やまが [LH-L]', '山が', 'הר (נושא)', 'LH-H HL-L HH-H'))),
  symbol('pitch-not-length', 'ː ↓', 'גובה בלי אורך', 'בעברית הברה מוטעמת ארוכה יותר, וכמעט רק בכך מזהים אותה. כאן שני דברים נפרדים: אורך הוא מורה, הטעמה היא ירידה.', 'pitch-first pitch-middle pitch-flat',
    role('קצר וגבוה', 'גבוה, בלי למתוח.', word('えき [HL]', '駅', 'תחנה', 'LH HːL LL'), word('いま [HL]', '今', 'עכשיו', 'LH HːL LL')),
    role('ארוך ונמוך', 'מותחים, בלי להדגיש.', word('こうこう [LHHH]', '高校', 'תיכון', 'HLLL LHHL LHLL'), word('とうきょう [LHHH]', '東京', 'טוקיו', 'HLLL LHHL LHLL'))),
  symbol('pitch-verb-shift', '↓+て', 'פועל עם ירידה זז', 'ב-{食べる} הירידה אחרי {べ}, וב-{食べて} אחרי {た}. הצורה משנה את המנגינה.', 'pitch-verb-flat pitch-middle pitch-first',
    role('בצורת המילון', 'הירידה לפני הסוף.', word('たべる [LHL]', '食べる', 'לאכול', 'HLL LHH LLH'), word('おきる [LHL]', '起きる', 'לקום', 'HLL LHH LLH')),
    role('בצורת {て}', 'הירידה זזה מורה אחת אחורה.', word('たべて [HLL]', '食べて', 'אוכל ו־', 'LHL LHH LLH'), word('おきて [HLL]', '起きて', 'קם ו־', 'LHL LHH LLH'))),
  symbol('pitch-verb-flat', '→+て', 'פועל שטוח נשאר שטוח', '{行く} שטוח, ולכן גם {行って}. אבל ב-{ます} כולם יורדים באותו מקום: אחרי {ま}.', 'pitch-verb-shift pitch-flat pitch-middle',
    role('בלי ירידה, בכל צורה', 'בפעלים שטוחים.', word('いって [LHH]', '行って', 'הולך ו־', 'HLL LHL LLH'), word('ねて [LH]', '寝て', 'ישן ו־', 'HL HH LL')),
    role('ירידה אחרי {ま}', 'בכל פועל עם {ます}.', word('いきます [LHHL]', '行きます', 'הולך', 'HLLL LHLL LHHH'), word('たべます [LHHL]', '食べます', 'אוכל', 'HLLL LHLL LHHH'))),
  symbol('pitch-compound', '↓1', 'מילה מורכבת: ירידה אחת', 'שתי מילים שהתחברו מקבלות מנגינה אחת. מקסימום ירידה אחת במילה, גם אם היא ארוכה.', 'pitch-flat pitch-first pitch-middle',
    role('ירידה אחת לכל היותר', 'החלק השני קובע.', word('なまビール [LHHLL]', '生ビール', 'בירה מהחבית', 'HLHLL LHLHL HHHHH'), word('にほんご [LHHH]', '日本語', 'יפנית', 'HLHL LHLH HLLL'), word('としょかん [LHLL]', '図書館', 'ספרייה', 'HLHL LHHH HLLL'))),
]

const ALONE_L1 = 'לבד, או עם סיומת בהיראגאנה: קריאה יפנית.'
const JOINED_L1 = 'בצירוף של שני קאנג׳י: לרוב קריאה סינית.'

const kanji = [
  symbol('kanji-yama', '山', 'הר', 'שלוש פסגות. לבד {やま}, וליד הר מסוים {さん}. לא משננים רשימת קריאות, אלא מילים.', 'kanji-hi kanji-mizu kanji-dai',
    role('{やま}', ALONE_L1, word('[やま]', '山', 'הר', 'さん ざん かわ')),
    role('{さん}, {ざん}', JOINED_L1, word('か[ざん]', '火山', 'הר געש', 'やま さん がん'), word('ふじ[さん]', '富士山', 'הר פוג׳י', 'やま ざん せん'))),
  symbol('kanji-hi', '火', 'אש', 'להבה עם ניצוצות. לבד {ひ}, בצירוף {か}.', 'kanji-hito kanji-mizu kanji-nichi',
    role('{ひ}', ALONE_L1, word('[ひ]', '火', 'אש', 'か び ほ')),
    role('{か}', JOINED_L1, word('[か]ざん', '火山', 'הר געש', 'ひ が さ'), word('[か]ようび', '火曜日', 'יום שלישי', 'ひ すい び'))),
  symbol('kanji-den', '電', 'חשמל', 'גשם למעלה וברק למטה. רק קריאה אחת, {でん}, ולכן זה הקאנג׳י הכי משתלם.', 'kanji-kuruma kanji-mizu kanji-gaku',
    role('{でん}', JOINED_L1, word('[でん]わ', '電話', 'טלפון', 'てん だん せん'), word('[でん]しゃ', '電車', 'רכבת', 'てん だん ぜん'), word('[でん]き', '電気', 'חשמל', 'てん げん だん'))),
  symbol('kanji-shoku', '食', 'לאכול, אוכל', 'עם {べる} זה {た}. בלי סיומת, בצירוף, זה {しょく}. הסיומת היא הרמז.', 'kanji-iku kanji-sei kanji-gaku',
    role('{た}', ALONE_L1, word('[た]べる', '食べる', 'לאכול', 'しょく の だ')),
    role('{しょく}', JOINED_L1, word('[しょく]じ', '食事', 'ארוחה', 'た しゅう ちょく'), word('[しょく]どう', '食堂', 'חדר אוכל', 'た しゅう しょう'))),
  symbol('kanji-hito', '人', 'אדם', 'שתי רגליים. {にん} סופר אנשים, {じん} אומר מאיפה הם.', 'kanji-dai kanji-hi kanji-sei',
    role('{ひと}', ALONE_L1, word('[ひと]', '人', 'אדם', 'にん じん いと')),
    role('{にん}', 'אחרי מספר, משלוש והלאה.', word('さん[にん]', '三人', 'שלושה אנשים', 'じん ひと ねん')),
    role('{じん}', 'אחרי שם של ארץ.', word('にほん[じん]', '日本人', 'יפני, יפנית', 'にん ひと しん'))),
  symbol('kanji-nichi', '日', 'שמש, יום', 'הסימן עם הכי הרבה קריאות. לכן לומדים אותו רק בתוך מילים, ובתאריכים כל יום הוא מילה.', 'kanji-hi kanji-sei kanji-hito',
    role('{に}, {にち}', JOINED_L1, word('[に]ほん', '日本', 'יפן', 'ひ にち じつ'), word('[にち]ようび', '日曜日', 'יום ראשון', 'ひ に か')),
    role('{か}', 'בימי החודש.', word('みっ[か]', '三日', 'השלישי בחודש', 'にち ひ び'), word('よう[か]', '八日', 'השמיני בחודש', 'にち ひ じつ'))),
  symbol('kanji-mizu', '水', 'מים', 'זרם באמצע ונתזים בצדדים. לבד {みず}, ובצירוף {すい}.', 'kanji-hi kanji-yama kanji-den',
    role('{みず}', ALONE_L1, word('[みず]', '水', 'מים', 'すい みち ひ')),
    role('{すい}', JOINED_L1, word('[すい]ようび', '水曜日', 'יום רביעי', 'みず か もく'))),
  symbol('kanji-sei', '生', 'חיים, טרי', 'המילה מחליטה: ב-{先生} זה {せい}, ב-{生ビール} זה {なま}. בלי הקשר אין תשובה.', 'kanji-gaku kanji-nichi kanji-shoku',
    role('{せい}', JOINED_L1, word('せん[せい]', '先生', 'מורה', 'なま せ しょう'), word('がく[せい]', '学生', 'סטודנט', 'なま せ しょう')),
    role('{なま}', 'טרי, לא מבושל או מהחבית.', word('[なま]ビール', '生ビール', 'בירה מהחבית', 'せい しょう いき')),
    role('{う}', 'עם הסיומת {まれる}.', word('[う]まれる', '生まれる', 'להיוולד', 'なま い せい'))),
  symbol('kanji-iku', '行', 'ללכת', 'גם ״בנק״ וגם ״טיול״ מסתיימים ב״ללכת״. שם הוא {こう}.', 'kanji-shoku kanji-kuruma kanji-gaku',
    role('{い}', ALONE_L1, word('[い]く', '行く', 'ללכת אל', 'こう ゆう き')),
    role('{こう}', JOINED_L1, word('りょ[こう]', '旅行', 'טיול', 'いく ごう こ'), word('ぎん[こう]', '銀行', 'בנק', 'いく ごう こ'))),
  symbol('kanji-kuruma', '車', 'רכב', 'מרכבה מלמעלה: ציר ושני גלגלים. לבד {くるま}, בצירוף {しゃ}.', 'kanji-den kanji-iku kanji-gaku',
    role('{くるま}', ALONE_L1, word('[くるま]', '車', 'מכונית', 'しゃ でん くろ')),
    role('{しゃ}', JOINED_L1, word('でん[しゃ]', '電車', 'רכבת', 'くるま さ じゃ'), word('じてん[しゃ]', '自転車', 'אופניים', 'くるま さ じゃ'))),
  symbol('kanji-gaku', '学', 'ללמוד', 'ילד מתחת לגג. לפני {こう} הקריאה נבלעת בעצירה: {がっこう}.', 'kanji-sei kanji-den kanji-shoku',
    role('{がく}, {がっ}', JOINED_L1, word('[がく]せい', '学生', 'סטודנט', 'がっ まな かく'), word('[がっ]こう', '学校', 'בית ספר', 'がく まな かっ')),
    role('{まな}', ALONE_L1, word('[まな]ぶ', '学ぶ', 'ללמוד', 'がく なら よ'))),
  symbol('kanji-dai', '大', 'גדול', 'אדם שפורש ידיים. {おお} עם {きい}, ובצירופים {だい} או {たい}: לומדים עם המילה.', 'kanji-hito kanji-hi kanji-yama',
    role('{おお}', ALONE_L1, word('[おお]きい', '大きい', 'גדול', 'お だい たい')),
    role('{だい}, {たい}', JOINED_L1, word('[だい]がく', '大学', 'אוניברסיטה', 'たい おお だ'), word('[たい]へん', '大変', 'קשה, מתיש', 'だい おお た'))),
]

const groups = [
  {
    id: 'hiragana',
    titleL1: 'היראגאנה ומורות מיוחדות',
    descriptionL1: 'סימן אחד, מורה אחת. ואיפה המורה ארוכה, שקטה או בלחש.',
    symbolNounL1: 'הסימן',
    isBasic: true,
    symbols: hiragana,
  },
  {
    id: 'katakana',
    titleL1: 'קטאקאנה ומפענח המילים הזרות',
    descriptionL1: 'סימנים שמתבלבלים, ושלושה כללים שמחזירים מילה יפנית לצורה שאתם מכירים.',
    symbolNounL1: 'הסימן',
    symbols: katakana,
  },
  {
    id: 'pitch',
    titleL1: 'גובה הקול: {高低アクセント}',
    descriptionL1: 'ארבעה דפוסים. {H} הוא גבוה, {L} הוא נמוך, ואחרי הקו בא החלקיק.',
    symbolNounL1: 'המנגינה',
    symbols: pitch,
  },
  {
    id: 'kanji',
    titleL1: 'קאנג׳י במילים שלמות',
    descriptionL1: 'סימן אחד, כמה קריאות. המילה מחליטה איזו.',
    symbolNounL1: 'הקריאה',
    symbols: kanji,
  },
]

export const seedScriptSystem: ScriptSystem = {
  copyL1: {
    tabL1: 'סימנים',
    titleL1: 'סימנים, מורות ומנגינה',
    introL1: 'לא משננים טבלאות. לומדים מה נשמע ובאיזה אורך, איך מפענחים מילה זרה, ואיך קאנג׳י נקרא בתוך מילה.',
    practiceL1: 'תרגול סימנים',
    backL1: 'חזרה לסימנים',
    missingL1: 'את הסימן החסר',
    spellingL1: 'הקשיבו והשלימו את הסימן החסר',
    spellingTitleL1: 'השלמת סימנים',
  },
  groups: groups.map(({ symbols: _, ...group }, i) => ({ ...group, order: i + 1 })),
  symbols: groups
    .flatMap(({ id: groupId, symbols }) => symbols.map((source) => ({ ...source, groupId })))
    .map((source, index) => ({ ...source, order: index + 1 })),
  basicCardIds: ['hiragana-only'],
}

/** Every word that needs a clip, once, as it is printed. */
export const letterAudioWords: readonly string[] = [
  ...new Map(
    seedScriptSystem.symbols
      .flatMap(({ roles }) =>
        roles.flatMap(({ exampleWord, exampleScript, moreWords = [] }) => [
          { word: exampleWord, script: exampleScript },
          ...moreWords,
        ]),
      )
      .map(({ word: marked, script = marked.replace(/[[\]]/g, '') }) => [letterAudioPath(script), script]),
  ).values(),
]
