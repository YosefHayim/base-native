import { useState } from 'react'
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'
import { Button } from '../buttons/button'
import type { Design } from '../design/design'
import { prepareLooks, useLooks } from '../design/design-provider'
import { Text } from '../design/text'
import { useWords } from '../hooks/use-words'
import { MovingNumber } from '../motion/moving-number'
import { PollAnswer } from './poll-answer'
import { usePollClock } from './poll-clock'
import {
  chooseOption,
  countVotes,
  formatTimeLeft as formatTimeLeftInWords,
  type PollCount,
  type PollOption,
  sumVotes,
} from './poll-rules'
import { englishPollWords } from './poll-words'

export type { PollCount, PollOption } from './poll-rules'

export type PollResults = 'after-vote' | 'always' | 'at-end'

interface PollProps {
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
  onEnd?: () => void
  disabled?: boolean
  voteLabel?: string
  changeLabel?: string
  closedLabel?: string
  formatVotes?: (totalVotes: number) => string
  formatTimeLeft?: (secondsLeft: number) => string
  describeResult?: (label: string, count: PollCount) => string
  style?: StyleProp<ViewStyle>
}

export function Poll({
  label,
  description,
  options,
  value,
  defaultValue = [],
  onValueChange,
  multiple = false,
  results = 'after-vote',
  changeable = true,
  closed = false,
  secondsLeft,
  onEnd,
  disabled = false,
  voteLabel,
  changeLabel,
  closedLabel,
  formatVotes,
  formatTimeLeft,
  describeResult,
  style,
}: PollProps) {
  const looks = useLooks(describeLooks)
  const words = useWords('poll', englishPollWords, {
    vote: voteLabel,
    changeVote: changeLabel,
    closed: closedLabel,
    votes: formatVotes,
    describeResult,
  })
  const [storedAnswer, setStoredAnswer] = useState(defaultValue)

  // Several answers are collected first and given all at once.
  const [draft, setDraft] = useState<readonly string[] | null>(null)
  const shownSecondsLeft = usePollClock({ secondsLeft, onEnd })

  const answer = value ?? storedAnswer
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
    setStoredAnswer(nextAnswer)
    onValueChange?.(nextAnswer)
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

  function drawOption(option: PollOption) {
    const count = counts.find(function isOfOption(optionCount) {
      return optionCount.id == option.id
    })

    if (count == null) {
      return null
    }

    let spokenLabel = option.label

    if (areResultsShown) {
      spokenLabel = words.describeResult(option.label, count)
    }

    return (
      <PollAnswer
        chosen={chosenIds.includes(option.id)}
        count={count}
        disabled={disabled || isFinal || (multiple && isCollecting == false)}
        final={isFinal}
        key={option.id}
        multiple={multiple}
        onPress={function handlePress() {
          pressOption(option.id)
        }}
        option={option}
        resultsShown={areResultsShown}
        spokenLabel={spokenLabel}
      />
    )
  }

  function writeTimeLeft(seconds: number): string {
    if (formatTimeLeft != null) {
      return formatTimeLeft(seconds)
    }

    return formatTimeLeftInWords(seconds, words)
  }

  let timeWords = ''

  if (shownSecondsLeft != null) {
    timeWords = writeTimeLeft(shownSecondsLeft)
  }

  if (isClosed) {
    timeWords = words.closed
  }

  let groupRole: 'radiogroup' | 'group' = 'radiogroup'

  if (multiple) {
    groupRole = 'group'
  }

  return (
    <View style={[looks.frame, disabled && looks.disabled, style]}>
      <View style={looks.heading}>
        <Text style={looks.question}>{label}</Text>
        {description != null && <Text style={looks.quiet}>{description}</Text>}
      </View>

      <View aria-label={label} role={groupRole} style={looks.options}>
        {options.map(drawOption)}
      </View>

      <View style={looks.footer}>
        <View style={looks.facts}>
          <MovingNumber usualEffect="count" style={looks.quiet}>
            {words.votes(sumVotes(counts))}
          </MovingNumber>
          {timeWords != '' && <View style={looks.point} />}
          {timeWords != '' && <Text style={looks.quiet}>{timeWords}</Text>}
        </View>

        {isCollecting && (
          <Button
            disabled={disabled || (chosenIds.length == 0 && hasVoted == false)}
            entrance="none"
            label={words.vote}
            onPress={sendDraft}
            size="sm"
          />
        )}

        {multiple && isCollecting == false && isFinal == false && (
          <Button
            disabled={disabled}
            entrance="none"
            label={words.changeVote}
            onPress={changeDraft}
            size="sm"
            variant="outline"
          />
        )}
      </View>
    </View>
  )
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    frame: {
      width: '100%',
      gap: 16,
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    heading: {
      gap: 4,
    },
    question: {
      color: design.foreground,
      fontSize: design.titleSize,
      fontWeight: '600',
      letterSpacing: -0.4,
      lineHeight: design.titleSize + 6,
    },
    quiet: {
      color: design.mutedForeground,
      fontSize: design.labelSize - 1,
      fontVariant: ['tabular-nums'],
      lineHeight: 18,
    },
    options: {
      gap: 8,
    },
    footer: {
      minHeight: design.controlHeightSmall,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 12,
    },
    facts: {
      flexShrink: 1,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    point: {
      width: 3,
      height: 3,
      borderRadius: 2,
      backgroundColor: design.ring,
    },
  })

  return looks
}

prepareLooks(describeLooks)
