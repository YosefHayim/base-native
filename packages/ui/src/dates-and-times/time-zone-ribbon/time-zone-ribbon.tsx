import { useEffect, useRef, useState } from 'react'
import {
  type AccessibilityActionEvent,
  Animated,
  type GestureResponderEvent,
  type KeyDownEvent,
  type LayoutChangeEvent,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Direction } from '../../design/direction'
import type { SomeWords } from '../../design/language'
import { type Design, prepareStyles, useStyles } from '../../design/touchmade'
import { ADJUST_ACTIONS } from '../../device/adjust-actions'
import { BackSwipeHold } from '../../device/back-swipe-hold'
import { canUseNativeDriver } from '../../device/native-driver'
import { scrollsUpAndDown } from '../../device/web-touches'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { useOwnValue } from '../../hooks/use-own-value'
import { useReducedMotion } from '../../hooks/use-reduced-motion'
import { useRightToLeft } from '../../hooks/use-right-to-left'
import { useSidewaysDrag } from '../../hooks/use-sideways-drag'
import { useWords } from '../../hooks/use-words'
import { Text } from '../../words-and-labels/text/text'
import { MINUTES_IN_DAY } from '../time-units'
import { RIBBON_HEIGHT, RibbonDay } from './day'
import {
  dragRibbon,
  type HourCycle,
  isCityAtWork,
  listSharedHours,
  readCityMoment,
  readFirstMidnight,
  readKeyedValue,
  readLastStep,
  readThrownMinutes,
  resistPastTheEnds,
  snapToStep,
  type TimeZoneCity,
  writeTime,
} from './hours'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    timeZoneRibbon: TimeZoneRibbonWords
  }
}

interface TimeZoneRibbonWords {
  everyoneAtWork: string
  dayBefore: string
  nextDay: string
  morning: string
  afternoon: string
  time: string
}

const englishWords = {
  everyoneAtWork: 'Everyone is at work',
  dayBefore: 'Day before',
  nextDay: 'Next day',
  morning: 'AM',
  afternoon: 'PM',
  // Only heard, with a screen reader.
  time: 'Time',
}

interface TimeZoneRibbonProps {
  cities: readonly TimeZoneCity[]
  value?: number
  defaultValue?: number
  onValueChange?: (minutesAfterMidnight: number) => void
  step?: number
  hourCycle?: HourCycle
  label?: string
  words?: SomeWords<TimeZoneRibbonWords>
  disabled?: boolean
  style?: StyleProp<ViewStyle>
}

interface RibbonDrag {
  startX: number
  startMinutes: number
  latestMinutes: number
  latestTime: number
  minutesPerMillisecond: number
  hasMoved: boolean
}

interface ShownCity {
  city: TimeZoneCity
  time: string
  dayLabel: string
  isAtWork: boolean
}

type RibbonSlide = Animated.AnimatedInterpolation<number>

interface CityRowProps extends ShownCity {
  homeCity: TimeZoneCity
  dayWidth: number
  slide: RibbonSlide
  hourCycle: HourCycle
  value: number
}

interface SharedBandsProps {
  cities: readonly TimeZoneCity[]
  dayWidth: number
  slide: RibbonSlide
}

