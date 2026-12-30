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
import { useLocale } from '../design/locale'
import { scrollsUpAndDown } from '../device/web-touches'
import { useGlidingMinute } from '../hooks/use-gliding-minute'
import { useMinuteSlider } from '../hooks/use-minute-slider'
import { useOwnValue } from '../hooks/use-own-value'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { useWords } from '../hooks/use-words'
import {
  keepInDay,
  measureSunHeight,
  writeTime,
} from '../maps-and-places/sun-path-day'
import { pickSkyLight } from '../maps-and-places/sun-path-light'
import { Text } from '../words-and-labels/text'
import {
  findNextTurn,
  listStretches,
  listTurns,
  readTideHeight,
  readTideMovement,
  readTideScale,
  type TideReading,
  type TideTurn,
} from './tide-chart-heights'
import { DAY_MARGIN, STAFF_ROOM, TideScene } from './tide-chart-scene'

export type { TideReading, TideTurnKind } from './tide-chart-heights'
export type TideChartSize = 'sm' | 'md' | 'lg'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    tideChart: TideChartWords
  }
}

export interface TideChartWords {
  tideOfDay: string
  highTide: string
  lowTide: string
  rising: string
  falling: string
  steady: string
  risingUntil: (time: string) => string
  fallingUntil: (time: string) => string
  noHeight: string
  noTides: string
}

const englishWords = {
  highTide: 'High tide',
  lowTide: 'Low tide',
  rising: 'Rising',
  falling: 'Falling',
  steady: 'Steady',
  risingUntil(time: string) {
    return `Rising until ${time}`
  },
  fallingUntil(time: string) {
    return `Falling until ${time}`
  },
  noHeight: 'No reading for this time',
  noTides: 'No tide times for this day',
  // Only heard, with a screen reader.
  tideOfDay: 'Tide of the day',
}

interface TideChartProps {
  readings: readonly TideReading[]
  value?: number
  defaultValue?: number
  onValueChange?: (minute: number) => void
  sunrise?: number
  sunset?: number
  longestGap?: number
  step?: number
  size?: TideChartSize
  label?: string
  words?: Partial<TideChartWords>
  formatTime?: (minute: number) => string
  formatHeight?: (height: number) => string
  style?: StyleProp<ViewStyle>
}

interface TurnButtonProps {
  turn: TideTurn
  isChosen: boolean
  name: string
  time: string
  height: string
  onChoose: (minute: number) => void
}

