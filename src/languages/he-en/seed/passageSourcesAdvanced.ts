import type { PassageSource } from './passageSources'

/** One phrase a line: the markup, a bar and the meaning. */
const phrases = (lines: string): PassageSource['phrases'] =>
  lines
    .trim()
    .split('\n')
    .map((line) => {
      const [markup = '', glossL1 = ''] = line.split(' | ')
      return [markup, glossL1] as const
    })

/** Six longer stories for stages 5 to 12, added in Milestone 5.2. */
export const advancedPassageSources: readonly PassageSource[] = [
  {
    id: 'monday-meeting',
    title: 'Half an Hour',
    fromStage: 5,
    phrases: phrases(`
Every *Mon*day at *nine* | בכל יום שני בתשע
we had a *long* *mee*ting. | הייתה לנו ישיבה ארוכה.
*Ten* *peo*ple *sat* | עשרה אנשים ישבו
in a *small* *room* | בחדר קטן
and *talked* for *two* *hours*. | ודיברו במשך שעתיים.
*No*body en*joyed* it, | אף אחד לא נהנה מזה,
but *no*body *said* *any*thing. | אבל אף אחד לא אמר כלום.
*One* *mor*ning | בוקר אחד
the *head* of our *of*fice | מנהלת המשרד שלנו
was *ill*, | הייתה חולה,
and she *asked* *me* | והיא ביקשה ממני
to *run* the *mee*ting. | לנהל את הישיבה.
I was *not* | לא הייתי
*rea*dy for it. | מוכן לזה.
I did *not* *know* | לא ידעתי
*what* to *say*, | מה להגיד,
so I *asked* | אז שאלתי
*one* *sim*ple *ques*tion. | שאלה פשוטה אחת.
"*What* do you *need* | ״מה אתם צריכים
from the *peo*ple *here*?" | מהאנשים שכאן?״
At *first* | בהתחלה
it was *ve*ry *qui*et. | היה שקט מאוד.
Then *one* *wo*man *said*, | ואז אישה אחת אמרה,
"I *need* an *an*swer | ״אני צריכה תשובה
by *Wednes*day." | עד יום רביעי.״
A *young* *man* *said*, | בחור צעיר אמר,
"I need *help* | ״אני צריך עזרה
with *one* *page*." | עם עמוד אחד.״
*E*very *per*son *spoke* | כל אחד דיבר
for a *mi*nute, | דקה,
and *o*thers *of*fered to *help*. | ואחרים הציעו לעזור.
*Half* an *hour* *la*ter | חצי שעה אחר כך
we were *fi*nished. | סיימנו.
We *looked* at each *o*ther, | הסתכלנו זה על זה,
be*cause* we did *not* *know* | כי לא ידענו
*what* to *do* | מה לעשות
with the *free* *time*. | עם הזמן הפנוי.
*Some*one made *cof*fee. | מישהו הכין קפה.
*Some*one else told us | מישהו אחר סיפר לנו
a *fun*ny *sto*ry | סיפור מצחיק
about his *first* *job*. | על העבודה הראשונה שלו.
When she came *back*, | כשהיא חזרה,
I *told* her a*bout* it. | סיפרתי לה על זה.
I was *wor*ried, | הייתי מודאג,
but she *laughed*. | אבל היא צחקה.
"I *al*ways *thought* | ״תמיד חשבתי
that you *liked* | שאתם אוהבים
the *long* *mee*tings," she said. | את הישיבות הארוכות,״ היא אמרה.
"I was *bored* *too*." | ״גם אני השתעממתי.״
*Now* we *meet* | עכשיו אנחנו נפגשים
for *half* an *hour*. | לחצי שעה.
We *still* drink *cof*fee, | אנחנו עדיין שותים קפה,
and we get a*long* with | ואנחנו מסתדרים עם
each *o*ther much *bet*ter. | כל אחד הרבה יותר טוב.
*Some*times *peo*ple *need* | לפעמים אנשים צריכים
*not* a *lot* of *time*, | לא הרבה זמן,
but a *bet*ter *ques*tion. | אלא שאלה טובה יותר.
`),
    shadowingSentenceIndices: [2, 3, 5],
    speakingPromptL1: 'ספרו על הישיבה של יום שני ועל מה שהשתנה בה.',
    speakingCues: ['two long hours', 'one simple question', 'half an hour', 'coffee and stories'],
    comprehensionQuestions: [
      {
        id: 'monday-meeting-q1',
        prompt: 'למה המספר ניהל את הישיבה, ומה הוא עשה בהתחלה?',
        expectedConcepts: [
          ['ill', 'sick', 'not there'],
          ['question', 'ask', 'need'],
        ],
        modelAnswer: 'The head of the office was ill, and he asked one simple question.',
      },
      {
        id: 'monday-meeting-q2',
        prompt: 'מה מנהלת המשרד חשבה על הישיבות הארוכות, וכמה זמן נפגשים היום?',
        expectedConcepts: [
          ['bored', 'not like', 'not enjoy'],
          ['half', 'short', 'less'],
        ],
        modelAnswer: 'She was bored too, and now they meet for half an hour.',
      },
    ],
  },
  {
    id: 'music-at-ten',
    title: 'Music at Ten',
    fromStage: 5,
    phrases: phrases(`
*Last* *win*ter a *new* *man* | בחורף שעבר איש חדש
came to *live* | בא לגור
above *our* a*part*ment. | מעל הדירה שלנו.
Every *night* at *ten*, | בכל לילה בעשר,
the *mu*sic be*gan*. | המוזיקה התחילה.
It was *not* *bad* *mu*sic, | זו לא הייתה מוזיקה רעה,
but it was *loud*, | אבל היא הייתה חזקה,
and our *daugh*ter | והבת שלנו
could *not* *sleep*. | לא הצליחה לישון.
My *wife* *wan*ted | אשתי רצתה
to go *up* | לעלות
and *shout* at him. | ולצעוק עליו.
*I* wanted to *wait*. | אני רציתי לחכות.
We *wai*ted for two *weeks*, | חיכינו שבועיים,
and we *lost* | והפסדנו
a *lot* of *sleep*. | הרבה שעות שינה.
In the *end* | בסוף
I *made* a *cake*, | הכנתי עוגה,
and I went *up* | ועליתי
with my *daugh*ter. | עם הבת שלי.
The *door* *o*pened, | הדלת נפתחה,
and we *saw* | וראינו
an *old* *man* | איש זקן
in a *hea*vy *coat*. | במעיל כבד.
"Is it the *mu*sic?" | ״זאת המוזיקה?״
he *asked*. | הוא שאל.
"I do *not* *hear* *much*, | ״אני לא שומע הרבה,
so I *ne*ver *know* | אז אני אף פעם לא יודע
how *loud* it *is*." | כמה היא חזקה.״
He *asked* us | הוא ביקש שאנחנו
to come *in*. | ניכנס.
The *room* was *full* of | החדר היה מלא ב
*box*es and *pho*tos. | קופסאות ותמונות.
In *one* *pho*to | בתמונה אחת
he was *young*, | הוא היה צעיר,
and he was *dan*cing | והוא רקד
with a *wo*man | עם אישה
in a *long* *dress*. | בשמלה ארוכה.
"We *danced* to this *mu*sic | ״רקדנו לצלילי המוזיקה הזאת
every *night* at *ten*," | בכל לילה בעשר,״
he *said*. | הוא אמר.
My *daugh*ter *looked* at | הבת שלי הסתכלה על
the *pho*to | התמונה
for a *long* *time*. | זמן רב.
Then she *said*, | ואז היא אמרה,
"You can *play* it | ״אתה יכול להשמיע אותה
at *se*ven, | בשבע,
and *I* can dance *too*." | וגם אני אוכל לרקוד.״
*Now* the *mu*sic *starts* | עכשיו המוזיקה מתחילה
at *se*ven. | בשבע.
Some *eve*nings | בערבים מסוימים
we *sit* in his *kit*chen, | אנחנו יושבים במטבח שלו,
*eat* *cake* | אוכלים עוגה
and *lis*ten to *sto*ries | ומקשיבים לסיפורים
about his *wife*. | על אשתו.
At *ten* | בעשר
the *house* is *qui*et. | הבית שקט.
*My* wife *still* *says* | אשתי עדיין אומרת
that it was *her* i*de*a. | שזה היה הרעיון שלה.
`),
    shadowingSentenceIndices: [1, 4, 7],
    speakingPromptL1: 'ספרו על השכן מלמעלה ועל המוזיקה שלו.',
    speakingCues: ['loud music at ten', 'cake', 'old photo', 'dancing at seven'],
    comprehensionQuestions: [
      {
        id: 'music-at-ten-q1',
        prompt: 'למה המוזיקה הייתה חזקה כל כך, ולמה האיש השמיע אותה דווקא בעשר?',
        expectedConcepts: [
          ['hear', 'old', 'ear'],
          ['dance', 'wife', 'woman'],
        ],
        modelAnswer: 'He cannot hear well, and he danced to this music with his wife at ten.',
      },
      {
        id: 'music-at-ten-q2',
        prompt: 'מה הציעה הבת, ומה המשפחה עושה עכשיו בערבים?',
        expectedConcepts: [
          ['seven', 'early', 'earlier', 'dance'],
          ['cake', 'kitchen', 'story', 'listen', 'eat', 'visit'],
        ],
        modelAnswer: 'She asked him to play it at seven. Now they eat cake with him and listen to his stories.',
      },
    ],
  },
  {
    id: 'too-much-salt',
    title: 'Too Much Salt',
    fromStage: 7,
    phrases: phrases(`
My *fa*ther *ne*ver *cooked*. | אבא שלי אף פעם לא בישל.
My *mo*ther made the *food*, | אמא שלי הכינה את האוכל,
and he *washed* the *plates*. | והוא שטף את הצלחות.
But *last* *spring* | אבל באביב שעבר
she *hurt* her *arm*, | היא נפצעה ביד,
and for a *month* | ובמשך חודש
she could *not* *use* it. | לא יכלה להשתמש בה.
On the *first* *day* | ביום הראשון
he *made* *rice*. | הוא הכין אורז.
It was *black* be*low* | הוא היה שחור מלמטה
and *white* a*bove*. | ולבן מלמעלה.
On the *se*cond *day* | ביום השני
he *made* *chi*cken | הוא הכין עוף
with *too* much *salt*. | עם יותר מדי מלח.
We *drank* | שתינו
a *lot* of *wa*ter | הרבה מים
that *eve*ning, | באותו ערב,
but *no*body said a *word*. | אבל אף אחד לא אמר מילה.
On the *third* *day* | ביום השלישי
he *called* me at *work*. | הוא התקשר אליי לעבודה.
"*How* do you *know* | ״איך יודעים
when a *fish* is *rea*dy?" | מתי דג מוכן?״
He was *not* | הוא לא היה
*good* at it, | טוב בזה,
but he *wan*ted | אבל הוא רצה
to *find* *out* *e*verything. | לברר הכול.
He *wrote* it all *down* | הוא רשם הכול
in a *small* *book*: | במחברת קטנה:
how *long*, how *hot*, | כמה זמן, כמה חם,
how *much*. | כמה.
When *some*thing went *wrong*, | כשמשהו השתבש,
he *wrote* that *too*. | הוא רשם גם את זה.
My *mo*ther | אמא שלי
sat *next* to him | ישבה לידו
and *tried* *not* to *help*. | והשתדלה לא לעזור.
*Af*ter *four* *weeks* | אחרי ארבעה שבועות
her *arm* was *bet*ter, | היד שלה החלימה,
but he did *not* *want* | אבל הוא לא רצה
to *leave* the *kit*chen. | לעזוב את המטבח.
"*Give* me one *more* *week*," | ״תני לי עוד שבוע אחד,״
he *said*. | הוא אמר.
*Now* they *cook* to*ge*ther | עכשיו הם מבשלים יחד
every *Fri*day. | בכל יום שישי.
*She* does not *need* | היא לא צריכה
a *book*, | מחברת,
and *he* does not *cook* | והוא לא מבשל
with*out* one. | בלי אחת.
*Last* *week* I *o*pened it | בשבוע שעבר פתחתי אותה
and *looked* at | והסתכלתי על
the *first* *page*. | העמוד הראשון.
"*Rice*," it *said*. | ״אורז,״ היה כתוב.
"Do *not* *talk* | ״לא לדבר
on the *phone*." | בטלפון.״
The *last* *page* | העמוד האחרון
was about her *fa*vourite *cake*. | היה על העוגה האהובה עליה.
*Un*der it he *wrote*, | מתחתיו הוא כתב,
"*Bet*ter than *hers*. | ״יותר טובה משלה.
Do *not* *tell* her." | לא לספר לה.״
`),
    shadowingSentenceIndices: [0, 3, 9],
    speakingPromptL1: 'ספרו על האב, על המטבח ועל המחברת הקטנה.',
    speakingCues: ['black rice', 'too much salt', 'a small book', 'every Friday'],
    comprehensionQuestions: [
      {
        id: 'too-much-salt-q1',
        prompt: 'למה האב התחיל לבשל, ומה לא הצליח לו? נסו להיזכר בדבר אחד.',
        expectedConcepts: [
          ['arm', 'hurt'],
          ['rice', 'chicken', 'salt', 'black'],
        ],
        modelAnswer: 'My mother hurt her arm. The rice was black and the chicken had too much salt.',
      },
      {
        id: 'too-much-salt-q2',
        prompt: 'מה הוא רשם במחברת, ומה קורה היום בימי שישי?',
        expectedConcepts: [
          ['long', 'hot', 'much', 'everything', 'wrong', 'food'],
          ['cook', 'together'],
        ],
        modelAnswer: 'He wrote down everything: how long, how hot and how much. Now they cook together.',
      },
    ],
  },
  {
    id: 'second-price',
    title: 'The Second Price',
    fromStage: 8,
    phrases: phrases(`
When I was a *stu*dent, | כשהייתי סטודנט,
I *tra*velled a*lone* | טיילתי לבד
in a *hot* *coun*try. | בארץ חמה.
In a *small* *mar*ket | בשוק קטן
I *saw* a *blue* *plate*, | ראיתי צלחת כחולה,
and I *wan*ted | ורציתי
to *buy* it | לקנות אותה
for my *mo*ther. | לאמא שלי.
I *asked* for the *price*. | שאלתי מה המחיר.
The *wo*man said a *num*ber, | האישה אמרה מספר,
and it was *too* *high*. | והוא היה גבוה מדי.
My *friends* always *told* me, | החברים שלי תמיד אמרו לי,
"*Ne*ver pay the *first* *price*." | ״אף פעם אל תשלם את המחיר הראשון.״
So I *of*fered *half*. | אז הצעתי חצי.
She *thanked* me | היא הודתה לי
and *said* *no*. | ואמרה לא.
I *of*fered a *bit* *more*. | הצעתי קצת יותר.
She said *no* a*gain*. | היא שוב אמרה לא.
I *walked* a*way*, | הלכתי משם,
and I was *sure* | והייתי בטוח
that she would *call* | שהיא תקרא
me *back*. | לי לחזור.
She did *not*. | היא לא קראה.
I *walked* a*round* | הסתובבתי
for an *hour*, | במשך שעה,
but I could *not* *stop* | אבל לא יכולתי להפסיק
*thin*king about the *plate*. | לחשוב על הצלחת.
In the *end* | בסוף
I went *back*. | חזרתי.
"*Fine*," I said. | ״בסדר,״ אמרתי.
"I will *pay* *your* *price*." | ״אשלם את המחיר שלך.״
"*Now* it costs *less*," | ״עכשיו זה עולה פחות,״
she *an*swered. | היא ענתה.
I did *not* under*stand*. | לא הבנתי.
"The *first* *price* | ״המחיר הראשון
was for a *per*son | היה לאדם
who *wants* to *win*," | שרוצה לנצח,״
she *said*. | היא אמרה.
"The *se*cond is | ״השני הוא
for a *per*son | לאדם
who *wants* the *plate*." | שרוצה את הצלחת.״
I *paid* for it, | שילמתי עליה,
and I *spent* the *eve*ning | והעברתי את הערב
with her *fa*mily. | עם המשפחה שלה.
The *plate* is | הצלחת נמצאת
on the *wall* | על הקיר
in my *mo*ther's *kit*chen. | במטבח של אמא שלי.
*Some*times I have to *pay* | לפעמים אני צריך לשלם
a *lot* of *mo*ney, | הרבה כסף,
for a *car* | על רכב
or a *house*. | או על בית.
Be*fore* I de*cide*, | לפני שאני מחליט,
I *look* at the *plate* | אני מסתכל על הצלחת
and *ask* my*self* | ושואל את עצמי
*what* I *want*: | מה אני רוצה:
to *win*, | לנצח,
or to *have* the *plate*. | או שתהיה לי הצלחת.
`),
    shadowingSentenceIndices: [2, 3, 6],
    speakingPromptL1: 'ספרו על הצלחת הכחולה ועל שני המחירים שלה.',
    speakingCues: ['blue plate', 'half the price', 'an hour later', 'to win or have'],
    comprehensionQuestions: [
      {
        id: 'second-price-q1',
        prompt: 'מה המספר רצה לקנות, ולמה הוא הלך משם?',
        expectedConcepts: [
          ['plate'],
          ['price', 'high', 'expensive', 'half', 'call', 'less'],
        ],
        modelAnswer: 'He wanted a blue plate for his mother, but the price was too high.',
      },
      {
        id: 'second-price-q2',
        prompt: 'למי מיועד המחיר הראשון, ולמי המחיר השני?',
        expectedConcepts: [
          ['win'],
          ['plate', 'want it', 'buy'],
        ],
        modelAnswer: 'The first price is for a person who wants to win, and the second is for a person who wants the plate.',
      },
    ],
  },
  {
    id: 'last-shop',
    title: 'The Last Shop on the Street',
    fromStage: 9,
    phrases: phrases(`
There were *once* | היו פעם
*six* *small* *shops* | שש חנויות קטנות
on our *street*. | ברחוב שלנו.
To*day* there is *on*ly *one*. | היום יש רק אחת.
My *un*cle *o*pened it | הדוד שלי פתח אותה
when he was *young*, | כשהיה צעיר,
and he *still* *sells* | והוא עדיין מוכר
and *saves* old *ra*dios. | ומציל רדיו ישנים.
His *friends* often *tell* him | החברים שלו אומרים לו לעתים קרובות
that he should give *up*. | שכדאי לו לוותר.
"If I were *you*, | ״אילו הייתי במקומך,
I would *rent* the *shop* | הייתי משכיר את החנות
to a *cof*fee *com*pany," | לחברת קפה,״
*one* of them *said*. | אמר אחד מהם.
"You would have more *mo*ney, | ״היה לך יותר כסף,
and *much* less *work*." | והרבה פחות עבודה.״
My *un*cle *thought* about it | הדוד שלי חשב על זה
for a *week*. | במשך שבוע.
Then a *girl* came *in* | ואז נכנסה בחורה
with a *hea*vy *bag*. | עם תיק כבד.
In*side* was a *ra*dio | בתוכו היה רדיו
as *old* as the *shop*. | ישן כמו החנות.
"It was my *aunt*'s," | ״הוא היה של הדודה שלי,״
she *said*. | היא אמרה.
"She *left* it to *me*, | ״היא השאירה לי אותו,
but *now* it is *dead*." | אבל עכשיו הוא מת.״
My *un*cle *worked* on it | הדוד שלי עבד עליו
for *three* *eve*nings. | שלושה ערבים.
When he turned it *on*, | כשהוא הדליק אותו,
a *man*'s *voice* | קול של גבר
*filled* the *room*, | מילא את החדר,
and the *girl* | והבחורה
be*gan* to *cry*. | התחילה לבכות.
"She *used* to | ״היא הייתה
*lis*ten to him | מקשיבה לו
every *mor*ning," she said. | בכל בוקר,״ היא אמרה.
She *wan*ted to *pay* | היא רצתה לשלם
a *lot* of *mo*ney, | הרבה כסף,
but he *asked* for | אבל הוא ביקש
the *price* on the *wall*. | את המחיר שעל הקיר.
That *night* | באותו לילה
he *called* his *friend*. | הוא התקשר לחבר שלו.
"You are *right*," he said. | ״אתה צודק,״ הוא אמר.
"If I *ren*ted the *shop*, | ״אם הייתי משכיר את החנות,
I would have *more* *mo*ney. | היה לי יותר כסף.
But *no*body | אבל אף אחד
would *cry* in it." | לא היה בוכה בה.״
"They *might*," | ״אולי כן,״
his *friend* *an*swered, | ענה החבר שלו,
"if the *cof*fee is *bad*." | ״אם הקפה יהיה רע.״
They *both* *laughed*. | שניהם צחקו.
The *shop* is *still* *o*pen. | החנות עדיין פתוחה.
There is a *new* *line* | יש שורה חדשה
on the *door*: | על הדלת:
"We *al*so have *cof*fee." | ״יש לנו גם קפה.״
`),
    shadowingSentenceIndices: [1, 6, 10],
    speakingPromptL1: 'ספרו על החנות האחרונה ברחוב ועל הרדיו של הבחורה.',
    speakingCues: ['old radios', 'a coffee company', "the aunt's radio", 'a new line'],
    comprehensionQuestions: [
      {
        id: 'last-shop-q1',
        prompt: 'מה החבר הציע לדוד לעשות עם החנות, ולמה?',
        expectedConcepts: [
          ['rent', 'coffee', 'close'],
          ['money', 'less work', 'work'],
        ],
        modelAnswer: 'He told him to rent the shop to a coffee company and have more money.',
      },
      {
        id: 'last-shop-q2',
        prompt: 'למה הבחורה בכתה, ומה חדש היום בחנות?',
        expectedConcepts: [
          ['aunt', 'voice', 'radio', 'listen'],
          ['coffee', 'line', 'door'],
        ],
        modelAnswer: 'She heard the voice that her aunt used to listen to. Today the shop also has coffee.',
      },
    ],
  },
  {
    id: 'four-pages',
    title: 'Four Pages',
    fromStage: 10,
    phrases: phrases(`
Some *years* a*go* | לפני כמה שנים
my *bro*ther *hurt* me. | אחי פגע בי.
He for*got* a *day* | הוא שכח יום
that was im*por*tant to me, | שהיה חשוב לי,
and he *ne*ver said *sor*ry. | ומעולם לא התנצל.
So I *sat* *down* | אז התיישבתי
at the *kit*chen *ta*ble | ליד שולחן המטבח
and *wrote* to him. | וכתבתי לו.
I *wrote* about that *day*, | כתבתי על היום ההוא,
and *then* about *o*ther *days*, | ואחר כך על ימים אחרים,
and *then* a*bout* *things* | ואחר כך על דברים
that *hap*pened | שקרו
when we were *chil*dren. | כשהיינו ילדים.
At *two* in the *mor*ning | בשתיים בלילה
I had *four* *pa*ges. | היו לי ארבעה עמודים.
I felt *bet*ter, | הרגשתי יותר טוב,
but I was *too* *tired* | אבל הייתי עייפה מדי
to *send* them. | מכדי לשלוח אותם.
I *put* them | שמתי אותם
in a *book* | בתוך ספר
and *went* to *bed*. | והלכתי לישון.
On *Sa*turday | בשבת
my *bro*ther *called*. | אחי התקשר.
"I *know* | ״אני יודע
that I *hurt* you," | שפגעתי בך,״
he *said*. | הוא אמר.
"I did *not* *know* | ״לא ידעתי
*how* to be*gin*, | איך להתחיל,
so I said *no*thing." | אז לא אמרתי כלום.״
We *talked* about it | דיברנו על זה
for *two* *hours*. | במשך שעתיים.
I *ne*ver *told* him | מעולם לא סיפרתי לו
about the *pa*ges. | על העמודים.
*Last* *month* | בחודש שעבר
I *found* them a*gain*. | מצאתי אותם שוב.
I *read* them *slow*ly, | קראתי אותם לאט,
as if a*no*ther *per*son | כאילו אדם אחר
*wrote* them. | כתב אותם.
A *lot* of it | הרבה מזה
was *true*, | היה נכון,
and *some* of it | וחלק מזה
was *on*ly *loud*. | היה רק רועש.
I *looked* for one *line*, | חיפשתי שורה אחת,
but it was *not* *there*: | אבל היא לא הייתה שם:
I *miss* you. | אני מתגעגעת אליך.
I *still* *write* | אני עדיין כותבת
when I am *hurt*, | כשאני פגועה,
and I *take* my *time*. | ואני לוקחת את הזמן.
But I *keep* the *pa*ges | אבל אני שומרת את העמודים
for *one* *night*. | ללילה אחד.
In the *mor*ning | בבוקר
I *think* about | אני חושבת על
the *one* *line* | השורה האחת
that is *not* *there*. | שלא נמצאת שם.
*Most* of the *time*, | ברוב המקרים,
*that* is the *line* | זאת השורה
that I *send*. | שאני שולחת.
`),
    shadowingSentenceIndices: [0, 9, 10],
    speakingPromptL1: 'ספרו על מה שהמספרת כתבה לאחיה, ועל מה שהיא עושה היום.',
    speakingCues: ['two in the morning', 'Saturday call', 'one missing line', 'one night'],
    comprehensionQuestions: [
      {
        id: 'four-pages-q1',
        prompt: 'למה היא כתבה לאחיה, ולמה לא שלחה את מה שכתבה?',
        expectedConcepts: [
          ['hurt', 'forget', 'day', 'sorry'],
          ['tired', 'bed', 'sleep', 'book'],
        ],
        modelAnswer: 'He forgot an important day and hurt her. She was too tired to send the pages.',
      },
      {
        id: 'four-pages-q2',
        prompt: 'איזו שורה הייתה חסרה, ומה היא עושה היום לפני שהיא שולחת?',
        expectedConcepts: [
          ['miss'],
          ['night', 'wait', 'keep', 'morning'],
        ],
        modelAnswer: 'The line was "I miss you". Now she keeps the pages for one night.',
      },
    ],
  },
]