export function TimeZoneRibbon({
  cities,
  value: passedValue,
  defaultValue = 12 * 60,
  onValueChange,
  step = 30,
  hourCycle = 'h23',
  label,
  words: passedWords,
  disabled = false,
  style,
}: TimeZoneRibbonProps) {
  const styles = useStyles(createStyles)
  const words = useWords('timeZoneRibbon', englishWords, {
    ...passedWords,
    time: label ?? passedWords?.time,
  })
  const direction = useReadingDirection()
  const isMotionReduced = useReducedMotion()

  const [value, setValue] = useOwnValue(
    passedValue,
    defaultValue,
    onValueChange,
  )
  const [isDragging, setIsDragging] = useState(false)
  const [width, setWidth] = useState(0)

  const latestValue = useRef(value)
  const drag = useRef<RibbonDrag | null>(null)
  const minutesAtLine = useAnimatedValue(value)

  const dayWidth = Math.max(width, SHORTEST_DAY)
  const slide = minutesAtLine.interpolate({
    inputRange: [0, MINUTES_IN_DAY],
    outputRange: [0, pickSlideOfOneDay(dayWidth, direction)],
  })

  useEffect(
    function glideToValue() {
      latestValue.current = value

      if (isDragging) {
        return
      }

      if (isMotionReduced) {
        minutesAtLine.setValue(value)
        return
      }

      const gliding = Animated.spring(minutesAtLine, {
        toValue: value,
        stiffness: 210,
        damping: 27,
        mass: 1,
        useNativeDriver: canUseNativeDriver(),
      })

      gliding.start()
    },
    [value, isDragging, isMotionReduced, minutesAtLine],
  )

  function changeValue(nextValue: number) {
    if (disabled || nextValue == latestValue.current) {
      return
    }

    latestValue.current = nextValue
    setValue(nextValue)
  }

  function canDrag() {
    return disabled == false
  }

  function startDrag(event: GestureResponderEvent) {
    const { pageX, timestamp } = event.nativeEvent

    const nextDrag = {
      startX: pageX,
      startMinutes: value,
      latestMinutes: value,
      latestTime: timestamp,
      minutesPerMillisecond: 0,
      hasMoved: false,
    }

    drag.current = nextDrag
    setIsDragging(true)

    // A finger can catch the ribbon while it is still gliding.
    minutesAtLine.stopAnimation(function startWhereItStands(stoppedMinutes) {
      nextDrag.startMinutes = stoppedMinutes
      nextDrag.latestMinutes = stoppedMinutes
    })
  }

  function followDrag(event: GestureResponderEvent) {
    const { pageX, timestamp } = event.nativeEvent
    const currentDrag = drag.current

    if (currentDrag == null) {
      return
    }

    const movedX = pageX - currentDrag.startX

    if (Math.abs(movedX) >= SHORTEST_DRAG) {
      currentDrag.hasMoved = true
    }

    if (currentDrag.hasMoved == false) {
      return
    }

    const nextMinutes = dragRibbon({
      startMinutes: currentDrag.startMinutes,
      movedX,
      dayWidth,
      direction,
    })
    const passedMilliseconds = Math.max(timestamp - currentDrag.latestTime, 1)

    currentDrag.minutesPerMillisecond =
      (nextMinutes - currentDrag.latestMinutes) / passedMilliseconds
    currentDrag.latestMinutes = nextMinutes
    currentDrag.latestTime = timestamp

    minutesAtLine.setValue(resistPastTheEnds(nextMinutes, step))
    changeValue(snapToStep(nextMinutes, step))
  }

  function finishDrag(event: GestureResponderEvent) {
    const finishedDrag = drag.current

    if (finishedDrag == null) {
      return
    }

    stopDrag()

    if (finishedDrag.hasMoved == false) {
      bringToLine(event, finishedDrag.startMinutes)
      return
    }

    const restMilliseconds =
      event.nativeEvent.timestamp - finishedDrag.latestTime

    if (restMilliseconds > LONGEST_REST_IN_A_THROW) {
      return
    }

    const thrownMinutes = readThrownMinutes(
      finishedDrag.latestMinutes,
      finishedDrag.minutesPerMillisecond,
    )

    changeValue(snapToStep(thrownMinutes, step))
  }

  function bringToLine(event: GestureResponderEvent, minutes: number) {
    if (width == 0) {
      return
    }

    const tappedMinutes = dragRibbon({
      startMinutes: minutes,
      movedX: width / 2 - event.nativeEvent.locationX,
      dayWidth,
      direction,
    })

    changeValue(snapToStep(tappedMinutes, step))
  }

  function stopDrag() {
    drag.current = null
    setIsDragging(false)
  }

  const { pictureTouches, frameTouches } = useSidewaysDrag({
    canStart: canDrag,
    onStart: startDrag,
    onMove: followDrag,
    onEnd: finishDrag,
    onLose: stopDrag,
  })

  function handleKeyDown(event: KeyDownEvent) {
    const nextValue = readKeyedValue({
      key: event.nativeEvent.key,
      value: latestValue.current,
      step,
      direction,
    })

    if (nextValue == null) {
      return
    }

    event.preventDefault()
    changeValue(nextValue)
  }

  function handleAccessibilityAction(event: AccessibilityActionEvent) {
    switch (event.nativeEvent.actionName) {
      case 'increment':
        changeValue(snapToStep(value + step, step))
        return

      case 'decrement':
        changeValue(snapToStep(value - step, step))
    }
  }

  function rememberWidth(event: LayoutChangeEvent) {
    setWidth(event.nativeEvent.layout.width)
  }

  function pickDayLabel(dayShift: number) {
    if (dayShift < 0) {
      return words.dayBefore
    }

    if (dayShift > 0) {
      return words.nextDay
    }

    return ''
  }

  const [homeCity] = cities

  if (homeCity == null) {
    return null
  }

  const shownCities = cities.map(function showCity(city): ShownCity {
    const moment = { city, homeCity, value }
    const { minutes, dayShift } = readCityMoment(moment)

    return {
      city,
      time: writeTime(minutes, {
        hourCycle,
        morningLabel: words.morning,
        afternoonLabel: words.afternoon,
      }),
      dayLabel: pickDayLabel(dayShift),
      isAtWork: isCityAtWork(moment),
    }
  })

  return (
    <BackSwipeHold disabled={disabled}>
      <View style={style} {...frameTouches}>
        <View
          accessibilityActions={ADJUST_ACTIONS}
          accessibilityLabel={words.time}
          accessibilityRole="adjustable"
          aria-disabled={disabled}
          aria-valuemin={0}
          aria-valuemax={readLastStep(step)}
          aria-valuenow={value}
          aria-valuetext={describeTimes(shownCities, words.everyoneAtWork)}
          accessible
          onAccessibilityAction={handleAccessibilityAction}
          onKeyDown={handleKeyDown}
          onLayout={rememberWidth}
          style={[styles.frame, disabled && styles.disabled]}
          tabIndex={pickTabIndex(disabled)}
          {...pictureTouches}
        >
          <SharedBands cities={cities} dayWidth={dayWidth} slide={slide} />

          {shownCities.map(function showCityRow(shownCity) {
            return (
              <CityRow
                {...shownCity}
                dayWidth={dayWidth}
                homeCity={homeCity}
                hourCycle={hourCycle}
                key={shownCity.city.name}
                slide={slide}
                value={value}
              />
            )
          })}

          <View style={styles.line}>
            <View style={styles.lineHead} />
          </View>
        </View>
      </View>
    </BackSwipeHold>
  )
}

