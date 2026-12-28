import type { PassageRequest } from '../engine/passagePipeline'
import { decodeToMono, encodeWav } from './pcm'
import {
  type AIService,
  MAX_TRANSFER_CORRECTIONS,
  type SpeakingContext,
  type TransferCorrection,
} from './types'

const ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/interactions'
const MODEL = 'gemini-3.8-flash'
const TIMEOUT_MS = 20_000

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

function buildPassagePrompt(request: PassageRequest, l2Code: string): string {
  const rules =
    'Return only the running text: no title, no headings, no lists, no names of people or places.'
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
    `A learner whose first language is "${l1Code}" speaks "${l2Code}" about: ${topic}.`,
    `Report at most ${MAX_TRANSFER_CORRECTIONS} errors caused by transfer from the first language:`,
    'prepositions, articles, or word-for-word translated expressions.',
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

export function parsePassage(response: unknown): string {
  const parsed: unknown = JSON.parse(outputText(response))
  if (!isRecord(parsed) || typeof parsed.text !== 'string') throw new Error('Unexpected AI response')
  return parsed.text
}

/** Never trusts the model: checks every field and enforces the limit again. */
export function parseCorrections(response: unknown): TransferCorrection[] {
  const parsed: unknown = JSON.parse(outputText(response))
  if (!isRecord(parsed) || !Array.isArray(parsed.corrections)) {
    throw new Error('Unexpected AI response')
  }
  return parsed.corrections
    .filter(
      (item): item is TransferCorrection =>
        isRecord(item) &&
        [item.said, item.better, item.explanationL1].every(
          (field) => typeof field === 'string' && field.trim() !== '',
        ),
    )
    .slice(0, MAX_TRANSFER_CORRECTIONS)
}

export function createGeminiService(apiKey: string): AIService {
  const request = async (input: object[], schema: object): Promise<unknown> => {
    const response = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
      signal: AbortSignal.timeout(TIMEOUT_MS),
      body: JSON.stringify({
        model: MODEL,
        // Otherwise the provider keeps the learner's data for days or weeks.
        store: false,
        input,
        response_format: { type: 'text', mime_type: 'application/json', schema },
      }),
    })
    if (!response.ok) throw new Error(`AI request failed with status ${response.status}`)
    return response.json()
  }

  return {
    async getMini432Feedback(audio, context) {
      // Not every recording format is accepted (Safari's MP4 is not), but WAV always is.
      const wav = encodeWav(await decodeToMono(audio))
      const response = await request(
        [
          { type: 'text', text: buildFeedbackPrompt(context) },
          { type: 'audio', data: toBase64(wav), mime_type: 'audio/wav' },
        ],
        CORRECTIONS_SCHEMA,
      )
      return parseCorrections(response)
    },

    async generatePassageDraft(passageRequest, l2Code) {
      const text = buildPassagePrompt(passageRequest, l2Code)
      return parsePassage(await request([{ type: 'text', text }], PASSAGE_SCHEMA))
    },
  }
}
