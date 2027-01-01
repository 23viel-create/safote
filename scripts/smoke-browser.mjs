// Goes through the built app in a real browser as a learner of one language, in one to two minutes:
//
//   npm run build
//   node scripts/smoke-browser.mjs --pack he-xx [--also he-es] [--out folder] [--only small|story|phone|precision|offline|desktop]
//
// Six windows at the same time (320 px dark, 390 px light, 1280 px light) check the language
// window and flag, the top bar, all tabs, the personal screen, the script screen, drills, the
// passes of a reading, a whole story with its checks, speaking with a made-up microphone and
// recognizer, and the app without a network with every clip decoded. `--also` looks
// at the home screen of one language that was there before. On each screen: nothing overflows,
// contrast is 4.5:1, no braces are seen, and target text is isolated with its own language and
// direction. Screenshots go to .cache/smoke. Needs Playwright with Chromium.
import { execSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { createServer } from 'node:http'
import { createRequire } from 'node:module'
import { extname, join, resolve, sep } from 'node:path'
import { parseArgs } from 'node:util'
import { runnerImport } from 'vite'
import { answerChecks, checkEnding, fakeDevices, raiseStage, readStory, speakSentences } from './smoke-story.mjs'

const { values: options } = parseArgs({
  options: {
    pack: { type: 'string' },
    also: { type: 'string' },
    out: { type: 'string', default: '.cache/smoke' },
    only: { type: 'string' },
  },
})

function findPlaywright() {
  const require = createRequire(import.meta.url)
  for (const folder of ['', () => join(execSync('npm root -g', { encoding: 'utf8' }).trim(), '/')]) {
    try {
      return require(`${typeof folder === 'string' ? folder : folder()}playwright`)
    } catch {
      // Tried in the next place.
    }
  }
  console.error('Playwright is needed: npm install -g playwright && npx playwright install chromium')
  process.exit(2)
}

const DIST = resolve('dist')
if (!existsSync(join(DIST, 'index.html'))) {
  console.error('There is no build. Run: npm run build')
  process.exit(2)
}
const newest = (folder) =>
  Math.max(...readdirSync(folder, { recursive: true }).map((name) => statSync(join(folder, name)).mtimeMs))
if (newest('src') > statSync(join(DIST, 'index.html')).mtimeMs) {
  console.warn('! The build is older than src: run npm run build to test what is there now.')
}

const load = async (path) => (await runnerImport(path, { configFile: false, logLevel: 'error' })).module
const { languages } = await load('/src/languages/manifest.ts')
const infoOf = (pairId) => {
  const info = languages.find((entry) => entry.pairId === pairId)
  if (info) return info
  console.error(`--pack and --also take one of: ${languages.map((entry) => entry.pairId).join(', ')}`)
  process.exit(2)
}
const target = infoOf(options.pack)
const also = options.also && infoOf(options.also)

const packOf = async (info) => Object.values(await load(`/src/languages/${info.pairId}/pack.ts`)).find((value) => value?.pairId === info.pairId)
const pack = await packOf(target)
/** Printed without spaces, so that a line may end inside what looks like one word. */
const isUnspaced = ({ pairId, spacingAid = 'none', isUnspaced: isPrintedSo = false }) =>
  isPrintedSo || spacingAid !== 'none' || ['he-zh', 'he-ja', 'he-th'].includes(pairId)
const alsoPack = also && (await packOf(also))
const { language } = await load(`/src/languages/${target.pairId}/index.ts`)
const engine = { pack, seed: language.seed, ...(await load('/src/engine/storyChecks.ts')) }
const { chromium } = findPlaywright()
mkdirSync(options.out, { recursive: true })

const TYPES = {
  '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.mp3': 'audio/mpeg', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2',
  '.webmanifest': 'application/manifest+json',
}
/** Serves the build on a free port, one server for each window, so that each can lose its own. */
const serve = () =>
  new Promise((done) => {
    const server = createServer((request, response) => {
      let file = join(DIST, decodeURIComponent(request.url.split('?')[0]))
      if (!file.startsWith(DIST + sep) || !existsSync(file) || statSync(file).isDirectory()) file = join(DIST, 'index.html')
      response.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' })
      response.end(readFileSync(file))
    })
    server.listen(0, 'localhost', () => done(server))
  })
const stop = (server) =>
  new Promise((done) => {
    server.close(done)
    server.closeAllConnections()
  })

/** Runs in the page. Returns what is wrong with what is on the screen. */
function auditPage({ lang, dir, isUnspaced }) {
  const found = new Set()
  const { documentElement: root } = document
  if (root.scrollWidth > innerWidth) found.add(`wider than the window: ${root.scrollWidth} px`)
  const braces = document.body.innerText.match(/[^\n]*[{}][^\n]*/)
  if (braces) found.add(`braces: ${braces[0]}`)
  const channels = (color) => {
    const parts = color.match(/[\d.]+/g).map(Number)
    if (color.startsWith('color(')) for (let i = 0; i < 3; i++) parts[i] *= 255
    return parts.length < 4 ? [...parts, 1] : parts
  }
  const luminance = (color) => {
    const [r, g, b] = color.slice(0, 3).map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4))
    return 0.2126 * r + 0.7152 * g + 0.0722 * b
  }
  // Letters that are neither Hebrew nor Latin belong to the target language; so do Latin words,
  // apart from names and units that the interface itself uses.
  const isTarget = (text) =>
    /(?!\p{Script=Hebrew}|\p{Script=Latin})\p{L}/u.test(text) ||
    (text.replace(/Safote|Gemini|Google|\bAI\b|\bAPI\b|\bRT\b|\bHVPT\b|\bMB\b|\bx\b/g, '').match(/\p{Script=Latin}{3,}/u) && true)
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const text = node.textContent.trim()
    const element = node.parentElement
    if (!text || element.closest('script, style, .sr-only, option')) continue
    const range = document.createRange()
    range.selectNodeContents(node)
    const box = range.getBoundingClientRect()
    if (!box.width || box.bottom < 0 || box.top > innerHeight) continue
    const holder = element.closest('[lang]')
    // Names of other languages' content (backup, list of languages) carry a language of their own.
    if (isTarget(text) && holder?.lang === root.lang) found.add(`target text that is not isolated: ${text.slice(0, 40)}`)
    if (holder?.lang === lang && lang !== root.lang) {
      const isolated = element.closest(`[lang="${lang}"]`)
      const style = getComputedStyle(isolated)
      // In a script without spaces a line may end anywhere; other words stay on one line.
      for (const { 0: word, index } of isUnspaced ? [] : node.textContent.matchAll(/[\p{L}\p{M}]+/gu)) {
        range.setStart(node, index)
        range.setEnd(node, index + word.length)
        const tops = [...range.getClientRects()].filter(({ width }) => width > 1).map(({ top }) => top)
        if (Math.max(...tops) - Math.min(...tops) > 8) found.add(`a word on two lines: ${word}`)
      }
      if (!/isolate/.test(style.unicodeBidi) || style.direction !== dir) found.add(`${style.unicodeBidi} ${style.direction}: ${text.slice(0, 40)}`)
    }
    let isDim = false
    let background = null
    for (let parent = element; parent; parent = parent.parentElement) {
      const style = getComputedStyle(parent)
      if (Number(style.opacity) < 1 || style.visibility === 'hidden') isDim = true
      const color = channels(style.backgroundColor)
      if (!background && color[3] > 0.99) background = color
    }
    if (isDim) continue
    const style = getComputedStyle(element)
    const color = channels(element.closest('svg') ? style.fill : style.color)
    const [light, dark] = [luminance(color), luminance(background ?? [0, 0, 0])].sort((a, b) => b - a)
    const ratio = (light + 0.05) / (dark + 0.05)
    if (ratio < 4.5) found.add(`contrast ${ratio.toFixed(2)}: ${text.slice(0, 40)}`)
  }
  return [...found]
}

