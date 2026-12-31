import { describe, expect, it } from 'vitest'

import {
  addHeardWords,
  isWrittenByHand,
  limitLevel,
  willStopOnRelease,
} from './dictation-button-rules'

describe('pressing the microphone', function pressing() {
  it('keeps listening after a short tap', function tap() {
    expect(
      willStopOnRelease({ wasListening: false, heldMilliseconds: 120 }),
    ).toBe(false)
  })

  it('stops with the next tap', function nextTap() {
    expect(
      willStopOnRelease({ wasListening: true, heldMilliseconds: 120 }),
    ).toBe(true)
  })

  it('stops when the finger lifts after a hold', function hold() {
    expect(
      willStopOnRelease({ wasListening: false, heldMilliseconds: 900 }),
    ).toBe(true)
  })
})

describe('making room for typing', function makingRoom() {
  it('steps aside for words written by hand', function byHand() {
    expect(isWrittenByHand({ text: 'On my', wasListening: false })).toBe(true)
  })

  it('stays for words that were spoken', function spoken() {
    expect(isWrittenByHand({ text: 'On my', wasListening: true })).toBe(false)
  })

  it('comes back when the field is empty again', function empty() {
    expect(isWrittenByHand({ text: '', wasListening: false })).toBe(false)
  })
})

describe('the heard words', function heardWords() {
  it('follow what was typed, with one space', function follow() {
    expect(addHeardWords('Can we', 'meet at six')).toBe('Can we meet at six')
    expect(addHeardWords('Can we ', ' meet at six ')).toBe('Can we meet at six')
  })

  it('start a new sentence with a capital', function capital() {
    expect(addHeardWords('', 'see you there')).toBe('See you there')
    expect(addHeardWords('On my way.', 'five minutes')).toBe(
      'On my way. Five minutes',
    )
    expect(addHeardWords('Shopping:\n', 'milk')).toBe('Shopping:\nMilk')
  })

  it('leave the text alone while nothing is heard', function silence() {
    expect(addHeardWords('Can we', '  ')).toBe('Can we')
  })

  it('keeps a wild sound level between nothing and full', function level() {
    expect(limitLevel(4)).toBe(1)
    expect(limitLevel(-1)).toBe(0)
  })
})
