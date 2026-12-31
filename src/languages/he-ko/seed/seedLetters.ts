import type { ScriptSymbol, ScriptSystem, SymbolRole } from '../../../engine/types'
import { audioUrl, textSlug } from './audioPaths'

export const letterAudioPath = (script: string) => `letters/${textSlug(script)}`

interface Word {
  /** The word or its sound, with what is missing in brackets. The missing part is a whole block. */
  marked: string
  /** The word as it is printed. */
  script: string
  glossL1: string
  rivals: readonly string[]
}

/** @param rivals Three, with spaces between them. */
const heard = (marked: string, script: string, glossL1: string, rivals: string): Word => ({
  marked,
  script,
  glossL1,
  rivals: rivals.split(' '),
})

/** A word that is said as it is written: nothing to show beside it. */
const word = (marked: string, glossL1: string, rivals: string) =>
  heard(marked, marked.replace(/[[\]]/g, ''), glossL1, rivals)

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

const LENIS_L1 = 'בתחילת מילה: בלי קול ובלי נשיפה חזקה, והקול שאחריו נמוך. בין תנועות נשמע קול.'
const FORTIS_L1 = 'הגרון מתהדק, והתנועה יוצאת מיד, בלי שום אוויר.'
const ASPIRATED_L1 = 'נשיפה ארוכה שמזיזה נייר, והקול שאחריה גבוה.'

