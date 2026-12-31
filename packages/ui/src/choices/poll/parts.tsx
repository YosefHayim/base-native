// How a poll works. How it looks is in poll.tsx.
import { useState } from 'react'
import type { StyleProp, ViewStyle } from 'react-native'

import type { SomeWords } from '../design/language'
import { useOwnValue } from '../hooks/use-own-value'
import { useWords } from '../hooks/use-words'
import { usePollClock } from './poll-clock'
import {
  chooseOption,
  countVotes,
  formatTimeLeft,
  type PollOption,
  sumVotes,
} from './poll-rules'
import { englishPollWords, type PollWords } from './poll-words'

export type PollResults = 'after-vote' | 'always' | 'at-end'

export interface PollProps {
  label: string
  description?: string
  options: readonly PollOption[]
  value?: readonly string[]
  defaultValue?: readonly string[]
  onValueChange?: (value: string[]) => void
  multiple?: boolean
  results?: PollResults
  changeable?: boolean
  closed?: boolean
  secondsLeft?: number
  onFinish?: () => void
  disabled?: boolean
  words?: SomeWords<PollWords>
  style?: StyleProp<ViewStyle>
}

export function usePoll({
  options,
  value,
  defaultValue = [],
  onValueChange,
  multiple = false,
  results = 'after-vote',
  changeable = true,
  closed = false,
  secondsLeft,
  onFinish,
  disabled = false,
  words: passedWords,
}: PollProps) {
  const words = useWords('poll', englishPollWords, passedWords)
  const [answer, changeAnswer] = useOwnValue(value, defaultValue, onValueChange)

  // Several answers are collected first and given all at once.
  const [draft, setDraft] = useState<readonly string[] | null>(null)
  const shownSecondsLeft = usePollClock({ secondsLeft, onFinish })

  const hasVoted = answer.length > 0
  const isClosed = closed || shownSecondsLeft == 0
  const isFinal = isClosed || (hasVoted && changeable == false)
  const isCollecting =
    multiple && isFinal == false && (hasVoted == false || draft != null)

  const areResultsShown = pickResultsShown()
  const counts = countVotes({ options, answer })

  let chosenIds = answer

  if (isCollecting && draft != null) {
    chosenIds = draft
  }

  function pickResultsShown(): boolean {
    if (isClosed || results == 'always') {
      return true
    }

    return results == 'after-vote' && hasVoted && isCollecting == false
  }

  function giveAnswer(nextAnswer: string[]) {
    setDraft(null)
    changeAnswer(nextAnswer)
  }

  function pressOption(pressedId: string) {
    const nextIds = chooseOption({ chosenIds, pressedId, multiple })

    if (multiple) {
      setDraft(nextIds)
      return
    }

    giveAnswer(nextIds)
  }

  function sendDraft() {
    giveAnswer([...chosenIds])
  }

  function changeDraft() {
    setDraft(answer)
  }

  // Everything one answer needs to be drawn.
  const answers = options.flatMap(function describeAnswer(option) {
    const count = counts.find(function isOfOption(optionCount) {
      return optionCount.id == option.id
    })

    if (count == null) {
      return []
    }

    let spokenLabel = option.label

    if (areResultsShown) {
      spokenLabel = words.describeResult(option.label, count)
    }

    return {
      chosen: chosenIds.includes(option.id),
      count,
      disabled: disabled || isFinal || (multiple && isCollecting == false),
      final: isFinal,
      id: option.id,
      multiple,
      onPress: function handlePress() {
        pressOption(option.id)
      },
      option,
      resultsShown: areResultsShown,
      spokenLabel,
    }
  })

  let timeWords = ''

  if (shownSecondsLeft != null) {
    timeWords = formatTimeLeft(shownSecondsLeft, words)
  }

  if (isClosed) {
    timeWords = words.closed
  }

  let groupRole: 'radiogroup' | 'group' = 'radiogroup'

  if (multiple) {
    groupRole = 'group'
  }

  return {
    words,
    answers,
    groupRole,
    timeWords,
    votesWords: words.votes(sumVotes(counts)),
    hasVoteButton: isCollecting,
    hasChangeButton: multiple && isCollecting == false && isFinal == false,
    isVoteButtonDisabled:
      disabled || (chosenIds.length == 0 && hasVoted == false),
    sendDraft,
    changeDraft,
  }
}