const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] })
let hasFailed = false
const started = performance.now()

/** One window, from a first start to the end of its steps. */
async function visit({ name, width, height, theme, steps }) {
  let server = await serve()
  const url = `http://localhost:${server.address().port}/`
  const lines = []
  const context = await browser.newContext({ viewport: { width, height }, colorScheme: theme, hasTouch: width < 600 })
  await context.addInitScript(fakeDevices)
  const page = await context.newPage()
  page.setDefaultTimeout(8000)
  const errors = []
  let isOffline = false
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => {
    if (message.type() === 'error' && !(isOffline && /ERR_|Failed to load|Failed to fetch/.test(message.text()))) errors.push(message.text())
  })
  const say = (isGood, text) => {
    hasFailed ||= !isGood
    lines.push(`  ${isGood ? '✓' : '✗'} ${text}`)
  }
  const flagIn = (place) => page.locator(`${place} [data-flag]`).getAttribute('data-flag')
  const tab = (index) => page.locator('[data-bottom-nav] button').nth(index)
  const press = (label) => page.getByRole('button', { name: label, exact: true }).last().click()

  const app = {
    page, say, tab, press, flagIn, width,
    async look(title, { of = pack } = {}) {
      await page.waitForTimeout(250)
      const problems = await page.evaluate(auditPage, { lang: of.l2Code, dir: of.targetDir, isUnspaced: isUnspaced(of) })
      say(!problems.length, `${title}${problems.map((problem) => `\n      ${problem}`).join('')}`)
      await page.screenshot({ path: join(options.out, `${options.pack}-${name}-${title.replace(/[^\w]+/g, '-')}.png`) })
    },
    async start() {
      await page.goto(url)
      await page.locator('main').first().waitFor()
      // Leaves the questions of the first start out, for every language.
      await page.waitForTimeout(400)
      await page.evaluate((pairs) => new Promise((done, fail) => {
        const request = indexedDB.open('safote-db')
        request.onerror = () => fail(request.error)
        request.onsuccess = () => {
          const change = request.result.transaction('settings', 'readwrite')
          for (const pairId of pairs) change.objectStore('settings').put({ key: `${pairId}:isOnboarded`, value: true })
          change.oncomplete = () => { request.result.close(); done() }
        }
      }), languages.map(({ pairId }) => pairId))
      await page.reload()
      await page.locator('[data-tab-header]').waitFor()
    },
    async choose({ pairId, flagId, displayNameL1 }) {
      await page.locator('[data-tab-header] button').first().click()
      const list = page.locator('dialog[open] [data-language-list]')
      await list.waitFor()
      const count = await list.locator('[data-flag]').count()
      const shown = await list.locator(`[data-language="${pairId}"] [data-flag]`).getAttribute('data-flag')
      const label = await list.locator(`[data-language="${pairId}"]`).innerText()
      say(count === languages.length && shown === flagId && label.includes(displayNameL1), `language window: ${count} languages with flags, ${displayNameL1} with "${shown}"`)
      await list.locator(`[data-language="${pairId}"]`).click()
      await page.locator(`[data-tab-header] [data-flag="${flagId}"]`).waitFor()
      if (await page.locator('dialog[open]').count()) await press('סגירה')
      await page.locator('dialog[open]').waitFor({ state: 'detached' }).catch(() => {})
      const header = await page.locator('[data-tab-header]').innerText()
      say(!header.includes(displayNameL1), `top bar shows the flag alone: "${header.replace(/\s+/g, ' ').trim()}"`)
    },
    /** Answers whatever is asked, right or wrong, until the exercise is over. */
    async workThrough(title, limitMs = 60_000) {
      const end = page.locator('[data-session-complete]')
      const until = Date.now() + limitMs
      let seed = 7
      const random = (count) => (seed = (seed * 16807) % 2147483647) % count
      let hasBeenSeen = false
      const seen = new Set()
      while (Date.now() < until && !(await end.count())) {
        const buttons = page.locator('main button:not([disabled]):not([aria-label]):visible')
        const texts = await buttons.allInnerTexts()
        // Replies are spoken: the microphone hears the clip that was played last, over and over.
        await page.evaluate(() => {
          const last = window.__smoke.plays.findLast(({ to, from }) => to > from + 0.3)
          window.__smoke.mic = last ? { ...last, isLooped: true } : null
        })
        for (const text of await page.locator('main [data-verdict]').allInnerTexts()) seen.add(text.split('\n')[0].split(/ (?=[^ ]*$)/)[0])
        const onward = texts.findLastIndex((text) => /^(להמשיך|להתחיל, עם מיקרופון|הגייה תואמת|הזיהוי שגה|הבא|לתרגיל הבא|אין לי מיקרופון כרגע|עכשיו לומר בקול|סיום)/.test(text.trim()))
        const choices = texts.flatMap((text, i) => (/עניתי|הקלד|לכתוב|לכבות|השמע|הברות|עזרה/.test(text) ? [] : [i]))
        const index = onward >= 0 ? onward : choices.length ? choices[random(choices.length)] : -1
        if (texts.some((text) => text.trim() === 'עניתי')) {
          // Speaks until about the time that a reply takes.
          await page.waitForTimeout(2500)
          await page.getByRole('button', { name: 'עניתי' }).click({ timeout: 400 }).catch(() => {})
        }
        else if (index >= 0) await buttons.nth(index).click({ timeout: 400 }).catch(() => {})
        else await page.locator('main').click({ position: { x: 5, y: 5 }, timeout: 400 }).catch(() => {})
        if (!hasBeenSeen) {
          hasBeenSeen = true
          await app.look(title)
          const header = page.locator('header [data-flag]').first()
          if (await header.count()) say((await header.getAttribute('data-flag')) === target.flagId, `${title}: flag in the header`)
        }
        await page.waitForTimeout(120)
      }
      const isDone = (await end.count()) > 0
      say(isDone, `${title}: done to the end; verdicts: ${[...seen].join(' | ')}`)
      if (!isDone) await page.screenshot({ path: join(options.out, `${options.pack}-${name}-stuck.png`) })
      if (isDone) {
        await checkEnding(app, title)
        await app.look(`${title} summary`)
      }
    },
    async home() {
      for (let i = 0; i < 6 && !(await page.locator('[data-tab-header]').count()); i++) {
        await page.goBack()
        await page.waitForTimeout(250)
      }
      await tab(0).click()
    },
    async goOffline() {
      await press('הגדרות')
      await page.locator('[data-offline="ready"]').waitFor({ timeout: 60_000 })
      const count = (await page.locator('[data-offline-ready]').innerText()).replace(/\s+/g, ' ')
      await press('סגירה')
      await stop(server)
      server = null
      isOffline = true
      await context.setOffline(true)
      await page.reload()
      await page.locator('[data-tab-header]').waitFor()
      return count
    },
  }
  try {
    for (const step of [app.start, () => app.choose(target), ...steps.map((run) => () => run(app))]) await step()
    say(!errors.length, `no errors in the console${errors.map((error) => `\n      ${error}`).join('')}`)
  } catch (error) {
    say(false, `stopped: ${error.message.split('\n').slice(0, 3).join(' ')}${errors.map((text) => `\n      ${text}`).join('')}`)
    await page.screenshot({ path: join(options.out, `${options.pack}-${name}-stopped.png`) }).catch(() => {})
  }
  if (server) await stop(server)
  await context.close()
  console.log(`\n${name} (${width} px, ${theme})\n${lines.join('\n')}`)
}