export function TideChart({
  readings,
  value,
  defaultValue = 720,
  onValueChange,
  sunrise,
  sunset,
  longestGap = SEVEN_HOURS,
  step = 10,
  size = 'md',
  label,
  words: passedWords,
  formatTime = writeTime,
  formatHeight: passedFormatHeight,
  style,
}: TideChartProps) {
  const styles = useStyles(createStyles)
  const vibrate = useVibration()
  const locale = useLocale()
  const isRightToLeft = useRightToLeft()
  const words = useWords('tideChart', englishWords, {
    ...passedWords,
    tideOfDay: label ?? passedWords?.tideOfDay,
  })
  const [currentMinute, setCurrentMinute] = useOwnValue(
    value,
    defaultValue,
    onValueChange,
  )
  const [width, setWidth] = useState(FIRST_WIDTH)

  const stretches = listStretches(readings, longestGap)
  const turns = listTurns(stretches)
  const scale = readTideScale(stretches)
  const hasTides = stretches.length > 0

  const minute = keepInDay(currentMinute)
  const height = readTideHeight(minute, stretches)
  const formatHeight = passedFormatHeight ?? writeMeters
  const statusWords = describeStatus()

  const { isDragging, sliderSettings, frameTouches } = useMinuteSlider({
    minute,
    step,
    width,
    isRightToLeft,
    endRoom: STAFF_ROOM,
    label: words.tideOfDay,
    spokenMoment: describeMoment(),
    onMinuteChange: changeMinute,
  })
  const shownMinute = useGlidingMinute(minute, isDragging)
  const sceneSize = SCENE_SIZES[size]

  function writeMeters(meters: number) {
    const writtenMeters = meters.toLocaleString(locale, {
      numberingSystem: 'latn',
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    })

    return `${writtenMeters} m`
  }

  function writeMark(mark: number) {
    return mark.toLocaleString(locale, {
      numberingSystem: 'latn',
      useGrouping: false,
    })
  }

  function describeStatus() {
    const turnNow = turns.find(function isNow(turn) {
      return turn.minute == minute
    })
    const nextTurn = findNextTurn(minute, stretches)

    if (turnNow != null) {
      return nameTurn(turnNow)
    }

    switch (readTideMovement(minute, stretches)) {
      case 'rising':
        if (nextTurn == null) {
          return words.rising
        }

        return words.risingUntil(formatTime(nextTurn.minute))

      case 'falling':
        if (nextTurn == null) {
          return words.falling
        }

        return words.fallingUntil(formatTime(nextTurn.minute))

      case 'still':
        return words.steady

      default:
        return words.noHeight
    }
  }

  function describeMoment() {
    if (height == null) {
      return `${formatTime(minute)}, ${statusWords}`
    }

    return `${formatTime(minute)}, ${formatHeight(height)}, ${statusWords}`
  }

  function nameTurn({ kind }: TideTurn) {
    if (kind == 'high') {
      return words.highTide
    }

    return words.lowTide
  }

  function changeMinute(nextMinute: number) {
    if (nextMinute == minute) {
      return
    }

    const passedTurn = turns.some(function isPassed(turn) {
      const earlier = Math.min(minute, nextMinute)
      const later = Math.max(minute, nextMinute)

      return (
        turn.minute != minute && turn.minute >= earlier && turn.minute <= later
      )
    })

    // At high and low tide the water holds still for a moment.
    if (passedTurn) {
      vibrate('tick')
    }

    setCurrentMinute(nextMinute)
  }

  function rememberWidth(event: LayoutChangeEvent) {
    setWidth(event.nativeEvent.layout.width)
  }

  if (hasTides == false) {
    return (
      <View style={[styles.root, style]}>
        <View style={[styles.nothing, { height: sceneSize.height }]}>
          <Text style={styles.nothingWords}>{words.noTides}</Text>
        </View>
        <View style={styles.moment}>
          <Text style={styles.height}>–</Text>
        </View>
      </View>
    )
  }

  return (
    <View style={[styles.root, style]} {...frameTouches}>
      <View
        accessible
        onLayout={rememberWidth}
        style={[styles.sky, { height: sceneSize.height }]}
        {...sliderSettings}
      >
        <TideScene
          isMirrored={isRightToLeft}
          minute={shownMinute}
          scale={scale}
          size={sceneSize}
          stretches={stretches}
          sunrise={sunrise}
          sunset={sunset}
          turns={turns}
          writeMark={writeMark}
        />

        <View style={styles.times}>
          <View
            style={[
              styles.time,
              {
                start: `${(shownMinute / MINUTES_IN_DAY) * 100}%`,
                marginStart: placeTimeMargin(shownMinute),
              },
            ]}
          >
            <Text
              numberOfLines={1}
              style={[
                styles.timeWords,
                { color: pickInk(shownMinute, sunrise, sunset) },
              ]}
            >
              {formatTime(keepInDay(shownMinute))}
            </Text>
          </View>
        </View>
      </View>

      <View aria-hidden style={styles.moment}>
        <Text style={styles.height}>
          {height == null && '–'}
          {height != null && formatHeight(height)}
        </Text>
        <Text style={styles.status}>{statusWords}</Text>
      </View>

      {turns.length > 0 && (
        <View style={styles.turns}>
          {turns.map(function drawTurn(turn) {
            return (
              <TurnButton
                height={formatHeight(turn.height)}
                isChosen={turn.minute == minute}
                key={turn.minute}
                name={nameTurn(turn)}
                onChoose={changeMinute}
                time={formatTime(turn.minute)}
                turn={turn}
              />
            )
          })}
        </View>
      )}
    </View>
  )
}

