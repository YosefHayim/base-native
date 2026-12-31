import { useState } from 'react'
import {
  type LayoutChangeEvent,
  Pressable,
  type StyleProp,
  View,
  type ViewStyle,
} from 'react-native'
import { useVibration } from '../design/design-provider'
import type { SomeWords } from '../design/language'
import { Announcement } from '../device/announcement'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { useWords } from '../hooks/use-words'
import { Icon, type IconName } from '../icons/icon'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import type { NumberEffect } from '../motion/moving-number'
import { Text } from '../words-and-labels/text'
import { formatClockTime } from './candle-timer-clock'
import type { createStyles } from './interval-timer'
import { IntervalTimerBar } from './interval-timer-bar'
import { IntervalTimerFace } from './interval-timer-face'
import {
  countRounds,
  findEarlierStart,
  findNextStart,
  type IntervalPlace,
  type IntervalRun,
  type IntervalStep,
  keepStepsWithTime,
  planRounds,
} from './interval-timer-plan'
import {
  englishIntervalTimerWords,
  type IntervalTimerWords,
} from './interval-timer-words'
import { useIntervalRun } from './use-interval-run'

export type IntervalTimerSize = 'sm' | 'md' | 'lg'

export type IntervalTimerLooks = ReturnType<typeof createStyles>

interface IntervalTimerRootProps extends IntervalTimerProps {
  looks: IntervalTimerLooks
}

