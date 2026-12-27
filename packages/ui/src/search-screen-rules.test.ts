import { describe, expect, test } from 'vitest'

import {
  askNext,
  type CheckedWay,
  forgetSearch,
  listWays,
  NOTHING_ASKED,
  pickWays,
  pressFilter,
  rememberSearch,
  type SearchAnswer,
  type SearchFilter,
  type SearchQuestion,
  takeAnswer,
  takeFailure,
  tidyText,
} from './search-screen-rules'

const askedMu: SearchQuestion = { text: 'mu', filterIds: [] }
const askedMug: SearchQuestion = { text: 'mug', filterIds: [] }

function answerWith(title: string): SearchAnswer {
  return {
    groups: [
      { id: 'pieces', title: 'Pieces', results: [{ id: title, title }] },
    ],
  }
}

const muAnswer = answerWith('Music night')
const mugAnswer = answerWith('Tall mug')

describe('answers on their way', function describeAnswers() {
  test('a late answer never replaces a newer one', function dropLateAnswer() {
    let moment = askNext(NOTHING_ASKED, askedMu)
    moment = askNext(moment, askedMug)
    moment = takeAnswer(moment, askedMug, mugAnswer)
    moment = takeAnswer(moment, askedMu, muAnswer)

    expect(moment.answered?.answer).toBe(mugAnswer)
  })

  test('an old answer is not shown while the newer one is on its way', function waitForNewest() {
    let moment = askNext(NOTHING_ASKED, askedMu)
    moment = askNext(moment, askedMug)
    moment = takeAnswer(moment, askedMu, muAnswer)

    expect(moment.answered).toBeNull()
  })

  test('a late failure does not hide a newer answer', function dropLateFailure() {
    let moment = askNext(NOTHING_ASKED, askedMu)
    moment = askNext(moment, askedMug)
    moment = takeAnswer(moment, askedMug, mugAnswer)
    moment = takeFailure(moment, askedMu)

    expect(moment.hasFailed).toBe(false)
  })

  test('an answer after the field was cleared is not shown', function dropAfterClear() {
    let moment = askNext(NOTHING_ASKED, askedMug)
    moment = askNext(moment, { text: '', filterIds: [] })
    moment = takeAnswer(moment, askedMug, mugAnswer)

    expect(moment).toEqual(NOTHING_ASKED)
  })

  test('what was found stays while the next answer is on its way', function keepLastAnswer() {
    let moment = askNext(NOTHING_ASKED, askedMu)
    moment = takeAnswer(moment, askedMu, muAnswer)
    moment = askNext(moment, askedMug)

    expect(moment.answered?.answer).toBe(muAnswer)
  })
})

describe('filters', function describeFilters() {
  const filters: SearchFilter[] = [
    { id: 'in-stock', label: 'In stock' },
    { id: 'under-20', label: 'Under €20', set: 'price' },
    { id: 'under-40', label: 'Under €40', set: 'price' },
  ]

  test('a filter replaces the other one of its set and keeps the rest', function replaceInSet() {
    expect(pressFilter(filters, ['in-stock', 'under-20'], 'under-40')).toEqual([
      'in-stock',
      'under-40',
    ])
  })

  test('pressing a filter again turns it off', function turnOff() {
    expect(pressFilter(filters, ['in-stock'], 'in-stock')).toEqual([])
  })

  test('filters without a set do not turn each other off', function keepWithoutSet() {
    const loose = [
      { id: 'new', label: 'New' },
      { id: 'sale', label: 'Sale' },
    ]

    expect(pressFilter(loose, ['new'], 'sale')).toEqual(['new', 'sale'])
  })
})

describe('nothing found', function describeWays() {
  test('one filter less, no filters and one word less are tried', function listChanges() {
    const ways = listWays(
      { text: 'blue mug', filterIds: ['in-stock', 'under-20'] },
      [],
      5,
    )

    expect(
      ways.map(function readQuestion(way) {
        return way.question
      }),
    ).toEqual([
      { text: 'blue mug', filterIds: ['under-20'] },
      { text: 'blue mug', filterIds: ['in-stock'] },
      { text: 'blue mug', filterIds: [] },
      { text: 'mug', filterIds: ['in-stock', 'under-20'] },
      { text: 'blue', filterIds: ['in-stock', 'under-20'] },
    ])
  })

  test('one word without filters has no shorter search', function keepOneWord() {
    expect(listWays({ text: 'mug', filterIds: [] }, [], 5)).toEqual([])
  })

  test('there are never more extra searches than the app allows', function keepLimit() {
    const emptySearch = { text: 'big blue mug', filterIds: ['in-stock'] }

    expect(listWays(emptySearch, ['glaze'], 3)).toHaveLength(3)
    expect(listWays(emptySearch, ['glaze'], 0)).toEqual([])
  })

  function checkWay(
    change: CheckedWay['change'],
    text: string,
    resultCount: number,
  ): CheckedWay {
    return { change, question: { text, filterIds: [] }, resultCount }
  }

  test('a way that finds nothing is not offered', function hideDeadEnds() {
    expect(pickWays([checkWay('word', 'purple', 0)])).toEqual([])
  })

  test('the right spelling comes before the way that finds most', function rankSpelling() {
    const ways = pickWays([
      checkWay('word', 'blue', 9),
      checkWay('filter', 'galze', 12),
      checkWay('closest', 'glaze', 4),
    ])

    expect(
      ways.map(function readText(way) {
        return way.question.text
      }),
    ).toEqual(['glaze', 'galze', 'blue'])
  })
})

describe('recent searches', function describeRecent() {
  test('the same words stand there once, at the top', function moveUp() {
    expect(rememberSearch(['glaze', 'Mug'], 'mug')).toEqual(['mug', 'glaze'])
  })

  test('only the last six are kept', function keepSix() {
    const recent = ['six', 'five', 'four', 'three', 'two', 'one']

    expect(rememberSearch(recent, 'seven')).toEqual([
      'seven',
      'six',
      'five',
      'four',
      'three',
      'two',
    ])
  })

  test('one search can be forgotten', function forgetOne() {
    expect(forgetSearch(['glaze', 'mug'], 'glaze')).toEqual(['mug'])
  })
})

test('spaces around and between words do not make another search', function tidySpaces() {
  expect(tidyText('  blue   mug ')).toBe('blue mug')
})
