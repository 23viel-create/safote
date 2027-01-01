import type { PassageRequest } from '../engine/passagePipeline'
import type { SentenceRules } from '../engine/types'
import { type AIFailureReason, AIServiceError, logFailure } from './errors'
import { encodeWav } from './pcm'
import {
  type AIService,
  MAX_TRANSFER_CORRECTIONS,
  type SpeakingContext,
  type TransferCorrection,
} from './types'

const ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/interactions'
const MODEL = 'gemini-3.8-flash'
/** A minute and a half of speech takes the model a while. */
const TIMEOUT_MS = 45_000
const CHECK_TIMEOUT_MS = 20_000

const CORRECTIONS_SCHEMA = {
  type: 'object',
  properties: {
    corrections: {
      type: 'array',
      maxItems: MAX_TRANSFER_CORRECTIONS,
      items: {
        type: 'object',
        properties: {
          said: { type: 'string' },
          better: { type: 'string' },
          explanationL1: { type: 'string' },
        },
        required: ['said', 'better', 'explanationL1'],
      },
    },
  },
  required: ['corrections'],
}

const PASSAGE_SCHEMA = {
  type: 'object',
  properties: { text: { type: 'string' } },
  required: ['text'],
}

function buildPassagePrompt(request: PassageRequest, l2Code: string, sentenceRules?: SentenceRules): string {
  const rules =
    'Return only the running text: no title, no headings, no lists, no names of people or places.' +
    // Nothing else would tell where a sentence ends.
    (sentenceRules?.boundaries === 'marked' ? ' Write every sentence on a line of its own.' : '')
  switch (request.kind) {
    case 'draft':
      return [
        `Write a short, true-to-life text in "${l2Code}" for a language learner about: ${request.topic}.`,
        `Use ${request.minUnits + 15} to ${request.maxUnits - 15} words in short, natural sentences.`,
        request.targetBand === 'fluency'
          ? 'Use only the most common everyday words, at beginner level.'
          : 'Use common everyday words, plus three or four slightly less common ones.',
        rules,
      ].join(' ')
    case 'replace_words':
      return [
        'In the text below, replace these words with much more common ones, rephrasing where needed:',
        `${request.unknownLemmas.join(', ')}. Change nothing else. ${rules}`,
        `\n\n${request.text}`,
      ].join(' ')
    case 'add_new_words':
      return `In the text below, replace three or four common words with slightly less common ones. Change nothing else. ${rules}\n\n${request.text}`
    case 'fix_length':
      return `Rewrite the text below so that it has ${request.minUnits + 15} to ${request.maxUnits - 15} words, keeping its simple vocabulary. ${rules}\n\n${request.text}`
  }
}

const buildFeedbackPrompt = ({ l1Code, l2Code, topic, focusTraps }: SpeakingContext) =>
  [
    // The two are the same where native speakers polish their own language.
    ...(l1Code === l2Code
      ? [
          `A native speaker of "${l2Code}" practises careful, standard usage and talks about: ${topic}.`,
          `Report at most ${MAX_TRANSFER_CORRECTIONS} clear errors of grammar or word choice.`,
          'Never report colloquial forms that the language authority of the country accepts.',
        ]
      : [
          `A learner whose first language is "${l1Code}" speaks "${l2Code}" about: ${topic}.`,
          `Report at most ${MAX_TRANSFER_CORRECTIONS} errors caused by transfer from the first language:`,
          'prepositions, articles, or word-for-word translated expressions.',
        ]),
    `Give priority to: ${focusTraps.join(', ') || 'the most frequent error'}.`,
    'Report only what is clearly audible. Do not comment on pronunciation, accent or fluency.',
    'If there is no such error, return an empty list.',
    `"said" quotes the learner, "better" is the natural form, and "explanationL1" is one short,`,
    `encouraging sentence written in "${l1Code}", with every "${l2Code}" word inside {braces}.`,
  ].join(' ')

