import type { LanguagePack, ProbePassage } from '../../../engine/types'
import { verifyLexicalCoverage } from '../../../engine/verifier'
import type { SemanticProbeItem } from '../../types'
import { audioUrl } from './audioPaths'
import { knownLemmas } from './wordForms'

type ProbeSource = Pick<ProbePassage, 'id' | 'title' | 'paragraphs' | 'comprehensionQuestions'>

/** Stories for measuring only, as ordinary print has them. They must never appear in practice. */
export const probeSources: readonly ProbeSource[] = [
  {
    id: 'probe-green-umbrella',
    title: 'Der grüne Schirm',
    paragraphs: [
      'Seit drei Jahren hängt im Bus Nummer neun ein grüner Schirm. Niemand weiß, wem er gehört.',
      'Wenn es regnet, nimmt ihn jemand mit. Am nächsten Tag hängt er wieder da. Der Fahrer hat noch nie etwas gesagt.',
      'Gestern war der Schirm weg, und am Abend regnete es stark. Der Fahrer wartete an der letzten Haltestelle. Da kam ein Kind mit zwei Schirmen. "Der alte war kaputt", sagte es. "Und einer ist für Sie."',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-green-umbrella-1',
        prompt: 'מה קורה עם המטרייה כשיורד גשם?',
        expectedConcepts: [['jemand nimmt', 'מישהו לוקח', 'לוקחים אותה', 'מישהו לוקח אותה', 'שואלים אותה', 'משתמשים בה', 'לוקחים ומחזירים']],
        modelAnswer: 'Jemand nimmt ihn mit.',
      },
      {
        id: 'probe-green-umbrella-2',
        prompt: 'למה הילד הביא מטריות חדשות?',
        expectedConcepts: [['kaputt', 'התקלקלה', 'הישנה התקלקלה', 'נשברה', 'מקולקלת', 'הישנה נשברה', 'הייתה מקולקלת', 'שבורה']],
        modelAnswer: 'Der alte Schirm war kaputt.',
      },
    ],
  },
  {
    id: 'probe-night-baker',
    title: 'Brot für den Wächter',
    paragraphs: [
      'Der Bäcker Anton beginnt jede Nacht um zwei Uhr. Die Stadt ist dann dunkel, nur im Museum gegenüber brennt ein Licht.',
      'Dort sitzt ein Wächter. Die beiden kennen sich nicht, aber um vier Uhr hebt jeder seine Tasse.',
      'Im Winter blieb das Licht drei Nächte lang aus. In der vierten Nacht ging Anton hinüber und klopfte. Der Wächter machte auf. "Ich war krank", sagte er. "Haben Sie vielleicht noch warmes Brot?"',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-night-baker-1',
        prompt: 'מה שניהם עושים בארבע?',
        expectedConcepts: [['Tasse', 'מרימים ספל', 'מרימים כוס', 'ספל', 'כוס', 'מרימים את הספל', 'מרימים את הכוס', 'לחיים']],
        modelAnswer: 'Jeder hebt seine Tasse.',
      },
      {
        id: 'probe-night-baker-2',
        prompt: 'למה האור היה כבוי שלושה לילות?',
        expectedConcepts: [['krank', 'חולה', 'היה חולה', 'השומר היה חולה', 'השומר חלה', 'חלה']],
        modelAnswer: 'Der Wächter war krank.',
      },
    ],
  },
  {
    id: 'probe-the-map',
    title: 'Die Karte meines Vaters',
    paragraphs: [
      'Mein Vater benutzt kein Navi. Er hat eine alte Karte aus Papier, und auf ihr fehlen die neuen Straßen.',
      'Im Sommer sind wir nach Süden gefahren. Nach zwei Stunden standen wir vor einem See. "Hier war früher eine Straße", sagte mein Vater.',
      'Meine Mutter lachte und holte die Badesachen aus dem Auto. Wir sind drei Tage geblieben. Zu Hause hat mein Vater den See in die Karte gemalt, mit einem kleinen roten Herz.',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-the-map-1',
        prompt: 'לאן הם הגיעו במקום לכביש?',
        expectedConcepts: [['See', 'אגם', 'לאגם', 'אל אגם', 'מול אגם']],
        modelAnswer: 'Zu einem See.',
      },
      {
        id: 'probe-the-map-2',
        prompt: 'מה האבא עשה עם המפה בבית?',
        expectedConcepts: [['gemalt', 'Herz', 'צייר', 'צייר את האגם', 'צייר אגם', 'הוסיף את האגם', 'צייר לב', 'סימן את האגם', 'לב אדום']],
        modelAnswer: 'Er hat den See in die Karte gemalt.',
      },
    ],
  },
  {
    id: 'probe-choir',
    title: 'Der leise Sänger',
    paragraphs: [
      'In unserem Chor singt seit einem Jahr ein Mann, den man nie hört. Er steht hinten links, öffnet den Mund und lächelt.',
      'Vor dem großen Konzert fragte ihn die Chorleiterin, ob er ein Problem mit der Stimme habe.',
      '"Nein", antwortete er. "Ich kann nicht singen. Aber meine Wohnung ist so still." Seitdem steht er vorne in der Mitte. Er hält die Noten für alle, und nach der Probe kocht er Suppe.',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-choir-1',
        prompt: 'למה הוא בא למקהלה?',
        expectedConcepts: [['Wohnung', 'still', 'שקט בבית', 'הדירה שקטה', 'שקט בדירה', 'בודד', 'בדידות', 'הבית שקט', 'שקט לו בבית', 'כי שקט אצלו']],
        modelAnswer: 'Seine Wohnung ist so still.',
      },
      {
        id: 'probe-choir-2',
        prompt: 'מה הוא עושה אחרי החזרה?',
        expectedConcepts: [['Suppe', 'מרק', 'מבשל', 'מבשל מרק', 'מכין מרק']],
        modelAnswer: 'Er kocht Suppe.',
      },
    ],
  },
  {
    id: 'probe-wrong-number',
    title: 'Falsch verbunden',
    paragraphs: [
      'Jeden Sonntag um sechs klingelt bei Frau Lindner das Telefon. "Oma?", fragt eine junge Stimme. "Nein, falsch verbunden", sagt Frau Lindner.',
      'Nach dem fünften Mal fragte sie nach der richtigen Nummer. Nur die letzte Zahl war anders. Aber am Sonntag danach klingelte es wieder.',
      '"Ich weiß jetzt die Nummer", sagte die Stimme. "Oma habe ich schon angerufen. Und wie war Ihre Woche?"',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-wrong-number-1',
        prompt: 'מה היה שונה במספר?',
        expectedConcepts: [['letzte', 'Zahl', 'הספרה האחרונה', 'ספרה אחת', 'המספר האחרון', 'ספרה אחרונה', 'רק הספרה האחרונה']],
        modelAnswer: 'Nur die letzte Zahl war anders.',
      },
      {
        id: 'probe-wrong-number-2',
        prompt: 'למה הקול מתקשר בפעם האחרונה?',
        expectedConcepts: [['Woche', 'לשאול לשלומה', 'לשאול איך היה השבוע', 'לדבר איתה', 'לשוחח', 'לשמוע מה שלומה', 'איך היה השבוע', 'רוצה לדבר איתה', 'לדבר עם הגברת']],
        modelAnswer: 'Sie will wissen, wie die Woche von Frau Lindner war.',
      },
    ],
  },
  {
    id: 'probe-snowman',
    title: 'Der Mann aus Schnee',
    paragraphs: [
      'Im Januar bauten die Kinder einen Schneemann vor der Schule. Er bekam einen Hut, und am nächsten Morgen hatte er auch einen Schal.',
      'Am dritten Tag lag neben ihm ein Buch. Die Kinder fragten den Hausmeister, aber der wusste von nichts.',
      'Im März war nur noch Wasser da. In dem nassen Buch fanden sie einen Zettel: "Danke für die Gesellschaft. Meine Pausen waren immer so lang. Ihr Hausmeister."',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-snowman-1',
        prompt: 'מה היה ליד איש השלג ביום השלישי?',
        expectedConcepts: [['Buch', 'ספר']],
        modelAnswer: 'Ein Buch.',
      },
      {
        id: 'probe-snowman-2',
        prompt: 'מי השאיר את הדברים?',
        expectedConcepts: [['Hausmeister', 'השרת', 'שרת', 'שרת בית הספר', 'אב הבית', 'אב בית']],
        modelAnswer: 'Der Hausmeister.',
      },
    ],
  },
  {
    id: 'probe-slow-train',
    title: 'Der langsame Zug',
    paragraphs: [
      'Zwischen zwei kleinen Dörfern fährt ein Zug, der für zwölf Kilometer eine Stunde braucht. Er hält auch für Kühe.',
      'Ein Manager aus der Hauptstadt wollte ihn schneller machen. Er stieg mit einer Uhr und einem Computer ein.',
      'Nach zehn Minuten bot ihm jemand Käse an. Nach dreißig Minuten spielte er Karten. In seinem Bericht stand später nur ein Satz: "Der Zug ist zu kurz, ich habe leider verloren."',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-slow-train-1',
        prompt: 'מה המנהל רצה לעשות?',
        expectedConcepts: [['schneller', 'להאיץ', 'להפוך את הרכבת למהירה', 'לזרז', 'מהירה יותר', 'לעשות אותה מהירה יותר', 'שהרכבת תיסע מהר יותר', 'לייעל']],
        modelAnswer: 'Er wollte den Zug schneller machen.',
      },
      {
        id: 'probe-slow-train-2',
        prompt: 'במה הוא הפסיד?',
        expectedConcepts: [['Karten', 'קלפים', 'במשחק קלפים', 'בקלפים']],
        modelAnswer: 'Beim Kartenspielen.',
      },
    ],
  },
  {
    id: 'probe-two-gardens',
    title: 'Zwei Gärten',
    paragraphs: [
      'Zwischen zwei Gärten stand ein hoher Zaun. Links wuchsen nur Rosen, rechts nur Gemüse, und die Besitzer grüßten sich nicht.',
      'Im Herbst warf ein Sturm den Zaun um. Beide kamen heraus und sahen zum ersten Mal den Garten des anderen.',
      '"Ihre Bohnen sind beeindruckend", sagte der eine. "Ihre Rosen auch", sagte der andere. Den neuen Zaun haben sie gekauft, aber er steht noch immer in der Garage.',
    ],
    comprehensionQuestions: [
      {
        id: 'probe-two-gardens-1',
        prompt: 'מה הפיל את הגדר?',
        expectedConcepts: [['Sturm', 'סערה', 'סופה', 'רוח', 'רוח חזקה', 'הסערה']],
        modelAnswer: 'Ein Sturm.',
      },
      {
        id: 'probe-two-gardens-2',
        prompt: 'איפה הגדר החדשה?',
        expectedConcepts: [['Garage', 'מוסך', 'בחניה', 'בגראז׳', 'בחנייה', 'במוסך', 'חניה']],
        modelAnswer: 'Sie steht in der Garage.',
      },
    ],
  },
]