const tabs = async ({ page, tab, look, say }) => {
  for (const [i, title] of ['home', 'script', 'foundations', 'personal'].entries()) {
    await tab(i).click()
    await look(title)
    const isCut = await page.locator('[data-bottom-nav] button').evaluateAll((buttons) =>
      buttons.some((button) => button.scrollWidth > button.clientWidth + 1),
    )
    if (isCut) say(false, `${title}: a label of the bottom bar is cut`)
  }
  const heading = await page.locator('[data-progress-heading]').innerText()
  say(heading.includes(target.displayNameL1), `personal screen: "${heading}"`)
}

const scriptLab = async ({ page, tab, look, say, press }) => {
  await tab(1).click()
  const glyph = await page.locator('[data-script-glyph]').innerText()
  const isInside = await page.locator('[data-script-glyph]').evaluate((element) => {
    const [glyph, pill] = [element.firstElementChild.getBoundingClientRect(), element.parentElement.getBoundingClientRect()]
    return glyph.left >= pill.left && glyph.right <= pill.right && glyph.height < 2 * parseFloat(getComputedStyle(element).fontSize)
  })
  say(glyph.trim() === target.scriptGlyph && isInside, `script tab carries "${glyph.trim()}", inside its mark`)
  await page.locator('main [data-symbol], main li button').first().click()
  await page.locator('dialog[open]').waitFor()
  await look('symbol')
  await page.locator('dialog[open] button').last().click()
}

