import { describe, expect, it } from 'vitest'

import {
  countReadyWords,
  moveFlow,
  pickFrontAfterChange,
  pickSpeed,
  readWordOpacity,
  splitWords,
  type WordFlow,
} from './streaming-text-pace'

const FRAME_SECONDS = 1 / 60
const START: WordFlow = { front: 0, speed: 0, ages: [] }

function flowFor(seconds: number, lastCount: number): WordFlow {
  const plan = { status: 'done', lastCount, wordsPerSecond: 12 } as const
  let framesLeft = Math.round(seconds / FRAME_SECONDS)
  let flow = START

  while (framesLeft > 0) {
    flow = moveFlow(flow, plan, FRAME_SECONDS)
    framesLeft -= 1
  }

  return flow
}

describe('cutting text into words', () => {
  it('keeps every letter, space and line break', () => {
    const text = 'Two  words\n\nand 日本語の長い文章がここに続きます。 end '

    expect(splitWords(text).join('')).toBe(text)
  })

  it('lets a language without spaces arrive in small pieces', () => {
    expect(splitWords('日本語の長い文章がここに続きます').length).toBe(2)
  })
})

describe('what may be shown', () => {
  it('keeps a half-written word back while more is coming', () => {
    const words = splitWords('The train lea')

    expect(countReadyWords(words, 'streaming')).toBe(2)
    expect(countReadyWords(words, 'done')).toBe(3)
  })

  it('goes on where it is when more words come', () => {
    const change = { textBefore: 'The train', text: 'The train leaves' }

    expect(pickFrontAfterChange({ ...change, front: 2 })).toBe(2)
  })

  it('keeps the words that stay when the app cuts the rest', () => {
    const change = { textBefore: 'The train leaves', text: 'The train ' }

    expect(pickFrontAfterChange({ ...change, front: 3 })).toBe(2)
  })

  it('starts from nothing when the answer is another one', () => {
    const change = { textBefore: 'The train', text: 'A bus' }

    expect(pickFrontAfterChange({ ...change, front: 2 })).toBe(0)
  })
})

describe('the pace', () => {
  it('hurries when many words wait and slows down when few do', () => {
    const calm = { status: 'streaming', wordsPerSecond: 12 } as const

    expect(pickSpeed({ ...calm, waitingCount: 90 })).toBe(60)
    expect(pickSpeed({ ...calm, waitingCount: 1 })).toBeLessThan(12)
  })

  it('does not crawl over the last words of a finished answer', () => {
    const speed = pickSpeed({
      status: 'done',
      wordsPerSecond: 12,
      waitingCount: 1,
    })

    expect(speed).toBe(12)
  })

  it('gains speed little by little', () => {
    expect(flowFor(FRAME_SECONDS, 200).speed).toBeLessThan(15)
    expect(flowFor(0.5, 200).speed).toBeGreaterThan(60)
  })

  it('stops at the last word that has arrived', () => {
    expect(flowFor(5, 7).front).toBe(7)
  })

  it('never goes back when a word is taken away', () => {
    const plan = { status: 'done', lastCount: 8, wordsPerSecond: 12 } as const
    const flow = moveFlow({ ...START, front: 9 }, plan, FRAME_SECONDS)

    expect(flow.front).toBe(9)
  })

  it('gives a word its full ink even when no other word follows', () => {
    const flow = flowFor(0.35, 1)
    const [age = 9] = flow.ages

    expect(readWordOpacity(age)).toBeLessThan(0.5)
    expect(flowFor(2, 1).ages).toEqual([])
  })
})
