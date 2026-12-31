import type { ReactNode } from 'react'

import type { IconName } from '../../icons/icon/icon'

// What someone looks for: the typed words and the filters that are on.
export interface SearchQuestion {
  text: string
  filterIds: readonly string[]
}

export interface SearchResult {
  id: string
  title: string
  line?: string
  // Short and at the end of the row, such as a price.
  value?: string
  // A photo or an avatar. Without it, the icon stands on a quiet plate.
  picture?: ReactNode
  icon?: IconName
}

export interface SearchGroup {
  id: string
  title: string
  results: readonly SearchResult[]
}

export interface SearchAnswer {
  groups: readonly SearchGroup[]
  // Whole searches that begin with what is typed.
  completions?: readonly string[]
  // Words that come close when nothing is found, such as glaze for galze.
  closest?: readonly string[]
  // The ways on with their counts, when your server knows them. The screen then
  // makes no extra searches.
  waysOn?: readonly CheckedWay[]
}

export interface SearchFilter {
  id: string
  label: string
  // Only one filter of the same set is on at a time, such as two prices.
  set?: string
}

// The newest question, and the last answer that may be shown.
export interface SearchMoment {
  asked: SearchQuestion | null
  answered: { question: SearchQuestion; answer: SearchAnswer } | null
  hasFailed: boolean
}

// One small change to a search that found nothing.
export interface SearchWay {
  question: SearchQuestion
  change: 'closest' | 'filter' | 'all-filters' | 'word'
  // The filter that this way leaves out.
  filterId?: string
}

export interface CheckedWay extends SearchWay {
  resultCount: number
}

const MOST_WAYS_SHOWN = 3
const MOST_RECENT = 6

export const NOTHING_ASKED: SearchMoment = {
  asked: null,
  answered: null,
  hasFailed: false,
}

export function tidyText(typed: string): string {
  return splitIntoWords(typed).join(' ')
}

function splitIntoWords(typed: string): string[] {
  return typed.split(' ').filter(function isTyped(word) {
    return word != ''
  })
}

// The last answer stays until the next one is here. An empty field asks nothing.
export function askNext(
  moment: SearchMoment,
  question: SearchQuestion,
): SearchMoment {
  if (question.text == '') {
    return NOTHING_ASKED
  }

  return { asked: question, answered: moment.answered, hasFailed: false }
}

// Answers can overtake each other on their way. Only the one to the newest
// question counts, whenever it arrives.
export function takeAnswer(
  moment: SearchMoment,
  question: SearchQuestion,
  answer: SearchAnswer,
): SearchMoment {
  if (moment.asked != question) {
    return moment
  }

  return { asked: question, answered: { question, answer }, hasFailed: false }
}

export function takeFailure(
  moment: SearchMoment,
  question: SearchQuestion,
): SearchMoment {
  if (moment.asked != question) {
    return moment
  }

  return { ...moment, hasFailed: true }
}

export function countResults(answer: SearchAnswer): number {
  let resultCount = 0

  for (const group of answer.groups) {
    resultCount += group.results.length
  }

  return resultCount
}

export function pressFilter(
  filters: readonly SearchFilter[],
  filterIds: readonly string[],
  pressedId: string,
): string[] {
  const otherIds = filterIds.filter(function isOther(filterId) {
    return filterId != pressedId
  })

  if (filterIds.includes(pressedId)) {
    return otherIds
  }

  const pressedFilter = filters.find(function isPressed(filter) {
    return filter.id == pressedId
  })

  const idsOutsideItsSet = otherIds.filter(function isOutside(filterId) {
    return filters.every(function isAnotherSet(filter) {
      return (
        filter.id != filterId ||
        filter.set == null ||
        filter.set != pressedFilter?.set
      )
    })
  })

  return [...idsOutsideItsSet, pressedId]
}

// What someone could change when nothing is found: another spelling, one
// filter less, no filters, or one word less. Each one costs the app a search,
// so there are never more than it allows.
export function listWays(
  { text, filterIds }: SearchQuestion,
  closest: readonly string[],
  mostExtraSearches: number,
): SearchWay[] {
  const ways: SearchWay[] = closest.map(function spellIt(closeText) {
    return { change: 'closest', question: { text: closeText, filterIds } }
  })

  for (const filterId of filterIds) {
    const idsLeft = filterIds.filter(function isKept(otherId) {
      return otherId != filterId
    })

    ways.push({
      change: 'filter',
      filterId,
      question: { text, filterIds: idsLeft },
    })
  }

  if (filterIds.length > 1) {
    ways.push({ change: 'all-filters', question: { text, filterIds: [] } })
  }

  const words = splitIntoWords(text)

  if (words.length > 1) {
    for (const leftOut of words.keys()) {
      const wordsLeft = words.filter(function isKept(_word, place) {
        return place != leftOut
      })

      ways.push({
        change: 'word',
        question: { text: wordsLeft.join(' '), filterIds },
      })
    }
  }

  return ways.slice(0, Math.max(0, mostExtraSearches))
}

// A way that leads nowhere is never offered. Another spelling comes first, then
// the way that finds most.
export function pickWays(checkedWays: readonly CheckedWay[]): CheckedWay[] {
  const waysThatHelp = checkedWays.filter(function findsSomething(way) {
    return way.resultCount > 0
  })

  waysThatHelp.sort(function compareWays(first, second) {
    if (first.change == 'closest' && second.change != 'closest') {
      return -1
    }

    if (second.change == 'closest' && first.change != 'closest') {
      return 1
    }

    return second.resultCount - first.resultCount
  })

  return waysThatHelp.slice(0, MOST_WAYS_SHOWN)
}

// Newest first, and the same words only once, however they were typed.
export function rememberSearch(
  recent: readonly string[],
  text: string,
): string[] {
  return [text, ...forgetSearch(recent, text)].slice(0, MOST_RECENT)
}

export function forgetSearch(
  recent: readonly string[],
  text: string,
): string[] {
  return recent.filter(function isOther(recentText) {
    return recentText.toLowerCase() != text.toLowerCase()
  })
}