const consonants = [
  symbol('stop-g', 'ㄱ ㄲ ㅋ', 'שלישיית ק׳', 'בעברית יש שתיים, ג׳ וק׳, והקול מבדיל. בסיאול כל השלוש מתחילות בלי קול: מבדילים הנשיפה וגובה הקול.', 'stop-d stop-b stop-j final-g',
    role('{ㄱ} עדינה, נמוכה', LENIS_L1, word('[기]차', 'רכבת', '끼 키 지'), word('[가]방', 'תיק', '까 카 다')),
    role('{ㄲ} מתוחה', FORTIS_L1, word('[꼬]리', 'זנב', '고 코 또'), word('도[끼]', 'גרזן', '기 키 띠')),
    role('{ㅋ} נשופה, גבוהה', ASPIRATED_L1, word('[커]피', 'קפה', '거 꺼 코'), word('[카]드', 'כרטיס', '가 까 타'))),
  symbol('stop-d', 'ㄷ ㄸ ㅌ', 'שלישיית ט׳', 'ט׳ עברית נופלת באמצע, ולכן {달}, {딸} ו-{탈} נשמעות לנו אותה מילה. הקשיבו לגובה: {탈} מתחילה גבוה.', 'stop-g stop-b stop-j final-d',
    role('{ㄷ} עדינה, נמוכה', LENIS_L1, word('[달]', 'ירח', '딸 탈 돌'), word('[다]리', 'רגל, גשר', '따 타 가')),
    role('{ㄸ} מתוחה', FORTIS_L1, word('[딸]', 'בת', '달 탈 똘'), word('[떡]', 'עוגת אורז', '덕 턱 똑')),
    role('{ㅌ} נשופה, גבוהה', ASPIRATED_L1, word('[탈]', 'מסכה', '달 딸 털'), word('[토]마토', 'עגבנייה', '도 또 포'))),
  symbol('stop-b', 'ㅂ ㅃ ㅍ', 'שלישיית פּ׳', '{ㅂ} אינה ב׳ עברית: בתחילת מילה אין בה קול. {ㅍ} אינה פ׳ רפה: השפתיים נסגרות.', 'stop-g stop-d stop-j final-b',
    role('{ㅂ} עדינה, נמוכה', LENIS_L1, word('[불]', 'אש', '뿔 풀 볼'), word('[바]다', 'ים', '빠 파 마')),
    role('{ㅃ} מתוחה', FORTIS_L1, word('[뿔]', 'קרן של חיה', '불 풀 뽈'), word('[빵]', 'לחם', '방 팡 뻥')),
    role('{ㅍ} נשופה, גבוהה', ASPIRATED_L1, word('[풀]', 'דשא, דבק', '불 뿔 폴'), word('[포]도', 'ענבים', '보 뽀 호'))),
  symbol('stop-j', 'ㅈ ㅉ ㅊ', 'שלישיית צ׳', 'צ׳ עברית קרובה ל-{ㅊ}. {ㅈ} רכה ממנה ונמוכה, ו-{ㅉ} בלי אוויר בכלל.', 'sibilant stop-d stop-g palatal',
    role('{ㅈ} עדינה, נמוכה', LENIS_L1, word('[자]다', 'לישון', '짜 차 사'), word('[지]도', 'מפה', '찌 치 시')),
    role('{ㅉ} מתוחה', FORTIS_L1, word('[짜]다', 'מלוח', '자 차 싸'), word('가[짜]', 'מזויף', '자 차 싸')),
    role('{ㅊ} נשופה, גבוהה', ASPIRATED_L1, word('[차]다', 'קר; לבעוט', '자 짜 타'), word('[치]마', 'חצאית', '지 찌 시'))),
  symbol('sibilant', 'ㅅ ㅆ', 'זוג ס׳', 'רק שתיים. {ㅅ} עם מעט אוויר אחריה, {ㅆ} חדה ומתוחה. לפני ״אִי״ שתיהן ״שׁ״.', 'stop-j stop-d initial-h',
    role('{ㅅ} עם אוויר', 'נשמע רווח קטן של אוויר לפני התנועה.', word('[살]', 'בשר הגוף; גיל', '쌀 잘 설'), word('[시]', 'שיר, פואמה', '씨 지 치')),
    role('{ㅆ} מתוחה', 'חדה וארוכה, והתנועה מתחילה מיד.', word('[쌀]', 'אורז לא מבושל', '살 짤 썰'), word('[씨]', 'זרע', '시 찌 치'))),
  symbol('initial-n', 'ㄴ', 'נ׳', 'כמו נ׳, אבל בתחילת מילה חלשה יותר. לפעמים היא נשמעת כמעט ד׳.', 'initial-m initial-r nasal-change',
    role('נ׳', 'בתחילת בלוק.', word('[나]무', 'עץ', '다 마 라'), word('[누]나', 'אחות גדולה', '루 무 두'))),
  symbol('initial-m', 'ㅁ', 'מ׳', 'בתחילת מילה היא מאבדת חלק מהאף, ונשמעת קצת כמו ב׳.', 'initial-n stop-b nasal-change',
    role('מ׳', 'בתחילת בלוק.', word('[모]자', 'כובע', '보 노 무'), word('[물]', 'מים', '불 눌 몰'))),
  symbol('initial-r', 'ㄹ', 'ר׳ ול׳ באות אחת', 'בין תנועות: נקישה אחת של הלשון, לא ר׳ גרונית. בסוף הברה: ל׳. כפולה: ל׳ ארוכה.', 'initial-n final-l liquid',
    role('נקישה קצרה', 'בין תנועות.', word('나[라]', 'מדינה', '나 다 하'), word('머[리]', 'ראש, שיער', '니 이 디')),
    role('ל׳ ארוכה', 'שתי {ㄹ} צמודות.', word('빨[래]', 'כביסה', '내 애 대'), word('달[라]', 'שונה', '나 아 다'))),
  symbol('silent-ng', 'ㅇ', 'עיגול ריק', 'בראש בלוק היא רק מקום ריק, כמו א׳. למטה היא ״נְג״ באף, בלי ג׳ בסוף.', 'initial-h final-nasals linking',
    role('שקט', 'בראש הבלוק: התנועה לבדה.', word('[아]이', 'ילד', '하 가 어'), word('[오]이', 'מלפפון', '호 고 어')),
    role('״נְג״ באף', 'בתחתית הבלוק.', word('[방]', 'חדר', '반 밤 박'), word('[강]', 'נהר', '간 감 각'))),
  symbol('initial-h', 'ㅎ', 'ה׳', 'כמו ה׳, אבל חלשה: בין תנועות היא כמעט נעלמת, כמו אצל רוב הישראלים.', 'silent-ng aspiration h-drop',
    role('ה׳', 'חזקה רק בתחילת מילה.', word('[하]늘', 'שמיים', '아 카 가'), word('[허]리', 'מותן, גב תחתון', '어 호 커'))),
]