const foundation = async ({ page, tab, look, press }) => {
  await tab(2).click()
  await page.locator('main li button').first().click()
  await look('card')
  await press('תרגל את הנושא הזה עכשיו')
}

const reading = async ({ page, look, say }) => {
  await page.locator('section[aria-labelledby="shelf-heading"] > ul > li').filter({ hasText: /קריאה|דיאלוג|שיחה/ }).first().locator('button').click()
  await page.getByRole('button', { name: 'יאללה, מתחילים' }).click({ timeout: 1500 }).catch(() => {})
  const passes = page.locator('ol[aria-label="מעברי הקריאה"] li')
  await passes.first().waitFor()
  const count = await passes.count()
  for (let pass = 1; pass <= count; pass++) {
    const current = await passes.evaluateAll((items) => items.findIndex((item) => item.getAttribute('aria-current')) + 1)
    if (current !== pass) return say(false, `reading: pass ${current} where ${pass} should be`)
    await look(`reading pass ${pass}`)
    if (pass === 3) {
      await page.getByRole('button', { name: 'להתחיל לקרוא' }).click()
      await page.waitForTimeout(600)
      await look('reading pass 3 pacer')
      break
    }
    const play = page.getByRole('button', { name: 'להתחיל', exact: true })
    if (pass === 1) await play.click()
    await page.getByRole('button', { name: 'סיימתי מעבר', exact: true }).click()
    if (pass < count) await page.getByRole('button', { name: new RegExp(`^למעבר ${pass + 1}`) }).click()
  }
  say(true, `reading: ${count} passes`)
}