function SharedBands({ cities, dayWidth, slide }: SharedBandsProps) {
  const styles = useStyles(createStyles)
  const minuteWidth = dayWidth / MINUTES_IN_DAY

  return (
    <View style={styles.bandWindow}>
      <Animated.View
        style={[styles.sheet, { transform: [{ translateX: slide }] }]}
      >
        {listSharedHours(cities).map(function showBand({ start, end }) {
          const bandPlace = {
            start: start * minuteWidth,
            width: (end - start) * minuteWidth,
          }

          return <View key={start} style={[styles.band, bandPlace]} />
        })}
      </Animated.View>
    </View>
  )
}

function CityRow({
  city,
  homeCity,
  time,
  dayLabel,
  isAtWork,
  dayWidth,
  slide,
  hourCycle,
  value,
}: CityRowProps) {
  const styles = useStyles(createStyles)
  const direction = useReadingDirection()
  const firstMidnight = readFirstMidnight(city, homeCity)

  return (
    <View style={styles.row}>
      <View style={styles.heading}>
        <Text numberOfLines={1} style={styles.name}>
          {city.name}
        </Text>

        <Text numberOfLines={1} style={styles.timePlace}>
          <Text style={styles.dayLabel}>{dayLabel}</Text>
          <Text style={[styles.time, isAtWork == false && styles.timeOffWork]}>
            {`  ${time}`}
          </Text>
        </Text>
      </View>

      <View style={styles.ribbon}>
        <Animated.View
          style={[styles.sheet, { transform: [{ translateX: slide }] }]}
        >
          {[0, 1, 2].map(function showDay(dayPlace) {
            return (
              <RibbonDay
                city={city}
                dayStart={firstMidnight + dayPlace * MINUTES_IN_DAY}
                dayWidth={dayWidth}
                direction={direction}
                hourCycle={hourCycle}
                key={dayPlace}
                value={value}
              />
            )
          })}
        </Animated.View>

        <View style={styles.light} />
        <View style={styles.cut} />
      </View>
    </View>
  )
}

const SHORTEST_DAY = 336
const SHORTEST_DRAG = 4
const LONGEST_REST_IN_A_THROW = 60
const HEAD_SIDE = 10
const LINE_WIDTH = 2
const CUT_WIDTH = 8
const HEADING_HEIGHT = 20
const HEADING_GAP = 6
const BAND_OVERHANG = 5

