import { describe, expect, it } from 'vitest'

import {
  describeWriters,
  englishTypingDotsWords,
  listDotMoments,
} from './typing-dots-words'

describe('typing dots', function typingDotsRules() {
  it('names up to two people and counts the others', function names() {
    function writeSentence(...names: string[]) {
      return describeWriters(names, englishTypingDotsWords)
    }

    expect(writeSentence()).toBe('')
    expect(writeSentence('Noa')).toBe('Noa is writing')
    expect(writeSentence('Noa', 'Daan')).toBe('Noa and Daan are writing')
    expect(writeSentence('Noa', 'Daan', 'Mila')).toBe(
      'Noa, Daan and 1 other are writing',
    )
    expect(writeSentence('Noa', 'Daan', 'Mila', 'Sem')).toBe(
      'Noa, Daan and 2 others are writing',
    )
  })

  it('lets every dot land before it rises again', function landing() {
    for (const dotNumber of [0, 1, 2]) {
      const shares = listDotMoments(dotNumber).map(function readShare(moment) {
        return moment.share
      })
      const sortedShares = shares.toSorted(function byShare(left, right) {
        return left - right
      })

      expect(shares).toEqual(sortedShares)
      expect(new Set(shares).size).toBe(shares.length)
      expect(shares.at(-1)).toBe(1)
    }
  })
})
