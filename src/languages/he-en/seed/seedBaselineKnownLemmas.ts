/**
 * Lemmas the starter profile (an intermediate learner) is presumed to know: common
 * function words plus everyday vocabulary. It deliberately leaves out the seed targets
 * the learner has not been introduced to yet.
 */
const LEMMAS = `
a the this that these those i you he she it we they me him her us them my your his its our their
mine yours myself yourself himself herself itself who whom whose what which when where why how
and or but if because so than then as while until before after since although not no yes
of in on at by for with from to into onto about over under between among against during without
within through across behind near next off out up down around along away back above below inside
outside together alone here there now today tomorrow yesterday again already always never often
sometimes usually still yet ever even also too very quite almost only just really maybe perhaps
soon later early late once twice ago first second third last one two three four five six seven
eight nine ten hundred thousand million half both each every all any some many much few little
more most less least enough other another same such own several else whole everyone everything
everybody someone something somebody anyone anything nobody nothing everywhere somewhere nowhere
be have do can could will would shall should may might must
accept add agree allow answer appear arrive ask become begin believe bring build buy call carry
catch change choose clean close come cook cost count cry cut dance decide die draw dream drink
drive drop eat end enjoy enter explain fall feel fight fill find finish fly follow forget forgive
get give go grow happen hate have hear help hide hit hold hope hurt imagine improve invite join
jump keep kill know laugh learn leave let lie like listen live look lose love make mean meet miss
move need notice offer open order paint pass pay pick plan play point prefer prepare promise pull
push put reach read receive remember rent repeat return ride rise run save say see sell send share
show shut sing sit sleep smile speak spend stand start stay stop study swim take talk teach tell
thank think throw touch travel try turn understand use visit wait wake walk want wash watch wear
win wish work worry write
able afraid angry bad beautiful big black blue bore brown busy careful cheap clear cold cool
correct dangerous dark dead different difficult dirty dry easy empty excite expensive false famous
fast fat favourite fine free fresh friendly full funny good great green happy hard healthy heavy
high hot hungry ill important kind large lazy light long loud low lucky
modern new nice noisy old perfect poor possible pretty quick ready red rich right sad safe short
sick simple slow small special strange strong stupid sure sweet tall terrible thin tire true
warm weak wet white wild wonderful wrong yellow young
age air airport animal apartment apple arm art attention aunt baby bag ball bank bathroom beach
bed bedroom bird birthday bit boat body book bottle box boy bread break breakfast bridge brother
bus business cake camera car card cat chair cheese chicken child church city class clock
clothes coat coffee colour company computer corner country cousin cup date daughter day desert desk
dinner doctor dog door dress driver ear earth effect egg energy english evening exam example
exercise eye face family farm father film finger fire fish floor flower food foot football friend
friday front fruit game garden girl glass group hair hand hat head health heart holiday home horse
hospital hotel hour house husband ice idea interest island job juice key kitchen lake language leg
lesson letter life line list lunch machine man map market meat message milk minute mistake monday
money month moon morning mother mountain mouse mouth museum music name news newspaper night noise
nose number office oil page pair paper parent park part party pen people person phone photo picture
piece place plane plant plate police present price problem question radio rain reason rest restaurant
rice river road room salt sand saturday school sea season seat shirt shoe shop side sister sky snow
son song sport spring star station step stone story street student sugar summer sun sunday table
teacher team telephone test thing thursday ticket time town toy train tree trip trouble tuesday
uncle university village voice wall water way weather wednesday week weekend wife wind window winter
woman wood word world year
`

export const seedBaselineKnownLemmas: ReadonlySet<string> = new Set(LEMMAS.trim().split(/\s+/))
