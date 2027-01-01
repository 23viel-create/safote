import { type FoundationSource, build, example, hear, said } from './foundationSourceTypes'

export const sentenceCards: readonly FoundationSource[] = [
  {
    id: 'the-at-the-end',
    trackId: 'patterns',
    targetTrackLevel: 1,
    titleL1: 'ה״ה״ יושבת בסוף המילה',
    summaryL1: '{un om, omul}. {o casă, casa}. {un câine, câinele}. אותו כפתור, מהצד השני.',
    relatedTags: [
      'trap:article', 'pattern:one-becomes-the', 'pattern:i-have', 'pattern:his-book',
      'letter:the-le', 'letter:the-a', 'letter:the-ua',
    ],
    explanationBlocks: [
      {
        ruleL1: 'בפעם הראשונה {un} או {o}. בפעם השנייה ה״ה״ נדבקת לסוף.',
        examples: [example('Văd [un] om. Om[ul] e bun.', 'אני רואה איש. האיש טוב.'), example('Vreau [o] cafea. Cafea[ua] e bună.', 'אני רוצה קפה. הקפה טוב.')],
      },
      {
        ruleL1: 'זכר ונייטרלי: {-ul}, ואחרי {e} {-le}. נקבה: {ă} הופכת ל-{a}, ואחרי תנועה מוטעמת {-ua}.',
        examples: [said('tren[ul]', 'הרכבת'), said('câine[le]', 'הכלב'), said('mas[a]', 'השולחן'), said('cafea[ua]', 'הקפה')],
      },
      {
        ruleL1: 'ברבים: {-i} לזכר ({lupii}), {-le} לכל השאר ({casele, scaunele}).',
        examples: [said('copii[i]', 'הילדים'), said('scaune[le]', 'הכיסאות'), said('fete[le]', 'הילדות')],
      },
      {
        ruleL1: 'לפני ״שלי״ ו״שלו״ ה״ה״ נשארת: {cartea mea}, {cartea lui}. שלה הוא {ei}. {sa} מתאים לשניהם, בעיקר בכתב.',
        examples: [example('Cart[ea mea] e aici.', 'הספר שלי פה'), example('Cart[ea lui] e pe masă.', 'הספר שלו על השולחן')],
      },
    ],
    hebrewContrastL1: 'גם בעברית ה״ה״ נדבקת למילה ולא עומדת לבד. רק הצד התחלף. ו״הספר שלי״ בנוי בדיוק אותו דבר: ספר עם ״ה״, ואחריו שלי.',
    drills: [
      hear('cafeaua', ['cafea', 'cafeaua']),
      hear('scaunele', ['scaune', 'scaunele']),
      build('האיש', 'om___', ['ul', 'le', 'a'], 'ul'),
      build('הכלב', 'câine___', ['ul', 'le', 'a'], 'le'),
      build('הספר שלה', 'cartea ___', ['lui', 'mea', 'ei'], 'ei'),
    ],
  },
  {
    id: 'third-gender',
    trackId: 'patterns',
    targetTrackLevel: 2,
    titleL1: 'מין שלישי, ושורש שזז',
    summaryL1: '{un scaun bun, două scaune bune}: ביחיד זכר, ברבים נקבה. לומדים תמיד בזוגות.',
    relatedTags: ['trap:neuter', 'trap:root_change', 'pattern:neuter-pairs', 'pattern:plural-roots', 'letter:root-e', 'letter:root-ar', 'letter:root-o'],
    explanationBlocks: [
      {
        ruleL1: 'רוב החפצים הם ״נייטרלי״. אין להם תואר משלהם: ביחיד לוקחים את של הזכר, ברבים את של הנקבה.',
        examples: [example('[un] scaun [bun]', 'כיסא טוב'), example('[două] scaune [bune]', 'שני כיסאות טובים')],
      },
      {
        ruleL1: 'הרבים שלהם נגמרים ב-{-e} או ב-{-uri}. אין כלל בטוח, ולכן זוכרים את הזוג.',
        examples: [said('două telefoan[e]', 'שני טלפונים'), said('două tren[uri]', 'שתי רכבות')],
      },
      {
        ruleL1: 'גם התנועה בתוך המילה משתנה: {a} ל-{e}, {a} ל-{ă}, {ea} ל-{e}, {oa} ל-{o}.',
        examples: [said('o m[a]să, două m[e]se', 'שולחן, שני שולחנות'), said('o c[a]rte, două c[ă]rți', 'ספר, שני ספרים'), said('o s[ea]ră, două s[e]ri', 'ערב, שני ערבים'), said('o fl[oa]re, două fl[o]ri', 'פרח, שני פרחים')],
      },
    ],
    hebrewContrastL1: 'יש לכם דוגמה קטנה: ״שולחן גדול״ אבל ״שולחנות״ עם סוף של נקבה. ברומנית הולכים עד הסוף, וגם המספר והתואר מתחלפים.',
    drills: [
      hear('două telefoane', ['un telefon', 'două telefoane']),
      build('שני כיסאות', '___ scaune', ['doi', 'două', 'un'], 'două'),
      build('שני מלונות חדשים', 'două hoteluri ___', ['noi', 'nou', 'nouă'], 'noi'),
      build('שני שולחנות', 'două ___', ['mase', 'mese', 'masă'], 'mese'),
      build('שני ספרים', 'două ___', ['cărți', 'carte', 'carți'], 'cărți'),
    ],
  },
  {
    id: 'sa-instead-of-to',
    trackId: 'patterns',
    targetTrackLevel: 3,
    titleL1: '{să}: אין ״ללכת״, יש ״שאני הולך״',
    summaryL1: '{vreau să merg}. ואצל ״הוא״ ו״היא״ הסוף מתהפך: {ă} ל-{e}, {e} ל-{ă}.',
    relatedTags: [
      'trap:subjunctive', 'pattern:i-want-to', 'pattern:flip-a-to-e', 'pattern:flip-e-to-a', 'pattern:irregular-sa', 'pattern:i-must',
      'pattern:spoken-future', 'pattern:lets-go',
    ],
    explanationBlocks: [
      {
        ruleL1: 'אחרי ״רוצה״, ״צריך״ ו״יכול״ בא {să} ופועל עם גוף. אני, אתה, אנחנו: אותה צורה כמו בהווה.',
        examples: [example('Vreau [să merg] acasă.', 'אני רוצה ללכת הביתה'), example('Trebuie [să învăț].', 'אני צריך ללמוד')],
      },
      {
        ruleL1: 'הוא והיא: הפכו את האות האחרונה. {cântă} הופך ל-{să cânte}, {vorbește} ל-{să vorbească}.',
        examples: [said('El cânt[ă].', 'הוא שר'), said('Trebuie să cânt[e].', 'הוא צריך לשיר'), said('Ea merg[e].', 'היא הולכת'), said('Vrea să me[a]rg[ă].', 'היא רוצה ללכת')],
      },
      {
        ruleL1: 'חמישה חריגים שחוזרים כל יום.',
        examples: [said('să [fie]', 'שיהיה'), said('să [aibă]', 'שיהיה לו'), said('să [bea]', 'שישתה'), said('să [dea]', 'שייתן'), said('să [stea]', 'שיישאר')],
      },
      {
        ruleL1: 'העתיד בחינם: {o să} לפני אותה צורה. ו״בוא נ...״: {hai să}.',
        examples: [example('[O să] te sun mâine.', 'אני אתקשר אלייך מחר'), example('[Hai să] mâncăm!', 'בוא נאכל!')],
      },
    ],
    hebrewContrastL1: 'בערבית מדוברת זה בדיוק כך: ״בִּדּי אַרוּח״, אני רוצה אלך. ובעברית: ״אני רוצה שתבוא״. קחו את ה״ש״ הזה לכל מקום.',
    drills: [
      hear('să meargă', ['merge', 'să meargă']),
      build('אני רוצה ללכת', 'Vreau ___.', ['merg', 'să merg', 'a merge'], 'să merg'),
      build('הוא צריך לשיר', 'Trebuie să ___.', ['cântă', 'cânt', 'cânte'], 'cânte'),
      build('היא רוצה לדבר', 'Vrea să ___.', ['vorbească', 'vorbește', 'vorbi'], 'vorbească'),
      build('יהיה טוב', 'O să ___ bine.', ['este', 'fie', 'e'], 'fie'),
    ],
  },
  {
    id: 'hebrew-bridges',
    trackId: 'patterns',
    targetTrackLevel: 4,
    titleL1: 'מה שכבר יש לכם: ״קר לי״, סדר מילים ומילים מהבית',
    summaryL1: '{mi-e frig} הוא ״לי קר״. {ciorbă, bacșiș, musafir} אתם כבר מכירים.',
    relatedTags: ['trap:dative', 'trap:familiar', 'trap:past', 'pattern:cold-to-me', 'pattern:i-like', 'pattern:past-tense'],
    explanationBlocks: [
      {
        ruleL1: '״קר לי״, ״חם לי״: מילה במילה. ואותו דבר לרעב, לצמא, לשינה ולפחד.',
        examples: [example('[Mi-e] frig.', 'קר לי'), example('[Mi-e] foame.', 'אני רעב'), example('[Mi-e] sete.', 'אני צמא'), example('[Mi-e] somn.', 'בא לי לישון'), example('[Mi-e] frică.', 'אני מפחד')],
      },
      {
        ruleL1: 'גם ״מוצא חן בעיניי״: {îmi place}, וברבים {îmi plac}.',
        examples: [example('Îmi [place] orașul.', 'אני אוהב את העיר'), example('Îmi [plac] florile.', 'אני אוהב את הפרחים')],
      },
      {
        ruleL1: 'נושא, פועל, מושא, כמו בעברית. הכינוי מיותר כשהפועל מגלה מי: {am venit}, באתי.',
        examples: [example('[Am] mâncat acasă.', 'אכלתי בבית'), example('[Am] uitat cheile.', 'שכחתי את המפתחות')],
      },
      {
        ruleL1: 'מטורקית, מערבית ומיידיש, דרך אותם שווקים: {ciorbă, bacșiș, dușman, musafir, chef, habar, halva, cușer, sâmbătă}.',
        examples: [said('musafir', 'אורח, כמו ״מסאפר״'), said('bacșiș', 'טיפ'), example('[Habar] n-am.', 'אין לי מושג'), example('N-am [chef].', 'אין לי חשק')],
      },
    ],
    hebrewContrastL1: 'מי שחושב באנגלית יאמר {sunt foame}, ״אני רעב״, וזה יוצא ״אני הרעב עצמו״. חשבו ״לי״ ולא ״אני״.',
    drills: [
      hear('mi-e foame', ['mi-e foame', 'mi-e somn']),
      build('קר לי', '___ frig.', ['Sunt', 'Am', 'Mi-e'], 'Mi-e'),
      build('אני אוהב את הפרחים', 'Îmi ___ florile.', ['place', 'plac', 'plăcea'], 'plac'),
      build('אין לי חשק', 'N-am ___.', ['chef', 'șef', 'musafir'], 'chef'),
      build('שכחתי', 'Am ___.', ['uit', 'uitat', 'uita'], 'uitat'),
    ],
  },
  {
    id: 'of-to-and-calling',
    trackId: 'patterns',
    targetTrackLevel: 5,
    titleL1: '״של״, ״ל״ וקריאה בשם: הכול בסוף המילה',
    summaryL1: '{casa băiatului}, {îi dau fetei}, {casa lui Ion}, {prietene!}',
    relatedTags: ['trap:genitive', 'pattern:of-the-boy', 'pattern:to-the-girl', 'pattern:of-names', 'pattern:calling-people', 'letter:of-the'],
    explanationBlocks: [
      {
        ruleL1: '״של ה...״ ו״ל...״ הן אותה סיומת: {-ului} לזכר ולנייטרלי, {-lor} לכל הרבים.',
        examples: [example('casa băiat[ului]', 'הבית של הילד'), example('jucăriile copii[lor]', 'הצעצועים של הילדים')],
      },
      {
        ruleL1: 'נקבה נבנית מצורת הרבים: {fată, fete, fetei}. {stradă, străzi, străzii}.',
        examples: [example('Îi dau fet[ei] o carte.', 'אני נותן לילדה ספר'), example('numele străzi[i]', 'שם הרחוב')],
      },
      {
        ruleL1: 'שם של גבר: {lui} לפניו. שם של אישה: {-ei}. אחרי {un} מוסיפים {al}: {un prieten al băiatului}.',
        examples: [example('casa [lui] Ion', 'הבית של יון'), example('cartea Mari[ei]', 'הספר של מריה'), example('un prieten [al] băiatului', 'חבר של הילד')],
      },
      {
        ruleL1: 'כשקוראים לאדם: {prietene! frate! Ioane! domnule! prietenilor!} לאישה פשוט {Ana!} או {doamnă!}. הסוף {-o} כמו ב-{fato!} נשמע גס או כפרי. {bunico!} דווקא חם.',
        examples: [example('Ce faci, prieten[e]?', 'מה שלומך, חבר?'), example('Bună ziua, doamn[ă]!', 'שלום, גברתי!')],
      },
    ],
    hebrewContrastL1: 'חשבו על סמיכות: ״בית הילד״. שם ה״ה״ נמצאת במילה השנייה, וגם כאן. רק שהיא שוב בסוף.',
    drills: [
      hear('copiilor', ['copiii', 'copiilor']),
      build('הבית של הילד', 'casa ___', ['băiatul', 'băiatului', 'lui băiat'], 'băiatului'),
      build('לילדה', 'îi dau ___', ['fatei', 'fata', 'fetei'], 'fetei'),
      build('הבית של יון', 'casa ___', ['lui Ion', 'Ionului', 'al Ion'], 'lui Ion'),
      build('חבר! (פנייה)', '___!', ['Prietenul', 'Prietene', 'Prieten'], 'Prietene'),
    ],
  },
  {
    id: 'not-every-et',
    trackId: 'patterns',
    targetTrackLevel: 6,
    titleL1: '{pe}: לא כל ״את״',
    summaryL1: '{citesc cartea} בלי כלום. {îl văd pe Ion} עם שניים. {am văzut-o} עם קפיצה.',
    relatedTags: [
      'trap:pe_object', 'pattern:no-pe-for-things', 'pattern:pe-for-people', 'pattern:pe-with-description', 'pattern:i-saw-her', 'pattern:film-that',
    ],
    explanationBlocks: [
      {
        ruleL1: 'דברים ומקומות: שום דבר. {pe} כאן היא הטעות הישראלית מספר אחת.',
        examples: [example('Citesc [cartea].', 'אני קורא את הספר'), example('Vizitez [Bucureștiul].', 'אני מבקר בבוקרשט')],
      },
      {
        ruleL1: 'אדם מסוים: {pe} לפני השם, וגם ״אותו״ או ״אותה״ לפני הפועל.',
        examples: [example('[Îl] văd [pe] Ion.', 'אני רואה את יון'), example('[O] aștept [pe] sora mea.', 'אני מחכה לאחותי'), example('Nu văd [pe] nimeni.', 'אני לא רואה אף אחד')],
      },
      {
        ruleL1: 'אחרי {pe} ה״ה״ נופלת, וחוזרת עם תיאור.',
        examples: [example('Îl văd pe [băiat].', 'אני רואה את הילד'), example('Îl văd pe [băiatul] înalt.', 'אני רואה את הילד הגבוה')],
      },
      {
        ruleL1: 'בעבר: {l-am} לפני, אבל {o} קופצת לסוף. ובזיקה, {pe care} תמיד עם הכינוי, גם לחפצים.',
        examples: [example('[L-]am văzut pe Ion.', 'ראיתי את יון'), example('Am văzut[-o] pe Ana.', 'ראיתי את אנה'), example('filmul [pe care l-]am văzut', 'הסרט שראיתי')],
      },
    ],
    hebrewContrastL1: '״את״ בודקת אם יש ״ה״. {pe} בודקת אם זה אדם. לפני כל ״את״ שאלו: אפשר לומר לו שלום? אם לא, אין {pe}.',
    drills: [
      hear('am văzut-o', ['am văzut-o', 'l-am văzut']),
      build('אני קורא את הספר', 'Citesc ___.', ['pe cartea', 'cartea', 'pe carte'], 'cartea'),
      build('אני רואה את יון', '___ văd pe Ion.', ['O', 'Îl', 'Îi'], 'Îl'),
      build('ראיתי אותה', '___', ['O am văzut', 'L-am văzut', 'Am văzut-o'], 'Am văzut-o'),
      build('הסרט שראיתי', 'filmul pe care ___ văzut', ['l-am', 'am', 'o am'], 'l-am'),
    ],
  },
  {
    id: 'short-and-double-no',
    trackId: 'patterns',
    targetTrackLevel: 7,
    titleL1: 'מילים שמתמזגות, ו״לא״ שנשאר',
    summaryL1: '{n-am, ți-am, mi-l}: הברה אחת. ו״לא ראיתי כלום״ עובד בדיוק כמו בעברית.',
    relatedTags: ['trap:clitic', 'trap:double_negation', 'pattern:short-forms', 'pattern:give-it-to-you', 'pattern:nobody-nothing'],
    explanationBlocks: [
      {
        ruleL1: '{nu am} הוא {n-am}, {îți am} הוא {ți-am}, {îmi ai} הוא {mi-ai}. זה לא סלנג. ככה כותבים.',
        examples: [said('[N-am] timp.', 'אין לי זמן'), said('[Ți-am] zis.', 'אמרתי לך'), said('[Mi-ai] dat cartea.', 'נתת לי את הספר')],
      },
      {
        ruleL1: 'שני כינויים: קודם למי, אחר כך מה. {ți-l dau}: לך אותו אני נותן.',
        examples: [said('[Ți-l] dau mâine.', 'אתן לך אותו מחר'), said('[Mi-o] dai?', 'תיתן לי אותה?')],
      },
      {
        ruleL1: 'שלילה כפולה היא חובה: {nu} ועוד {nimic}, {nimeni} או {niciodată}.',
        examples: [example('[Nu] văd [nimic].', 'אני לא רואה כלום'), example('[Nu] cunosc [pe nimeni].', 'אני לא מכיר אף אחד'), example('[Nu] merg [niciodată].', 'אני אף פעם לא הולך')],
      },
    ],
    hebrewContrastL1: 'כמו ״תן לי אותו״ שנהיה ״תביאֵלי״: מה שחוזר הרבה מתקצר. ואת ״לא... כלום״ אין צורך ללמוד. רק אל תתרגמו מאנגלית.',
    drills: [
      hear('n-am', ['n-am', 'ți-am']),
      build('אין לי זמן', '___ timp.', ['Nu-am', 'N-am', 'Nam'], 'N-am'),
      build('אני לא רואה כלום', '___ văd nimic.', ['Eu', 'Nu', 'N-am'], 'Nu'),
      build('אתן לך אותו', '___ dau.', ['Ți-l', 'L-ți', 'Îți'], 'Ți-l'),
      build('אני לא מכיר אף אחד', 'Nu cunosc ___.', ['nimeni', 'nimic', 'pe nimeni'], 'pe nimeni'),
    ],
  },
  {
    id: 'numbers-and-false-friends',
    trackId: 'patterns',
    targetTrackLevel: 8,
    titleL1: 'מספרים, שעון, מחירים ו-13 חברים מזויפים',
    summaryL1: '{-sprezece} הוא עשרה, {-zeci} עשרות. ו-{prezervativ} הוא לא חומר משמר.',
    relatedTags: [
      'trap:number', 'trap:false_friend', 'sound:number-4-14', 'sound:number-14-40', 'sound:number-6-16', 'sound:number-16-60',
      'pattern:numbers-prices', 'pattern:telling-time', 'pattern:call-how-much', 'pattern:call-what-time', 'pattern:friendly-false', 'pattern:i-realized',
    ],
    explanationBlocks: [
      {
        ruleL1: '11 עד 19: ״אחת על עשר״. העשרות: ״שלוש עשרות״. 4 ו-6 מתקצרות: {paisprezece}, {șaisprezece}, {șaizeci}.',
        examples: [said('pai[sprezece]', '14'), said('patru[zeci]', '40'), said('șai[sprezece]', '16'), said('șai[zeci]', '60')],
      },
      {
        ruleL1: 'מ-20 ומעלה נכנס {de} לפני מה שסופרים. בשעון: {și} מוסיפה, {fără} גורעת.',
        examples: [example('cinci lei, douăzeci [de] lei', '5 ליי, 20 ליי'), example('E opt [și] jumătate.', 'שמונה וחצי'), example('E opt [fără] zece.', 'עשרה לשמונה')],
      },
      {
        ruleL1: 'מקומות וחפצים: {librărie} חנות ספרים ו-{bibliotecă} ספרייה, {magazin} חנות ו-{revistă} מגזין, {cameră} חדר ו-{aparat foto} מצלמה, {chef} חשק ו-{bucătar-șef} שף, {prezervativ} קונדום ו-{conservant} חומר משמר.',
        examples: [example('Cumpăr cartea de la [librărie].', 'אני קונה את הספר בחנות הספרים'), example('fără [conservanți]', 'בלי חומרים משמרים')],
      },
      {
        ruleL1: 'תכונות וזמן: {sensibil} רגיש ו-{rezonabil} סביר, {simpatic} נחמד ו-{înțelegător} מבין, {actual} נוכחי ו-{real} אמיתי, {eventual} אולי ו-{în cele din urmă} בסופו של דבר.',
        examples: [example('Copilul e [sensibil].', 'הילד רגיש'), example('Prețul e [rezonabil].', 'המחיר סביר')],
      },
      {
        ruleL1: 'פעלים: {a realiza} להגשים ו-{a-și da seama} לקלוט, {a asista} להיות נוכח ו-{a ajuta} לעזור, {a pretinde} לטעון ו-{a se preface} להעמיד פנים, {a deranja} להפריע.',
        examples: [example('[Mi-am dat seama] că e târziu.', 'קלטתי שמאוחר'), example('Vrea să mă [ajute].', 'הוא רוצה לעזור לי')],
      },
    ],
    hebrewContrastL1: 'בעברית ״ארבע עשרה״ ו״ארבעים״ נבדלות בסוף, וגם כאן. חכו לסוף המילה לפני שאתם פותחים את הארנק.',
    drills: [
      hear('patruzeci', ['paisprezece', 'patruzeci']),
      hear('șaisprezece', ['șaisprezece', 'șaizeci']),
      build('20 ליי', 'douăzeci ___', ['lei', 'de lei', 'leu'], 'de lei'),
      build('ספרייה', 'o ___', ['librărie', 'revistă', 'bibliotecă'], 'bibliotecă'),
      build('קלטתי', '___', ['Am realizat', 'Mi-am dat seama', 'Am asistat'], 'Mi-am dat seama'),
    ],
  },
  {
    id: 'three-ways-to-say-you',
    trackId: 'patterns',
    targetTrackLevel: 9,
    titleL1: 'שלוש דרכים לומר ״אתה״, וברכות עם חום',
    summaryL1: '{tu} לחבר, {dumneata} לסבתא, {dumneavoastră} לכל השאר.',
    relatedTags: [
      'trap:formal', 'pattern:polite-adjective', 'pattern:polite-request', 'pattern:call-cafe', 'pattern:call-stranger', 'pattern:call-tired',
      'pattern:call-elder', 'pattern:call-first-name', 'pattern:call-hostess', 'pattern:call-enjoy-meal', 'pattern:call-thanks',
    ],
    explanationBlocks: [
      {
        ruleL1: '{dumneavoastră} לוקח פועל ברבים, אבל התואר נשאר ביחיד. {obosiți} לאדם אחד היא טעות.',
        examples: [example('Domnule, sunteți [obosit]?', 'אדוני, אתה עייף?'), example('Doamnă, sunteți [obosită]?', 'גברתי, את עייפה?')],
      },
      {
        ruleL1: '{dumneata} מכבד ומקרב: לשכן מבוגר, לסבתא. הפועל הוא של {tu}.',
        examples: [example('[Dumneata] ce faci?', 'מה שלומך?')],
      },
      {
        ruleL1: 'עם הקטנה הכול רך יותר: {cafeluță, minuțel, întrebărică, păhărel}. זה חום, לא גודל.',
        examples: [said('o cafe[luță]', 'קפה קטן'), said('un minu[țel]', 'דקונת')],
      },
      {
        ruleL1: 'ברכות: {poftă bună} לפני אוכל, {noroc} ו-{sănătate} גם אחרי עיטוש, {să trăiești} לתודה וליום הולדת, {doamne ajută} לפני התחלה, {te pup} בסוף שיחה עם קרובים.',
        examples: [example('[Poftă bună!]', 'בתיאבון!'), example('[Să trăiești!]', 'שתחיה!'), example('[Te pup!]', 'נשיקות!')],
      },
    ],
    hebrewContrastL1: 'בעברית ״אתה״ אחד לכולם, והכבוד בטון. ברומנית הכבוד במילה. כשיש ספק: {dumneavoastră}, עד שמישהו יציע {ne putem tutui}.',
    drills: [
      hear('dumneata', ['dumneata', 'dumneavoastră']),
      build('גברתי, את עייפה?', 'Doamnă, sunteți ___?', ['obosiți', 'obosită', 'obosit'], 'obosită'),
      build('קפה, בנימוס', '___ o cafea, vă rog?', ['Dă-mi', 'Îmi dați', 'Vreau'], 'Îmi dați'),
      build('מה שלומך, סבתא? (מכובד וחם)', '___ ce faci, bunico?', ['Dumneavoastră', 'Dumneata', 'Domnule'], 'Dumneata'),
      build('תשובה ל-Poftă bună', 'Mulțumesc, ___!', ['asemenea', 'te pup', 'pentru puțin'], 'asemenea'),
    ],
  },
  {
    id: 'talk-glue',
    trackId: 'patterns',
    targetTrackLevel: 10,
    titleL1: 'דבק שיחה, ואיך לא להישמע דוגרי',
    summaryL1: '{hai, păi, adică, măi, na, stai așa, pe bune?}: מילים קטנות שעושות מכם אנשים.',
    relatedTags: ['trap:discourse', 'pattern:call-how-are-you', 'pattern:call-really'],
    explanationBlocks: [
      {
        ruleL1: '{păi} פותח תשובה ונותן רגע לחשוב. {adică} מסביר. {cum adică?} שואל ״מה זאת אומרת?״',
        examples: [example('[Păi], nu știu.', 'אז... אני לא יודע'), example('[Cum adică]?', 'מה זאת אומרת?')],
      },
      {
        ruleL1: '{hai} מזמין ומזרז. {stai așa} עוצר. {na} הוא ״נו, הנה״. {măi} הוא ״יא״ של חברים, ולא לבוס.',
        examples: [example('[Hai] la masă!', 'בואו לאכול!'), example('[Stai așa], nu înțeleg.', 'רגע, אני לא מבין'), example('[Na], hai să mergem.', 'טוב, בוא נלך')],
      },
      {
        ruleL1: '{pe bune?} הוא ״באמת?!״ בין חברים.',
        examples: [example('[Pe bune?] Nu cred!', 'באמת? לא יכול להיות!')],
      },
      {
        ruleL1: 'במקום ״לא״ ישר: {păi, cam greu}. במקום ״תביא לי״: {îmi dai, te rog}? במקום ״אתה טועה״: {nu sunt sigur}.',
        examples: [example('[Îmi dai] apa, te rog?', 'תביא לי את המים, בבקשה?'), example('[Nu sunt sigur].', 'אני לא בטוח')],
      },
    ],
    hebrewContrastL1: '״אז״, ״כאילו״, ״נו״, ״יאללה״: אתם אלופים בזה. רק אל תתרגמו את הדוגרי. ״למה לא עשית?״ בלי ריכוך נשמע כמו חקירה.',
    drills: [
      hear('pe bune', ['pe bune', 'poftă bună']),
      build('מה זאת אומרת?', 'Cum ___?', ['păi', 'adică', 'așa'], 'adică'),
      build('רגע, חכה', 'Stai ___.', ['așa', 'aici', 'acasă'], 'așa'),
      build('קדימה, לאכול!', '___ la masă!', ['Păi', 'Hai', 'Na'], 'Hai'),
      build('אז... אני לא יודע', '___, nu știu.', ['Păi', 'Măi', 'Hai'], 'Păi'),
    ],
  },
]
