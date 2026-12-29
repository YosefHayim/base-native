import { useEffect, useRef, useState } from 'react'
import {
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useLooks } from '../design/design-provider'
import { Text } from '../design/text'
import { Announcement } from '../device/announcement'
import { useWords } from '../hooks/use-words'
import {
  type CandleMark,
  describeMinutesLeft,
  findReachedMark,
  formatClockTime,
  listQuarterMarks,
  measureShareLeft,
  useSecondsLeft,
} from './candle-timer-clock'
import {
  type CandleVariant,
  STAGE_HEIGHT,
  STAGE_WIDTH,
} from './candle-timer-drawing'
import { CandleMarkLabels } from './candle-timer-mark-labels'
import { CandlePicture } from './candle-timer-picture'
import { englishCandleTimerWords } from './candle-timer-words'

export type { CandleMark, CandleVariant }
export type CandleSize = 'sm' | 'md' | 'lg'

interface CandleTimerProps {
  seconds: number
  secondsLeft?: number
  defaultSecondsLeft?: number
  onSecondsLeftChange?: (secondsLeft: number) => void
  running?: boolean
  defaultRunning?: boolean
  onRunningChange?: (isRunning: boolean) => void
  onFinish?: () => void
  marks?: readonly CandleMark[]
  label?: string
  lightLabel?: string
  blowOutLabel?: string
  finishedLabel?: string
  formatTime?: (secondsLeft: number) => string
  describeTimeLeft?: (secondsLeft: number) => string
  showTime?: boolean
  variant?: CandleVariant
  size?: CandleSize
  disabled?: boolean
  style?: StyleProp<ViewStyle>
}

interface BurnedDownCandle {
  isBurning: boolean
  isBurnedDown: boolean
  onBurnedDown: () => void
}

export function CandleTimer({
  seconds,
  secondsLeft,
  defaultSecondsLeft,
  onSecondsLeftChange,
  running,
  defaultRunning = false,
  onRunningChange,
  onFinish,
  marks = listQuarterMarks(seconds),
  label,
  lightLabel,
  blowOutLabel,
  finishedLabel,
  formatTime = formatClockTime,
  describeTimeLeft,
  showTime: isTimeShown = true,
  variant = 'ivory',
  size = 'md',
  disabled: isDisabled = false,
  style,
}: CandleTimerProps) {
  const looks = useLooks(describeLooks)
  const words = useWords('candleTimer', englishCandleTimerWords, {
    timerName: label,
    light: lightLabel,
    blowOut: blowOutLabel,
    burnedDown: finishedLabel,
  })
  const [isPressed, setIsPressed] = useState(false)
  const [isLitByPress, setIsLitByPress] = useState(defaultRunning)
  const isRunning = running ?? isLitByPress

  const shownSeconds = useSecondsLeft({
    seconds,
    secondsLeft,
    defaultSecondsLeft,
    isRunning,
    onSecondsLeftChange,
  })

  const isBurnedDown = shownSeconds == 0
  const isBurning = isRunning && isBurnedDown == false
  const shareLeft = measureShareLeft(shownSeconds, seconds)
  const scale = pickScale(size)

  const stageSize = {
    width: STAGE_WIDTH * scale,
    height: STAGE_HEIGHT * scale,
  }

  const markShares = marks.map(function findMarkShare(mark) {
    return measureShareLeft(mark.secondsLeft, seconds)
  })

  useFinish({ isBurning, isBurnedDown, onBurnedDown: finish })

  function changeRunning(isNowRunning: boolean) {
    setIsLitByPress(isNowRunning)
    onRunningChange?.(isNowRunning)
  }

  function finish() {
    changeRunning(false)
    onFinish?.()
  }

  function handlePress() {
    changeRunning(isBurning == false)
  }

  function startPress() {
    setIsPressed(true)
  }

  function endPress() {
    setIsPressed(false)
  }

  function sayTimeLeft(secondsToSay: number): string {
    if (describeTimeLeft != null) {
      return describeTimeLeft(secondsToSay)
    }

    return describeMinutesLeft(secondsToSay, words)
  }

  function pickSpokenWords(): string {
    if (isBurnedDown) {
      return `${words.timerName}. ${words.burnedDown}`
    }

    const timeLeft = sayTimeLeft(shownSeconds)

    if (isBurning) {
      return `${words.timerName}. ${timeLeft}. ${words.blowOut}`
    }

    return `${words.timerName}. ${timeLeft}. ${words.light}`
  }

  function pickNews(): string {
    if (isBurnedDown) {
      return words.burnedDown
    }

    const reachedMark = findReachedMark(marks, shownSeconds)

    if (isBurning == false || reachedMark == null) {
      return ''
    }

    return reachedMark.label ?? sayTimeLeft(reachedMark.secondsLeft)
  }

  return (
    <View style={[looks.frame, isDisabled && looks.disabled, style]}>
      <CandleMarkLabels
        counterweight
        marks={marks}
        scale={scale}
        seconds={seconds}
        shareLeft={shareLeft}
      />

      <View style={looks.column}>
        <Pressable
          accessibilityLabel={pickSpokenWords()}
          accessibilityRole="button"
          disabled={isDisabled || isBurnedDown}
          onPress={handlePress}
          onPressIn={startPress}
          onPressOut={endPress}
          style={[looks.stage, stageSize]}
        >
          <CandlePicture
            isBurnedDown={isBurnedDown}
            isBurning={isBurning}
            isPressed={isPressed}
            markShares={markShares}
            scale={scale}
            shareLeft={shareLeft}
            variant={variant}
          />
        </Pressable>

        {isTimeShown && (
          <Text
            aria-hidden
            style={[
              looks.time,
              pickTimeSize(size, looks),
              isBurning == false && looks.timeResting,
            ]}
          >
            {formatTime(Math.ceil(shownSeconds))}
          </Text>
        )}
      </View>

      <CandleMarkLabels
        marks={marks}
        scale={scale}
        seconds={seconds}
        shareLeft={shareLeft}
      />

      <Announcement words={pickNews()} />
    </View>
  )
}