const vowels = [
  symbol('vowel-a', 'ㅏ', '״אָה״', 'כמו קמץ. הקו הקצר מימין לקו הארוך.', 'vowel-eo vowel-ya vowel-i',
    role('״אָה״', 'תנועה אנכית: העיצור משמאלה.', word('[나]비', 'פרפר', '너 노 니'), word('[사]자', 'אריה', '서 시 소'))),
  symbol('vowel-eo', 'ㅓ', '״אוֹ״ בשפתיים רפויות', 'אין אותה בעברית. אמרו ״אוֹ״, ואז הרפו את השפתיים עד שאין עיגול. הקו הקצר משמאל.', 'vowel-o vowel-a vowel-yeo',
    role('שפתיים רפויות', 'הלסת יורדת מעט. בתעתיק: °.', word('[어]디', 'איפה', '오 아 으'), word('[머]리', 'ראש', '모 마 무'), word('[거]리', 'רחוב', '고 가 그'))),
  symbol('vowel-i', 'ㅣ', '״אִי״', 'כמו חיריק. קו אחד: אדם עומד.', 'vowel-eu vowel-a vowel-ui',
    role('״אִי״', 'תנועה אנכית.', word('[이]', 'שן', '으 아 의'), word('[기]린', 'ג׳ירפה', '그 가 거'))),
  symbol('vowel-ya', 'ㅑ', '״יָה״', 'קו קצר שני מוסיף י׳. הכלל זהה בכל התנועות.', 'vowel-a vowel-yeo vowel-yo',
    role('״יָה״', '{ㅏ} עם עוד קו.', word('[야]구', 'בייסבול', '아 여 요'), word('이[야]기', 'סיפור', '아 여 유'))),
  symbol('vowel-yeo', 'ㅕ', '״יוֹ״ רפויה', '{ㅓ} עם י׳. {여} רפויה מול {요} מעוגלת, בדיוק כמו {어} מול {오}.', 'vowel-yo vowel-eo vowel-ya',
    role('״יוֹ״ בשפתיים רפויות', '{ㅓ} עם עוד קו.', word('[여]름', 'קיץ', '요 어 야'), word('[겨]울', 'חורף', '교 거 갸'))),
  symbol('vowel-o', 'ㅗ', '״אוֹ״ מעוגלת', 'מעוגלת יותר מחולם עברי, כמעט ״אוּ״. השפתיים יוצאות החוצה.', 'vowel-eo vowel-u vowel-yo',
    role('שפתיים מעוגלות', 'תנועה אופקית: העיצור למעלה.', word('[오]리', 'ברווז', '어 우 으'), word('[고]래', 'לווייתן', '거 구 그'), word('[모]래', 'חול', '머 무 마'))),
  symbol('vowel-u', 'ㅜ', '״אוּ״ מעוגלת', 'כמו שורוק, עם שפתיים בחוץ. בלי העיגול זו כבר {ㅡ}.', 'vowel-eu vowel-o vowel-yu',
    role('שפתיים מעוגלות', 'הקו הקצר יורד למטה.', word('[우]산', 'מטרייה', '으 오 어'), word('[구]두', 'נעל אלגנטית', '그 고 거'), word('[굴]', 'צדפה', '글 골 걸'))),
  symbol('vowel-eu', 'ㅡ', '״אוּ״ בחיוך', 'אמרו ״אוּ״, ופרשו את השפתיים כמו בחיוך. קרובה לשווא נע שמתארך.', 'vowel-u vowel-i vowel-eo',
    role('שפתיים פרושות', 'קו שוכב. בתעתיק: °.', word('[그]림', 'ציור', '구 고 거'), word('[글]', 'כתיבה, טקסט', '굴 골 길'), word('[스]키', 'סקי', '수 시 서'))),
  symbol('vowel-yo', 'ㅛ', '״יוֹ״ מעוגלת', 'הסיומת {요} של כל משפט מנומס. בסוף משפט היא נשמעת לפעמים כמעט {여}.', 'vowel-yeo vowel-o vowel-yu',
    role('״יוֹ״ מעוגלת', '{ㅗ} עם עוד קו.', word('[요]리', 'בישול', '여 오 유'), word('[교]실', 'כיתה', '겨 고 규'))),
  symbol('vowel-yu', 'ㅠ', '״יוּ״', 'י׳ ושורוק. שני קווים יורדים, ולכן גם סימן של דמעות בהודעות.', 'vowel-u vowel-yo vowel-eu',
    role('״יוּ״', '{ㅜ} עם עוד קו.', word('[유]리', 'זכוכית', '우 요 으'), word('[휴]지', 'טישו', '후 효 흐'))),
  symbol('vowel-wa', 'ㅘ ㅙ ㅚ', '״וָה״ ו״וֶה״', 'תנועה אופקית ואנכית באותו בלוק: {ㅗ} + {ㅏ}. {ㅙ} ו-{ㅚ} נשמעות היום אותו דבר, ״וֶה״.', 'vowel-wo vowel-o vowel-a',
    role('״וָה״', '{ㅘ}.', word('[과]자', 'חטיף', '가 고 궈'), word('[화]가', 'צייר', '하 호 훠')),
    role('״וֶה״', '{ㅙ} ו-{ㅚ}.', word('[왜]', 'למה', '와 애 워'), word('[외]국', 'חוץ לארץ', '와 오 위'))),
  symbol('vowel-wo', 'ㅝ ㅟ', '״ווֹ״ רפויה ו״וִי״', '{ㅜ} + {ㅓ}: מתחילים בעיגול ומרפים. {ㅟ}: מתחילים בעיגול ועוברים לחיוך.', 'vowel-wa vowel-u vowel-eo',
    role('״ווֹ״ רפויה', '{ㅝ}.', word('[원]', 'וון (המטבע)', '완 운 언'), word('더[워]', 'חם', '와 우 어')),
    role('״וִי״', '{ㅟ}.', word('[귀]', 'אוזן', '구 기 과'), word('[위]', 'מעל', '우 이 와'))),
  symbol('vowel-ui', 'ㅢ', '{의}', 'שלוש דרכים: בראש מילה {의}, באמצע ״אִי״, וכחלקיק של שייכות ״אֶה״.', 'vowel-eu vowel-i vowel-wo',
    role('שתי תנועות מחוברות', 'רק בראש מילה.', word('[의]자', 'כיסא', '이 으 위'), word('[의]사', 'רופא', '이 으 위')),
    role('״אִי״', 'בתוך מילה.', heard('회[이]', '회의', 'ישיבה', '의 으 위'), heard('주[이]', '주의', 'זהירות', '의 으 위'))),
  symbol('vowel-ae-e', 'ㅐ ㅔ', '{애} ו-{에}: אותו צליל', 'כמו כ׳ וק׳: פעם נשמעו אחרת, והיום רק הכתיב מבדיל. לא תמצאו כאן תרגיל שמיעה עליהן, כי אין מה לשמוע.', 'vowel-i vowel-a vowel-wa',
    role('״אֶה״', 'שתיהן. לומדים עם המילה איזו כותבים.', word('[개]', 'כלב', '가 거 기'), word('[게]', 'סרטן (החיה)', '거 기 가'), word('[배]', 'אגס; בטן; אונייה', '바 비 버'))),
]

