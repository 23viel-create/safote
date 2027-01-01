// Steps of the browser check for stories and speaking, with a made-up microphone and recognizer.
// Used by smoke-browser.mjs.

/** Runs in the page before the app. Everything the steps need to steer is in `__smoke`. */
export function fakeDevices() {
  const smoke = (window.__smoke = {
    /** What the microphone hears: nothing, or a part of a clip. */
    mic: null,
    /** What the recognizer writes; an error code in `error` instead. */
    said: { text: '' },
    recognized: 0,
    fireworks: 0,
    plays: [],
    files: new Map(),
    isBot: true,
  })
  Object.defineProperty(Navigator.prototype, 'webdriver', { configurable: true, get: () => smoke.isBot })
  new MutationObserver((changes) => {
    for (const { addedNodes } of changes) {
      for (const node of addedNodes) {
        if (node.querySelector?.('[data-fireworks]') || node.matches?.('[data-fireworks]')) smoke.fireworks++
      }
    }
  }).observe(document, { childList: true, subtree: true })
  // Which part of which file was played, to have the "learner" say it again.
  const { play, pause } = HTMLMediaElement.prototype
  HTMLMediaElement.prototype.play = function () {
    // The player may take the address back later, so the file is kept from now on.
    if (!smoke.files.has(this.src)) smoke.files.set(this.src, fetch(this.src).then((file) => file.arrayBuffer()))
    smoke.plays.push({ url: this.src, from: this.currentTime, to: null })
    this.addEventListener('ended', () => (smoke.plays.at(-1).to ??= this.duration), { once: true })
    return play.call(this)
  }
  HTMLMediaElement.prototype.pause = function () {
    const last = smoke.plays.at(-1)
    if (last && !this.paused) last.to ??= this.currentTime
    return pause.call(this)
  }
  navigator.mediaDevices.getUserMedia = async () => {
    const audio = new AudioContext()
    const out = audio.createMediaStreamDestination()
    // Never entirely still, as no room is.
    const hiss = audio.createBuffer(1, audio.sampleRate, audio.sampleRate)
    hiss.getChannelData(0).forEach((_, i, data) => (data[i] = (Math.random() - 0.5) * 0.001))
    const room = new AudioBufferSourceNode(audio, { buffer: hiss, loop: true })
    room.connect(out)
    room.start()
    if (smoke.mic) {
      const { url, from, to, isLooped } = smoke.mic
      const buffer = await audio.decodeAudioData((await smoke.files.get(url)).slice(0))
      const voice = new AudioBufferSourceNode(audio, { buffer })
      voice.connect(out)
      if (isLooped) {
        Object.assign(voice, { loop: true, loopStart: from, loopEnd: to })
        voice.start(audio.currentTime, from)
      } else voice.start(audio.currentTime + 0.4, from, to - from)
    }
    return out.stream
  }
  window.SpeechRecognition = window.webkitSpeechRecognition = class extends EventTarget {
    start() {
      smoke.recognized++
      if (smoke.said.error) setTimeout(() => this.dispatchEvent(new Event('error')), 50)
    }
    stop() {
      if (smoke.said.text) {
        const event = new Event('result')
        event.results = [Object.assign([{ transcript: smoke.said.text }], { isFinal: true })]
        this.dispatchEvent(event)
      }
      this.dispatchEvent(new Event('end'))
    }
    abort() {}
  }
}

// A word of a story can carry the same text as a button, and is a span with the role of one.
const sentenceButton = (page, name) => page.locator('button').and(page.getByRole('button', { name, exact: true }))

