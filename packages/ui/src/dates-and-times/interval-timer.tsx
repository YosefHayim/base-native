import { useState } from 'react'
import {
  type LayoutChangeEvent,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import {
  prepareStyles,
  useStyles,
  useVibration,
} from '../design/design-provider'
import type { SomeWords } from '../design/language'
import { Announcement } from '../device/announcement'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { useWords } from '../hooks/use-words'
import { Icon, type IconName } from '../icons/icon'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import type { NumberEffect } from '../motion/moving-number'
import { Text } from '../words-and-labels/text'
import { formatClockTime } from './candle-timer-clock'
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

export type {
  IntervalKind,
  IntervalRun,
  IntervalStep,
} from './interval-timer-plan'
export { listIntervalStarts, planRounds } from './interval-timer-plan'

export type IntervalTimerSize = 'sm' | 'md' | 'lg'

interface IntervalTimerProps {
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

export function IntervalTimer({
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
}: IntervalTimerProps) {
  const styles = useStyles(createStyles)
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
            name={face.name}
            numberEffect={numberEffect}
            place={place}
            side={side}
            total={total}
          />
        </Pressable>

        <View style={styles.whole}>
          <View style={styles.words}>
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

          <IntervalTimerBar place={place} steps={steps} />
        </View>

        <View style={styles.buttons}>
          <RoundButton
            disabled={disabled || passedSeconds == 0}
            iconName={backIcon}
            label={words.skipBack}
            onPress={skipBack}
          />
          <RoundButton
            disabled={disabled}
            iconName={mainButton.iconName}
            isMain
            label={mainButton.label}
            onPress={mainButton.press}
          />
          <RoundButton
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
}

function RoundButton({
  iconName,
  label,
  isMain = false,
  disabled,
  onPress,
}: RoundButtonProps) {
  const styles = useStyles(createStyles)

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
            color="primaryForeground"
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
const MAIN_SIDE = 72
const BUTTON_SIDE = 52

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

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    outside: {
      width: '100%',
    },
    column: {
      width: '100%',
      alignItems: 'center',
      gap: 24,
    },
    face: {
      borderRadius: 999,
    },
    whole: {
      width: '100%',
      gap: 10,
    },
    // Empty at the end, and still as high, so the bar below stays in place.
    words: {
      minHeight: 20,
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
      columnGap: 12,
    },
    next: {
      flexShrink: 1,
      color: design.mutedForeground,
      fontSize: 14,
      lineHeight: 20,
      fontWeight: '500',
      fontVariant: ['tabular-nums'],
    },
    nearNext: {
      color: design.foreground,
    },
    left: {
      marginStart: 'auto',
      color: design.mutedForeground,
      fontSize: 14,
      lineHeight: 20,
      fontVariant: ['tabular-nums'],
    },
    buttons: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 20,
    },
    button: {
      width: BUTTON_SIDE,
      height: BUTTON_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: BUTTON_SIDE / 2,
      backgroundColor: design.secondary,
    },
    mainButton: {
      width: MAIN_SIDE,
      height: MAIN_SIDE,
      borderRadius: MAIN_SIDE / 2,
      backgroundColor: design.primary,
    },
    // A triangle looks centered a little beside its middle.
    playSign: {
      marginLeft: 3,
    },
    pressed: {
      opacity: 0.8,
      transform: [{ scale: 0.97 }],
    },
    faded: {
      opacity: design.disabledOpacity,
    },
  })

  return styles
}

prepareStyles(createStyles)
