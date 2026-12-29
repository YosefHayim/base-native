import { useEffect, useRef, useState } from 'react'
import {
  Animated,
  Easing,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from './design'
import { prepareLooks, useLooks } from './design-provider'
import {
  formatClockTime,
  type JourneyRoute,
  type JourneyRow,
  type JourneyStop,
  readArrival,
  readDelay,
  readRoute,
} from './journey-line-route'
import {
  englishJourneyLineWords,
  type JourneyLineWords,
} from './journey-line-words'
import { Text } from './text'
import { useTimeScale } from './use-reduced-motion'
import { useWords } from './use-words'

export type { JourneyStop } from './journey-line-route'

const GLIDE_MILLISECONDS = 800
const TIME_WIDTH = 46
// 14:52 fits that width. Every letter more, as in 2:52 PM, needs its own room.
const CLOCK_LETTERS = 5
const LETTER_WIDTH = 7
const TRACK_WIDTH = 36
const DOT_CENTER = 10

interface JourneyWords {
  formatTime: (minutes: number) => string
  delayLabel: (delayMinutes: number) => string
  nextLabel: string
  arrivedLabel: string
  skippedLabel: string
}

interface JourneyLineProps extends Partial<JourneyWords> {
  stops: JourneyStop[]
  now: number
  layout?: 'vertical' | 'horizontal'
  label?: string
  passedLabel?: (passed: number, total: number) => string
  style?: StyleProp<ViewStyle>
}

export function JourneyLine({
  stops,
  now,
  layout = 'vertical',
  label,
  passedLabel,
  formatTime = formatClockTime,
  delayLabel,
  nextLabel,
  arrivedLabel,
  skippedLabel,
  style,
}: JourneyLineProps) {
  const looks = useLooks(describeLooks)
  const route = readRoute(stops, now)
  const shownWords = useWords('journeyLine', englishJourneyLineWords, {
    journey: label,
    passed: passedLabel,
    delay: delayLabel,
    next: nextLabel,
    arrived: arrivedLabel,
    skipped: skippedLabel,
  })
  const words = {
    formatTime,
    delayLabel: shownWords.delay,
    nextLabel: shownWords.next,
    arrivedLabel: shownWords.arrived,
    skippedLabel: shownWords.skipped,
  }
  const passedText = shownWords.passed(route.passedCount, route.servedCount)

  return (
    <View style={[looks.frame, style]}>
      <Status
        label={shownWords.journey}
        passedText={passedText}
        route={route}
        spokenStatus={shownWords.spokenStatus}
        words={words}
      />

      {layout == 'vertical' && <VerticalLine route={route} words={words} />}

      {layout == 'horizontal' && <HorizontalLine route={route} words={words} />}
    </View>
  )
}

interface StatusProps {
  label: string
  passedText: string
  route: JourneyRoute
  words: JourneyWords
  spokenStatus: JourneyLineWords['spokenStatus']
}

function Status({
  label,
  passedText,
  route,
  words,
  spokenStatus,
}: StatusProps) {
  const looks = useLooks(describeLooks)
  const { upcoming } = route

  if (upcoming == null) {
    return null
  }

  const time = words.formatTime(readArrival(upcoming))
  const delay = words.delayLabel(route.delayMinutes)

  let heading = words.nextLabel

  if (route.hasArrived) {
    heading = words.arrivedLabel
  }

  const sentence = spokenStatus({
    passed: passedText,
    heading,
    stop: upcoming.title,
    time,
    delay,
  })
  const spokenValue = {
    min: 0,
    max: route.servedCount,
    now: route.passedCount,
    text: sentence,
  }

  return (
    <View
      accessibilityLabel={label}
      accessibilityValue={spokenValue}
      accessible
      aria-label={label}
      aria-valuemax={spokenValue.max}
      aria-valuemin={spokenValue.min}
      aria-valuenow={spokenValue.now}
      aria-valuetext={sentence}
      role="progressbar"
      style={looks.status}
    >
      <View style={looks.statusPlace}>
        <Text style={looks.eyebrow}>{`${passedText} · ${heading}`}</Text>
        <Text numberOfLines={1} style={looks.destination}>
          {upcoming.title}
        </Text>
      </View>

      <View style={looks.statusTime}>
        <Text style={looks.clock}>{time}</Text>
        <View style={looks.delayLine}>
          {route.delayMinutes > 0 && <View style={looks.lateMark} />}

          <Text style={[looks.delay, route.delayMinutes > 0 && looks.lateText]}>
            {delay}
          </Text>
        </View>
      </View>
    </View>
  )
}

// Starts at its first value, so a page built on a server matches the screen.
function useJourneyGlide(target: number, stopsKey: string) {
  const timeScale = useTimeScale()
  const [glide] = useState(function createGlide() {
    return new Animated.Value(target)
  })
  const shownStopsKey = useRef(stopsKey)

  useEffect(
    function glideToTarget() {
      // Added or removed rows move at once, so the line has to move with them.
      if (shownStopsKey.current != stopsKey) {
        shownStopsKey.current = stopsKey
        glide.setValue(target)
        return
      }

      const movement = Animated.timing(glide, {
        toValue: target,
        duration: GLIDE_MILLISECONDS * timeScale,
        easing: Easing.inOut(Easing.cubic),
        useNativeDriver: false,
      })

      movement.start()

      return function stopGliding() {
        movement.stop()
      }
    },
    [glide, target, stopsKey, timeScale],
  )

  return glide
}

interface VerticalLineProps {
  route: JourneyRoute
  words: JourneyWords
}

function VerticalLine({ route, words }: VerticalLineProps) {
  const looks = useLooks(describeLooks)
  const length = useJourneyGlide(route.length, route.stopsKey)
  const travelled = useJourneyGlide(route.travelled, route.stopsKey)
  const trackSize = { height: length }
  const doneSize = { height: travelled }
  const travellerPlace = { transform: [{ translateY: travelled }] }

  const timeLengths = route.rows.map(function measureTime(row) {
    return words.formatTime(readArrival(row.stop)).length
  })
  const longestTime = Math.max(CLOCK_LETTERS, ...timeLengths)
  const extraTimeWidth = (longestTime - CLOCK_LETTERS) * LETTER_WIDTH
  const timeRoom = { paddingStart: extraTimeWidth }

  return (
    <View style={timeRoom}>
      <Animated.View style={[looks.track, trackSize]} />

      {route.rows.map(function showRow(row) {
        return (
          <StopRow
            extraTimeWidth={extraTimeWidth}
            isUpcoming={row.stop.id == route.upcoming?.id}
            key={row.stop.id}
            row={row}
            stopsKey={route.stopsKey}
            words={words}
          />
        )
      })}

      <Animated.View style={[looks.done, doneSize]} />

      {route.rows.map(function showDot(row) {
        return (
          <Dot
            isUpcoming={row.stop.id == route.upcoming?.id}
            key={row.stop.id}
            row={row}
            stopsKey={route.stopsKey}
          />
        )
      })}

      <Animated.View style={[looks.traveller, travellerPlace]}>
        <View style={looks.travellerSign}>
          <View style={looks.travellerCore} />
        </View>
      </Animated.View>
    </View>
  )
}

interface DotProps {
  row: JourneyRow
  isUpcoming: boolean
  stopsKey: string
}

function Dot({ row, isUpcoming, stopsKey }: DotProps) {
  const looks = useLooks(describeLooks)
  const top = useJourneyGlide(row.top, stopsKey)
  const dotPlace = { transform: [{ translateY: top }] }

  return (
    <Animated.View style={[looks.dotPlace, dotPlace]}>
      <View
        style={[
          looks.dot,
          isUpcoming && looks.dotUpcoming,
          row.isPassed && looks.dotDone,
          row.stop.skipped && looks.dotSkipped,
        ]}
      />
    </Animated.View>
  )
}

interface StopRowProps {
  row: JourneyRow
  extraTimeWidth: number
  isUpcoming: boolean
  stopsKey: string
  words: JourneyWords
}

function StopRow({
  row,
  extraTimeWidth,
  isUpcoming,
  stopsKey,
  words,
}: StopRowProps) {
  const looks = useLooks(describeLooks)
  const height = useJourneyGlide(row.height, stopsKey)
  const { stop, leg, isPassed } = row
  const rowSize = { height }
  const timesSize = {
    width: TIME_WIDTH + extraTimeWidth,
    marginStart: -extraTimeWidth,
  }
  const lateSize = { height: Math.max(0, leg.lateLength - 4) }
  const isTimeChanged = readDelay(stop) != 0

  if (stop.skipped) {
    return (
      <Animated.View style={[looks.row, rowSize]}>
        <View style={[looks.times, timesSize]}>
          <Text style={[looks.oldTime, looks.struck]}>
            {words.formatTime(stop.planned)}
          </Text>
        </View>

        <View style={looks.stopWords}>
          <Text numberOfLines={1} style={looks.skippedTitle}>
            <Text style={looks.struck}>{stop.title}</Text>
            {`  ${words.skippedLabel}`}
          </Text>
        </View>
      </Animated.View>
    )
  }

  return (
    <Animated.View style={[looks.row, rowSize]}>
      <View style={[looks.times, timesSize]}>
        <Text style={[looks.time, isPassed && looks.quiet]}>
          {words.formatTime(readArrival(stop))}
        </Text>

        {isTimeChanged && (
          <Text style={[looks.oldTime, looks.struck]}>
            {words.formatTime(stop.planned)}
          </Text>
        )}
      </View>

      <View style={looks.stopWords}>
        <Text
          numberOfLines={1}
          style={[
            looks.title,
            isPassed && looks.quiet,
            isUpcoming && looks.upcomingTitle,
          ]}
        >
          {stop.title}
        </Text>

        {stop.description != null && (
          <Text numberOfLines={1} style={looks.description}>
            {stop.description}
          </Text>
        )}
      </View>

      {leg.lateLength > 0 && (
        <>
          <Animated.View style={[looks.latePiece, lateSize]} />
          <Text style={looks.lateNote}>
            {words.delayLabel(leg.addedMinutes)}
          </Text>
        </>
      )}
    </Animated.View>
  )
}

interface HorizontalLineProps {
  route: JourneyRoute
  words: JourneyWords
}

function HorizontalLine({ route, words }: HorizontalLineProps) {
  const looks = useLooks(describeLooks)
  const travelled = useJourneyGlide(route.travelled, route.stopsKey)
  const length = Math.max(1, route.length)
  const share = travelled.interpolate({
    inputRange: [0, length],
    outputRange: ['0%', '100%'],
    extrapolate: 'clamp',
  })
  const doneSize = { width: share }
  const travellerPlace = { width: share }
  const servedRows = route.rows.filter(function isRowServed(row) {
    return row.stop.skipped != true
  })
  const first = servedRows[0]
  const last = servedRows.at(-1)

  return (
    <View>
      <View style={looks.strip}>
        <View style={looks.stripTrack} />

        {route.rows.map(function showLateLeg(row) {
          if (row.leg.lateLength == 0) {
            return null
          }

          const before: ViewStyle = {
            width: `${((row.top + row.leg.length - row.leg.lateLength) / length) * 100}%`,
          }
          const lateSize: ViewStyle = {
            width: `${(row.leg.lateLength / length) * 100}%`,
          }

          return (
            <View key={row.stop.id} style={looks.stripLateLine}>
              <View style={before} />
              <View style={[looks.stripLate, lateSize]} />
            </View>
          )
        })}

        <Animated.View style={[looks.stripDone, doneSize]} />

        {route.rows.map(function showStripDot(row) {
          if (row.stop.skipped) {
            return null
          }

          const before: ViewStyle = { width: `${(row.top / length) * 100}%` }

          return (
            <View key={row.stop.id} style={looks.stripDotLine}>
              <View style={before} />
              <View style={looks.stripDot}>
                <View style={[looks.dot, row.isPassed && looks.dotDone]} />
              </View>
            </View>
          )
        })}

        <View style={looks.stripTravellerLine}>
          <Animated.View style={travellerPlace} />
          <View style={looks.stripTraveller}>
            <View style={looks.travellerSign}>
              <View style={looks.travellerCore} />
            </View>
          </View>
        </View>
      </View>

      <View style={looks.ends}>
        {first != null && <End stop={first.stop} words={words} />}

        {last != null && <End isLast stop={last.stop} words={words} />}
      </View>
    </View>
  )
}

interface EndProps {
  stop: JourneyStop
  words: JourneyWords
  isLast?: boolean
}

function End({ stop, words, isLast = false }: EndProps) {
  const looks = useLooks(describeLooks)

  return (
    <View style={[looks.end, isLast && looks.lastEnd]}>
      <Text numberOfLines={1} style={looks.endTitle}>
        {stop.title}
      </Text>
      <Text style={looks.endTime}>{words.formatTime(readArrival(stop))}</Text>
    </View>
  )
}

function describeLooks(design: Design) {
  const trackStart = TIME_WIDTH + TRACK_WIDTH / 2
  const timeText = {
    fontVariant: ['tabular-nums' as const],
  }

  const looks = StyleSheet.create({
    frame: {
      alignSelf: 'stretch',
      gap: 20,
    },
    status: {
      flexDirection: 'row',
      alignItems: 'flex-end',
      justifyContent: 'space-between',
      gap: 12,
      paddingBottom: 16,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: design.border,
    },
    statusPlace: {
      flex: 1,
      gap: 2,
    },
    statusTime: {
      alignItems: 'flex-end',
      gap: 2,
    },
    eyebrow: {
      color: design.mutedForeground,
      fontSize: 12,
      fontWeight: '500',
    },
    destination: {
      color: design.foreground,
      fontSize: design.titleSize + 4,
      fontWeight: '600',
      letterSpacing: -0.6,
    },
    clock: {
      ...timeText,
      color: design.foreground,
      fontSize: design.titleSize + 4,
      fontWeight: '600',
      letterSpacing: -0.6,
    },
    delay: {
      color: design.mutedForeground,
      fontSize: 12,
      fontWeight: '500',
    },
    delayLine: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
    },
    // The red is a mark only: small red words are too faint on a dark page.
    lateMark: {
      width: 7,
      height: 7,
      borderRadius: 4,
      backgroundColor: design.destructive,
    },
    lateText: {
      color: design.foreground,
      fontWeight: '700',
    },
    row: {
      flexDirection: 'row',
      gap: TRACK_WIDTH,
    },
    times: {
      alignItems: 'flex-end',
    },
    time: {
      ...timeText,
      color: design.foreground,
      fontSize: 14,
      lineHeight: 20,
      fontWeight: '600',
    },
    oldTime: {
      ...timeText,
      color: design.mutedForeground,
      fontSize: 12,
      lineHeight: 20,
    },
    struck: {
      textDecorationLine: 'line-through',
    },
    stopWords: {
      flex: 1,
    },
    title: {
      color: design.foreground,
      fontSize: design.bodySize - 1,
      lineHeight: 20,
      fontWeight: '500',
    },
    upcomingTitle: {
      fontWeight: '700',
    },
    skippedTitle: {
      color: design.mutedForeground,
      fontSize: 13,
      lineHeight: 20,
    },
    description: {
      color: design.mutedForeground,
      fontSize: 12,
      lineHeight: 18,
      flexShrink: 1,
    },
    quiet: {
      color: design.mutedForeground,
    },
    track: {
      position: 'absolute',
      top: DOT_CENTER,
      // No left or start: it sits at the reading side, also right to left.
      marginHorizontal: trackStart - 0.5,
      width: 1,
      backgroundColor: design.switchTrack,
    },
    done: {
      position: 'absolute',
      top: DOT_CENTER,
      marginHorizontal: trackStart - 2,
      width: 4,
      borderRadius: 2,
      backgroundColor: design.foreground,
    },
    latePiece: {
      position: 'absolute',
      bottom: -DOT_CENTER + 6,
      marginHorizontal: trackStart - 2,
      width: 4,
      borderRadius: 2,
      backgroundColor: design.destructive,
    },
    lateNote: {
      position: 'absolute',
      bottom: 3,
      marginHorizontal: TIME_WIDTH + TRACK_WIDTH,
      width: 130,
      color: design.foreground,
      fontSize: 11,
      fontWeight: '600',
    },
    dotPlace: {
      position: 'absolute',
      top: DOT_CENTER - 5,
      marginHorizontal: trackStart - 5,
    },
    dot: {
      width: 10,
      height: 10,
      borderRadius: 5,
      borderWidth: 2,
      borderColor: design.switchTrack,
      backgroundColor: design.background,
    },
    dotUpcoming: {
      borderColor: design.foreground,
    },
    dotDone: {
      borderColor: design.foreground,
      backgroundColor: design.foreground,
    },
    dotSkipped: {
      width: 6,
      height: 6,
      margin: 2,
      borderWidth: 1,
    },
    traveller: {
      position: 'absolute',
      top: DOT_CENTER - 13,
      marginHorizontal: trackStart - 13,
    },
    travellerSign: {
      width: 26,
      height: 26,
      borderRadius: 13,
      borderWidth: 3,
      borderColor: design.background,
      backgroundColor: design.primary,
      alignItems: 'center',
      justifyContent: 'center',
      boxShadow: '0 3px 10px rgba(0, 0, 0, 0.28)',
    },
    travellerCore: {
      width: 6,
      height: 6,
      borderRadius: 3,
      backgroundColor: design.primaryForeground,
    },
    strip: {
      height: 26,
      marginHorizontal: 13,
    },
    stripTrack: {
      position: 'absolute',
      top: 12.5,
      start: 0,
      end: 0,
      height: 1,
      backgroundColor: design.switchTrack,
    },
    stripLateLine: {
      position: 'absolute',
      top: 11,
      width: '100%',
      flexDirection: 'row',
    },
    stripLate: {
      height: 4,
      borderRadius: 2,
      backgroundColor: design.destructive,
    },
    stripDone: {
      position: 'absolute',
      top: 11,
      height: 4,
      borderRadius: 2,
      backgroundColor: design.foreground,
    },
    stripDotLine: {
      position: 'absolute',
      top: 8,
      width: '100%',
      flexDirection: 'row',
    },
    stripDot: {
      width: 10,
      marginHorizontal: -5,
    },
    stripTravellerLine: {
      position: 'absolute',
      top: 0,
      width: '100%',
      flexDirection: 'row',
    },
    stripTraveller: {
      width: 26,
      marginHorizontal: -13,
    },
    ends: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      gap: 12,
    },
    end: {
      flexShrink: 1,
    },
    lastEnd: {
      alignItems: 'flex-end',
    },
    endTitle: {
      color: design.foreground,
      fontSize: 12,
      lineHeight: 18,
      fontWeight: '500',
    },
    endTime: {
      ...timeText,
      color: design.mutedForeground,
      fontSize: 12,
      lineHeight: 18,
    },
  })

  return looks
}

prepareLooks(describeLooks)
