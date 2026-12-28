// Prints the seed pack's audio jobs as JSON, so the Python generator shares one source of truth.
import { runnerImport } from 'vite'

const { module } = await runnerImport('/src/languages/he-en/seed/audioJobs.ts', {
  configFile: false,
  logLevel: 'error',
})
process.stdout.write(JSON.stringify(module.audioJobs))
