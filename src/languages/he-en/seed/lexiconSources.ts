import { datesAndCodes, everydayNumbers } from './numberSources'

/**
 * Units added in Milestone 5.2, in a compact form. The first 75 keep their own entries in
 * `seedLexicon.ts` and `seedCatalog.ts`.
 */
export interface LexiconEntry {
  id: string
  text: string
  tier: 1 | 2 | 3
  trap: 'vowel_choice' | 'silent_e' | 'preposition' | 'calque' | 'number'
  meaningL1: string
  tipL1: string
  example: string
  /** Two concepts in L1, the fitting one first. */
  fits: string
  other: string
}

export type LexiconRow = readonly [
  text: string,
  meaningL1: string,
  tipL1: string,
  example: string,
  fits: string,
  other: string,
]

const rows = (tier: LexiconEntry['tier'], trap: LexiconEntry['trap'], list: readonly LexiconRow[]) =>
  list.map(
    ([text, meaningL1, tipL1, example, fits, other]): LexiconEntry => ({
      id: text.replaceAll(' ', '-'),
      text,
      tier,
      trap,
      meaningL1,
      tipL1,
      example,
      fits,
      other,
    }),
  )

/** Stages 1-4: home, family and getting around. */
const everyday = [
  ...rows(1, 'preposition', [
    ['agree with', 'להסכים עם', '{agree} הוא כבר פועל. לא אומרים {I am agree}.', 'I agree with you.', 'אותה דעה', 'דעה הפוכה'],
    ['laugh at', 'לצחוק על', 'בעברית צוחקים ״על״. באנגלית {at}, לא {on}.', 'They laugh at my jokes.', 'משהו מצחיק', 'משהו עצוב'],
    ['shout at', 'לצעוק על', 'צועקים {at} מישהו, לא {on}.', 'Do not shout at the children.', 'קול חזק', 'קול שקט'],
    ['talk about', 'לדבר על', 'הנושא בא אחרי {about}. {on} מתאים רק להרצאה.', 'We talk about work all day.', 'נושא של שיחה', 'מקום של שיחה'],
    ['look at', 'להסתכל על', '{look at} זה להסתכל, ו-{look for} זה לחפש.', 'Look at this old photo.', 'עם העיניים', 'עם האוזניים'],
    ['look after', 'לשמור על, לטפל ב-', 'אין כאן ״אחרי״. מי ששומר על ילדים עושה {look after}.', 'Can you look after the children?', 'דואגים למישהו', 'הולכים בעקבות מישהו'],
    ['famous for', 'מפורסם ב-, ידוע ב-', 'בעברית ״מפורסם ב״. באנגלית {for}, לא {in}.', 'The town is famous for its bread.', 'כולם מכירים', 'אף אחד לא מכיר'],
    ['full of', 'מלא ב-', 'תמיד {of}, לא {with}.', 'The room was full of people.', 'אין מקום', 'אין כלום'],
    ['late for', 'מאחר ל-', 'מאחרים {for} פגישה או עבודה. אחרי {late} לא בא {on}.', 'I am late for work.', 'אחרי הזמן', 'לפני הזמן'],
    ['ready for', 'מוכן ל-', '{ready for} לפני דבר, {ready to} לפני פועל.', 'Are you ready for the test?', 'אפשר להתחיל', 'צריך עוד זמן'],
    ['married to', 'נשוי ל-', 'נשואים {to} מישהו, לא {with}.', 'She is married to a doctor.', 'בני זוג', 'אחים'],
    ['bored with', 'משועמם מ-', 'מי שמשתעמם הוא {bored}. {boring} הוא מי שמשעמם אחרים.', 'I am bored with this game.', 'רוצים להפסיק', 'רוצים להמשיך'],
    ['on time', 'בזמן', '״בזמן״ לפי השעון הוא {on time}, לא {in time}.', 'The bus was on time.', 'לפי השעון', 'לפי המפה'],
    ['at home', 'בבית', 'בלי {the} ועם {at}: {at home}, לא {in the home}.', 'I was at home all day.', 'איפה', 'מתי'],
    ['by bus', 'באוטובוס', 'אמצעי נסיעה בא אחרי {by}, בלי {the}.', 'We go to school by bus.', 'איך מגיעים', 'למה מגיעים'],
    ['on foot', 'ברגל', 'רק להליכה אומרים {on}. לכל השאר {by}.', 'It is ten minutes on foot.', 'בלי רכב', 'בלי נעליים'],
  ]),
  ...rows(1, 'calque', [
    ['make friends', 'להתיידד, להכיר חברים', '״עושים״ חברים: {make}, ותמיד ברבים.', 'It is easy to make friends here.', 'מכירים אנשים', 'מכירים מקומות'],
    ['take a photo', 'לצלם', '״לוקחים״ תמונה: {take}, לא {make} ולא {do}.', 'Can you take a photo of us?', 'עם מצלמה', 'עם עיפרון'],
    ['take a shower', 'להתקלח', '״לוקחים״ מקלחת: {take a shower}, לא {do a shower}.', 'I take a shower every morning.', 'נרטבים', 'מתלכלכים'],
    ['have breakfast', 'לאכול ארוחת בוקר', 'עם ארוחות אומרים {have}, ובלי {a}.', 'We have breakfast at seven.', 'בבוקר', 'בלילה'],
    ['go shopping', 'ללכת לקניות', '{go} ואז פועל עם {ing}, בלי {to}: לא {go to shopping}.', 'They go shopping on Friday.', 'חוזרים עם שקיות', 'חוזרים עם פרסים'],
    ['get dressed', 'להתלבש', 'שינוי מצב הוא {get}. לא מוסיפים {myself}.', 'I get dressed very quickly.', 'לפני שיוצאים', 'לפני שישנים'],
    ['get home', 'להגיע הביתה', 'בלי {to}: {get home}, לא {get to home}.', 'What time do you get home?', 'סוף הדרך', 'תחילת הדרך'],
    ['wake up', 'להתעורר', 'קודם פוקחים עיניים, {wake up}, ואז קמים, {get up}.', 'I wake up at six.', 'סוף השינה', 'תחילת השינה'],
    ['grow up', 'לגדול, להתבגר', 'ילדים {grow up}. דברים שגדלים הם רק {grow}.', 'Children grow up so fast.', 'מילד למבוגר', 'מאדם לאדם'],
    ['turn off', 'לכבות', 'ההפך מ-{turn on}. לא {close the light}.', 'Turn off the radio, please.', 'מפסיק לעבוד', 'מתחיל לעבוד'],
    ['put on', 'ללבוש, לנעול', '{put on} היא הפעולה, {wear} הוא המצב אחריה.', 'Put on your coat.', 'בגד על הגוף', 'בגד בארון'],
    ['try on', 'למדוד בגד', 'בחנות מודדים: {try on}. {measure} הוא עם סרגל.', 'Can I try on these shoes?', 'בודקים אם מתאים', 'בודקים אם שבור'],
    ['pick up', 'להרים, לאסוף', 'גם להרים מהרצפה וגם לאסוף מישהו ברכב.', 'I pick up the children at four.', 'לוקחים איתנו', 'משאירים שם'],
    ['say hello', 'להגיד שלום, למסור ד״ש', '{say hello to} מישהו. לא {tell hello}.', 'Say hello to your mother.', 'מילה של פתיחה', 'מילה של פרידה'],
    ['tell the truth', 'להגיד את האמת', 'עם {truth} תמיד {tell}, לא {say}.', 'Please tell the truth.', 'לא ממציאים', 'לא מגלים'],
    ['tell a joke', 'לספר בדיחה', 'סיפורים ובדיחות באים אחרי {tell}, לא {say}.', 'He can tell a joke very well.', 'כדי להצחיק', 'כדי להפחיד'],
    ['fall asleep', 'להירדם', '״נופלים״ לשינה: {fall asleep}. {sleep} הוא כבר לישון.', 'I fall asleep on the bus.', 'עיניים נעצמות', 'עיניים נפקחות'],
    ['in a hurry', 'ממהר', 'לא פועל אלא מצב: {I am in a hurry}.', 'She is always in a hurry.', 'אין זמן', 'יש זמן'],
    ['a lot of', 'הרבה', 'עם שלוש מילים. לפני שם עצם לא מוותרים על {of}.', 'We have a lot of time.', 'כמות גדולה', 'כמות קטנה'],
  ]),
  ...rows(1, 'vowel_choice', [
    ['soap', 'סבון', '{oa} נשמעת כמו השם של {o}. עם {ou} זה כבר מרק.', 'Wash your hands with soap.', 'בחדר האמבטיה', 'בסיר'],
    ['soup', 'מרק', '{ou} כאן היא ״וּ״ ארוכה. עם {oa} זה סבון.', 'The soup is hot.', 'אוכלים בכף', 'חותכים בסכין'],
    ['flour', 'קמח', 'נשמעת בדיוק כמו {flower}, פרח. בקמח יש {our}.', 'We need flour for the cake.', 'לבן ואבקתי', 'צבעוני וריחני'],
    ['ship', 'אונייה', '״אִי״ קצרה ורפויה. אם מאריכים, שומעים {sheep}.', 'The ship is in the sea.', 'על המים', 'בשדה'],
    ['sheep', 'כבשה, כבשים', '״אִי״ ארוכה, עם {ee}. ברבים המילה לא משתנה.', 'There are ten sheep on the hill.', 'על ארבע רגליים', 'על ארבעה גלגלים'],
    ['thumb', 'אגודל', 'ה-{b} שבסוף שותקת, כמו ב-{climb}.', 'I hurt my thumb.', 'חלק מהיד', 'חלק מהרגל'],
    ['neighbour', 'שכן, שכנה', '{eigh} נשמעת כמו השם של {a}. באמריקה כותבים {or} בסוף.', 'Our neighbour has a noisy car.', 'גר קרוב', 'גר רחוק'],
    ['spoon', 'כף, כפית', '{oo} היא ״וּ״ ארוכה.', 'I need a spoon for my soup.', 'לאכול בה', 'לשבת עליה'],
  ]),
  ...rows(1, 'silent_e', [
    ['shape', 'צורה', 'ה-{e} שבסוף הופכת את {a} לשם האות.', 'The cake has the shape of a heart.', 'עיגול או ריבוע', 'חם או קר'],
    ['wine', 'יין', 'עם {e} זה יין. בלי {e} זה {win}, לנצח.', 'This wine is from France.', 'בכוס', 'בצלחת'],
  ]),
]