export interface IntervalTimerProps {
  // In seconds. A step of 0 seconds is left out.
  work?: number
  rest?: number
  prepare?: number
  rounds?: number
  // A list of your own, such as one step for every exercise.
  steps?: readonly IntervalStep[]
  value?: IntervalRun
  defaultValue?: IntervalRun
  onValueChange?: (run: IntervalRun) => void
  onStepChange?: (step: IntervalStep, index: number) => void
  // For a beep in the last three seconds of a step.
  onCountdown?: (secondsLeft: number) => void
  onFinish?: () => void
  // The time now, in milliseconds.
  clock?: () => number
  size?: IntervalTimerSize
  words?: SomeWords<IntervalTimerWords>
  numberEffect?: NumberEffect
  disabled?: boolean
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export function IntervalTimerRoot({
  work = 40,
  rest = 20,
  prepare = 10,
  rounds = 8,
  steps: passedSteps,
  value,
  defaultValue,
  onValueChange,
  onStepChange,
  onCountdown,
  onFinish,
  clock = Date.now,
  size = 'md',
  words: passedWords,
  numberEffect,
  disabled = false,
  style,
  entrance,
  looks: styles,
}: IntervalTimerRootProps) {
  const vibrate = useVibration()
  const isRightToLeft = useRightToLeft()
  const words = useWords(
    'intervalTimer',
    englishIntervalTimerWords,
    passedWords,
  )
  const [width, setWidth] = useState<number | null>(null)
  const [news, setNews] = useState('')

  const plannedSteps =
    passedSteps ?? planRounds({ prepare, work, rest, rounds })
  const steps = keepStepsWithTime(plannedSteps)
  const roundCount = countRounds(steps)

  const timer = useIntervalRun({
    steps,
    value,
    defaultValue,
    onValueChange,
    clock,
    onPlaceChange: tellNewPlace,
    onSecond: tellSecond,
  })
  const { place, passedSeconds, isRunning, total } = timer
  const nextStep = place.nextStep

  function nameStep(step: IntervalStep): string {
    return step.name ?? words[step.kind]
  }

  function tellNewPlace({ step, index, isFinished }: IntervalPlace) {
    vibrate('success')

    if (isFinished) {
      setNews(words.done)
      onFinish?.()
      return
    }

    if (step != null) {
      setNews(`${nameStep(step)}, ${words.seconds(step.seconds)}`)
      onStepChange?.(step, index)
    }
  }

  function tellSecond(secondsLeft: number) {
    if (secondsLeft == SECONDS_BEFORE_NEWS && nextStep != null) {
      setNews(`${words.next}: ${nameStep(nextStep)}`)
    }

    if (secondsLeft <= COUNTDOWN_SECONDS) {
      vibrate('tick')
      onCountdown?.(secondsLeft)
    }
  }

  function describeFace() {
    if (place.step == null) {
      return { name: words.done, line: words.rounds(roundCount) }
    }

    const name = nameStep(place.step)

    if (isRunning == false && passedSeconds > 0) {
      return { name, line: words.paused }
    }

    if (place.round == 0) {
      return { name, line: words.rounds(roundCount) }
    }

    return { name, line: words.round(place.round, roundCount) }
  }

  function pickMainButton(): MainButton {
    if (place.isFinished) {
      return { iconName: 'refresh', label: words.startOver, press: startOver }
    }

    if (isRunning) {
      return { iconName: 'pause', label: words.pause, press: timer.pause }
    }

    if (passedSeconds > 0) {
      return { iconName: 'play', label: words.goOn, press: timer.start }
    }

    return { iconName: 'play', label: words.start, press: timer.start }
  }

  function startOver() {
    timer.goTo(0)
  }

  function skipBack() {
    timer.goTo(findEarlierStart(steps, passedSeconds))
  }

  function skipForward() {
    timer.goTo(findNextStart(steps, passedSeconds))
  }

  function rememberWidth(event: LayoutChangeEvent) {
    setWidth(event.nativeEvent.layout.width)
  }

  const mainButton = pickMainButton()
  const face = describeFace()
  const isNextNear = isRunning && place.secondsLeft <= SECONDS_BEFORE_NEWS
  const side = Math.min(readSide(size), width ?? readSide(size))
  let backIcon: IconName = 'previous'
  let forwardIcon: IconName = 'next'

  if (isRightToLeft) {
    backIcon = 'next'
    forwardIcon = 'previous'
  }

  return (
    <Entrance preset={entrance} style={[styles.outside, style]}>
      <View
        aria-label={words.timer}
        onLayout={rememberWidth}
        role="group"
        style={styles.column}
      >
        {/* With wet hands the whole disc is the button. Everybody else has the
            one below, so this one is not heard or reached twice. */}
        <Pressable
          aria-hidden={true}
          disabled={disabled}
          focusable={false}
          onPress={mainButton.press}
          style={[styles.face, disabled && styles.faded]}
          tabIndex={-1}
        >
          <IntervalTimerFace
            isRunning={isRunning}
            line={face.line}
            looks={styles}
            name={face.name}
            numberEffect={numberEffect}
            place={place}
            side={side}
            total={total}
          />
        </Pressable>

        <View style={styles.whole}>
          <View style={styles.timerWords}>
            {nextStep != null && (
              <Text
                numberOfLines={1}
                style={[styles.next, isNextNear && styles.nearNext]}
              >
                {`${words.next}: ${nameStep(nextStep)}, ${formatClockTime(nextStep.seconds)}`}
              </Text>
            )}
            {nextStep == null && place.isFinished == false && (
              <Text style={styles.next}>{words.lastOne}</Text>
            )}
            {place.isFinished == false && (
              <Text style={styles.left}>
                {words.timeLeft(formatClockTime(total - passedSeconds))}
              </Text>
            )}
          </View>

          <IntervalTimerBar looks={styles} place={place} steps={steps} />
        </View>

        <View style={styles.buttons}>
          <RoundButton
            looks={styles}
            disabled={disabled || passedSeconds == 0}
            iconName={backIcon}
            label={words.skipBack}
            onPress={skipBack}
          />
          <RoundButton
            looks={styles}
            disabled={disabled}
            iconName={mainButton.iconName}
            isMain
            label={mainButton.label}
            onPress={mainButton.press}
          />
          <RoundButton
            looks={styles}
            disabled={disabled || place.isFinished}
            iconName={forwardIcon}
            label={words.skipForward}
            onPress={skipForward}
          />
        </View>

        <Announcement words={news} />
      </View>
    </Entrance>
  )
}

interface MainButton {
  iconName: IconName
  label: string
  press: () => void
}

interface RoundButtonProps {
  iconName: IconName
  label: string
  isMain?: boolean
  disabled: boolean
  onPress: () => void
  looks: IntervalTimerLooks
}

function RoundButton({
  iconName,
  label,
  isMain = false,
  disabled,
  onPress,
  looks: styles,
}: RoundButtonProps) {
  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      aria-disabled={disabled}
      disabled={disabled}
      onPress={onPress}
      style={function pickStyle({ pressed }) {
        return [
          styles.button,
          isMain && styles.mainButton,
          pressed && styles.pressed,
          disabled && styles.faded,
        ]
      }}
    >
      {isMain && (
        <View style={iconName == 'play' && styles.playSign}>
          <Icon
            color={styles.mainSign.color}
            height={30}
            name={iconName}
            width={30}
          />
        </View>
      )}
      {isMain == false && <Icon height={24} name={iconName} width={24} />}
    </Pressable>
  )
}

const COUNTDOWN_SECONDS = 3
const SECONDS_BEFORE_NEWS = 5

function readSide(size: IntervalTimerSize): number {
  switch (size) {
    case 'sm':
      return 200

    case 'md':
      return 272

    case 'lg':
      return 336
  }
}
