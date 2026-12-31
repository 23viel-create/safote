import { type FoundationSource, build, example, hear, said } from './foundationSourceTypes'

/** Cards about words and sentences. */
export const sentenceCards: readonly FoundationSource[] = [
  {
    id: 'respect-and-small-words',
    trackId: 'patterns',
    targetTrackLevel: 1,
    titleL1: '{po}, {opo} והמקום השני במשפט',
    summaryL1: 'כבוד מיום ראשון, תארי קרבה, והמילים הקטנות שעומדות תמיד במקום השני.',
    relatedTags: [
      'trap:social_formula', 'trap:small_words', 'pattern:po-everywhere', 'pattern:na-ba', 'pattern:small-word-chain',
      'pattern:feeling-words', 'pattern:call-kumain-na', 'pattern:call-tubig',
    ],
    explanationBlocks: [
      {
        ruleL1: '{po} ו-{opo} לכל מי שמבוגר ממך, ללקוח ולזר. {ho} היא צורה קצת פחות רשמית. ״אתה״ בכבוד הוא {kayo}, ברבים.',
        examples: [example('Salamat [po].', 'תודה'), example('[Opo], Lola.', 'כן, סבתא'), example('Kumusta po [kayo]?', 'מה שלומך?')],
      },
      {
        ruleL1: 'במקום ״סליחה, גברת״ פונים בשם קרבה: {Kuya} ו-{Ate} למי שגדול ממך במעט, {Tito} ו-{Tita} לדור ההורים, {Lolo} ו-{Lola} לזקנים. בכפר ובשכונה גם {Mang} ו-{Aling} לפני השם.',
        examples: [example('[Ate], magkano po ito?', 'כמה זה עולה?'), example('[Mang] Tonyo', 'מר טוניו'), example('[Aling] Nena', 'גברת ננה')],
      },
      {
        ruleL1: 'המילים הקטנות עומדות אחרי המילה הראשונה, בסדר קבוע: {ka}, {na} או {pa}, {lang}, {po}, {ba}. לא משנה כמה המשפט ארוך.',
        examples: [example('Kumain [ka na ba]?', 'כבר אכלת?'), example('Kumain [na po ba] kayo?', 'כבר אכלת? (בכבוד)'), example('Sandali [lang po].', 'רק רגע')],
      },
    ],
    hebrewContrastL1: 'בעברית הכבוד בטון, וכאן הוא במילה. בלי {po} המשפט נשמע חצוף גם עם חיוך. מצד שני, {po} לילד או לחבר נשמע מצחיק.',
    drills: [
      build('כן, לסבא', '___, Lolo.', ['Oo', 'Opo', 'Po'], 'Opo'),
      build('מה שלומך? (לשכנה מבוגרת)', 'Kumusta po ___?', ['kayo', 'ka', 'ikaw'], 'kayo'),
      build('כבר אכלת? (לחבר)', 'Kumain ___ ba?', ['na ka', 'ka na', 'ba ka'], 'ka na'),
      build('רק רגע, בבקשה', 'Sandali ___.', ['po lang', 'lang po', 'lang ba'], 'lang po'),
      build('פנייה למוכרת בת שלושים', '___, magkano po ito?', ['Lola', 'Ate', 'Anak'], 'Ate'),
    ],
  },
  {
    id: 'numbers-clock-prices',
    trackId: 'patterns',
    targetTrackLevel: 2,
    titleL1: 'מספרים, שעון ומחירים',
    summaryL1: 'סופרים דברים בטאגאלוג, ומשלמים ומסתכלים בשעון בספרדית.',
    relatedTags: [
      'sound:number-14-40', 'sound:number-20-50', 'sound:number-12-20', 'trap:number', 'pattern:prices',
      'pattern:telling-time', 'pattern:call-magkano', 'pattern:call-anong-oras',
    ],
    explanationBlocks: [
      {
        ruleL1: '{isa, dalawa, tatlo, apat, lima, anim, pito, walo, siyam, sampu}. מ-11: {labing-}. עשרות: {-mpu} או {-pu}. ההבדל בין 14 ל-40 הוא בהתחלה ובסוף.',
        examples: [said('[labing]-ápat', '14'), said('apatna[pû]', '40'), said('[labin]dalawá', '12'), said('dalawam[pû]', '20')],
      },
      {
        ruleL1: 'לפני שם עצם בא דבק: {dalawang kilo}, {apat na itlog}. מאה היא {sandaan}, אלף {sanlibo}.',
        examples: [example('dalawa[ng] kilo', 'שני קילו'), example('apat [na] itlog', 'ארבע ביצים'), example('[isang] libo', 'אלף')],
      },
      {
        ruleL1: 'כסף ושעון: {bente}, {singkuwenta}, {alas-otso}. לאחת בלבד: {ala-una}. חצי הוא {y medya}.',
        examples: [example('[bente] pesos', '20 פסו'), example('[singkuwenta] pesos', '50 פסו'), example('[alas-otso y medya]', '08:30'), example('[ala-una]', '01:00')],
      },
      {
        ruleL1: 'הימים ספרדיים: {Lunes, Martes, Miyerkoles, Huwebes, Biyernes, Sabado, Linggo}. {Linggo} עם אות גדולה הוא יום ראשון, ועם קטנה שבוע.',
        examples: [example('sa [Lunes]', 'ביום שני'), example('sa [Linggo]', 'ביום ראשון'), example('isang [linggo]', 'שבוע')],
      },
    ],
    hebrewContrastL1: 'בעברית המספר משתנה לפי זכר ונקבה. כאן אין מין, אבל יש שאלה אחרת: סופרים, משלמים או מסתכלים בשעון?',
    drills: [
      hear('labing-ápat', ['labing-apat', 'apatnapu']),
      hear('singkuwénta', ['bente', 'singkuwenta']),
      hear('dalawampû', ['labindalawa', 'dalawampu']),
      build('שמונה וחצי', '___ y medya', ['Alas-walo', 'Alas-otso', 'Otso na'], 'Alas-otso'),
      build('ארבע ביצים', '___ itlog', ['apatng', 'apat', 'apat na'], 'apat na'),
    ],
  },
  {
    id: 'three-aspects-and-linker',
    trackId: 'patterns',
    targetTrackLevel: 3,
    titleL1: 'שלושה מצבים, ודבק אחד לשני הכיוונים',
    summaryL1: '✓ נגמר, ⟳ קורה, ○ עוד לא. וגם: {na}, {-ng}, {-g}.',
    relatedTags: [
      'sound:linker-maganda', 'trap:linker', 'trap:aspect', 'pattern:linker-na-ng', 'pattern:linker-flip', 'pattern:mag-three-times',
      'pattern:in-three-times', 'pattern:um-three-times',
    ],
    explanationBlocks: [
      {
        ruleL1: 'הפועל לא שואל ״מתי״ אלא ״נגמר או לא״: ✓ {kumain}, ⟳ {kumakain}, ○ {kakain}. את הזמן אומרת מילה כמו {kahapon} או {bukas}.',
        examples: [example('[Kumain] na ako.', '✓ אכלתי'), example('[Kumakain] ako.', '⟳ אני אוכל'), example('[Kakain] ako mamaya.', '○ אוכל אחר כך')],
      },
      {
        ruleL1: 'אותו היגיון בכל תבנית: {nag-} ✓, {nag-} עם הברה כפולה ⟳, {mag-} עם הברה כפולה ○.',
        examples: [example('[Naglinis] siya.', '✓ ניקתה'), example('[Naglilinis] siya.', '⟳ מנקה'), example('[Maglilinis] siya.', '○ תנקה')],
      },
      {
        ruleL1: 'דבק בין מילה למה שמתאר אותה: {-ng} אחרי תנועה, {-g} אחרי {n}, {na} אחרי כל עיצור אחר. הוא נשאר גם כשהופכים את הסדר.',
        examples: [example('maganda[ng] umaga', 'בוקר יפה'), example('umaga[ng] maganda', 'בוקר יפה'), example('masarap [na] pagkain', 'אוכל טעים'), example('pagkain[g] masarap', 'אוכל טעים')],
      },
    ],
    hebrewContrastL1: 'בעברית ״אכלתי״ הוא עבר ודי. כאן {kumain na ako} הוא גם ״כבר אכלתי״, וגם אחרי ״מחר, כש...״. שאלו אם זה הושלם, לא מתי.',
    drills: [
      hear('Magandáng báhay', ['Magandang bahay', 'Malaking bahay']),
      build('⟳ אני אוכל עכשיו', '___ ako ngayon.', ['Kakain', 'Kumakain', 'Kumain'], 'Kumakain'),
      build('○ היא תנקה מחר', '___ siya bukas.', ['Maglilinis', 'Naglilinis', 'Naglinis'], 'Maglilinis'),
      build('אוכל טעים', '___ masarap', ['pagkain na', 'pagkain', 'pagkaing'], 'pagkaing'),
      build('קפה טעים', 'masarap ___ kape', ['ng', 'na', 'ang'], 'na'),
    ],
  },
  {
    id: 'spotlight',
    trackId: 'patterns',
    targetTrackLevel: 4,
    titleL1: 'הזרקור: למה מתחילים מהדבר, ולא ממי שעשה',
    summaryL1: '{ang} מסמן במי מדובר, והפועל אומר מה תפקידו. ״את״ העברית היא הגשר.',
    relatedTags: [
      'trap:focus', 'pattern:thing-first', 'pattern:who-did-it', 'pattern:actor-first', 'pattern:ko-and-ako',
      'pattern:given-thing', 'pattern:place-in-focus',
    ],
    explanationBlocks: [
      {
        ruleL1: 'בסיפור יש בדרך כלל דבר מסוים: ״אכל את המנגו״. אז הפועל מקבל {-in-}, המנגו מקבל {ang}, ומי שאכל מקבל {ng}. זה המשפט הנפוץ, ולכן מתחילים ממנו.',
        examples: [example('[Kinain] ng bata [ang] mangga.', 'הילד אכל את המנגו'), example('[Ininom] ko [ang] tubig.', 'שתיתי את המים'), example('[Niluto] ni Ate [ang] ulam.', 'אחותי בישלה את האוכל')],
      },
      {
        ruleL1: 'אין ״את״? הדבר לא מסוים, והזרקור עובר למי שעושה: {-um-} או {mag-}, והדבר מקבל {ng}.',
        examples: [example('[Kumain] ang bata [ng] mangga.', 'הילד אכל מנגו'), example('[Uminom] siya [ng] tubig.', 'היא שתתה מים')],
      },
      {
        ruleL1: 'הזרקור יכול להאיר גם משהו שעובר מיד ליד, {i-}, או מקום ומשטח, {-an}. בכל המקרים מי שמואר מקבל {ang}.',
        examples: [example('[Ibinigay] ng bata [ang] susi sa ate.', 'הילד נתן לאחותו את המפתח'), example('[Pinunasan] ko [ang] mesa.', 'ניגבתי את השולחן')],
      },
    ],
    hebrewContrastL1: 'זה לא סביל. ״המנגו נאכל על ידי הילד״ הוא משפט כבד בעברית, ו-{kinain ng bata ang mangga} הוא משפט רגיל לגמרי. תרגמו אותו עם ״את״.',
    drills: [
      build('הילד אכל את המנגו', 'Kinain ng bata ___ mangga.', ['ng', 'ang', 'sa'], 'ang'),
      build('הילד אכל מנגו', '___ ang bata ng mangga.', ['Kumain', 'Kinain', 'Kakainin'], 'Kumain'),
      build('שתיתי את המים', 'Ininom ___ ang tubig.', ['ako', 'ko', 'akin'], 'ko'),
      build('ניגבתי את השולחן', '___ ko ang mesa.', ['Nagpunas', 'Pinunasan', 'Pinunas'], 'Pinunasan'),
      build('הילד נתן את המפתח', '___ ng bata ang susi.', ['Ibinigay', 'Binigyan', 'Nagbigay'], 'Ibinigay'),
    ],
  },
  {
    id: 'verb-comes-first',
    trackId: 'patterns',
    targetTrackLevel: 5,
    titleL1: 'הפועל קודם, ובלי {ay}',
    summaryL1: 'מה שקרה בהתחלה, מי שעשה אחריו. את {ay} שומרים לקריאה.',
    relatedTags: ['pattern:comment-first', 'pattern:may-and-wala', 'pattern:na-ba'],
    explanationBlocks: [
      {
        ruleL1: 'קודם מה קרה או איך זה, ואחר כך מי: {Natutulog ang bata}. בעברית זה נשמע כמו סיפור: ״ישן הילד״.',
        examples: [example('[Natutulog] ang bata.', 'הילד ישן'), example('[Masarap] ang kape.', 'הקפה טעים'), example('[Guro] ako.', 'אני מורה')],
      },
      {
        ruleL1: 'גם ״יש״, ״אין״ ומילות שאלה באות ראשונות, והכינוי אחריהן: {Saan ka pupunta?}',
        examples: [example('[May] payong ako.', 'יש לי מטרייה'), example('[Walang] tao.', 'אין אף אחד'), example('[Saan] ka pupunta?', 'לאן אתה הולך?')],
      },
      {
        ruleL1: 'בספרים תפגשו גם סדר הפוך עם {ay}. הוא נכון, אבל שייך לנאומים ולכתיבה. כל המשפטים כאן בלעדיו, כדי שלא תדברו כמו מכתב רשמי.',
        examples: [example('Mabait si Lola.', 'סבתא טובת לב')],
      },
    ],
    hebrewContrastL1: 'הפה רוצה להתחיל ב״אני״. התחילו מהפועל: ״אוכל אני״. אחרי שבוע זה כבר לא נשמע תנ״כי.',
    drills: [
      build('הילד ישן', '___ ang bata.', ['Natutulog', 'Ang tulog', 'Si tulog'], 'Natutulog'),
      build('אני מורה', '___.', ['Ako guro', 'Guro ako', 'Ang guro ko'], 'Guro ako'),
      build('הקפה חם', '___ ang kape.', ['Kape', 'Init', 'Mainit'], 'Mainit'),
      build('לאן אתה הולך?', 'Saan ___?', ['ka pupunta', 'pupunta ka', 'pupunta mo'], 'ka pupunta'),
      build('יש לי מטרייה', '___ ako.', ['Payong may', 'May payong', 'Ako may'], 'May payong'),
    ],
  },
  {
    id: 'we-and-you',
    trackId: 'patterns',
    targetTrackLevel: 6,
    titleL1: '{tayo}, {kami} ו-{kita}',
    summaryL1: '״אנחנו״ שכולל אותך, ״אנחנו״ שלא, ומילה אחת ל״אני אותך״.',
    relatedTags: ['sound:we-tayo-kami', 'trap:pronoun', 'pattern:tayo-or-kami', 'pattern:kita', 'pattern:ko-and-ako'],
    explanationBlocks: [
      {
        ruleL1: '{tayo}: אני, אתה, ואולי עוד אנשים. {kami}: אני ועוד אנשים, בלעדיך. טעות כאן מזמינה מישהו בלי כוונה, או משאירה אותו בחוץ.',
        examples: [example('Kain na [tayo]!', 'בואו נאכל!'), example('Kakain na [kami].', 'אנחנו אוכלים (בלעדיך)')],
      },
      {
        ruleL1: 'אותו דבר ב״שלנו״ וב״לנו״: {natin} ו-{atin} כוללים אותך, {namin} ו-{amin} לא.',
        examples: [example('ang bahay [natin]', 'הבית שלנו, גם שלך'), example('ang bahay [namin]', 'הבית שלנו, לא שלך'), example('Sumama ka sa [amin].', 'בוא איתנו')],
      },
      {
        ruleL1: '{kita} היא ״אני״ ו״אותך״ ביחד. היא מחליפה את {ko ka}, שלא קיים.',
        examples: [example('Mahal [kita].', 'אני אוהב אותך'), example('Nakita [kita].', 'ראיתי אותך')],
      },
    ],
    hebrewContrastL1: 'בעברית ״אנחנו הולכים לסרט״ משאיר ספק, ושואלים ״גם אני?״. כאן התשובה כבר במילה.',
    drills: [
      hear('Káin na táyo!', ['Kain na tayo!', 'Kakain na kami.']),
      build('בואו נאכל, כולם', 'Kain na ___!', ['kami', 'tayo', 'namin'], 'tayo'),
      build('אנחנו הולכים, אתה נשאר', 'Aalis na ___.', ['tayo', 'atin', 'kami'], 'kami'),
      build('ראיתי אותך', 'Nakita ___.', ['ko ka', 'kita', 'ka ko'], 'kita'),
      build('בוא איתנו', 'Sumama ka sa ___.', ['amin', 'atin', 'kami'], 'amin'),
    ],
  },
  {
    id: 'ng-and-nang',
    trackId: 'patterns',
    targetTrackLevel: 7,
    titleL1: '{ng} או {nang}?',
    summaryL1: 'נשמעים בדיוק אותו דבר. חמישה כללים של ועדת הלשון, ומספיק לזכור מתי {nang}.',
    relatedTags: ['pattern:ng-or-nang'],
    explanationBlocks: [
      {
        ruleL1: 'מתי או איך, כותבים {nang}. 1. במקום {noong}, ״כש״. 2. במקום {upang}, ״כדי״. 3. {na} ו-{ang} שהתחברו. 4. לפני איך או כמה. 5. בין פועל שחוזר על עצמו.',
        examples: [
          example('[Nang] dumating siya, kumain kami.', 'כשהגיע, אכלנו'),
          example('Nagsalita siya [nang] malinaw.', 'היא דיברה ברור'),
          example('Tumakbo [nang] tumakbo ang bata.', 'הילד רץ ורץ'),
        ],
      },
      {
        ruleL1: 'בכל השאר {ng}: ״של״, ״על ידי״, ודבר לא מסוים אחרי פועל.',
        examples: [example('ang bahay [ng] guro', 'הבית של המורה'), example('Kinain [ng] bata.', 'הילד אכל את זה'), example('Bumili ako [ng] isda.', 'קניתי דג')],
      },
      {
        ruleL1: 'מבחן מהיר: אפשר לשאול ״איך?״ או ״מתי?״ על מה שבא אחר כך? {nang}. אפשר לשאול ״מה?״ או ״של מי?״ {ng}.',
        examples: [example('Gumising ako [nang] maaga.', 'קמתי מוקדם'), example('Uminom ako [ng] kape.', 'שתיתי קפה')],
      },
    ],
    hebrewContrastL1: 'כמו ״אם״ ו״עם״: האוזן לא עוזרת, רק המשמעות. גם דוברי ילידים מתבלבלים, ולכן אין סיבה להתבייש.',
    drills: [
      build('הבית של המורה', 'ang bahay ___ guro', ['nang', 'ng', 'na'], 'ng'),
      build('היא דיברה ברור', 'Nagsalita siya ___ malinaw.', ['ng', 'nang', 'ang'], 'nang'),
      build('קמתי מוקדם', 'Gumising ako ___ maaga.', ['nang', 'ng', 'na'], 'nang'),
      build('קניתי דג', 'Bumili ako ___ isda.', ['nang', 'na', 'ng'], 'ng'),
      build('הילד רץ ורץ', 'Tumakbo ___ tumakbo ang bata.', ['ng', 'nang', 'at ng'], 'nang'),
    ],
  },
  {
    id: 'false-friends-and-dugri',
    trackId: 'patterns',
    targetTrackLevel: 8,
    titleL1: 'חברים מזויפים מספרדית, ומה אומרים במקום דוגרי',
    summaryL1: '{siguro} הוא אולי, {siyempre} הוא ברור, {basta} איננו ״מספיק״. ואיך לרכך משפט ישראלי.',
    relatedTags: [
      'trap:false_friend', 'pattern:maybe-not-sure', 'pattern:soft-requests', 'pattern:call-iba-po',
    ],
    explanationBlocks: [
      {
        ruleL1: 'מי שיודע ספרדית נופל כאן ראשון. {siguro} הוא ״אולי״, ו״בטוח״ הוא {sigurado}. {siyempre} הוא ״ברור״, ו״תמיד״ הוא {lagi}.',
        examples: [example('[Siguro] uulan mamaya.', 'אולי ירד גשם'), example('[Sigurado] ka ba?', 'אתה בטוח?'), example('[Siyempre] naman!', 'ברור!')],
      },
      {
        ruleL1: '{basta} הוא ״העיקר ש״ או ״ככה, וזהו״. ״מספיק״ הוא {tama na}.',
        examples: [example('Aalis ako, [basta] kasama ka.', 'אצא, העיקר שתבוא'), example('[Tama na].', 'מספיק')],
      },
      {
        ruleL1: 'שלוש החלפות למשפט הישראלי: ״תן לי מים״ הופך ל-{pakibigyan naman po}, ״זה לא נכון״ ל-{parang iba po yata}, ו״מה הבעיה?״ ל-{okey lang po ba?}',
        examples: [
          example('[Pakibigyan naman po] ako ng tubig.', 'אפשר מים, בבקשה?'),
          example('Pasensya na po, [parang iba po yata].', 'סליחה, אולי זה משהו אחר'),
          example('[Okey lang po ba] kayo?', 'הכול בסדר?'),
        ],
      },
    ],
    hebrewContrastL1: 'בישראל ישיר הוא כן, וכן הוא חבר. מטפלת פיליפינית תשמע אותו משפט ככעס. לא צריך לשקר, רק להוסיף {po}, {naman} או {yata}.',
    drills: [
      build('אולי ירד גשם', '___ uulan mamaya.', ['Sigurado', 'Siguro', 'Siyempre'], 'Siguro'),
      build('מספיק', '___.', ['Tama na', 'Basta', 'Lagi'], 'Tama na'),
      build('ברור!', '___ naman!', ['Lagi', 'Siguro', 'Siyempre'], 'Siyempre'),
      build('אפשר מים, בבקשה?', '___ naman po ako ng tubig.', ['Bigyan mo', 'Pakibigyan', 'Ibigay'], 'Pakibigyan'),
      build('סליחה, אולי זה משהו אחר', 'Parang iba po ___.', ['yata', 'nga', 'pala'], 'yata'),
    ],
  },
  {
    id: 'hiya-and-no',
    trackId: 'patterns',
    targetTrackLevel: 9,
    titleL1: '{hiya}, {pakikisama} ואיך אומרים ״לא״',
    summaryL1: 'למה עונים ״אשתדל״, ואיך שומעים את ה״לא״ שבתוכו.',
    relatedTags: [
      'pattern:call-tingnan-natin', 'pattern:call-mahirap-po', 'pattern:call-saan-ka', 'pattern:call-pasalubong', 'trap:discourse',
    ],
    explanationBlocks: [
      {
        ruleL1: '{hiya} היא הרגישות למבט של אחרים: לא לבייש ולא להתבייש. {pakikisama} היא ללכת עם החבורה. {pakikiramdam} היא להרגיש מה לא נאמר.',
        examples: [example('Nahihiya akong magtanong.', 'אני מתבייש לשאול'), example('Mahalaga ang [pakikisama].', 'חשוב להסתדר עם כולם')],
      },
      {
        ruleL1: 'לכן ״לא״ מגיע עטוף: {tingnan natin}, ״נראה״. {susubukan ko po}, ״אשתדל״. {medyo mahirap po kasi...}, ״זה קצת קשה, כי...״. שתיקה וחיוך הם גם תשובה.',
        examples: [example('[Tingnan natin].', 'נראה'), example('[Susubukan ko] po.', 'אשתדל'), example('Medyo mahirap po [kasi]...', 'זה קצת קשה, כי...')],
      },
      {
        ruleL1: 'והצד החם: שואלים אם אכלת, לאן אתה הולך, ומביאים {pasalubong} מכל נסיעה. עונים קצר ומחזירים שאלה.',
        examples: [example('Kumain ka na ba?', 'כבר אכלת?'), example('Diyan lang po.', 'סתם, לשם'), example('May [pasalubong] ako.', 'הבאתי משהו קטן')],
      },
    ],
    hebrewContrastL1: 'ישראלי שומע ״אשתדל״ ומחכה. שאלו במקום זה שאלה שאפשר לענות עליה בלי בושה: ״מתי נוח לך?״, ולא ״אז כן או לא?״',
    drills: [
      build('נראה (סירוב עדין)', '___ natin.', ['Nakita', 'Tingnan', 'Tingin'], 'Tingnan'),
      build('אשתדל', '___ ko po.', ['Susubukan', 'Siguro', 'Sinabi'], 'Susubukan'),
      build('זה קצת קשה, כי...', '___ mahirap po kasi...', ['Tama', 'Lagi', 'Medyo'], 'Medyo'),
      build('סתם, לשם', 'Diyan ___ po.', ['pala', 'lang', 'nga'], 'lang'),
      build('אני מתבייש לשאול', '___ akong magtanong.', ['Nahihiya', 'Galit', 'Masaya'], 'Nahihiya'),
    ],
  },
]
