import { describe, expect, test } from 'vitest'

import {
  needsQuestion,
  readAcceptedIds,
  readAnswerNote,
  type VisitorAnswer,
  writeAnswerNote,
} from './answer-rules'
import { PURPOSES_EDITION } from './purposes'

const NOW = Date.UTC(2026, 11, 28)
const ONE_DAY = 24 * 60 * 60 * 1000

const yes: VisitorAnswer = {
  edition: PURPOSES_EDITION,
  answeredAt: NOW,
  acceptedIds: ['visits', 'use'],
}

const no: VisitorAnswer = { ...yes, acceptedIds: [] }

describe('asking a visitor', () => {
  test('asks somebody who never answered, and accepts nothing before', () => {
    const moment = { answer: null, now: NOW, isRefusedByBrowser: false }

    expect(needsQuestion(moment)).toBe(true)
    expect(readAcceptedIds(moment)).toEqual([])
  })

  test('a no is remembered as long as a yes', () => {
    const fiveMonthsLater = NOW + 150 * ONE_DAY

    for (const answer of [yes, no]) {
      const moment = {
        answer,
        now: fiveMonthsLater,
        isRefusedByBrowser: false,
      }

      expect(needsQuestion(moment)).toBe(false)
      expect(readAcceptedIds(moment)).toEqual(answer.acceptedIds)
    }
  })

  test('asks again after six months, and counts nothing until then', () => {
    const moment = {
      answer: yes,
      now: NOW + 184 * ONE_DAY,
      isRefusedByBrowser: false,
    }

    expect(needsQuestion(moment)).toBe(true)
    expect(readAcceptedIds(moment)).toEqual([])
  })

  test('asks again when the purposes have changed', () => {
    const moment = {
      answer: { ...yes, edition: PURPOSES_EDITION - 1 },
      now: NOW,
      isRefusedByBrowser: false,
    }

    expect(needsQuestion(moment)).toBe(true)
    expect(readAcceptedIds(moment)).toEqual([])
  })

  test('the no of a browser goes before an earlier yes', () => {
    const moment = { answer: yes, now: NOW, isRefusedByBrowser: true }

    expect(needsQuestion(moment)).toBe(false)
    expect(readAcceptedIds(moment)).toEqual([])
  })
})

describe('the note on the device', () => {
  test('keeps a no, a yes and a part of it', () => {
    const onlyVisits: VisitorAnswer = { ...yes, acceptedIds: ['visits'] }

    for (const answer of [yes, no, onlyVisits]) {
      expect(readAnswerNote(writeAnswerNote(answer))).toEqual(answer)
    }
  })

  test('a note that can not be read is no answer', () => {
    expect(readAnswerNote(null)).toBeNull()
    expect(readAnswerNote('yes')).toBeNull()

    const moment = {
      answer: readAnswerNote('a|b|visits'),
      now: NOW,
      isRefusedByBrowser: false,
    }

    expect(needsQuestion(moment)).toBe(true)
  })
})