function TurnButton({
  turn,
  isChosen,
  name,
  time,
  height,
  onChoose,
}: TurnButtonProps) {
  const styles = useStyles(createStyles)

  function handlePress() {
    onChoose(turn.minute)
  }

  return (
    <Pressable
      accessibilityLabel={`${name}, ${time}, ${height}`}
      accessibilityRole="button"
      aria-pressed={isChosen}
      onPress={handlePress}
      style={[styles.turn, isChosen && styles.chosenTurn]}
    >
      <Text style={styles.turnName}>{name}</Text>
      <Text style={styles.turnTime}>{time}</Text>
      <Text style={styles.turnName}>{height}</Text>
    </Pressable>
  )
}

const SEVEN_HOURS = 420
const MINUTES_IN_DAY = 1440
const TIME_WIDTH = 72
const HIGH_SUN = 0.6

// Only a finger needs the width, and it comes long after the first picture.
const FIRST_WIDTH = 320

const SCENE_SIZES = {
  sm: { height: 160, highLine: 62, lowLine: 142 },
  md: { height: 220, highLine: 70, lowLine: 198 },
  lg: { height: 290, highLine: 80, lowLine: 262 },
}

function pickInk(
  minute: number,
  sunrise: number | undefined,
  sunset: number | undefined,
) {
  if (sunrise == null || sunset == null) {
    return pickSkyLight(HIGH_SUN).ink
  }

  return pickSkyLight(measureSunHeight(minute, { sunrise, sunset })).ink
}

// The time stands over the buoy, and at both ends of the day it stays inside.
function placeTimeMargin(minute: number): number {
  const dayShare = minute / MINUTES_IN_DAY
  const roomForHalf = TIME_WIDTH / 2 - DAY_MARGIN + 4
  const nearEdge = Math.max(0, 1 - dayShare * 6)
  const nearEnd = Math.max(0, 1 - (1 - dayShare) * 6)

  return -TIME_WIDTH / 2 + roomForHalf * (nearEdge - nearEnd)
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    root: {
      width: '100%',
      gap: 12,
    },
    sky: {
      width: '100%',
      overflow: 'hidden',
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      cursor: 'pointer',
      ...scrollsUpAndDown,
      userSelect: 'none',
    },
    nothing: {
      alignItems: 'center',
      justifyContent: 'center',
      padding: 24,
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      backgroundColor: design.secondary,
    },
    nothingWords: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      textAlign: 'center',
    },
    times: {
      position: 'absolute',
      top: 12,
      start: DAY_MARGIN,
      end: DAY_MARGIN + STAFF_ROOM,
      pointerEvents: 'none',
    },
    time: {
      position: 'absolute',
      width: TIME_WIDTH,
      alignItems: 'center',
    },
    timeWords: {
      fontSize: 13,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
      lineHeight: 18,
    },
    moment: {
      minHeight: 56,
    },
    height: {
      color: design.foreground,
      fontSize: 28,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
      letterSpacing: -0.6,
      lineHeight: 34,
    },
    status: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      lineHeight: 20,
    },
    turns: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 6,
    },
    turn: {
      flexGrow: 1,
      flexBasis: 62,
      minHeight: 44,
      gap: 1,
      paddingVertical: 8,
      paddingHorizontal: 6,
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
    },
    chosenTurn: {
      borderColor: design.chosenControl,
    },
    turnName: {
      color: design.mutedForeground,
      fontSize: 12,
      fontVariant: ['tabular-nums'],
      lineHeight: 16,
    },
    turnTime: {
      color: design.foreground,
      fontSize: 14,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
      letterSpacing: -0.4,
      lineHeight: 19,
    },
  })

  return styles
}

prepareStyles(createStyles)
