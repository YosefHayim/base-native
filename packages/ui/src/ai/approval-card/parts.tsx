// How an approval card works. How it looks is in approval-card.tsx.
import { type ReactNode, useEffect, useState } from 'react'
import {
  Animated,
  Easing,
  type LayoutChangeEvent,
  type StyleProp,
  View,
  type ViewStyle,
} from 'react-native'

import type { SomeWords } from '../design/language'
import { useLocale } from '../design/locale'
import { Announcement } from '../device/announcement'
import { canUseNativeDriver } from '../device/native-driver'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useOwnValue } from '../hooks/use-own-value'
import { useTimeScale } from '../hooks/use-reduced-motion'
import { useWords } from '../hooks/use-words'
import type {
  ApprovalChange,
  ApprovalRisk,
  ApprovalValue,
  ApprovalWords,
} from './approval-card-rules'
import {
  type ApprovalCardWords,
  englishApprovalCardWords,
} from './approval-card-words'

export interface ApprovalCardProps {
  title: string
  changes: readonly ApprovalChange[]
  description?: string
  icon?: ReactNode
  risk?: ApprovalRisk
  riskLabel?: string
  value?: ApprovalValue
  defaultValue?: ApprovalValue
  onValueChange?: (value: ApprovalValue) => void
  timeLabel?: string
  words?: SomeWords<ApprovalCardWords>
  style?: StyleProp<ViewStyle>
}

export type ApprovalCardState = ReturnType<typeof useApprovalCard>

interface ApprovalBoxProps {
  card: ApprovalCardState
  style: StyleProp<ViewStyle>
  children: ReactNode
}

interface ApprovalFooterProps {
  card: ApprovalCardState
  style: StyleProp<ViewStyle>
  children: ReactNode
}

const SETTLE_MILLISECONDS = 320

export function useApprovalCard({
  title,
  changes,
  description,
  risk = 'low',
  riskLabel: passedRiskLabel,
  value,
  defaultValue = 'waiting',
  onValueChange,
  timeLabel,
  words: passedWords,
}: ApprovalCardProps) {
  const locale = useLocale()
  const timeScale = useTimeScale()

  const [shownValue, changeValue] = useOwnValue(
    value,
    defaultValue,
    onValueChange,
  )
  const [pressTime, setPressTime] = useState('')
  const [buttonsWidth, setButtonsWidth] = useState(0)

  const words = useWords('approvalCard', englishApprovalCardWords, passedWords)
  const riskLabel = passedRiskLabel ?? pickRiskWords(risk, words)
  const isWaiting = shownValue == 'waiting'
  const isApproved = shownValue == 'approved'
  const changeWords = changes.map(listChangeWords)
  const question = JSON.stringify([
    title,
    description,
    risk,
    riskLabel,
    changeWords,
  ])

  // How much of the hold is done. The button, the line and the ticks follow it.
  const progress = useAnimatedValue(Number(isApproved))

  useEffect(
    function followAnswer() {
      const settling = Animated.timing(progress, {
        toValue: Number(isApproved),
        duration: SETTLE_MILLISECONDS * timeScale,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: canUseNativeDriver(),
      })

      settling.start()
    },
    [isApproved, progress, timeScale],
  )

  function rememberButtonsWidth(event: LayoutChangeEvent) {
    if (isWaiting) {
      setButtonsWidth(event.nativeEvent.layout.width)
    }
  }

  function pickTime() {
    if (timeLabel != null) {
      return timeLabel
    }

    // Nobody pressed anything when a card expires.
    if (shownValue == 'expired') {
      return ''
    }

    return pressTime
  }

  function answer(nextValue: ApprovalValue) {
    setPressTime(readClock(locale))

    changeValue(nextValue)
  }

  function approve() {
    answer('approved')
  }

  function decline() {
    answer('declined')
  }

  return {
    words,
    riskLabel,
    value: shownValue,
    isWaiting,
    answerWords: pickAnswerWords(shownValue, words),
    shownTime: pickTime(),
    question,
    progress,
    buttonsWidth,
    rememberButtonsWidth,
    approve,
    decline,
  }
}

// The frame of the card. A screen reader hears the answer.
export function ApprovalBox({ card, style, children }: ApprovalBoxProps) {
  return (
    <View style={style}>
      {children}
      <Announcement words={card.answerWords} />
    </View>
  )
}

// Remembers how wide the buttons were, for the answer that takes their place.
export function ApprovalFooter({ card, style, children }: ApprovalFooterProps) {
  return (
    <View onLayout={card.rememberButtonsWidth} style={style}>
      {children}
    </View>
  )
}

function listChangeWords({ label, before, after }: ApprovalChange) {
  return [label, before, after]
}

function pickRiskWords(risk: ApprovalRisk, words: ApprovalCardWords): string {
  switch (risk) {
    case 'low':
      return words.lowRisk

    case 'medium':
      return words.mediumRisk

    case 'high':
      return words.highRisk
  }
}

function pickAnswerWords(value: ApprovalValue, words: ApprovalWords): string {
  switch (value) {
    case 'waiting':
      return ''

    case 'approved':
      return words.approved

    case 'declined':
      return words.declined

    case 'expired':
      return words.expired
  }
}

function readClock(locale: string | undefined): string {
  const clock = new Intl.DateTimeFormat(locale, {
    hour: 'numeric',
    minute: '2-digit',
  })

  return clock.format(new Date())
}