// Once for each candle: only one that was seen burning can burn down.
function useFinish({
  isBurning,
  isBurnedDown,
  onBurnedDown,
}: BurnedDownCandle) {
  const hasBurned = useRef(false)
  const latestOnBurnedDown = useRef(onBurnedDown)

  useEffect(function rememberOnBurnedDown() {
    latestOnBurnedDown.current = onBurnedDown
  })

  useEffect(
    function watchTheEnd() {
      if (isBurnedDown == false) {
        hasBurned.current = isBurning
        return
      }

      if (hasBurned.current) {
        hasBurned.current = false
        latestOnBurnedDown.current()
      }
    },
    [isBurnedDown, isBurning],
  )
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    frame: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignSelf: 'center',
      maxWidth: '100%',
    },
    column: {
      alignItems: 'center',
      flexShrink: 0,
    },
    stage: {
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    time: {
      marginTop: 6,
      color: design.foreground,
      fontWeight: '500',
      fontVariant: ['tabular-nums'],
    },
    timeSmall: {
      fontSize: 15,
      lineHeight: 20,
    },
    timeMedium: {
      fontSize: 22,
      lineHeight: 28,
      letterSpacing: -0.3,
    },
    timeLarge: {
      fontSize: 30,
      lineHeight: 38,
      letterSpacing: -0.6,
    },
    timeResting: {
      color: design.mutedForeground,
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

function pickTimeSize(size: CandleSize, looks: Looks) {
  switch (size) {
    case 'sm':
      return looks.timeSmall

    case 'md':
      return looks.timeMedium

    case 'lg':
      return looks.timeLarge
  }
}

function pickScale(size: CandleSize): number {
  switch (size) {
    case 'sm':
      return 0.6

    case 'md':
      return 0.86

    case 'lg':
      return 1.15
  }
}

prepareLooks(describeLooks)