export const buildSeedProbePassages = (pack: LanguagePack): ProbePassage[] =>
  probeSources.map((source) => {
    const text = source.paragraphs.join('\n')
    return {
      ...source,
      unitCount: pack.tokenize(text).length,
      verifiedCoverage: verifyLexicalCoverage(text, knownLemmas, pack, 'fluency').coverageRatio,
    }
  })

type ProbeWord = readonly [id: string, text: string]

const contrast = (
  contrastId: string,
  categories: readonly [string, string],
  first: readonly ProbeWord[],
  second: readonly ProbeWord[],
) =>
  [first, second].flatMap((words, answer) =>
    words.map(([id, text]) => ({ id, contrastId, text, categories, answer: answer as 0 | 1 })),
  )

/** Common words judged on three contrasts. None of them is practiced anywhere. */
export const semanticProbeSources = [
  ...contrast(
    'living',
    ['חי', 'לא חי'],
    [['horse', 'das Pferd'], ['bear', 'der Bär'], ['sheep', 'das Schaf'], ['duck', 'die Ente'], ['spider', 'die Spinne']],
    [['spoon', 'der Löffel'], ['wardrobe', 'der Schrank'], ['wall', 'die Wand'], ['hammer', 'der Hammer'], ['candle', 'die Kerze']],
  ),
  ...contrast(
    'size',
    ['גדול מאדם', 'קטן מאדם'],
    [['ship', 'das Schiff'], ['forest', 'der Wald'], ['castle', 'das Schloss'], ['church', 'die Kirche'], ['tower', 'der Turm']],
    [['ring', 'der Ring'], ['needle', 'die Nadel'], ['strawberry', 'die Erdbeere'], ['nail', 'der Nagel'], ['ant', 'die Ameise']],
  ),
  ...contrast(
    'feeling',
    ['נעים', 'לא נעים'],
    [['joy', 'die Freude'], ['peace', 'der Frieden'], ['hug', 'die Umarmung'], ['love', 'die Liebe'], ['hope', 'die Hoffnung']],
    [['grief', 'die Trauer'], ['danger', 'die Gefahr'], ['anger', 'die Wut'], ['pain', 'der Schmerz'], ['wound', 'die Wunde']],
  ),
]

