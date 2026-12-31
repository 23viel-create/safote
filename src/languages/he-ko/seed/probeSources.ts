import type { ComprehensionQuestion } from '../../../engine/types'

const ask = (id: string, prompt: string, concepts: string, modelAnswer: string): ComprehensionQuestion => ({
  id,
  prompt,
  expectedConcepts: [concepts.split(', ')],
  modelAnswer,
})

/** Texts for measuring only, as a book prints them. They must never appear in practice. */
export const probeSources: readonly {
  id: string
  title: string
  paragraphs: readonly string[]
  comprehensionQuestions: ComprehensionQuestion[]
}[] = [
  {
    id: 'probe-red-bag',
    title: '빨간 가방',
    paragraphs: [
      '공항에서 어머니는 빨간 가방을 찾았어요. 호텔에서 열어 보니까 안에 장난감이 많았어요. 어머니의 가방이 아니었어요.',
      '바로 공항에 전화했어요. 한 시간 뒤에 젊은 남자가 호텔에 왔어요. 손에는 어머니의 빨간 가방이 있었어요. "우리 딸이 장난감을 기다리고 있어요." 남자가 웃으면서 말했어요.',
    ],
    comprehensionQuestions: [
      ask('probe-red-bag-1', 'מה היה בתוך התיק?', '장난감, צעצועים, צעצוע, משחקים', '장난감이 있었어요.'),
      ask('probe-red-bag-2', 'מי הגיע למלון?', '젊은 남자, 남자, גבר, איש, בחור, אבא', '젊은 남자가 왔어요.'),
    ],
  },
  {
    id: 'probe-old-clock',
    title: '할아버지의 시계',
    paragraphs: [
      '할아버지의 시계는 언제나 오 분 늦어요. 제가 고치고 싶었지만 할아버지께서는 싫다고 하셨어요.',
      '"이 시계는 할머니를 처음 만난 날에 샀어. 그날 나는 오 분 늦었는데, 할머니가 나를 기다려 줬지. 그래서 이 시계는 지금이 좋아."',
    ],
    comprehensionQuestions: [
      ask('probe-old-clock-1', 'מה לא בסדר בשעון?', '늦어요, 오 분, מאחר, מפגר, חמש דקות, לא מדויק', '언제나 오 분 늦어요.'),
      ask('probe-old-clock-2', 'מתי הוא קנה אותו?', '할머니, 처음 만난 날, פגש, הסבתא, סבתא, פגישה ראשונה', '할머니를 처음 만난 날에 샀어요.'),
    ],
  },
  {
    id: 'probe-night-bakery',
    title: '밤에만 여는 빵집',
    paragraphs: [
      '우리 집 앞에 밤에만 여는 빵집이 있어요. 주인은 낮에 학교에서 음악을 가르쳐요. 그리고 밤 열 시부터 혼자 빵을 만들어요.',
      '"언제 주무세요?" 제가 물었어요. "일요일에 자요." 주인이 말했어요. 빵은 한 시간 안에 다 없어져요. 하지만 일요일에는 빵집도 주인도 쉬어요.',
    ],
    comprehensionQuestions: [
      ask('probe-night-bakery-1', 'מה בעל המאפייה עושה ביום?', '음악, 학교, 가르쳐요, מלמד, מורה, מוזיקה, מוסיקה', '학교에서 음악을 가르쳐요.'),
      ask('probe-night-bakery-2', 'מתי הוא ישן?', '일요일, יום ראשון, בראשון, ראשון', '일요일에 자요.'),
    ],
  },
  {
    id: 'probe-umbrella',
    title: '정류장의 우산',
    paragraphs: [
      '비가 많이 오는 날이었어요. 버스 정류장에 우산이 하나 있었어요. 우산 위에 종이도 있었어요. "우산이 없는 사람이 쓰세요. 내일 다시 여기에 놓아 주세요."',
      '저는 그 우산을 쓰고 집에 갔어요. 다음 날 우산을 가지고 정류장에 갔어요. 그런데 거기에 우산이 다섯 개나 있었어요.',
    ],
    comprehensionQuestions: [
      ask('probe-umbrella-1', 'מה ביקש מי שהשאיר את המטרייה?', '다시, 놓아 주세요, להחזיר, שיחזירו, להחזיר אותה, להחזיר מחר', '내일 다시 놓아 주세요.'),
      ask('probe-umbrella-2', 'מה הוא מצא בתחנה למחרת?', '다섯 개, 우산, חמש, חמש מטריות, מטריות, 5', '우산이 다섯 개 있었어요.'),
    ],
  },
  {
    id: 'probe-bus-driver',
    title: '칠 번 버스',
    paragraphs: [
      '칠 번 버스 기사님은 모든 사람에게 인사해요. 처음에는 아무도 말을 안 했어요. 사람들은 휴대폰만 봤어요.',
      '어느 월요일, 기사님이 아파서 다른 사람이 왔어요. 버스 안이 아주 조용했어요. 화요일에 기사님이 다시 왔어요. 이번에는 사람들이 먼저 인사했어요.',
    ],
    comprehensionQuestions: [
      ask('probe-bus-driver-1', 'למה הנהג לא הגיע ביום שני?', '아파서, חולה, היה חולה, חלה, לא הרגיש טוב', '아파서 안 왔어요.'),
      ask('probe-bus-driver-2', 'מה עשו הנוסעים ביום שלישי?', '인사, 먼저, בירכו, אמרו שלום, שלום, בירכו ראשונים, ברכו', '사람들이 먼저 인사했어요.'),
    ],
  },
  {
    id: 'probe-green-friend',
    title: '책상 위의 나무',
    paragraphs: [
      '제 책상 위에 작은 나무가 있어요. 저는 매일 물을 주고 말도 해요. 여행을 가기 전에 동생에게 나무를 부탁했어요.',
      '두 달 뒤에 집에 왔어요. 나무는 아주 예뻤어요. "물을 잘 줬네!" 제가 말했어요. 동생이 조용히 말했어요. "형, 한 번도 안 줬어. 그건 진짜 나무가 아니야."',
    ],
    comprehensionQuestions: [
      ask('probe-green-friend-1', 'מה הוא ביקש מאחיו?', '물, 나무, להשקות, לטפל, לשמור על העץ, לשמור על הצמח, מים', '나무에 물을 부탁했어요.'),
      ask('probe-green-friend-2', 'מה התברר על העץ?', '진짜, 아니야, לא אמיתי, מזויף, פלסטיק, מלאכותי', '진짜 나무가 아니에요.'),
    ],
  },
  {
    id: 'probe-letters',
    title: '모르는 사람의 편지',
    paragraphs: [
      '새 집에 편지가 많이 왔어요. 제 이름이 아니고 박수진 씨의 이름이었어요. 저는 편지를 모두 상자에 담았어요.',
      '일 년 뒤에 어떤 여자가 문을 두드렸어요. "혹시 제 편지가 있어요?" 여자는 상자를 보고 울었어요. 모두 할머니의 편지였어요.',
    ],
    comprehensionQuestions: [
      ask('probe-letters-1', 'מה הוא עשה במכתבים?', '상자, שמר, קופסה, שם בקופסה, אסף, קופסא, ארגז', '모두 상자에 담았어요.'),
      ask('probe-letters-2', 'ממי היו המכתבים?', '할머니, סבתא, מסבתא, מהסבתא', '할머니의 편지였어요.'),
    ],
  },
  {
    id: 'probe-slow-restaurant',
    title: '느린 식당',
    paragraphs: [
      '그 식당은 음식이 아주 늦게 나와요. 한 시간쯤 기다려요. 그런데 언제나 사람이 많아요.',
      '주인은 휴대폰을 모두 상자에 넣어요. 그래서 사람들은 서로 이야기해요. 한 남자하고 여자는 거기에서 처음 만나서 결혼했어요. 지금은 아이하고 같이 와요.',
    ],
    comprehensionQuestions: [
      ask('probe-slow-restaurant-1', 'מה בעל המסעדה לוקח מהאורחים?', '휴대폰, טלפון, טלפונים, נייד, ניידים, סלולרי', '휴대폰을 상자에 넣어요.'),
      ask('probe-slow-restaurant-2', 'מה קרה לזוג אחד?', '결혼, 만나서, התחתנו, נישאו, הכירו שם, הכירו', '거기에서 만나서 결혼했어요.'),
    ],
  },
]