const flight = async ({ page, look, say, goOffline }) => {
  const ready = await goOffline()
  await look('home without a network')
  const decoded = await page.evaluate(async (pairId) => {
    const cache = await caches.open(`audio-${pairId}`)
    const keys = (await cache.keys()).filter(({ url }) => url.endsWith('.mp3'))
    const audio = new OfflineAudioContext(1, 1, 24_000)
    const bad = []
    let next = 0
    await Promise.all(Array.from({ length: 8 }, async () => {
      while (next < keys.length) {
        const key = keys[next++]
        try {
          const sound = await audio.decodeAudioData(await (await cache.match(key)).arrayBuffer())
          if (sound.duration < 0.25 || !sound.getChannelData(0).some((value) => Math.abs(value) > 0.04)) bad.push(key.url)
        } catch {
          bad.push(key.url)
        }
      }
    }))
    return { count: keys.length, bad }
  }, target.pairId)
  say(decoded.count > 0 && !decoded.bad.length, `without a network: ${decoded.count - decoded.bad.length} of ${decoded.count} clips decode (${ready})${decoded.bad.slice(0, 5).map((url) => `\n      ${url}`).join('')}`)
}

const patterns = async ({ page, workThrough }) => {
  await page.locator('section[aria-labelledby="shelf-heading"] button', { hasText: 'בניית משפטים' }).click()
  await workThrough('sentence patterns', 110_000)
}

/** A story understood, and one with everything wrong, whose misses are then asked again. */
const story = async (app) => {
  const { page, home, press } = app
  await home()
  await raiseStage(app, target.pairId, pack.tracks.map(({ id }) => id))
  await readStory(app, engine, { isRight: true, isThorough: true })
  await checkEnding(app, 'story understood')
  await home()
  await readStory(app, engine, { isRight: false, isThorough: false })
  const end = await checkEnding(app, 'story missed')
  await app.look('story without progress')
  if (!end.hasRetry) return
  await press('תרגל שוב את מה שטעית בו')
  await answerChecks(app, engine, { isRight: true })
  await checkEnding(app, 'missed checks again')
  await app.look('story good review')
}

const speaking = (isOffline) => async (app) => {
  await app.home()
  await speakSentences(app, { hasRecognizer: target.speechRecognitionLang !== undefined, isOffline })
}

const other = async ({ look, choose, home }) => {
  await home()
  await choose(also)
  await look(`home of ${also.pairId}`, { of: alsoPack })
}