/** Whether the end of an exercise tells what happened, and its monkey and fireworks fit. */
export async function checkEnding({ page, say }, title) {
  await page.locator('[data-session-complete]').waitFor()
  await page.waitForTimeout(150)
  const end = await page.evaluate(() => {
    const root = document.querySelector('[data-session-complete]')
    const [, correct, answered] = root.querySelector('[data-outcome]')?.textContent.match(/(\d+)\D+(\d+)/) ?? []
    return {
      mood: root.querySelector('.monkey').dataset.mood,
      rises: root.querySelectorAll('[data-delta]').length,
      ratio: answered ? correct / answered : null,
      outcome: root.querySelector('[data-outcome]')?.textContent ?? 'nothing to count',
      hasRetry: root.querySelector('[data-retry]') !== null,
      hasFireworks: window.__smoke.fireworks > 0,
    }
  })
  await page.evaluate(() => (window.__smoke.fireworks = 0))
  const isGood =
    end.rises === 0
      ? // Only a failed exercise is sad; a good review that moved no level is not.
        end.mood === (end.ratio !== null && end.ratio < 0.7 ? 'sad_encourage' : 'happy') &&
        !end.hasFireworks && end.hasRetry === (end.mood === 'sad_encourage')
      : !end.hasRetry &&
        end.hasFireworks === (end.mood === 'celebrate') &&
        (end.mood === 'celebrate' || (end.mood === 'happy' && (end.ratio ?? 0) < 0.7)) &&
        (end.ratio === null || end.ratio < 0.7 || end.mood === 'celebrate')
  say(isGood, `${title}: ${end.outcome}, ${end.rises} levels rose, monkey "${end.mood}", ${end.hasFireworks ? 'fireworks' : 'no fireworks'}`)
  return end
}

/** Raises every track, so that stories are open and nothing is left to rise. */
export const raiseStage = async ({ page }, pairId, trackIds) => {
  await page.evaluate(
    ({ pairId, trackIds }) =>
      new Promise((done, fail) => {
        const request = indexedDB.open('safote-db')
        request.onerror = () => fail(request.error)
        request.onsuccess = () => {
          const change = request.result.transaction('trackFloors', 'readwrite')
          const floor = { level: 30, earnedScore: 0, assessedAtIso: new Date().toISOString() }
          change.objectStore('trackFloors').put({ pairId, floors: Object.fromEntries(trackIds.map((id) => [id, floor])), failedJump: null })
          change.oncomplete = () => { request.result.close(); done() }
        }
      }),
    { pairId, trackIds },
  )
  await page.reload()
  await page.locator('[data-tab-header]').waitFor()
}

/**
 * A whole story: the explanation, three passes, and the three checks, right or wrong.
 *
 * @param engine The pack, its seed, and the engine's own functions to find the right answers.
 */
export async function readStory(app, engine, { isRight, isThorough }) {
  const { page, say, look } = app
  await page.evaluate((isBot) => (window.__smoke.isBot = isBot), !isThorough)
  await page.locator('section[aria-labelledby="shelf-heading"] > ul > li').filter({ hasText: 'שלושה מעברים' }).locator('button').click()
  const intro = page.locator('[data-story-intro]')
  await intro.waitFor()
  if (isThorough) {
    await look('story intro')
    const moving = () => page.evaluate(() => document.querySelector('.monkey').getAnimations({ subtree: true }).filter(({ playState }) => playState === 'running').map(({ animationName }) => animationName))
    const lively = await moving()
    await page.emulateMedia({ reducedMotion: 'reduce' })
    const still = await moving()
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    say(lively.includes('monkey-breathe') && lively.includes('monkey-blink') && !still.length, `monkey: breathes and blinks (${lively.length} movements), ${still.length} with reduced motion`)
  }
  await sentenceButton(page, 'יאללה, מתחילים').click()

  const banner = page.locator('[data-pass-banner]')
  const finish = sentenceButton(page, 'סיימתי מעבר')
  await banner.waitFor()
  await sentenceButton(page, 'להתחיל').click()
  if (isThorough) {
    const isGated = await finish.isDisabled()
    const spoken = new Set()
    const from = Date.now()
    let hasLooked = false
    while (Date.now() - from < 50_000 && (await finish.count()) && (spoken.size < 2 || (await finish.isDisabled()))) {
      const text = await page.locator('[data-spoken]').allInnerTexts()
      if (text.length) spoken.add(text.join(' '))
      if (spoken.size === 2 && !hasLooked) {
        hasLooked = true
        await look('story sentence')
      }
      await page.waitForTimeout(150)
    }
    say(spoken.size > 1, `story: ${spoken.size} sentences lit up one after the other`)
    say(isGated && (await finish.isEnabled()), `story: a pass can be finished after ${((Date.now() - from) / 1000).toFixed(0)} s, not before`)
  }
  await page.evaluate(() => (window.__smoke.isBot = true))
  await finish.click()
  for (const next of [2, 3]) {
    await page.getByRole('button', { name: new RegExp(`^למעבר ${next}`) }).click()
    const title = await banner.innerText()
    if (!title.startsWith(`מעבר ${next}`)) say(false, `story: "${title}" where pass ${next} should be`)
    if (next === 3) await sentenceButton(page, 'להתחיל לקרוא').click()
    await finish.click()
  }
  await sentenceButton(page, 'לשלוש הבדיקות').click()

  await answerChecks(app, engine, { isRight, isThorough })
}

