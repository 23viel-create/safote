// Checks the content of a language before anything is recorded, in about a second:
//
//   npm run check-pack -- he-xx
//   npm run check-pack              # every language
//
// Works without recordings: where the audio manifest is missing or behind the texts, made-up
// times stand in for it. The rules are in src/languages/checkPack.ts, and the tests use the same.
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { runnerImport } from 'vite'

const LANGUAGES = 'src/languages'
const known = readdirSync(LANGUAGES).filter((name) => /^he-[a-z]{2}$/.test(name))
const asked = process.argv.slice(2).map((name) => name.replace(/^--pack=?/, '')).filter(Boolean)
const unknown = asked.filter((pairId) => !known.includes(pairId))
if (unknown.length) {
  console.error(`No folder ${LANGUAGES}/${unknown.join(', ')}. There are: ${known.join(', ')}`)
  process.exit(2)
}

/** Completes the audio manifest of the pack: as many times as each passage has phrases. */
const standInForAudio = (jobs) => ({
  name: 'stand-in-for-audio',
  enforce: 'pre',
  resolveId: (id, importer) =>
    id.endsWith('/audioManifest.json') && importer
      ? new URL(id, `file://${importer.split('?')[0]}`).pathname.replace(/\.json$/, '.stand-in.js')
      : null,
  load(id) {
    if (!id.endsWith('/audioManifest.stand-in.js')) return null
    const file = id.replace(/\.stand-in\.js$/, '.json')
    const real = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {}
    const passageTimings = { ...real.passageTimings }
    for (const { id: name, phrases } of jobs?.passages ?? []) {
      if (passageTimings[name]?.length !== phrases.length) {
        passageTimings[name] = phrases.map((_, i) => [i * 2000, i * 2000 + 1500])
      }
    }
    return `export default ${JSON.stringify({ extension: 'mp3', source: 'edge-tts', clips: {}, ...real, passageTimings })}`
  },
})
const load = async (path, jobs) =>
  (await runnerImport(`/${LANGUAGES}/${path}`, {
    configFile: false,
    logLevel: 'error',
    plugins: [standInForAudio(jobs)],
  })).module

const started = performance.now()
const css = readFileSync('src/index.css', 'utf8')
const { checkPack, stageWithContentOf, tierCountsOf } = await load('checkPack.ts')

async function check(pairId) {
  const { audioJobs: jobs } = await load(`${pairId}/seed/audioJobs.ts`)
  const [{ meta: info }, { language }] = await Promise.all([
    load(`${pairId}/meta.ts`, jobs),
    load(`${pairId}/index.ts`, jobs),
  ])
  const checked = { ...language, info, jobs }
  const results = Object.entries(checkPack(checked, css))
  const failed = results.filter(([, problems]) => problems.length)
  console.log(`\n${pairId}  ${info.displayNameL1}`)
  for (const [subject, problems] of results) {
    console.log(`  ${problems.length ? '✗' : '✓'} ${subject}`)
    for (const problem of problems) console.log(`      ${problem}`)
  }
  const { tracks } = stageWithContentOf(checked, 12)
  console.log(`  levels with all content: ${tracks.map((t) => `${t.id} ${t.currentLevel} (needs ${t.nextStageReq})`).join(', ')}`)
  const count = Object.values(jobs).flat().length
  console.log(`  tierCounts: [${tierCountsOf(language.seed).join(', ')}], ${count} clips to have`)
  return failed.length === 0
}

let isFine = true
for (const pairId of asked.length ? asked : known) {
  try {
    isFine = (await check(pairId)) && isFine
  } catch (error) {
    isFine = false
    console.log(`\n${pairId}\n  ✗ cannot be loaded: ${error.message}\n${error.stack?.split('\n').slice(1, 4).join('\n')}`)
  }
}
console.log(`\n${isFine ? 'Ready to record' : 'Not ready'}  (${((performance.now() - started) / 1000).toFixed(1)} s)`)
process.exit(isFine ? 0 : 1)
