import { describe, expect, it } from 'vitest'
import { lemmatizeEnglish } from './lemmatizer'

/** Each entry is `form:lemma`. */
const pairs = (list: string) => list.trim().split(/\s+/).map((entry) => entry.split(':'))

function expectLemmas(list: string) {
  const expected = Object.fromEntries(pairs(list))
  const actual = Object.fromEntries(Object.keys(expected).map((w) => [w, lemmatizeEnglish(w)]))
  expect(actual).toEqual(expected)
}

describe('lemmatizeEnglish', () => {
  it('reduces contractions and possessives', () => {
    expectLemmas(`don't:do it's:it I've:i I'm:i we'll:we they're:they can't:can won't:will
      wasn't:be didn't:do hasn't:have John's:john don’t:do`)
  })

  it('handles plurals and third person', () => {
    expectLemmas(`houses:house cats:cat cities:city classes:class watches:watch boxes:box
      wishes:wish potatoes:potato uses:use causes:cause buses:bus viruses:virus bonuses:bonus
      sizes:size movies:movie shoes:shoe ties:tie photos:photo tries:try days:day pauses:pause
      excuses:excuse focuses:focus`)
  })

  it('handles past forms', () => {
    expectLemmas(`walked:walk studied:study tied:tie stopped:stop planned:plan loved:love
      hoped:hope used:use called:call added:add needed:need agreed:agree visited:visit
      opened:open created:create treated:treat decided:decide included:include
      controlled:control travelled:travel changed:change belonged:belong handled:handle
      required:require repaired:repair prepared:prepare appeared:appear imagined:imagine
      explained:explain assumed:assume described:describe discussed:discuss played:play
      fixed:fix promoted:promote completed:complete invited:invite looked:look quoted:quote
      developed:develop considered:consider measured:measure hurried:hurry avoided:avoid
      tasted:taste wasted:waste lasted:last produced:produce`)
  })

  it('handles -ing forms', () => {
    expectLemmas(`running:run making:make taking:take seeing:see going:go doing:do being:be
      having:have lying:lie writing:write reading:read swimming:swim beginning:begin
      hopping:hop hoping:hope bringing:bring falling:fall playing:play crying:cry
      listening:listen eating:eat arguing:argue managing:manage becoming:become
      buzzing:buzz trying:try typing:type leaving:leave speaking:speak`)
  })

  it('maps irregular forms', () => {
    expectLemmas(`went:go was:be were:be is:be children:child better:good worst:bad men:man
      feet:foot knives:knife bought:buy thought:think wrote:write has:have an:a`)
  })

  it('leaves base forms unchanged', () => {
    const bases = `this us as his gas always news series bus class famous analysis thing king
      spring morning something need feed speed seed indeed red bed hundred yes glass tennis
      good do go be see shoe house use the a i its perhaps plus various`
    expectLemmas(bases.trim().split(/\s+/).map((w) => `${w}:${w}`).join(' '))
  })
})