const finals = [
  symbol('final-d', 'ㅅ ㅈ ㅊ ㅌ', 'סיום ט׳', 'חמש אותיות, סיום אחד: הלשון נסגרת ולא משתחררת. הכתיב מחכה לתנועה הבאה.', 'final-g final-b linking',
    role('ט׳ סגורה', 'כשאין אחריה תנועה.', heard('[꼳]', '꽃', 'פרח', '꼭 꼽 꼰'), heard('[옫]', '옷', 'בגד', '옥 옵 온'), heard('[낟]', '낮', 'שעות היום', '낙 납 난'))),
  symbol('final-g', 'ㄱ ㄲ ㅋ', 'סיום ק׳', '{밖} ו-{박} נשמעות אותו דבר. ק׳ נסגרת בגרון, בלי אוויר בסוף.', 'final-d final-b stop-g',
    role('ק׳ סגורה', 'כשאין אחריה תנועה.', heard('[박]', '밖', 'חוץ', '받 밥 방'), heard('부[억]', '부엌', 'מטבח', '얻 업 엉'), word('[책]', 'ספר', '챈 챕 챙'))),
  symbol('final-b', 'ㅂ ㅍ', 'סיום פּ׳', 'השפתיים נסגרות ונשארות סגורות. ישראלי נוטה לפתוח אותן ולהוסיף הברה.', 'final-d final-g stop-b',
    role('פּ׳ סגורה', 'כשאין אחריה תנועה.', heard('[압]', '앞', 'לפני', '악 앋 암'), heard('[입]', '잎', 'עלה', '익 읻 임'), word('[집]', 'בית', '직 짐 진'))),
  symbol('final-nasals', 'ㄴ ㅁ ㅇ', 'שלושה סיומים באף', 'נ׳, מ׳ ו״נְג״. האחרונה אינה נ׳ + ג׳: האוויר יוצא רק מהאף.', 'final-l silent-ng nasal-change',
    role('נ׳, מ׳, ״נְג״', 'הלשון, השפתיים או הגרון נסגרים.', word('[산]', 'הר', '삼 상 살'), word('[삼]', 'שלוש', '산 상 사'), word('[상]', 'שולחן; פרס', '산 삼 살'))),
  symbol('final-l', 'ㄹ', 'סיום ל׳', 'ל׳ קדמית ודקה, לא ל׳ אנגלית כהה.', 'final-nasals initial-r liquid',
    role('ל׳', 'כשאין אחריה תנועה.', word('[별]', 'כוכב', '변 병 벽'), word('[길]', 'דרך', '긴 김 깅'))),
  symbol('linking', 'ㄱ→ㅇ', 'קישור: {연음}', 'הסיום קופץ למקום הריק של {ㅇ}. גם בעברית מהירה ״בית־אבות״ נשמע ״בֵּי־תָבוֹת״.', 'final-d silent-ng double-link',
    role('העיצור עובר הלאה', 'לפני בלוק שמתחיל ב-{ㅇ}.', heard('한[구거]', '한국어', 'קוריאנית', '구커 국거 군거'), heard('[머거]요', '먹어요', 'אוכל', '먹거 머커 멍어'), heard('[꼬치]', '꽃이', 'פרח (נושא)', '꼬시 꼬디 꼳이'))),
  symbol('tensing', 'ㄱ+ㄱ', 'מתיחה: {경음화}', 'אחרי סיום סגור, עיצור עדין נמתח. לא צריך להתאמץ: הגרון כבר סגור.', 'nasal-change aspiration final-g',
    role('עדין נעשה מתוח', 'אחרי ק׳, ט׳ או פּ׳ סגורות.', heard('학[꾜]', '학교', 'בית ספר', '교 쿄 뇨'), heard('식[땅]', '식당', 'מסעדה', '당 탕 낭'), heard('숙[쩨]', '숙제', 'שיעורי בית', '제 체 네'))),
  symbol('nasal-change', 'ㄱ+ㅁ', 'אפיון: {비음화}', 'סיום סגור לפני נ׳ או מ׳ עולה לאף: ק׳ ל״נְג״, ט׳ לנ׳, פּ׳ למ׳.', 'tensing final-nasals liquid',
    role('פּ׳ נעשית מ׳', 'בכל {합니다} ו-{입니다}.', heard('[함]니다', '합니다', 'עושה (רשמי)', '합 한 항'), heard('[임]니다', '입니다', 'הוא (רשמי)', '입 인 잉')),
    role('ק׳ נעשית ״נְג״', 'לפני נ׳ או מ׳.', heard('[항]년', '학년', 'כיתה', '학 한 함'), heard('[궁]물', '국물', 'הנוזל של המרק', '국 군 굼'))),
]