/** Answers the checks on the screen. */
export async function answerChecks({ page, say, look }, { pack, seed, splitStoryWords, findUnitWords }, { isRight, isThorough }) {
  const results = []
  for (let guard = 0; guard < 3; guard++) {
    const section = page.locator('[data-story-check]')
    await Promise.race([section.waitFor(), page.locator('[data-story-result]').waitFor()])
    if (!(await section.count())) break
    const kind = await section.getAttribute('data-story-check')
    const prompt = (await section.locator('h2').innerText()).trim()
    const target = await targetOf(kind, prompt)
    if (target.right.length === 0) say(false, `check "${kind}" cannot be answered: ${prompt}`)
    const buttons = kind === 'meaning_choice' ? section.locator('button[data-own-feedback]') : section.locator('[data-target]')
    const count = await buttons.count()
    const pick = isRight ? target.right[0] : Array.from({ length: count }, (_, i) => i).find((i) => !target.right.includes(i))
    if (isThorough) await look(`check ${kind}`)
    await buttons.nth(pick).click()
    const verdict = page.locator('[data-verdict]')
    await verdict.waitFor()
    const text = (await verdict.innerText()).replace(/\s+/g, ' ')
    const isGreen = (await verdict.getAttribute('data-verdict')) === 'correct'
    results.push(isGreen === isRight && text.includes(isRight ? 'נכון' : 'לא מדויק'))
    if (isThorough || !isRight) await look(`check ${kind} ${isRight ? 'right' : 'wrong'}`)
    await sentenceButton(page, 'להמשיך').click()
  }
  say(results.length === 3 && results.every(Boolean), `story: ${results.length} checks, each ${isRight ? 'right answer green' : 'wrong answer marked, with the right one'}`)
  await page.locator('[data-story-result]').waitFor()
  await look(`story ${isRight ? 'understood' : 'missed'}`)
  await sentenceButton(page, 'להמשיך').click()

  async function targetOf(kind, prompt) {
    if (kind === 'find_word') {
      // The words of the story as they stand on the screen.
      const meaning = prompt.match(/״(.*)״/s)[1]
      const units = seed.createUnits(new Date()).filter(({ id }) => seed.catalog[id]?.meaningL1 === meaning)
      const words = await page.locator('[data-target]').evaluateAll((items) =>
        items.map((item) => [...item.childNodes].length && item.cloneNode(true)).map((copy) => {
          copy.querySelectorAll('rt').forEach((rt) => rt.remove())
          return copy.textContent
        }))
      for (const passage of seed.passages) {
        const story = splitStoryWords(passage.phrases, pack)
        const own = story.parts.flat().filter(({ word }) => word !== null)
        const plain = (text) => text.normalize('NFD').replace(/\p{M}/gu, '')
        if (own.length !== words.length || own.some(({ text }, i) => plain(text) !== plain(words[i]))) continue
        return { right: units.flatMap(({ text }) => findUnitWords(story, text, pack)) }
      }
      return { right: [] }
    }
    const checks = seed.passages.flatMap(({ comprehensionQuestions }) => comprehensionQuestions)
    const plain = (text) => text.replace(/[{}]/g, '').replace(/\s+/g, ' ').trim()
    const check = checks.find((entry) => plain(entry.prompt) === plain(prompt))
    return { right: check ? [check.correctSentenceIndex ?? check.correctIndex] : [] }
  }
}

/**
 * Repeating sentences aloud: silence, the wrong words and the right ones, or only the rhythm
 * where there is no recognizer.
 */