const LIGHT_ON_RIBBON =
  'inset 0 1px 0 rgba(255, 255, 255, 0.22), inset 0 -6px 10px -6px rgba(20, 18, 40, 0.28)'

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    frame: {
      width: '100%',
      gap: 14,
      paddingTop: HEAD_SIDE,
      paddingBottom: BAND_OVERHANG,
      borderRadius: design.radiusMedium,
      outlineOffset: 6,
      cursor: 'pointer',
      ...scrollsUpAndDown,
      userSelect: 'none',
    },
    disabled: {
      cursor: 'auto',
      opacity: design.disabledOpacity,
    },
    row: {
      gap: HEADING_GAP,
      pointerEvents: 'none',
    },
    heading: {
      height: HEADING_HEIGHT,
      flexDirection: 'row',
      alignItems: 'baseline',
      justifyContent: 'space-between',
      gap: 24,
    },
    name: {
      flexShrink: 1,
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
      lineHeight: 20,
    },
    timePlace: {
      flexShrink: 0,
      lineHeight: 20,
    },
    dayLabel: {
      color: design.mutedForeground,
      fontSize: design.labelSize - 2,
    },
    time: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontVariant: ['tabular-nums'],
      fontWeight: '600',
    },
    timeOffWork: {
      color: design.mutedForeground,
      fontWeight: '400',
    },
    ribbon: {
      height: RIBBON_HEIGHT,
      overflow: 'hidden',
      borderRadius: design.radiusMedium,
      borderCurve: 'continuous',
    },
    // Has no width and stands on the line, so what is in it counts from there.
    sheet: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: '50%',
      width: 0,
    },
    bandWindow: {
      position: 'absolute',
      top: HEAD_SIDE + HEADING_HEIGHT + HEADING_GAP - BAND_OVERHANG,
      bottom: 0,
      start: 0,
      end: 0,
      overflow: 'hidden',
      pointerEvents: 'none',
    },
    band: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      borderRadius: design.radiusMedium / 2,
      borderCurve: 'continuous',
      backgroundColor: design.primary,
      opacity: 0.16,
    },
    light: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
      borderRadius: design.radiusMedium,
      borderCurve: 'continuous',
      boxShadow: LIGHT_ON_RIBBON,
    },
    cut: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: '50%',
      width: CUT_WIDTH,
      marginStart: -CUT_WIDTH / 2,
      backgroundColor: design.background,
    },
    line: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: '50%',
      width: LINE_WIDTH,
      marginStart: -LINE_WIDTH / 2,
      alignItems: 'center',
      borderRadius: LINE_WIDTH / 2,
      backgroundColor: design.primary,
      pointerEvents: 'none',
    },
    lineHead: {
      width: HEAD_SIDE,
      height: HEAD_SIDE,
      borderRadius: HEAD_SIDE / 2,
      backgroundColor: design.primary,
    },
  })

  return styles
}

// For the words around the ribbon, such as "This time suits everyone".
export function listCitiesOffWork(
  cities: readonly TimeZoneCity[],
  value: number,
): TimeZoneCity[] {
  const [homeCity] = cities

  if (homeCity == null) {
    return []
  }

  return cities.filter(function isOffWork(city) {
    return isCityAtWork({ city, homeCity, value }) == false
  })
}

function describeTimes(shownCities: ShownCity[], sharedLabel: string): string {
  const sentences = shownCities.map(function describeCity(shownCity) {
    const words = [shownCity.city.name, shownCity.dayLabel, shownCity.time]

    return words.filter(Boolean).join(' ')
  })

  const isEveryoneAtWork = shownCities.every(function isAtWork(shownCity) {
    return shownCity.isAtWork
  })

  if (isEveryoneAtWork) {
    sentences.push(sharedLabel)
  }

  return sentences.join(', ')
}

function pickSlideOfOneDay(dayWidth: number, direction: Direction): number {
  if (direction == 'rtl') {
    return dayWidth
  }

  return -dayWidth
}

function pickTabIndex(isDisabled: boolean): 0 | -1 {
  if (isDisabled) {
    return -1
  }

  return 0
}

function useReadingDirection(): Direction {
  const isRightToLeft = useRightToLeft()

  if (isRightToLeft) {
    return 'rtl'
  }

  return 'ltr'
}

prepareStyles(createStyles)