/** Stages 5-8: work, plans and relations between people. */
const workplace = [
  ...rows(2, 'preposition', [
    ['apply for', 'להגיש מועמדות ל-, לבקש', 'מגישים {for} עבודה, לא {to} עבודה.', 'I want to apply for this job.', 'מקווים להתקבל', 'מחליטים לעזוב'],
    ['responsible for', 'אחראי על', 'בעברית אחראי ״על״. באנגלית {for}, לא {on}.', 'Who is responsible for the money?', 'זה התפקיד שלי', 'זה לא ענייני'],
    ['focus on', 'להתמקד ב-', 'מתמקדים {on} משהו, לא {in}.', 'Let us focus on one problem.', 'דבר אחד', 'הכול ביחד'],
    ['complain about', 'להתלונן על', 'מתלוננים {about} משהו, אבל {to} מישהו.', 'People complain about the noise.', 'לא מרוצים', 'מרוצים'],
    ['apologize for', 'להתנצל על', 'מתנצלים {for} מה שקרה, ו-{to} מי שנפגע.', 'I apologize for the mistake.', 'סליחה', 'תודה'],
    ['insist on', 'להתעקש על', 'אחרי {on} בא פועל עם {ing}: {insist on paying}.', 'They insist on paying for dinner.', 'לא מוותרים', 'לא אכפת'],
    ['deal with', 'לטפל ב-, להתמודד עם', 'לא רק עסקה: כל בעיה שמטפלים בה.', 'I will deal with it tomorrow.', 'פותרים בעיה', 'בורחים מבעיה'],
    ['different from', 'שונה מ-', '{from}, לא {of}.', 'My job is different from yours.', 'לא אותו דבר', 'בדיוק אותו דבר'],
    ['similar to', 'דומה ל-', '{similar to}, לא {similar like}.', 'Your phone is similar to mine.', 'כמעט זהה', 'הפוך לגמרי'],
    ['satisfied with', 'מרוצה מ-', 'מרוצים {with} משהו, לא {from}.', 'We are satisfied with the result.', 'טוב לנו', 'חסר לנו'],
    ['excited about', 'מתרגש מ-, מתלהב מ-', 'מה שמרגש אותנו הוא {exciting}. אנחנו {excited}.', 'She is excited about the new job.', 'מחכים בקוצר רוח', 'משתעממים'],
    ['tired of', 'נמאס לו מ-', 'עם {of} זה כבר לא עייפות אלא ״נמאס״.', 'I am tired of waiting.', 'די, מספיק', 'עוד, עוד'],
    ['familiar with', 'מכיר, בקיא ב-', 'לא קשור ל-{family}. {familiar with} דבר, {familiar to} אדם.', 'Are you familiar with this program?', 'כבר ראינו', 'פעם ראשונה'],
    ['result in', 'להוביל ל-, לגרום ל-', 'התוצאה באה אחרי {in}. הסיבה באה אחרי {from}.', 'Small mistakes can result in big problems.', 'מה שקורה אחר כך', 'מה שקרה קודם'],
    ['rely on', 'לסמוך על', 'כאן ״על״ הוא באמת {on}. מתחרז עם {apply}.', 'You can rely on me.', 'בוטחים', 'חושדים'],
  ]),
  ...rows(2, 'calque', [
    ['make an effort', 'להתאמץ', 'מאמץ ״עושים״ עם {make}, לא עם {do}.', 'You need to make an effort.', 'משקיעים כוח', 'חוסכים כוח'],
    ['make progress', 'להתקדם', '{make}, ובלי {a}: אין לה צורת יחיד או רבים.', 'We make progress every week.', 'קדימה', 'אחורה'],
    ['make sense', 'להיות הגיוני', 'הדבר ״עושה״ היגיון: {it makes sense}, לא {it is sense}.', 'Your plan can make sense.', 'אפשר להבין', 'אי אפשר להבין'],
    ['make sure', 'לוודא', 'אחרי {make sure} בא משפט רגיל, בלי {to} נוסף.', 'Make sure the door is closed.', 'בודקים שוב', 'סומכים על המזל'],
    ['do business', 'לעשות עסקים', '{do}, לא {make}, ובלי {es} ברבים.', 'We do business with ten countries.', 'קונים ומוכרים', 'משחקים ונחים'],
    ['do me a favour', 'לעשות לי טובה', 'טובה עושים עם {do}. באמריקה כותבים {favor}.', 'Can you do me a favour?', 'מבקשים עזרה', 'מציעים כסף'],
    ['set up a meeting', 'לקבוע פגישה', '״לקבוע״ הוא {set up} או {arrange}, לא {decide}.', 'Let us set up a meeting for Monday.', 'ביומן', 'בארנק'],
    ['meet a deadline', 'לעמוד בלוח זמנים', '״עומדים״ בזמן: {meet}, לא {stand in}.', 'It is hard to meet a deadline alone.', 'מסיימים בזמן', 'מבקשים דחייה'],
    ['take notes', 'לרשום הערות', '״לוקחים״ הערות: {take}, לא {write} ולא {make}.', 'I take notes in every meeting.', 'עט ומחברת', 'כוס וצלחת'],
    ['take part in', 'להשתתף ב-', '״לוקחים חלק״, כמו בעברית, אבל בלי {a}.', 'Everyone can take part in the game.', 'בפנים, עם כולם', 'מהצד, לבד'],
    ['keep in touch', 'לשמור על קשר', 'שומרים קשר עם {keep}, לא עם {save}.', 'Let us keep in touch.', 'ממשיכים לדבר', 'מפסיקים לדבר'],
    ['keep a promise', 'לקיים הבטחה', '״מקיימים״ הוא {keep}. ההפך הוא {break}.', 'He can always keep a promise.', 'אפשר להאמין', 'אי אפשר להאמין'],
    ['give a presentation', 'להציג מצגת', 'מצגת ״נותנים״: {give}, לא {do} ולא {make}.', 'I have to give a presentation today.', 'מול קהל', 'מול מראה'],
    ['run out of', 'להיגמר ל-', 'האדם הוא הנושא: {we ran out of milk}, נגמר לנו החלב.', 'We never run out of coffee.', 'לא נשאר', 'נשאר המון'],
    ['look forward to', 'לצפות ל-, לחכות בשמחה', 'אחרי {to} בא {ing}: {look forward to seeing you}.', 'I look forward to our trip.', 'שמחים מראש', 'חוששים מראש'],
    ['get along with', 'להסתדר עם', 'רק עם אנשים. עם בעיה מסתדרים אחרת: {manage}.', 'I get along with my boss.', 'יחסים טובים', 'יחסים מתוחים'],
    ['put off', 'לדחות', '״לדחות״ לזמן אחר. לדחות הצעה זה {turn down}.', 'Do not put off the meeting.', 'אחר כך', 'עכשיו'],
    ['find out', 'לגלות, לברר', 'מגלים מידע: {find out}. חפץ אבוד רק {find}.', 'I want to find out the price.', 'לומדים משהו', 'שוכחים משהו'],
    ['give up', 'לוותר', 'אחריו בא פועל עם {ing}: {give up smoking}.', 'Do not give up now.', 'מפסיקים לנסות', 'מתחילים לנסות'],
    ['work overtime', 'לעבוד שעות נוספות', '{overtime} היא מילה אחת, בלי {hours} ובלי {s}.', 'They work overtime every winter.', 'עד מאוחר', 'עד הצהריים'],
    ['change your mind', 'לשנות את דעתך', 'משנים את {mind}, לא את {opinion}.', 'You can change your mind later.', 'החלטה חדשה', 'אותה החלטה'],
  ]),
  ...rows(2, 'vowel_choice', [
    ['schedule', 'לוח זמנים', '{sch} כאן היא ״סק״ באמריקה ו״ש״ בבריטניה.', 'My schedule is full this week.', 'שעות וימים', 'שמות ופנים'],
    ['colleague', 'עמית לעבודה', '{gue} בסוף היא רק ״ג״. ההטעמה בהתחלה.', 'My colleague sits next to me.', 'מהמשרד', 'מהמשפחה'],
    ['experience', 'ניסיון, חוויה', 'כניסיון אין לה רבים. {experiences} הן חוויות.', 'She has a lot of experience.', 'באה עם השנים', 'באה עם הדואר'],
    ['knowledge', 'ידע', 'ה-{k} שותקת, ו-{ow} נשמעת כאן ״אוֹ״ קצרה.', 'His knowledge of history is great.', 'בראש', 'בכיס'],
    ['necessary', 'הכרחי, נחוץ', '{c} אחת ו-{s} כפולה.', 'It is not necessary to call.', 'חייבים', 'אפשר בלי'],
    ['calendar', 'לוח שנה', 'נגמרת ב-{ar}, לא ב-{er}.', 'Write it on the calendar.', 'חודשים וימים', 'רחובות וכיכרות'],
    ['success', 'הצלחה', 'גם {c} כפולה וגם {s} כפולה. הפועל הוא {succeed}.', 'The party was a big success.', 'יצא טוב', 'יצא רע'],
    ['opportunity', 'הזדמנות', '{p} כפולה. ״שאנס״ טוב הוא {opportunity}, לא {possibility}.', 'This job is a great opportunity.', 'כדאי לתפוס', 'כדאי לזרוק'],
    ['purchase', 'לרכוש, רכישה', 'נגמרת בצליל ״צ׳ס״, ולא כמו {chase}.', 'You can purchase a map at the station.', 'משלמים', 'מקבלים בחינם'],
  ]),
]

