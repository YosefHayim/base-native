import { StyleSheet, View } from 'react-native'
import type { Design } from '../../design/design/design'
import { prepareStyles, useStyles } from '../../design/design-provider'
import { MINUTES_IN_DAY } from '../time-units'
import {
  findDayBefore,
  readDayHours,
  readOpenMinutes,
  type WeekDay,
  type WeekHours,
} from './rules'

interface WeeklyHoursRibbonProps {
  day: WeekDay
  weekHours: WeekHours
  // Draws a line at this minute, on the day that is today.
  minuteNow?: number | null
}

interface RibbonPart {
  opensAt: number
  closesAt: number
}

// The day from midnight to midnight, dark where the door is open. Hours after
// midnight go on at the start of the next day's ribbon, a little lighter.
export function WeeklyHoursRibbon({
  day,
  weekHours,
  minuteNow = null,
}: WeeklyHoursRibbonProps) {
  const styles = useStyles(createStyles)
  const partsOfNight = listPartsFromDayBefore(weekHours, day)
  const partsOfDay = listPartsOfDay(weekHours, day)

  return (
    <View
      aria-hidden={true}
      importantForAccessibility="no-hide-descendants"
      style={styles.ribbon}
    >
      <View style={styles.track}>
        {partsOfNight.map(function showPart(part) {
          return (
            <View
              key={part.closesAt}
              style={[styles.open, styles.fromDayBefore, placePart(part)]}
            />
          )
        })}

        {partsOfDay.map(function showPart(part) {
          return (
            <View
              key={`${part.opensAt}-${part.closesAt}`}
              style={[styles.open, placePart(part)]}
            />
          )
        })}
      </View>

      {minuteNow != null && (
        <View style={[styles.now, { start: writeShare(minuteNow) }]} />
      )}
    </View>
  )
}

const RIBBON_HEIGHT = 6
const NOW_HEIGHT = 14
const NOW_WIDTH = 2

function listPartsOfDay(
  weekHours: WeekHours,
  day: WeekDay,
): readonly RibbonPart[] {
  return readDayHours(weekHours, day).map(function cutAtMidnight(hours) {
    const { opensAt, closesAt } = readOpenMinutes(hours)

    return { opensAt, closesAt: Math.min(closesAt, MINUTES_IN_DAY) }
  })
}

function listPartsFromDayBefore(
  weekHours: WeekHours,
  day: WeekDay,
): readonly RibbonPart[] {
  return readDayHours(weekHours, findDayBefore(day))
    .map(function readRest(hours) {
      const { closesAt } = readOpenMinutes(hours)

      return { opensAt: 0, closesAt: closesAt - MINUTES_IN_DAY }
    })
    .filter(function isAfterMidnight({ closesAt }) {
      return closesAt > 0
    })
}

function placePart({ opensAt, closesAt }: RibbonPart) {
  return {
    start: writeShare(opensAt),
    width: writeShare(closesAt - opensAt),
  }
}

function writeShare(minutes: number): `${number}%` {
  const share = (minutes / MINUTES_IN_DAY) * 100

  return `${share}%`
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    ribbon: {
      height: NOW_HEIGHT,
      justifyContent: 'center',
    },
    track: {
      height: RIBBON_HEIGHT,
      overflow: 'hidden',
      borderRadius: RIBBON_HEIGHT / 2,
      backgroundColor: design.secondary,
    },
    open: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      borderRadius: RIBBON_HEIGHT / 2,
      backgroundColor: design.chosenControl,
    },
    fromDayBefore: {
      opacity: 0.45,
    },
    now: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      width: NOW_WIDTH,
      marginStart: -NOW_WIDTH / 2,
      borderRadius: NOW_WIDTH / 2,
      backgroundColor: design.destructive,
    },
  })

  return styles
}

prepareStyles(createStyles)