function toBase64(bytes: Uint8Array): string {
  const CHUNK = 0x8000 // stays below the argument limit of fromCharCode
  let binary = ''
  for (let i = 0; i < bytes.length; i += CHUNK) {
    binary += String.fromCharCode(...bytes.subarray(i, i + CHUNK))
  }
  return btoa(binary)
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null

const asArray = (value: unknown): unknown[] => (Array.isArray(value) ? value : [])

/** The text of the model's output steps. */
function outputText(response: unknown): string {
  const steps = isRecord(response) ? asArray(response.steps) : []
  return steps
    .filter(isRecord)
    .filter((step) => step.type === 'model_output')
    .flatMap((step) => asArray(step.content))
    .filter(isRecord)
    .map((part) => (typeof part.text === 'string' ? part.text : ''))
    .join('')
}

function parseOutput(response: unknown): Record<string, unknown> {
  const text = outputText(response)
  let parsed: unknown
  try {
    parsed = JSON.parse(text)
  } catch (error) {
    throw new AIServiceError('bad_response', text === '' ? 'no output' : 'not JSON', error)
  }
  if (!isRecord(parsed)) throw new AIServiceError('bad_response', 'unexpected shape')
  return parsed
}

export function parsePassage(response: unknown): string {
  const { text } = parseOutput(response)
  if (typeof text !== 'string') throw new AIServiceError('bad_response', 'unexpected shape')
  return text
}

/** Never trusts the model: checks every field and enforces the limit again. */
export function parseCorrections(response: unknown): TransferCorrection[] {
  const { corrections } = parseOutput(response)
  if (!Array.isArray(corrections)) throw new AIServiceError('bad_response', 'unexpected shape')
  return corrections
    .filter(
      (item): item is TransferCorrection =>
        isRecord(item) &&
        [item.said, item.better, item.explanationL1].every(
          (field) => typeof field === 'string' && field.trim() !== '',
        ),
    )
    .slice(0, MAX_TRANSFER_CORRECTIONS)
}

/**
 * Reads a refusal. The provider uses two formats: the gateway answers with an upper-case
 * `status` and a `reason` in `details`, the model service with a lower-case `code`.
 */
export function classifyHttpFailure(status: number, body: unknown): AIServiceError {
  const error = isRecord(body) && isRecord(body.error) ? body.error : {}
  const message = typeof error.message === 'string' ? error.message : ''
  const detailReason = asArray(error.details)
    .filter(isRecord)
    .map((detail) => detail.reason)
    .find((reason) => typeof reason === 'string')
  const label = [detailReason, error.status, error.code].find((part) => typeof part === 'string')
  const fail = (reason: AIFailureReason) =>
    new AIServiceError(reason, `HTTP ${status}${label ? `, ${String(label)}` : ''}`)

  if (status === 401 || detailReason === 'API_KEY_INVALID' || /API key (not valid|expired)/i.test(message)) {
    return fail('invalid_key')
  }
  if (/location is not supported/i.test(message)) return fail('region')
  if (status === 402 || status === 429) return fail('quota')
  if (status === 403 || /failed_precondition/i.test(String(label))) return fail('blocked')
  if (status === 404) return fail('model_unavailable')
  if (status === 408 || status === 504) return fail('timeout')
  if (status >= 500) return fail('overloaded')
  return fail('bad_request')
}

/** A request that never got an answer, or an answer that broke off. */
export function classifyRequestError(error: unknown): AIServiceError {
  if (error instanceof AIServiceError) return error
  const name = error instanceof Error ? error.name : ''
  if (name === 'TimeoutError' || name === 'AbortError') return new AIServiceError('timeout', name, error)
  if (name === 'SyntaxError') return new AIServiceError('bad_response', name, error)
  return new AIServiceError('network', name, error)
}

/** Copying in a right-to-left page can add invisible marks, which no header may contain. */
export const cleanKey = (apiKey: string): string => apiKey.replace(/[^\x21-\x7e]/g, '')

export function createGeminiService(apiKey: string): AIService {
  const key = cleanKey(apiKey)

  const request = async (body: object, timeoutMs = TIMEOUT_MS): Promise<unknown> => {
    // No `Api-Revision` header, although the docs show one: the server refuses it from browsers.
    const response = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      signal: AbortSignal.timeout(timeoutMs),
      // Without `store: false` the provider keeps the learner's data for days or weeks.
      body: JSON.stringify({ model: MODEL, store: false, ...body }),
    })
    if (response.ok) return response.json()
    throw classifyHttpFailure(response.status, await response.json().catch(() => null))
  }

  /** Every failure is logged here and leaves as an `AIServiceError`. */
  const attempt = async <T>(stage: string, run: () => Promise<T>): Promise<T> => {
    try {
      return await run()
    } catch (error) {
      const failure = classifyRequestError(error)
      logFailure('ai', stage, failure)
      throw failure
    }
  }

  const jsonFormat = (schema: object) => ({
    response_format: { type: 'text', mime_type: 'application/json', schema },
  })
  /** These tasks need little reasoning, and the learner is waiting. */
  const quick = { generation_config: { thinking_level: 'low' } }

  return {
    checkConnection: () =>
      attempt('check', async () => {
        const input = [{ type: 'text', text: 'Reply with the word OK.' }]
        await request({ input, ...quick }, CHECK_TIMEOUT_MS)
      }),

    getMini432Feedback: ({ pcmSamples, sampleRate }, context) =>
      attempt('feedback', async () => {
        // The analysis rate is also what the model listens at, and keeps the upload small.
        const wav = encodeWav({ samples: pcmSamples, sampleRate })
        const input = [
          { type: 'text', text: buildFeedbackPrompt(context) },
          { type: 'audio', data: toBase64(wav), mime_type: 'audio/wav' },
        ]
        return parseCorrections(
          await request({ input, ...quick, ...jsonFormat(CORRECTIONS_SCHEMA) }),
        )
      }),

    generatePassageDraft: (passageRequest, l2Code, sentenceRules) =>
      attempt('passage', async () => {
        const input = [{ type: 'text', text: buildPassagePrompt(passageRequest, l2Code, sentenceRules) }]
        return parsePassage(await request({ input, ...jsonFormat(PASSAGE_SCHEMA) }))
      }),
  }
}