const advanced = [
  symbol('aspiration', 'ㄱ+ㅎ', 'נשיפה: {격음화}', 'ה׳ שנוגעת בעיצור עדין נבלעת בו והופכת אותו לנשוף, משני הצדדים.', 'h-drop tensing palatal',
    role('שניים נעשים אחד', '{ㅎ} לפני או אחרי ק׳, ט׳, פּ׳, צ׳.', heard('[추카]', '축하', 'ברכות', '추하 축까 충하'), heard('어[떠케]', '어떻게', 'איך', '떠게 떳게 떠께'), heard('[이팍]', '입학', 'כניסה לבית ספר', '이학 입빡 임학'))),
  symbol('h-drop', 'ㅎ→∅', '{ㅎ} שנופלת', 'לפני תנועה {ㅎ} נעלמת לגמרי. לומר ״ג׳וֹהַא״ זו טעות נפוצה.', 'aspiration linking silent-ng',
    role('שקט', 'סיום {ㅎ} לפני תנועה.', heard('[조아]요', '좋아요', 'טוב, אוהב', '조하 조타 존아'), heard('마[나]요', '많아요', 'הרבה', '하 타 라'), heard('[시러]요', '싫어요', 'לא רוצה', '실허 시허 실터'))),
  symbol('palatal', 'ㅌ+이', 'חנכוך: {구개음화}', 'ט׳ לפני ״אִי״ נעשית צ׳, וד׳ נעשית ג׳. כמו ״בטיח״ מהיר שנשמע ״בצ׳יח״.', 'aspiration stop-j linking',
    role('ט׳ + {이} = {치}', 'כשה-{이} היא סיומת.', heard('가[치]', '같이', 'יחד', '티 시 지'), heard('끄[치]', '끝이', 'הסוף (נושא)', '티 시 지')),
    role('ד׳ + {이} = {지}', 'במילים מעטות.', heard('구[지]', '굳이', 'דווקא, בכוח', '디 치 시'), heard('해도[지]', '해돋이', 'זריחה', '디 치 시'))),
  symbol('liquid', 'ㄴ+ㄹ', 'נזילות: {유음화}', 'נ׳ ליד ל׳ נכנעת לה: שתיהן ל׳. כך גם בעברית ״שלי ולך״ מהיר.', 'nasal-change initial-r final-l',
    role('ל׳ כפולה', 'בשני הכיוונים.', heard('[놀리]', '논리', 'היגיון', '논니 놀이 녹리'), heard('[설랄]', '설날', 'ראש השנה הקוריאני', '선날 섣날 설알'), heard('[열락]', '연락', 'יצירת קשר', '연낙 열악 염낙'))),
  symbol('double-g', 'ㄺ', 'סיום כפול {ㄺ}', 'שתי אותיות, ורק אחת נשמעת: ק׳. אבל לפני {ㄱ} מנצחת ל׳.', 'double-link final-g final-l',
    role('ק׳', 'לפני רוב העיצורים.', heard('[익따]', '읽다', 'לקרוא', '일따 익다 잉나'), heard('[박따]', '밝다', 'בהיר', '발따 박다 방나')),
    role('ל׳', 'בפועל, לפני {ㄱ}.', heard('[일꼬]', '읽고', 'לקרוא ו־', '익꼬 일고 잉고'), heard('[말께]', '맑게', 'בבהירות', '막께 말게 망게'))),
  symbol('double-link', 'ㅄ ㄵ ㄶ', 'סיום כפול לפני תנועה', 'לפני תנועה שתי האותיות נשמעות: אחת נשארת, השנייה קופצת. בלי תנועה רק אחת.', 'double-g linking h-drop',
    role('שתיהן', 'לפני {ㅇ}.', heard('[업써]요', '없어요', 'אין', '어써 업서 엄서'), heard('[안자]요', '앉아요', 'יושב', '아자 안차 앉자')),
    role('{ㄶ} נושפת', 'לפני {다}, {고} ו-{지}.', heard('[만타]', '많다', 'הרבה', '만다 마나 맏타'), heard('[만코]', '많고', 'הרבה ו־', '만고 만꼬 망고'))),
  symbol('n-added-nasal', 'ㅅ+잎', 'נ׳ נוספת: {ㄴ첨가}', 'בין שתי מילים שהתחברו נכנסת נ׳ לפני ״אִי״ ו״י״, ואז היא מושכת את הסיום לאף.', 'n-added-liquid nasal-change linking',
    role('נ׳ שלא נכתבת', 'לפני {이}, {야}, {여}, {요}, {유} במילה מורכבת.', heard('[깬닙]', '깻잎', 'עלי פרילה', '깨싶 깯입 깨입'), heard('[꼰닙]', '꽃잎', 'עלה כותרת', '꼬칩 꼳입 꼬입'), heard('[심뉵]', '십육', 'שש עשרה', '시뷱 십육 심육'))),
  symbol('n-added-liquid', 'ㄹ+역', 'נ׳ נוספת שהפכה לל׳', 'אותה נ׳, אבל אחרי ל׳ היא נעשית ל׳: {서울역} נשמעת {서울력}.', 'n-added-nasal liquid linking',
    role('ל׳ כפולה', 'אחרי סיום ל׳.', heard('서울[력]', '서울역', 'תחנת סיאול', '역 녁 격'), heard('지하철[력]', '지하철역', 'תחנת רכבת תחתית', '역 녁 격'))),
]

