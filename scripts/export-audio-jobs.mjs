// Prints a seed pack's audio jobs as JSON, so the Python generator shares one source of truth.
import { runnerImport } from 'vite'

const pairId = process.argv[2] ?? 'he-en'
const { module } = await runnerImport(`/src/languages/${pairId}/seed/audioJobs.ts`, {
  configFile: false,
  logLevel: 'error',
})
process.stdout.write(JSON.stringify(module.audioJobs))
