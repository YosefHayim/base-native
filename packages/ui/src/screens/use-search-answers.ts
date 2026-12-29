import { useEffect, useRef, useState } from 'react'

import {
  askNext,
  type CheckedWay,
  countResults,
  listWays,
  NOTHING_ASKED,
  pickWays,
  type SearchAnswer,
  type SearchQuestion,
  type SearchWay,
  takeAnswer,
  takeFailure,
  tidyText,
} from './search-screen-rules'

export interface SearchRequest extends SearchQuestion {
  // Pass it to fetch, so a search nobody waits for any more stops.
  signal: AbortSignal
}

export type SearchCall = (request: SearchRequest) => Promise<SearchAnswer>

interface SearchSetting {
  defaultSearch: string
  defaultFilterIds: readonly string[]
  offline: boolean
  onSearch: SearchCall
}

interface AskedQuestion extends SearchQuestion {
  // Someone still types, so the app is not asked about every letter.
  isStillTyped: boolean
}

const PAUSE_MILLISECONDS = 220

// Asks the app while someone types and keeps only the answer that counts.
export function useSearchAnswers({
  defaultSearch,
  defaultFilterIds,
  offline,
  onSearch,
}: SearchSetting) {
  const [question, setQuestion] = useState<AskedQuestion>({
    text: tidyText(defaultSearch),
    filterIds: defaultFilterIds,
    isStillTyped: false,
  })

  const [moment, setMoment] = useState(function startWithFirstQuestion() {
    return askNext(NOTHING_ASKED, question)
  })

  const latestSearch = useLatest(onSearch)

  useEffect(
    function askTheApp() {
      if (question.text == '' || offline) {
        return
      }

      const stopper = new AbortController()

      async function ask() {
        try {
          const answer = await latestSearch.current({
            text: question.text,
            filterIds: question.filterIds,
            signal: stopper.signal,
          })

          setMoment(function show(shownMoment) {
            return takeAnswer(shownMoment, question, answer)
          })
        } catch {
          // Stopped by the screen itself, so nothing went wrong.
          if (stopper.signal.aborted) {
            return
          }

          setMoment(function showFailure(shownMoment) {
            return takeFailure(shownMoment, question)
          })
        }
      }

      let pause = 0

      if (question.isStillTyped) {
        pause = PAUSE_MILLISECONDS
      }

      const waiting = setTimeout(ask, pause)

      return function dropQuestion() {
        clearTimeout(waiting)
        stopper.abort()
      }
    },
    [question, offline, latestSearch],
  )

  function ask(nextQuestion: AskedQuestion) {
    setQuestion(nextQuestion)
    setMoment(askNext(moment, nextQuestion))
  }

  function askWhileTyping(typed: string) {
    const text = tidyText(typed)

    if (text == question.text) {
      return
    }

    ask({ text, filterIds: question.filterIds, isStillTyped: true })
  }

  function askNow(nextQuestion: SearchQuestion) {
    ask({ ...nextQuestion, isStillTyped: false })
  }

  const isAnswered = moment.answered?.question == question

  return {
    question,
    answered: moment.answered,
    isAnswered,
    hasFailed: moment.hasFailed,
    askWhileTyping,
    askNow,
  }
}

interface WaysSetting {
  // Null while there is no reason to look for a way on.
  question: SearchQuestion | null
  answer: SearchAnswer | null
  mostExtraSearches: number
  onSearch: SearchCall
}

interface FoundWays {
  question: SearchQuestion
  ways: CheckedWay[]
}

// Tries a few small changes to a search that found nothing, unless the server
// sent the ways on itself. The ones that find something come back. Null while
// they are still being tried.
export function useWaysOn({
  question,
  answer,
  mostExtraSearches,
  onSearch,
}: WaysSetting) {
  const [found, setFound] = useState<FoundWays | null>(null)
  const latestSearch = useLatest(onSearch)

  useEffect(
    function tryWays() {
      if (question == null || answer == null || answer.waysOn != null) {
        return
      }

      const emptyQuestion = question
      const closest = answer.closest ?? []
      const ways = listWays(question, closest, mostExtraSearches)
      const stopper = new AbortController()

      async function tryWay(way: SearchWay): Promise<CheckedWay> {
        try {
          const wayAnswer = await latestSearch.current({
            ...way.question,
            signal: stopper.signal,
          })

          return { ...way, resultCount: countResults(wayAnswer) }
        } catch {
          return { ...way, resultCount: 0 }
        }
      }

      async function tryAll() {
        const checkedWays = await Promise.all(ways.map(tryWay))

        if (stopper.signal.aborted == false) {
          setFound({ question: emptyQuestion, ways: pickWays(checkedWays) })
        }
      }

      tryAll()

      return function stopTrying() {
        stopper.abort()
      }
    },
    [question, answer, mostExtraSearches, latestSearch],
  )

  if (answer?.waysOn != null) {
    return pickWays(answer.waysOn)
  }

  if (found == null || found.question != question) {
    return null
  }

  return found.ways
}

function useLatest(onSearch: SearchCall) {
  const latestSearch = useRef(onSearch)

  useEffect(function keepLatest() {
    latestSearch.current = onSearch
  })

  return latestSearch
}
