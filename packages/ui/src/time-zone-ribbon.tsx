import { useEffect, useRef, useState } from 'react'
import {
  type AccessibilityActionEvent,
  Animated,
  type GestureResponderEvent,
  I18nManager,
  type KeyDownEvent,
  type LayoutChangeEvent,
  Platform,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from './design'
import { prepareLooks, useLooks } from './design-provider'
import { type Direction, useDirection } from './direction'
import { canUseNativeDriver } from './native-driver'
import { Text } from './text'
import { RIBBON_HEIGHT, RibbonDay } from './time-zone-ribbon-day'
import {
  dragRibbon,
  type HourCycle,
  isCityAtWork,
  listSharedHours,
  MINUTES_IN_DAY,
  readCityMoment,
  readFirstMidnight,
  readKeyedValue,
  readLastStep,
  readThrownMinutes,
  resistPastTheEnds,
  snapToStep,
  type TimeZoneCity,
  writeTime,
} from './time-zone-ribbon-hours'
import { useReducedMotion } from './use-reduced-motion'
import { useWords } from './use-words'

// The app's list of words knows the words of the controls it uses, and no others.
declare module './language' {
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

// React Native's styles leave out touchAction. React Native Web gives it to the
// browser, so a finger that moves up or down still scrolls the page.
declare module 'react-native' {
  interface ViewStyle {
    touchAction?: 'none' | 'pan-y'
  }
}

interface TimeZoneRibbonProps {
  cities: readonly TimeZoneCity[]
  value?: number
  defaultValue?: number
  onValueChange?: (minutesAfterMidnight: number) => void
  step?: number
  hourCycle?: HourCycle
  label?: string
  sharedLabel?: string
  previousDayLabel?: string
  nextDayLabel?: string
  morningLabel?: string
  afternoonLabel?: string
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
  sharedLabel,
  previousDayLabel,
  nextDayLabel,
  morningLabel,
  afternoonLabel,
  disabled = false,
  style,
}: TimeZoneRibbonProps) {
  const looks = useLooks(describeLooks)
  const words = useWords('timeZoneRibbon', englishWords, {
    time: label,
    everyoneAtWork: sharedLabel,
    dayBefore: previousDayLabel,
    nextDay: nextDayLabel,
    morning: morningLabel,
    afternoon: afternoonLabel,
  })
  const direction = useReadingDirection()
  const isMotionReduced = useReducedMotion()

  const [heldValue, setHeldValue] = useState(defaultValue)
  const [isDragging, setIsDragging] = useState(false)
  const [width, setWidth] = useState(0)

  const value = passedValue ?? heldValue
  const latestValue = useRef(value)
  const drag = useRef<RibbonDrag | null>(null)
  const [minutesAtLine] = useState(function createMinutesAtLine() {
    return new Animated.Value(value)
  })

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
    setHeldValue(nextValue)
    onValueChange?.(nextValue)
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

  // Until the finger moves sideways, the page may still take it to scroll.
  function canPageTakeTouch() {
    return drag.current?.hasMoved != true
  }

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
    <View
      accessibilityActions={ADJUST_ACTIONS}
      accessibilityLabel={words.time}
      accessibilityRole="adjustable"
      accessibilityState={{ disabled }}
      accessibilityValue={{
        min: 0,
        max: readLastStep(step),
        now: value,
        text: describeTimes(shownCities, words.everyoneAtWork),
      }}
      accessible
      onAccessibilityAction={handleAccessibilityAction}
      onKeyDown={handleKeyDown}
      onLayout={rememberWidth}
      onResponderGrant={startDrag}
      onResponderMove={followDrag}
      onResponderRelease={finishDrag}
      onResponderTerminate={stopDrag}
      onResponderTerminationRequest={canPageTakeTouch}
      onStartShouldSetResponder={canDrag}
      style={[looks.frame, disabled && looks.disabled, style]}
      tabIndex={pickTabIndex(disabled)}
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

      <View style={looks.line}>
        <View style={looks.lineHead} />
      </View>
    </View>
  )
}

function SharedBands({ cities, dayWidth, slide }: SharedBandsProps) {
  const looks = useLooks(describeLooks)
  const minuteWidth = dayWidth / MINUTES_IN_DAY

  return (
    <View style={looks.bandWindow}>
      <Animated.View
        style={[looks.sheet, { transform: [{ translateX: slide }] }]}
      >
        {listSharedHours(cities).map(function showBand({ start, end }) {
          const bandPlace = {
            start: start * minuteWidth,
            width: (end - start) * minuteWidth,
          }

          return <View key={start} style={[looks.band, bandPlace]} />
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
  const looks = useLooks(describeLooks)
  const direction = useReadingDirection()
  const firstMidnight = readFirstMidnight(city, homeCity)

  return (
    <View style={looks.row}>
      <View style={looks.heading}>
        <Text numberOfLines={1} style={looks.name}>
          {city.name}
        </Text>

        <Text numberOfLines={1} style={looks.timePlace}>
          <Text style={looks.dayLabel}>{dayLabel}</Text>
          <Text style={[looks.time, isAtWork == false && looks.timeOffWork]}>
            {`  ${time}`}
          </Text>
        </Text>
      </View>

      <View style={looks.ribbon}>
        <Animated.View
          style={[looks.sheet, { transform: [{ translateX: slide }] }]}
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

        <View style={looks.light} />
        <View style={looks.cut} />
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

const ADJUST_ACTIONS = [{ name: 'increment' }, { name: 'decrement' }]

const LIGHT_ON_RIBBON =
  'inset 0 1px 0 rgba(255, 255, 255, 0.22), inset 0 -6px 10px -6px rgba(20, 18, 40, 0.28)'

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    frame: {
      width: '100%',
      gap: 14,
      paddingTop: HEAD_SIDE,
      paddingBottom: BAND_OVERHANG,
      borderRadius: design.radiusMedium,
      outlineOffset: 6,
      cursor: 'pointer',
      touchAction: 'pan-y',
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

  return looks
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

// A phone follows its own language, the web follows the DirectionProvider.
function useReadingDirection(): Direction {
  const direction = useDirection()

  if (Platform.OS == 'web') {
    return direction
  }

  if (I18nManager.getConstants().isRTL) {
    return 'rtl'
  }

  return 'ltr'
}

prepareLooks(describeLooks)
