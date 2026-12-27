import { describe, expect, test } from 'vitest'

import {
  chooseOption,
  countVotes,
  formatTimeLeft,
  type PollOption,
  sumVotes,
} from './poll-rules'
import { englishPollWords } from './poll-words'

const cities: readonly PollOption[] = [
  { id: 'lisbon', label: 'Lisbon', votes: 4 },
  { id: 'ghent', label: 'Ghent', votes: 4 },
  { id: 'trieste', label: 'Trieste', votes: 4 },
]

function readPercents(options: readonly PollOption[], answer: string[]) {
  return countVotes({ options, answer }).map(function readPercent(count) {
    return count.percent
  })
}

describe('counting', function describeCounting() {
  test.each([
    { votes: [1, 1, 1], percents: [34, 33, 33] },
    { votes: [1, 2, 4], percents: [14, 29, 57] },
    { votes: [1, 1, 1, 1, 1, 1, 1], percents: [15, 15, 14, 14, 14, 14, 14] },
    { votes: [0, 1, 0], percents: [0, 100, 0] },
    { votes: [1, 999], percents: [0, 100] },
  ])(
    '$votes votes are $percents percent, together 100',
    function addUp({ votes, percents }) {
      const options = votes.map(function toOption(optionVotes, place) {
        const name = `answer ${place}`

        return { id: name, label: name, votes: optionVotes }
      })
      const shownPercents = readPercents(options, [])
      const total = shownPercents.reduce(function add(sum, percent) {
        return sum + percent
      }, 0)

      expect(shownPercents).toEqual(percents)
      expect(total).toBe(100)
    },
  )

  test('the own vote is added to the votes of the others', function addsOwn() {
    const counts = countVotes({ options: cities, answer: ['ghent'] })

    expect(counts[1]).toEqual({ id: 'ghent', votes: 5, percent: 38 })
    expect(sumVotes(counts)).toBe(13)
  })

  test('a poll nobody voted in shows zero everywhere', function startsAtZero() {
    const newPoll = cities.map(function removeVotes(city) {
      return { ...city, votes: 0 }
    })

    expect(readPercents(newPoll, [])).toEqual([0, 0, 0])
  })
})

describe('choosing', function describeChoosing() {
  test('a second answer replaces the first one', function replaces() {
    const chosenIds = chooseOption({
      chosenIds: ['lisbon'],
      pressedId: 'ghent',
      multiple: false,
    })

    expect(chosenIds).toEqual(['ghent'])
  })

  test('several answers stay together when they are allowed', function keepsBoth() {
    const chosenIds = chooseOption({
      chosenIds: ['lisbon'],
      pressedId: 'ghent',
      multiple: true,
    })

    expect(chosenIds).toEqual(['lisbon', 'ghent'])
  })

  test('pressing the own answer again takes it back', function takesBack() {
    const chosenIds = chooseOption({
      chosenIds: ['lisbon'],
      pressedId: 'lisbon',
      multiple: false,
    })

    expect(chosenIds).toEqual([])
  })
})

describe('time left', function describeTimeLeft() {
  test.each([
    [3 * 86400 + 5, '3 days left'],
    [86400 + 7200, '26 h left'],
    [3600, '1 h left'],
    [3599, '59 min left'],
    [42, '42 s left'],
  ])('%s seconds read as %s', function readsAs(seconds, words) {
    expect(formatTimeLeft(seconds, englishPollWords)).toBe(words)
  })
})
