import type { PatternSource } from './patternSources'

type Drill = PatternSource['drills'][number]
type Imitation = PatternSource['imitations'][number]

/** `answers`: accepted fillings, the model first, with a bar between the slots of one filling. */
const drill = (cueL1: string, frame: string, tiles: string[], ...answers: string[]): Drill => ({
  cueL1,
  frame,
  tiles,
  acceptedVariants: answers.map((answer) => answer.split('|')),
})

const imitation = (
  sentence: string,
  questionL1: string,
  options: [string, string],
  answer: 0 | 1,
): Imitation => ({ sentence, questionL1, options, answer })

/** The second dozen, added in Milestone 5.2 and taught after the first. */
export const advancedPatternSources: readonly PatternSource[] = [
  {
    id: 'enjoy-ing-want-to',
    tier: 2,
    frame: 'enjoy [V-ing] / want to [V]',
    contrastTipL1:
      'בעברית תמיד ״ל...״: נהנה לקרוא, רוצה לקרוא. באנגלית הפועל הראשון קובע: {enjoy reading}, אבל {want to read}.',
    intro: {
      chunks: ['I enjoy', 'cooking,', 'but today', 'I want to', 'eat out.'],
      slotIndices: [1, 4],
      meaningL1: 'אני נהנה לבשל, אבל היום אני רוצה לאכול בחוץ.',
    },
    drills: [
      drill('היא נהנית לעבוד איתם.', 'She ___ ___ with them.', ['to work', 'enjoys', 'enjoy', 'working'], 'enjoys|working'),
      drill('החלטנו להישאר בבית.', 'We ___ ___ at home.', ['staying', 'to stay', 'decided', 'stay'], 'decided|to stay'),
      drill('סיימתי לקרוא את הספר.', 'I ___ ___ the book.', ['to read', 'finished', 'read', 'reading'], 'finished|reading'),
      drill('הם מקווים להגיע מחר.', 'They ___ ___ tomorrow.', ['to arrive', 'arriving', 'hope', 'arrive'], 'hope|to arrive', 'hope|to come', 'hope|to get here'),
      drill('אכפת לך לחכות?', 'Do you ___ ___?', ['to wait', 'waiting', 'mind', 'wait'], 'mind|waiting'),
    ],
    imitations: [
      imitation('He stopped smoking because he wants to run again.', 'מה הוא רוצה לעשות?', ['לעשן', 'לרוץ'], 1),
      imitation('We decided to stay, and we enjoyed walking there.', 'הם עזבו או נשארו?', ['נשארו', 'עזבו'], 0),
    ],
  },
  {
    id: 'if-will',
    tier: 2,
    frame: 'If [present], [will + V]',
    contrastTipL1:
      'בעברית שני החלקים בעתיד: ״אם ירד גשם, נישאר״. באנגלית אחרי {if} בא הווה: {If it rains, we will stay}.',
    intro: {
      chunks: ['If it rains,', "we'll", 'stay', 'at home.'],
      slotIndices: [0, 2],
      meaningL1: 'אם ירד גשם, נישאר בבית.',
    },
    drills: [
      drill('אם הוא יתקשר, אני אגיד לך.', 'If he ___, I ___ you.', ['will call', 'calls', 'told', "'ll tell"], "calls|'ll tell", 'calls|will tell'),
      drill('אם נצא עכשיו, נגיע בזמן.', 'If we ___ now, we ___ on time.', ['will leave', "'ll be", 'leave', 'are'], "leave|'ll be", 'leave|will be', "leave|'ll arrive", 'go|will be', "go|'ll be"),
      drill('מה תעשה אם הם לא יבואו?', 'What ___ you do if they ___ come?', ["won't", 'do', "don't", 'will'], "will|don't", 'will|do not'),
      drill('אם תאכל את זה, תרגיש רע.', 'If you ___ this, you ___ sick.', ['will eat', 'eat', 'feeling', 'will feel'], 'eat|will feel', "eat|'ll feel"),
      drill('אני אעזור לך אם יהיה לי זמן.', 'I ___ you if I ___ time.', ['will have', 'have', "'ll help", 'help'], "'ll help|have", 'will help|have'),
    ],
    imitations: [
      imitation("If the shop is closed, we'll eat at home.", 'מתי יאכלו בבית?', ['אם החנות סגורה', 'אם החנות פתוחה'], 0),
      imitation("She'll be angry if you don't call her tonight.", 'מה כדאי לעשות הערב?', ['לכעוס עליה', 'להתקשר אליה'], 1),
    ],
  },
  {
    id: 'phrasal-object',
    tier: 2,
    frame: '[V] it [particle]',
    contrastTipL1:
      'בפועל של שתי מילים, {it} ו-{them} נכנסים באמצע: {turn it off}, אף פעם לא {turn off it}.',
    intro: {
      chunks: ['The radio is loud.', 'Please', 'turn', 'it', 'off.'],
      slotIndices: [2, 4],
      meaningL1: 'הרדיו רועש. בבקשה תכבה אותו.',
    },
    drills: [
      drill('המעיל כאן. תלבש אותו.', 'Your coat is here. ___ ___.', ['on it', 'Put', 'Wear on', 'it on'], 'Put|it on'),
      drill('הנעליים יפות. אני רוצה למדוד אותן.', 'Nice shoes! I want to ___ ___.', ['them on', 'try', 'on them', 'measure'], 'try|them on'),
      drill('הילדים בבית הספר. אני אאסוף אותם.', "The children are at school. I'll ___ ___.", ['up them', 'pick', 'them up', 'take up'], 'pick|them up'),
      drill('הפגישה מחר. אי אפשר לדחות אותה.', "The meeting is tomorrow. We can't ___ ___.", ['it off', 'off it', 'drop', 'put'], 'put|it off'),
      drill('זה עיתון ישן. תזרוק אותו.', "It's an old newspaper. ___ ___.", ['away it', 'Throw', 'it away', 'Drop off'], 'Throw|it away', 'Throw|it out'),
    ],
    imitations: [
      imitation('I found your keys and put them back in your bag.', 'איפה המפתחות עכשיו?', ['אצל מי שמצא', 'בתיק שלך'], 1),
      imitation("If the music is too loud, just turn it down.", 'מה עושים עם המוזיקה?', ['מנמיכים', 'מגבירים'], 0),
    ],
  },
  {
    id: 'relative-who-that',
    tier: 2,
    frame: 'the [person] who / the [thing] that',
    contrastTipL1:
      'ל״ש״ יש שתי מילים: {who} לאנשים ו-{that} לדברים. ולא חוזרים על המושא: {the film that I saw}, בלי {it}.',
    intro: {
      chunks: ['The woman', 'who lives here', 'made the cake', 'that you liked.'],
      slotIndices: [1, 3],
      meaningL1: 'האישה שגרה כאן הכינה את העוגה שאהבת.',
    },
    drills: [
      drill('זה האיש שעזר לי.', "He's the man ___ ___ me.", ['which', 'helped', 'who', 'he helped'], 'who|helped', 'that|helped'),
      drill('זה הספר שקניתי.', 'This is the book ___ ___.', ['I bought', 'who', 'I bought it', 'that'], 'that|I bought', 'which|I bought'),
      drill('אנשים שעובדים בלילה ישנים ביום.', 'People ___ ___ at night sleep in the day.', ['work', 'who', 'they work', 'what'], 'who|work', 'that|work'),
      drill('איפה המפתח שהיה כאן?', "Where's the key ___ ___ here?", ['it was', 'who', 'was', 'that'], 'that|was', 'which|was'),
      drill('הסרט שראינו היה ארוך.', 'The film ___ ___ was long.', ['we saw it', 'that', 'we saw', 'who'], 'that|we saw', 'which|we saw'),
    ],
    imitations: [
      imitation('The man who sold us the house lives in Spain now.', 'מי גר בספרד?', ['מי שמכר את הבית', 'מי שקנה את הבית'], 0),
      imitation("I can't find the book that you gave me.", 'מה הלך לאיבוד?', ['ספר שקניתי', 'ספר שקיבלתי'], 1),
    ],
  },
  {
    id: 'passive-was-made',
    tier: 2,
    frame: '[thing] is / was [V3]',
    contrastTipL1:
      'במקום בניין כמו ״נבנה״ או ״נכתב״, אומרים {was} והצורה השלישית: {It was built}, לא {It built}.',
    intro: {
      chunks: ['This house', 'was built', 'by my grandfather.'],
      slotIndices: [1, 2],
      meaningL1: 'הבית הזה נבנה על ידי סבא שלי.',
    },
    drills: [
      drill('הספר נכתב בשנה שעברה.', 'The book ___ ___ last year.', ['wrote', 'was', 'written', 'did'], 'was|written'),
      drill('הגבינה הזאת מיוצרת בצרפת.', 'This cheese ___ ___ in France.', ['made', 'makes', 'is', 'does'], 'is|made', "'s|made"),
      drill('האופניים שלי נגנבו.', 'My bike ___ ___.', ['stolen', 'stole', 'was', 'did'], 'was|stolen', 'has been|stolen', 'got|stolen'),
      drill('המכתבים נשלחו אתמול.', 'The letters ___ ___ yesterday.', ['was', 'sent', 'were', 'send'], 'were|sent'),
      drill('החדר ינוקה מחר.', 'The room ___ ___ tomorrow.', ['cleaned', 'will clean', 'will be', 'cleans'], 'will be|cleaned'),
    ],
    imitations: [
      imitation('The window was broken by a ball from the garden.', 'מה שבר את החלון?', ['הרוח', 'כדור'], 1),
      imitation('Breakfast is served from seven to ten every day.', 'מה קורה בשבע?', ['מתחילים להגיש', 'מפסיקים להגיש'], 0),
    ],
  },
  {
    id: 'would-you-mind',
    tier: 2,
    frame: 'Could you [V]? / Would you mind [V-ing]?',
    contrastTipL1:
      'בעברית ״תביא לי״ הוא רגיל. באנגלית ציווי נשמע כמו פקודה, ולכן שואלים: {Could you bring...?}, {Would you mind bringing...?}',
    intro: {
      chunks: ['Would you mind', 'opening', 'the window,', 'please?'],
      slotIndices: [1, 2],
      meaningL1: 'אכפת לך לפתוח את החלון, בבקשה?',
    },
    drills: [
      drill('אתה יכול לעזור לי, בבקשה?', '___ you ___ me, please?', ['helping', 'Could', 'Do', 'help'], 'Could|help', 'Can|help', 'Would|help'),
      drill('אכפת לך לחכות רגע?', 'Would you ___ ___ a minute?', ['to wait', 'waiting', 'mind', 'wait'], 'mind|waiting'),
      drill('אפשר לשאול אותך משהו?', '___ I ___ you something?', ['ask', 'Do', 'asking', 'Could'], 'Could|ask', 'Can|ask', 'May|ask'),
      drill('אתה יכול לדבר לאט יותר?', 'Could you ___ more ___?', ['slowly', 'speaking', 'speak', 'slow'], 'speak|slowly', 'talk|slowly'),
      drill('אכפת לך לא לעשן כאן?', 'Would you mind ___ ___ here?', ['smoking', "don't", 'smoke', 'not'], 'not|smoking'),
    ],
    imitations: [
      imitation('Would you mind closing the door when you leave?', 'מה מבקשים?', ['לסגור', 'לעזוב'], 0),
      imitation('Could you tell me when the next bus leaves?', 'מה רוצים לדעת?', ['לאן האוטובוס נוסע', 'מתי האוטובוס יוצא'], 1),
    ],
  },
  {
    id: 'how-long-have-you',
    tier: 2,
    frame: 'How long have you been [V-ing]?',
    contrastTipL1:
      'בעברית שואלים בהווה: ״כמה זמן אתה לומד?״. באנגלית זה התחיל קודם ונמשך: {How long have you been learning?}',
    intro: {
      chunks: ['How long', 'have you been', 'learning', 'English?'],
      slotIndices: [2, 3],
      meaningL1: 'כמה זמן אתה כבר לומד אנגלית?',
    },
    drills: [
      drill('כמה זמן אתם מחכים?', 'How long ___ you ___?', ['waiting', 'are', 'been waiting', 'have'], 'have|been waiting'),
      drill('כמה זמן היא עובדת כאן?', 'How long ___ she ___ here?', ['works', 'has', 'been working', 'does'], 'has|been working', 'has|worked'),
      drill('כמה זמן אתם מכירים?', 'How long ___ you ___ each other?', ['do', 'known', 'have', 'know'], 'have|known'),
      drill('יורד גשם כל היום.', 'It ___ ___ all day.', ['raining', "'s been", 'rains', 'was been'], "'s been|raining", 'has been|raining'),
      drill('ממתי הם גרים שם?', '___ long have they ___ there?', ['live', 'When', 'been living', 'How'], 'How|been living', 'How|lived'),
    ],
    imitations: [
      imitation('How long have you been working with my sister?', 'על מה שואלים?', ['כמה זמן עובדים ביחד', 'איפה עובדים ביחד'], 0),
      imitation("She's been looking for a new flat all summer.", 'היא כבר מצאה דירה?', ['כן, בתחילת הקיץ', 'לא, היא עדיין מחפשת'], 1),
    ],
  },
  {
    id: 'said-that',
    tier: 3,
    frame: '[she] said (that) [past]',
    contrastTipL1:
      'בעברית זמן הדברים נשאר: ״היא אמרה שהיא עייפה״. באנגלית הולכים צעד אחורה: {She said she was tired}.',
    intro: {
      chunks: ['She said', 'she was tired', 'and she would', 'call later.'],
      slotIndices: [1, 3],
      meaningL1: 'היא אמרה שהיא עייפה ושתתקשר אחר כך.',
    },
    drills: [
      drill('הוא אמר שהוא גר בחיפה.', 'He ___ he ___ in Haifa.', ['lives', 'said', 'lived', 'told'], 'said|lived', 'said that|lived'),
      drill('הם אמרו שהם יעזרו.', 'They said they ___ ___.', ['will', 'help', 'would', 'helped'], 'would|help'),
      drill('היא סיפרה לי שהיא חולה.', 'She ___ me she ___ sick.', ['is', 'told', 'said', 'was'], 'told|was', 'told|felt'),
      drill('אמרתי שאני לא יכול לבוא.', "I said I ___ ___.", ["can't", 'come', "couldn't", 'came'], "couldn't|come", 'could not|come'),
      drill('הוא שאל אם אני רעב.', 'He asked ___ I ___ hungry.', ['am', 'if', 'that', 'was'], 'if|was', 'whether|was'),
    ],
    imitations: [
      imitation('He said he would send the money on Monday.', 'מה הוא הבטיח?', ['לבוא ביום שני', 'לשלוח כסף'], 1),
      imitation('They told us the last bus had already left.', 'מה היה המצב?', ['האוטובוס כבר נסע', 'האוטובוס עוד לא הגיע'], 0),
    ],
  },
  {
    id: 'if-would',
    tier: 3,
    frame: 'If [past], [would + V]',
    contrastTipL1:
      'למצב דמיוני בעברית אומרים ״אילו היה לי״. באנגלית עבר אחרי {if} ואז {would}: {If I had time, I would come}.',
    intro: {
      chunks: ['If I had', 'more time,', 'I would', 'learn to paint.'],
      slotIndices: [1, 3],
      meaningL1: 'אם היה לי יותר זמן, הייתי לומד לצייר.',
    },
    drills: [
      drill('אם היה לי כסף, הייתי קונה בית.', 'If I ___ money, I ___ a house.', ['would have', 'would buy', 'had', 'bought'], 'had|would buy', "had|'d buy"),
      drill('במקומך הייתי מחכה.', 'If I ___ you, I ___ wait.', ['would be', 'were', 'will', 'would'], 'were|would', 'was|would', "were|'d"),
      drill('מה היית עושה אם היית מפסיד הכול?', 'What ___ you do if you ___ everything?', ['would lose', 'did', 'would', 'lost'], 'would|lost'),
      drill('אם היא הייתה גרה קרוב, היינו נפגשים יותר.', 'If she ___ near us, we ___ more often.', ['would meet', 'would live', 'met', 'lived'], 'lived|would meet', "lived|'d meet"),
      drill('הייתי בא אם הייתי יכול.', 'I ___ if I ___.', ['would can', 'could', 'would come', 'came'], 'would come|could', "'d come|could"),
    ],
    imitations: [
      imitation("If we had a car, we wouldn't live in the city.", 'יש להם רכב?', ['אין להם', 'יש להם'], 0),
      imitation('I would tell you if I knew the answer.', 'התשובה ידועה לו?', ['כן, אבל הוא שותק', 'לא, הוא לא יודע'], 1),
    ],
  },
  {
    id: 'although-however',
    tier: 3,
    frame: 'Although [A], [B] / [A]. However, [B]',
    contrastTipL1:
      'בעברית אפשר ״למרות ש... אבל״. באנגלית רק אחד מהם: אחרי {Although} לא מוסיפים {but}. {However} פותחת משפט חדש.',
    intro: {
      chunks: ['Although', 'it was late,', 'we stayed', 'and talked.'],
      slotIndices: [1, 2, 3],
      meaningL1: 'למרות שהיה מאוחר, נשארנו ודיברנו.',
    },
    drills: [
      drill('למרות שהיה קר, הלכנו לים.', '___ it was cold, ___ to the beach.', ['but we went', 'Although', 'Despite', 'we went'], 'Although|we went', 'Though|we went', 'Even though|we went'),
      drill('הבית קטן. עם זאת, הוא נוח מאוד.', 'The house is small. ___, ___ very comfortable.', ['Although', "it's", 'but is', 'However'], "However|it's", 'However|it is'),
      drill('למרות הגשם, המשחק נמשך.', '___ the rain, the game ___ on.', ['Although', 'went', 'Despite', 'but went'], 'Despite|went', 'In spite of|went'),
      drill('הוא עשיר, אבל הוא לא שמח.', '___ he is rich, ___ happy.', ["he isn't", 'Although', "but he isn't", 'However'], "Although|he isn't", 'Although|he is not', "Though|he isn't", "Even though|he isn't"),
      drill('איחרנו, ולכן פספסנו את ההתחלה.', 'We were late, ___ we ___ the start.', ['although', 'missed', 'so', 'lost'], 'so|missed'),
    ],
    imitations: [
      imitation('Although the test was hard, most students passed it.', 'איך היו התוצאות?', ['רוב התלמידים נכשלו', 'רוב התלמידים עברו'], 1),
      imitation('The room is nice. However, the street is very noisy.', 'מה הבעיה?', ['הרעש ברחוב', 'הגודל של החדר'], 0),
    ],
  },
  {
    id: 'it-seems-might',
    tier: 3,
    frame: 'It seems (that) [X] / [X] might [V]',
    contrastTipL1:
      'דעה ישירה כמו ״זאת טעות״ נשמעת קשה באנגלית. מרככים: {It seems to be a mistake}, {It might be a mistake}.',
    intro: {
      chunks: ['It seems', 'there is a problem.', 'We might', 'need more time.'],
      slotIndices: [1, 3],
      meaningL1: 'נראה שיש בעיה. אולי נצטרך עוד זמן.',
    },
    drills: [
      drill('נראה שהוא עסוק.', 'He ___ ___ busy.', ['to be', 'seems', 'is seem', 'being'], 'seems|to be'),
      drill('אולי זאת לא הדרך הנכונה.', 'This ___ ___ the right way.', ['be', 'might not', 'maybe', 'is not'], 'might not|be', 'may not|be'),
      drill('נראה לי שאנחנו צריכים לחכות.', 'It ___ ___ me that we should wait.', ['for', 'to', 'seems', 'is seem'], 'seems|to'),
      drill('אני לא בטוח שזה יעבוד.', "I'm ___ ___ this will work.", ['sure', 'no', 'not', 'safe'], 'not|sure', 'not|certain'),
      drill('אולי כדאי שנתחיל מחדש.', 'Maybe we ___ ___ again.', ['starting', 'should', 'start', 'must to'], 'should|start', 'should|begin', 'could|start'),
    ],
    imitations: [
      imitation('It seems that nobody told them about the change.', 'מה כנראה קרה?', ['אף אחד לא עדכן אותם', 'הם לא רצו לשמוע'], 0),
      imitation('You might want to check the date again.', 'מה מציעים בעדינות?', ['לשכוח מהתאריך', 'לבדוק את התאריך'], 1),
    ],
  },
  {
    id: 'indirect-question',
    tier: 3,
    frame: 'Do you know [where he is]?',
    contrastTipL1:
      'בתוך משפט אחר השאלה חוזרת לסדר רגיל: {Do you know where he is?}, לא {where is he}. וגם {do} נעלמת.',
    intro: {
      chunks: ['Do you know', 'where', 'the station is?'],
      slotIndices: [1, 2],
      meaningL1: 'אתה יודע איפה התחנה?',
    },
    drills: [
      drill('אתה יודע מה השעה?', 'Do you know what time ___ ___?', ['is', 'it', 'does', 'it be'], 'it|is'),
      drill('אני לא יודע איפה היא גרה.', "I don't know ___ ___.", ['does she live', 'where', 'she lives', 'lives she'], 'where|she lives'),
      drill('תוכל להגיד לי כמה זה עולה?', 'Could you tell me how ___ it ___?', ['does', 'costs', 'much', 'cost'], 'much|costs', 'much|is'),
      drill('אני תוהה למה הם עזבו.', 'I wonder ___ ___.', ['did they leave', 'they left', 'why', 'left they'], 'why|they left'),
      drill('את זוכרת מתי נפגשנו?', 'Do you remember ___ ___?', ['did we meet', 'when', 'have we met', 'we met'], 'when|we met', 'when|we first met'),
    ],
    imitations: [
      imitation("I can't remember where we left the car.", 'מה שכחו?', ['את המפתחות', 'את מקום הרכב'], 1),
      imitation('Could you tell me how this machine works?', 'מה מבקשים?', ['הסבר על המכונה', 'מחיר של המכונה'], 0),
    ],
  },
]
