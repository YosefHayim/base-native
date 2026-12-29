import { afterEach, describe, expect, test, vi } from 'vitest'

import { type Exchange, listEarlierQuestions } from './chat-memory'
import { assistant } from './service'

const settings = vi.hoisted(function startSwitchedOn() {
  return { isAssistantReady: true }
})

vi.mock('./settings', function readSettings() {
  return settings
})

const shownAnswer = {
  kind: 'answer' as const,
  words: 'A calendar shows the days.',
  components: [
    { name: 'calendar', installCommand: 'npx touchmade add calendar' },
  ],
  pages: [],
}

function letServerAnswer(answer: () => Response | Promise<Response>) {
  return vi
    .spyOn(globalThis, 'fetch')
    .mockImplementation(async function send() {
      return answer()
    })
}

function letServerBeSilent() {
  letServerAnswer(function loseConnection() {
    throw new TypeError('Failed to fetch')
  })
}

function askSomething(stopSignal = new AbortController().signal) {
  return assistant.ask({
    question: 'What do I need?',
    earlierQuestions: [],
    stopSignal,
  })
}

afterEach(function useRealServer() {
  vi.restoreAllMocks()
})

describe('the website shows the assistant', () => {
  test('not before it is switched on in the code, and then our server isn’t asked', async () => {
    const asking = letServerAnswer(function sayYes() {
      return Response.json({ isOn: true })
    })

    settings.isAssistantReady = false

    expect(await assistant.isOn()).toBe(false)
    expect(asking).not.toHaveBeenCalled()

    settings.isAssistantReady = true
  })

  test('only when our server says that it is on', async () => {
    letServerAnswer(function sayYes() {
      return Response.json({ isOn: true })
    })
    expect(await assistant.isOn()).toBe(true)

    letServerAnswer(function sayNo() {
      return Response.json({ isOn: false })
    })
    expect(await assistant.isOn()).toBe(false)
  })

  test('not when our server is older than the website or doesn’t answer', async () => {
    letServerAnswer(function knowNothing() {
      return Response.json({}, { status: 404 })
    })
    expect(await assistant.isOn()).toBe(false)

    letServerBeSilent()
    expect(await assistant.isOn()).toBe(false)
  })
})

describe('a question', () => {
  test('brings the answer of our server', async () => {
    letServerAnswer(function answer() {
      return Response.json(shownAnswer)
    })

    expect(await askSomething()).toEqual(shownAnswer)
  })

  test.each([
    { status: 429, kind: 'too-many' },
    { status: 503, kind: 'resting' },
    { status: 500, kind: 'resting' },
  ])('that ends with $status is told as "$kind"', async (refusal) => {
    letServerAnswer(function refuse() {
      return Response.json({}, { status: refusal.status })
    })

    expect(await askSomething()).toEqual({ kind: refusal.kind })
  })

  test('without a connection says so', async () => {
    letServerBeSilent()
    vi.stubGlobal('navigator', { onLine: false })

    expect(await askSomething()).toEqual({ kind: 'offline' })

    vi.stubGlobal('navigator', { onLine: true })

    expect(await askSomething()).toEqual({ kind: 'resting' })

    vi.unstubAllGlobals()
  })

  test('that the visitor stopped is not told as a problem', async () => {
    letServerBeSilent()

    expect(await askSomething(AbortSignal.abort())).toEqual({ kind: 'stopped' })
  })

  test('goes to our server without a cookie', async () => {
    const sending = letServerAnswer(function answer() {
      return Response.json(shownAnswer)
    })

    await askSomething()

    const [address, options] = sending.mock.calls[0] ?? []

    expect(address).toBe('https://api.touchmade.dev/assistant/questions')
    expect(options?.credentials).not.toBe('include')
  })
})

describe('the next question', () => {
  function writeExchange(id: number, reply: Exchange['reply']): Exchange {
    return { id, question: `Question ${id}`, reply }
  }

  test('brings the last four that got an answer, without the words of the assistant', () => {
    const exchanges = [
      writeExchange(1, shownAnswer),
      writeExchange(2, shownAnswer),
      writeExchange(3, { kind: 'withheld' }),
      writeExchange(4, shownAnswer),
      writeExchange(5, shownAnswer),
      writeExchange(6, shownAnswer),
      writeExchange(7, { kind: 'stopped' }),
    ]

    const earlierQuestions = listEarlierQuestions(exchanges)

    expect(earlierQuestions).toEqual([
      { question: 'Question 2', shownComponents: ['calendar'] },
      { question: 'Question 4', shownComponents: ['calendar'] },
      { question: 'Question 5', shownComponents: ['calendar'] },
      { question: 'Question 6', shownComponents: ['calendar'] },
    ])
  })
})