export async function speakSentences(app, { hasRecognizer, isOffline }) {
  const { page, say, look } = app
  const title = isOffline ? 'speaking without a network' : 'speaking'
  await page.locator('section[aria-labelledby="shelf-heading"] button', { hasText: 'חזרה בקול' }).click()
  await page.locator('main ul button').first().click()
  const record = page.getByRole('button', { name: /^(להקליט את עצמי|מקליט שוב)$/ })
  const status = page.locator('[data-speaking-status]')
  const usesWords = hasRecognizer && !isOffline
  let isFirst = true
  await record.waitFor()

  /** Records, and returns what was played afterwards and what the verdict says. */
  const attempt = async (mic, said = { text: '' }) => {
    await page.evaluate(([mic, said]) => { Object.assign(window.__smoke, { mic, said }); window.__order = [] }, [mic, said])
    await record.click()
    const stop = sentenceButton(page, 'לעצור את ההקלטה')
    await stop.waitFor()
    await page.waitForTimeout(mic ? (mic.to - mic.from) * 1000 + 700 : 700)
    await page.evaluate(() => {
      const note = () => {
        const label = document.querySelector('[data-now-playing="true"]')?.textContent
        if (label && window.__order.at(-1) !== label) window.__order.push(label)
      }
      window.__watch = new MutationObserver(note)
      window.__watch.observe(document.querySelector('main'), { subtree: true, childList: true, attributes: true, characterData: true })
    })
    await stop.click()
    await status.locator('[data-verdict]').waitFor({ timeout: 30_000 })
    const order = await page.evaluate(() => { window.__watch.disconnect(); return window.__order })
    return { order, text: (await status.innerText()).replace(/\s+/g, ' '), verdict: await status.locator('[data-verdict]').getAttribute('data-verdict') }
  }

  while (!(await page.locator('[data-session-complete]').count())) {
    await page.evaluate(() => (window.__smoke.plays = []))
    await sentenceButton(page, 'הדובר').click()
    await page.waitForFunction(() => window.__smoke.plays.at(-1)?.to != null, null, { timeout: 20_000 })
    const model = await page.evaluate(() => window.__smoke.plays.at(-1))
    if (isFirst) {
      await look(title)
      const silent = await attempt(null)
      say(silent.verdict === 'incorrect' && silent.text.includes('לא נשמע דיבור ברור') && !silent.order.length, `${title}: silence is refused at once`)
      await look(`${title} silence`)
      const sentence = await page.locator('main .card [lang]').first().evaluate((node) => {
        const copy = node.cloneNode(true)
        copy.querySelectorAll('rt').forEach((rt) => rt.remove())
        return copy.textContent
      })
      if (usesWords) {
        const wrong = await attempt(model, { text: 'xyzzy plugh' })
        const missed = await page.locator('[data-spoken-words] [data-matched="false"]').count()
        const canOverride = await page.getByRole('button', { name: 'הזיהוי שגה — אמרתי נכון' }).count()
        say(wrong.verdict === 'incorrect' && wrong.order.join(' → ') === 'מושמע: הדובר → מושמע: ההקלטה שלך' && missed > 0 && canOverride === 1, `${title}: other words are refused after ${wrong.order.join(' → ')}, ${missed} words marked`)
        await look(`${title} unclear`)
        const right = await attempt(model, { text: sentence })
        const open = await page.locator('[data-spoken-words] [data-matched="false"]').count()
        say(right.verdict === 'correct' && right.text.includes('התקבל') && open === 0, `${title}: the right words are accepted`)
        await look(`${title} accepted`)
      } else {
        const piece = await attempt({ ...model, to: model.from + (model.to - model.from) * 0.3 }, { error: true })
        say(piece.verdict === 'incorrect', `${title}: a third of the sentence is refused by its rhythm`)
        const whole = await attempt(model, { error: true })
        const isLocal = (await status.locator('[data-local-check]').count()) === 1
        say(whole.verdict === 'correct' && isLocal && whole.order.length === 2, `${title}: the whole sentence is accepted, after ${whole.order.join(' → ')}, marked as a check on the device`)
        await look(`${title} rhythm`)
      }
      isFirst = false
    } else {
      const text = await page.locator('main .card [lang]').first().innerText()
      await attempt(model, usesWords ? { text } : { error: true })
    }
    const onward = page.getByRole('button', { name: /^(הגייה תואמת|להמשיך|להמשיך בלי בדיקה)$/ }).first()
    await onward.click()
    await page.waitForTimeout(200)
  }
  const recognized = await page.evaluate(() => window.__smoke.recognized)
  if (!hasRecognizer) say(recognized === 0, `${title}: the recognizer is never asked in this language`)
  await checkEnding(app, title)
  await look(`${title} summary`)
}
