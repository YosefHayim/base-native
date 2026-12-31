import { useId } from 'react'
import { StyleSheet, View } from 'react-native'
import Svg, { Circle, Defs, LinearGradient, Rect, Stop } from 'react-native-svg'
import type { Direction } from '../design/direction'
import { Text } from '../words-and-labels/text'
import { MINUTES_IN_DAY } from './time-units'
import {
  type HourCycle,
  readWorkingHours,
  type TimeZoneCity,
  writeHourMark,
} from './time-zone-ribbon-hours'

interface RibbonDayProps {
  city: TimeZoneCity
  dayStart: number
  dayWidth: number
  direction: Direction
  hourCycle: HourCycle
  value: number
}

export function RibbonDay({
  city,
  dayStart,
  dayWidth,
  direction,
  hourCycle,
  value,
}: RibbonDayProps) {
  const skyId = `ribbon-sky-${useId().replaceAll(':', '')}`

  const minuteWidth = dayWidth / MINUTES_IN_DAY
  const { start, end } = readWorkingHours(city)
  const dayPlace = { start: dayStart * minuteWidth, width: dayWidth }
  const startPlace = { start: start * minuteWidth + HOUR_MARGIN }
  const endPlace = {
    end: (MINUTES_IN_DAY - end) * minuteWidth + HOUR_MARGIN,
  }

  // The line would cut a number in two, and 18 would read as 8.
  const lineAfterStart = (value - dayStart - start) * minuteWidth
  const lineBeforeEnd = (dayStart + end - value) * minuteWidth

  return (
    <View style={[styles.day, dayPlace]}>
      <View style={direction == 'rtl' && styles.mirrored}>
        <Svg height={RIBBON_HEIGHT} width={dayWidth + DAY_OVERLAP}>
          <Defs>
            <LinearGradient id={skyId} x1="0" x2="1" y1="0" y2="0">
              {SKY.map(function showSky({ hour, color }) {
                return <Stop key={hour} offset={hour / 24} stopColor={color} />
              })}
            </LinearGradient>
          </Defs>
          <Rect fill={`url(#${skyId})`} height="100%" width="100%" />
          {STARS.map(function showStar({ hour, height, size }) {
            return (
              <Circle
                cx={(hour / 24) * dayWidth}
                cy={height}
                fill={INK_ON_NIGHT}
                key={hour}
                opacity={0.7}
                r={size}
              />
            )
          })}
        </Svg>
      </View>

      {isUnderLine(lineAfterStart) == false && (
        <Text style={[styles.hour, startPlace, { color: pickInk(start) }]}>
          {writeHourMark(start, hourCycle)}
        </Text>
      )}

      {isUnderLine(lineBeforeEnd) == false && (
        <Text style={[styles.hour, endPlace, { color: pickInk(end) }]}>
          {writeHourMark(end, hourCycle)}
        </Text>
      )}
    </View>
  )
}

export const RIBBON_HEIGHT = 34

const HOUR_MARGIN = 7
const HOUR_WIDTH = 22
const EARLIEST_LIGHT = 6.5 * 60
const LATEST_LIGHT = 20 * 60

// Two days side by side would show a hairline between them.
const DAY_OVERLAP = 1

// The sky keeps its own colors: night is dark and day is bright in both modes.
const SKY = [
  { hour: 0, color: '#1a2036' },
  { hour: 3.5, color: '#1f2641' },
  { hour: 5, color: '#3d4062' },
  { hour: 6, color: '#756f8f' },
  { hour: 7, color: '#c7a6a4' },
  { hour: 8, color: '#e9ceb8' },
  { hour: 9.5, color: '#f2e4d3' },
  { hour: 12.5, color: '#f4e9da' },
  { hour: 15.5, color: '#f2e4d1' },
  { hour: 17.25, color: '#efd6bc' },
  { hour: 18.5, color: '#e2b39c' },
  { hour: 19.5, color: '#b08d98' },
  { hour: 20.5, color: '#6b6486' },
  { hour: 21.75, color: '#353a5b' },
  { hour: 23, color: '#1f2540' },
  { hour: 24, color: '#1a2036' },
]
const STARS = [
  { hour: 0.6, height: 9, size: 0.8 },
  { hour: 1.9, height: 22, size: 0.6 },
  { hour: 3.1, height: 13, size: 0.7 },
  { hour: 22.4, height: 12, size: 0.6 },
  { hour: 23.3, height: 25, size: 0.8 },
]
const INK_ON_DAY = '#4a4552'
const INK_ON_NIGHT = '#eceaf2'

// Nothing here follows the design, so these styles are made once.
const styles = StyleSheet.create({
  day: {
    position: 'absolute',
    top: 0,
    bottom: 0,
  },
  mirrored: {
    transform: [{ scaleX: -1 }],
  },
  hour: {
    position: 'absolute',
    top: 0,
    fontSize: 11,
    fontVariant: ['tabular-nums'],
    fontWeight: '500',
    lineHeight: RIBBON_HEIGHT,
  },
})

function isUnderLine(distanceFromLine: number): boolean {
  return distanceFromLine > 0 && distanceFromLine < HOUR_MARGIN + HOUR_WIDTH
}

function pickInk(minutes: number): string {
  const isNight = minutes < EARLIEST_LIGHT || minutes > LATEST_LIGHT

  if (isNight) {
    return INK_ON_NIGHT
  }

  return INK_ON_DAY
}