const groups = [
  {
    id: 'consonants',
    titleL1: 'שלישיות העיצורים',
    descriptionL1: 'עדין ונמוך, מתוח בלי אוויר, נשוף וגבוה. האוזן לומדת לשמוע נשיפה וגובה יחד.',
    symbolNounL1: 'הבלוק',
    isBasic: true,
    symbols: consonants,
  },
  {
    id: 'vowels',
    titleL1: 'תנועות וגיאומטריית הבלוק',
    descriptionL1: 'תנועה עומדת: העיצור משמאלה. תנועה שוכבת: העיצור מעליה. עיצור שלישי תמיד למטה.',
    symbolNounL1: 'הבלוק',
    isBasic: true,
    symbols: vowels,
  },
  {
    id: 'finals',
    titleL1: 'שבעה סיומים, קישור, מתיחה ואפיון',
    descriptionL1: 'מה נשמע כשבלוק נסגר, ומה קורה כשהוא פוגש את הבא אחריו.',
    symbolNounL1: 'הצליל',
    symbols: finals,
  },
  {
    id: 'advanced',
    titleL1: 'חוקי צליל מתקדמים',
    descriptionL1: 'נשיפה, חנכוך, נזילות, סיום כפול ונ׳ שלא נכתבת.',
    symbolNounL1: 'הצליל',
    symbols: advanced,
  },
]

export const seedScriptSystem: ScriptSystem = {
  copyL1: {
    tabL1: 'הנגול',
    titleL1: 'הנגול וחוקי צליל',
    introL1: 'לא משננים טבלאות. לומדים לשמוע שלושה סוגי עיצורים, לקרוא בלוק שלם, ולדעת מה נשמע כשבלוק פוגש בלוק.',
    practiceL1: 'תרגול הנגול',
    backL1: 'חזרה להנגול',
    missingL1: 'את הבלוק החסר',
    spellingL1: 'הקשיבו והשלימו את הבלוק החסר',
    spellingTitleL1: 'השלמת בלוקים',
  },
  groups: groups.map(({ symbols: _, ...group }, i) => ({ ...group, order: i + 1 })),
  symbols: groups
    .flatMap(({ id: groupId, symbols }) => symbols.map((source) => ({ ...source, groupId })))
    .map((source, index) => ({ ...source, order: index + 1 })),
  basicCardIds: ['hangul-blocks'],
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