export const probeWordPath = (id: string) => `probe/${id}`

export const seedSemanticProbeItems: readonly SemanticProbeItem[] = semanticProbeSources.map(
  (item) => ({ ...item, audioUrl: audioUrl(probeWordPath(item.id)) }),
)

export const seedDiagnosticUnitIds: readonly string[] = [
  'hallo', 'danke', 'der-kaffee', 'das-haus', 'das-wasser', 'heute', 'die-arbeit', 'das-brot',
]

export const seedSpellingCheckUnitIds: readonly string[] = [
  'das-brot', 'der-schluessel', 'die-tuer', 'das-geld', 'morgen', 'der-zug', 'das-fruehstueck', 'billig', 'die-strasse',
  'fuenf', 'schoen', 'der-hund', 'das-maedchen', 'die-zeit',
]

export const seedSpeakingChecksL1: readonly string[] = [
  'ספרו מי אתם, איפה אתם גרים ובמה אתם עובדים.',
  'היכנסו לבית קפה: ברכו, הזמינו בנימוס, שאלו כמה זה עולה, ובסוף בקשו לשלם.',
  'ספרו מה עשיתם אתמול, מהבוקר עד הערב, ומה לא הספקתם ולמה.',
  'בישיבה מציעים תוכנית שלא נראית לכם. אמרו את זה כמו בגרמניה: ברור, על העניין, ועם הצעה אחרת.',
]
