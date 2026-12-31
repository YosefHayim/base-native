import { type ReactNode, useState } from 'react'
import {
  type LayoutChangeEvent,
  Pressable,
  type StyleProp,
  View,
  type ViewStyle,
} from 'react-native'
import { MINUTES_IN_DAY } from '../dates-and-times/time-units'
import { useLocale } from '../design/locale'
import { useVibration } from '../design/touchmade'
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
import {
  DAY_MARGIN,
  STAFF_ROOM,
  TideScene,
  type TideSceneSize,
} from './tide-chart-scene'
import { englishWords, type TideChartWords } from './tide-chart-words'

export type TideChartSize = 'sm' | 'md' | 'lg'

export interface TideChartProps {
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

const SEVEN_HOURS = 420
const HIGH_SUN = 0.6
// Only a finger needs the width, and it comes long after the first picture.
const FIRST_WIDTH = 320

export function useTideChart(settings: TideChartProps) {
  const {
    readings,
    value,
    defaultValue = 720,
    onValueChange,
    longestGap = SEVEN_HOURS,
    step = 10,
    label,
    formatTime = writeTime,
    formatHeight: passedFormatHeight,
  } = settings
  const vibrate = useVibration()
  const locale = useLocale()
  const isRightToLeft = useRightToLeft()
  const words = useWords('tideChart', englishWords, {
    ...settings.words,
    tideOfDay: label ?? settings.words?.tideOfDay,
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

  let writtenHeight = '–'

  if (height != null) {
    writtenHeight = formatHeight(height)
  }

  return {
    words,
    hasTides: stretches.length > 0,
    stretches,
    turns,
    scale,
    minute,
    shownMinute,
    writtenHeight,
    statusWords,
    isRightToLeft,
    sliderSettings,
    frameTouches,
    rememberWidth,
    formatTime,
    formatHeight,
    writeMark,
    nameTurn,
    changeMinute,
  }
}

export type TideChartState = ReturnType<typeof useTideChart>

// The sky and the water. A finger slides across it through the day.
export function TideSky({
  tide,
  sceneSize,
  sunrise,
  sunset,
  style,
  children,
}: {
  tide: TideChartState
  sceneSize: TideSceneSize
  sunrise: number | undefined
  sunset: number | undefined
  style: StyleProp<ViewStyle>
  children: ReactNode
}) {
  return (
    <View
      accessible
      onLayout={tide.rememberWidth}
      style={[style, { height: sceneSize.height }]}
      {...tide.sliderSettings}
    >
      <TideScene
        isMirrored={tide.isRightToLeft}
        minute={tide.shownMinute}
        scale={tide.scale}
        size={sceneSize}
        stretches={tide.stretches}
        sunrise={sunrise}
        sunset={sunset}
        turns={tide.turns}
        writeMark={tide.writeMark}
      />
      {children}
    </View>
  )
}

export function TurnPress({
  tide,
  turn,
  style,
  children,
}: {
  tide: TideChartState
  turn: TideTurn
  style: StyleProp<ViewStyle>
  children: ReactNode
}) {
  const name = tide.nameTurn(turn)
  const time = tide.formatTime(turn.minute)
  const height = tide.formatHeight(turn.height)

  return (
    <Pressable
      accessibilityLabel={`${name}, ${time}, ${height}`}
      accessibilityRole="button"
      aria-pressed={turn.minute == tide.minute}
      onPress={function chooseTurn() {
        tide.changeMinute(turn.minute)
      }}
      style={style}
    >
      {children}
    </Pressable>
  )
}

// The time stands over the buoy, and at both ends of the day it stays inside.
export function placeTime(tide: TideChartState, timeWidth: number): ViewStyle {
  const dayShare = tide.shownMinute / MINUTES_IN_DAY
  const roomForHalf = timeWidth / 2 - DAY_MARGIN + 4
  const nearEdge = Math.max(0, 1 - dayShare * 6)
  const nearEnd = Math.max(0, 1 - (1 - dayShare) * 6)

  return {
    start: `${dayShare * 100}%`,
    marginStart: -timeWidth / 2 + roomForHalf * (nearEdge - nearEnd),
  }
}

// The colour of words on the sky follows the light of that hour.
export function pickSkyInk(
  tide: TideChartState,
  sunrise: number | undefined,
  sunset: number | undefined,
) {
  if (sunrise == null || sunset == null) {
    return pickSkyLight(HIGH_SUN).ink
  }

  const sunHeight = measureSunHeight(tide.shownMinute, { sunrise, sunset })

  return pickSkyLight(sunHeight).ink
}

export function writeShownTime(tide: TideChartState) {
  return tide.formatTime(keepInDay(tide.shownMinute))
}