/** Whole words instead of letters, in the exercise and in the level check, for packs that have them. */
const precision = async (app) => {
  const { page, look, say, home, press, workThrough } = app
  const { precisionChecks, semanticProbeItems } = language.seed
  if (!precisionChecks) return
  // A word that an earlier version of the pack had: its record stays, and nothing may ask for it.
  await page.evaluate((pairId) => new Promise((done, fail) => {
    const request = indexedDB.open('safote-db')
    request.onerror = () => fail(request.error)
    request.onsuccess = () => {
      const change = request.result.transaction('lexicalUnits', 'readwrite')
      const all = change.objectStore('lexicalUnits').getAll()
      all.onsuccess = () => {
        const unit = all.result.find((row) => row.pairId === pairId)
        change.objectStore('lexicalUnits').put({ ...unit, id: 'removed-word', text: 'מילה שהוסרה' })
      }
      change.oncomplete = () => { request.result.close(); done() }
      change.onerror = () => fail(change.error)
    }
  }), target.pairId)
  await page.reload()
  await page.locator('[data-tab-header]').waitFor()
  await home()
  const chip = (index) => page.locator('section[aria-labelledby="shelf-heading"] ul[aria-label] button').nth(index).click()
  await chip(0)
  await workThrough('first meeting')
  await home()
  await chip(1)
  await page.locator('[data-whole-word]').waitFor()
  await workThrough('whole words')
  await home()
  await press('הגדרות')
  await page.getByRole('button', { name: /^אבחון/ }).click()
  await look('level check')
  await press('להתחיל את הבדיקה')
  await press('להציג את הסיפור')
  await look('level check reading')
  await press('סיימתי לקרוא')
  await page.locator('[data-nuance-check]').waitFor()
  await look('level check nuance')
  while (await page.locator('[data-nuance-check]').count()) {
    await page.locator('[data-nuance-check] button').first().click()
    await page.waitForTimeout(150)
  }
  await press('להתחיל')
  const axes = new Set()
  const rights = new Map(semanticProbeItems.map(({ text, categories, answer }) => [text, categories[answer]]))
  for (let i = 0; i < 30; i++) {
    const buttons = page.locator('main .grid button')
    if (!(await buttons.count())) break
    axes.add((await buttons.allInnerTexts()).join(' / '))
    await buttons.and(page.locator(':not([disabled])')).first().waitFor()
    if (!i) await look('level check decision')
    await buttons.nth(i % 2).click()
    await page.waitForTimeout(80)
  }
  say(axes.size === 1 && [...axes][0] === [...new Set(rights.values())].sort().join(' / '), `quick decisions ask: ${[...axes].join(' | ')}`)
  await press('להתחיל')
  const asked = []
  while (await page.locator('[data-precision-check]').count()) {
    asked.push(...(await page.locator('[data-precision-check] [data-option]').allInnerTexts()))
    if (asked.length < 5) await look('level check words')
    await page.locator('[data-precision-check] [data-option]').first().click()
    await page.waitForTimeout(150)
  }
  say(asked.length >= 24 && asked.every((text) => text.trim().length > 1), `level check: ${asked.length} options, all whole words`)
  await look('level check result')
}

const last = also ? [other] : []
await Promise.all(
  [
    { name: 'small', width: 320, height: 640, theme: 'dark', steps: [tabs, scriptLab, ({ workThrough }) => workThrough('script drill')] },
    { name: 'story', width: 320, height: 640, theme: 'dark', steps: [story] },
    { name: 'phone', width: 390, height: 800, theme: 'light', steps: [tabs, ({ tab }) => tab(0).click(), flight, patterns] },
    { name: 'precision', width: 320, height: 640, theme: 'dark', steps: [precision] },
    { name: 'offline', width: 390, height: 800, theme: 'light', steps: [flight, speaking(true)] },
    { name: 'desktop', width: 1280, height: 800, theme: 'light', steps: [tabs, ({ tab }) => tab(0).click(), reading, ({ home }) => home(), foundation, ({ workThrough }) => workThrough('foundation drill'), speaking(false), ...last] },
  ].filter(({ name }) => !options.only || name === options.only).map(visit),
)
await browser.close()
console.log(`\n${hasFailed ? 'Something is wrong' : 'All good'}  (${((performance.now() - started) / 1000).toFixed(0)} s, screenshots in ${options.out})`)
process.exit(hasFailed ? 1 : 0)