/** Stages 9-12: nuance, idioms and careful speech. */
const nuanced = [
  ...rows(3, 'calque', [
    ['break the ice', 'לשבור את הקרח', 'כמו בעברית: הרגע הראשון בין זרים.', 'A funny story can break the ice.', 'בתחילת היכרות', 'בסוף היכרות'],
    ['on the same page', 'מבינים אותו דבר', 'לא על ספר: כולם מסכימים מה המצב.', 'Let us make sure we are on the same page.', 'יש תיאום', 'יש בלבול'],
    ['in the long run', 'בטווח הארוך', '״בטווח״ הוא {run}, לא {range} ולא {time}.', 'It is cheaper in the long run.', 'בעוד שנים', 'בעוד רגע'],
    ['get to the point', 'להגיע לעיקר', '״לעיקר״ הוא {the point}, לא {the main}.', 'Please get to the point.', 'בקיצור', 'באריכות'],
    ['call it a day', 'לסיים להיום', 'לא קוראים לאיש: מחליטים שמספיק להיום.', 'It is late, so let us call it a day.', 'סוגרים והולכים', 'פותחים ומתחילים'],
    ['make up your mind', 'להחליט סוף סוף', '{make up} להחליט, {change} להתחרט.', 'You have to make up your mind.', 'סוף ההתלבטות', 'תחילת ההתלבטות'],
    ['take it for granted', 'לקבל כמובן מאליו', 'בלי ה-{it} או שם עצם אחר, המשפט חסר.', 'We have clean water, and we take it for granted.', 'לא מעריכים', 'מודים על זה'],
    ['keep an eye on', 'לשים עין על', 'עין אחת בלבד: {an eye}, ולא {eyes}.', 'Can you keep an eye on my bag?', 'משגיחים', 'מתעלמים'],
    ['go without saying', 'מובן מאליו', 'הנושא הוא {it}: {it goes without saying that}.', 'It should go without saying.', 'אין צורך להסביר', 'צריך להסביר היטב'],
    ['once in a while', 'מדי פעם', 'לא ״פעם אחת״ אלא ״לפעמים״.', 'We eat out once in a while.', 'לא לעתים קרובות', 'בכל יום'],
    ['by all means', 'בהחלט, בבקשה', 'תשובה חיובית ומנומסת. לא ״בכל האמצעים״.', 'By all means, take a seat.', 'נותנים רשות', 'מסרבים'],
    ['beat around the bush', 'ללכת סחור סחור', 'ההפך מ-{get to the point}.', 'Do not beat around the bush.', 'מתחמקים', 'אומרים ישר'],
    ['see eye to eye', 'להסכים, לראות עין בעין', 'בלי {with} באמצע: {we see eye to eye on this}.', 'We do not always see eye to eye.', 'תמימות דעים', 'מבט חטוף'],
    ['a piece of cake', 'קלי קלות', 'חתיכת עוגה היא דבר קל. {piece} עם {ie}.', 'The test was a piece of cake.', 'בלי מאמץ', 'בלי סיכוי'],
    ['cost a fortune', 'לעלות הון', 'העבר של {cost} הוא {cost}. לא {costed}.', 'New windows cost a fortune.', 'יקר מאוד', 'זול מאוד'],
    ['lose track of', 'לאבד את המעקב', '{lose track of time} הוא לא לשים לב לשעה.', 'I always lose track of time here.', 'כבר לא יודעים', 'סופרים במדויק'],
    ['bear in mind', 'לזכור, לקחת בחשבון', '{bear} הוא כאן ״לשאת״, לא דוב.', 'Bear in mind that it is a long way.', 'לא לשכוח', 'לא לדאוג'],
    ['come up with', 'להעלות רעיון, להמציא', 'הרעיון ״בא״ איתנו: {come up with an idea}.', 'We need to come up with a plan.', 'רעיון חדש', 'חדשות ישנות'],
    ['bring up', 'להעלות נושא, לגדל', 'גם להעלות נושא בשיחה וגם לגדל ילדים.', 'Do not bring up money at dinner.', 'פותחים נושא', 'סוגרים נושא'],
    ['turn down', 'לדחות הצעה, להנמיך', 'גם לסרב להצעה וגם להנמיך את הקול.', 'It is hard to turn down such an offer.', 'לא, תודה', 'כן, בשמחה'],
    ['carry out', 'לבצע', 'תוכנית או מחקר ״מבצעים״ עם {carry out}.', 'The team will carry out the plan.', 'עושים בפועל', 'רק מדברים'],
    ['point out', 'לציין, להסב תשומת לב', '{point out that} ואז משפט שלם. {point at} הוא עם האצבע.', 'I want to point out one small problem.', 'מראים לאחרים', 'מסתירים מאחרים'],
    ['put up with', 'לסבול, להשלים עם', 'שלוש מילים שהן פועל אחד. לא אומרים {suffer from someone}.', 'I cannot put up with this noise.', 'קשה, אבל נושאים', 'נעים, ונהנים'],
    ['live up to', 'לעמוד בציפיות', 'הציפיות באות אחרי {to}: {live up to expectations}.', 'The film did not live up to its name.', 'טוב כמו שחשבו', 'טוב רק לילדים'],
    ['fall behind', 'לפגר', '״נופלים״ מאחור: בעבודה, בלימודים או בתשלום.', 'I do not want to fall behind at work.', 'לא מדביקים את הקצב', 'מובילים את כולם'],
    ['stand out', 'לבלוט', '״עומדים״ החוצה. אפשר גם לטובה וגם לרעה.', 'Her red coat makes her stand out.', 'רואים מיד', 'נעלמים בקהל'],
    ['figure out', 'להבין, לפענח', 'מגיעים לתשובה בחשיבה. {find out} הוא לגלות מידע.', 'I cannot figure out this machine.', 'חושבים ופותרים', 'מנחשים ושוכחים'],
  ]),
  ...rows(3, 'calque', [
    ['pathetic', 'עלוב, מעורר רחמים', 'חברה מדומה: היא לא ״פתטי״ במובן של רגשני, אלא ביקורת חריפה.', 'That was a pathetic excuse.', 'גרוע ומביך', 'חזק ומרשים'],
    ['sensible', 'הגיוני, נבון', 'חברה מדומה: מי שנפגע בקלות הוא {sensitive}.', 'It was a sensible decision.', 'שיקול דעת', 'רגשות סוערים'],
    ['novel', 'רומן', 'חברה מדומה: היא לא נובלה קצרה אלא ספר שלם.', 'I read a long novel last summer.', 'סיפור שלם', 'ידיעה קצרה'],
    ['fabric', 'בד', 'חברה מדומה: מפעל הוא {factory}.', 'This fabric is soft and light.', 'תופרים ממנו', 'עובדים בו'],
    ['consequence', 'תוצאה, השלכה', 'לא קונסקוונטי. זה מה שקורה בעקבות מעשה, לרוב לא טוב.', 'Every choice has a consequence.', 'מה שבא אחרי', 'מה שבא לפני'],
  ]),
  ...rows(3, 'preposition', [
    ['accuse of', 'להאשים ב-', 'מאשימים {of} מעשה: {accuse him of lying}.', 'What is he accused of?', 'טוענים שאשם', 'טוענים שצודק'],
    ['capable of', 'מסוגל ל-', 'אחרי {of} בא {ing}: {capable of winning}, לא {capable to}.', 'She is capable of great things.', 'יש לו יכולת', 'יש לו חובה'],
    ['aware of', 'מודע ל-', 'מודעים {of} משהו, לא {to}.', 'I was not aware of the problem.', 'יודעים', 'לא שמים לב'],
    ['in charge of', 'ממונה על', 'האחראי הוא {in charge of}, בלי {the}.', 'Who is in charge of this project?', 'מנהל', 'אורח'],
    ['on behalf of', 'בשם, מטעם', 'מדברים בשם מישהו אחר. לא {in the name}.', 'I am calling on behalf of my father.', 'במקום מישהו', 'נגד מישהו'],
    ['contribute to', 'לתרום ל-', 'תורמים {to} משהו. ההטעמה באמצע.', 'Everyone can contribute to the discussion.', 'מוסיפים משלנו', 'לוקחים לעצמנו'],
    ['object to', 'להתנגד ל-', 'כפועל ההטעמה בסוף. אחרי {to} בא {ing}.', 'I object to this idea.', 'אומרים לא', 'אומרים כן'],
  ]),
  ...rows(3, 'vowel_choice', [
    ['reluctant', 'מהסס, לא שש', 'בא עם {to} ופועל: {reluctant to speak}.', 'He was reluctant to answer.', 'לא כל כך רוצה', 'ממש רוצה'],
    ['thorough', 'יסודי', 'דומה ל-{through} ול-{though}, אבל עם שתי הברות.', 'The doctor was very thorough.', 'בודק הכול', 'בודק ברפרוף'],
    ['nevertheless', 'למרות זאת, בכל זאת', 'מילה אחת ארוכה, שנכתבת ברצף.', 'It was raining, but we went nevertheless.', 'למרות הקושי', 'בגלל הקושי'],
    ['subtle', 'עדין, דק', 'ה-{b} שותקת: סאטל.', 'There is a subtle difference.', 'קשה להבחין', 'קשה לפספס'],
    ['compromise', 'פשרה, להתפשר', 'מתחרזת עם {eyes}, לא עם {promise}.', 'In the end we found a compromise.', 'כל צד מוותר', 'צד אחד מנצח'],
    ['acknowledge', 'להכיר ב-, להודות ש-', 'בתוכה מסתתרת {knowledge}, אבל כאן ה-{k} נשמעת.', 'You have to acknowledge the problem.', 'מודים שזה נכון', 'מכחישים הכול'],
  ]),
]

export const lexiconSources: readonly LexiconEntry[] = [
  ...everyday,
  ...workplace,
  ...nuanced,
  ...rows(1, 'number', everydayNumbers),
  ...rows(2, 'number', datesAndCodes),
]
