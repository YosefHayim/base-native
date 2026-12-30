import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'

import copy from '@/copy/event-calendar.json'

interface SmallEvent {
  title: string
  top: number
  height: number
  start: number
  width: number
}

const DAY_WIDTH = 72
const LINES = [0, 36, 72, 108]

// Three days of the studio's week, small enough for the gallery.
const SMALL_EVENTS: readonly SmallEvent[] = [
  {
    title: copy.studioEvents[4]?.title ?? '',
    top: 14,
    height: 76,
    start: 0,
    width: 38,
  },
  {
    title: copy.studioEvents[5]?.title ?? '',
    top: 38,
    height: 32,
    start: 39,
    width: 32,
  },
  {
    title: copy.studioEvents[7]?.title ?? '',
    top: 52,
    height: 62,
    start: 73,
    width: 70,
  },
  {
    title: copy.studioEvents[13]?.title ?? '',
    top: 0,
    height: 34,
    start: 145,
    width: 70,
  },
]

export function EventCalendarCardPicture() {
  return (
    <View aria-hidden style={styles.frame}>
      {LINES.map(function drawLine(top) {
        return <View key={top} style={[styles.line, { top }]} />
      })}

      {SMALL_EVENTS.map(function drawEvent({ title, ...place }, position) {
        return (
          <View
            key={title}
            style={[styles.event, place, position == 2 && styles.strongEvent]}
          >
            <Text
              numberOfLines={1}
              style={[styles.title, position == 2 && styles.strongTitle]}
            >
              {title}
            </Text>
          </View>
        )
      })}

      <View style={styles.now} />
    </View>
  )
}

const styles = StyleSheet.create({
  frame: {
    width: DAY_WIDTH * 3,
    height: 126,
  },
  line: {
    position: 'absolute',
    start: 0,
    end: 0,
    height: 1,
    backgroundColor: design.border,
  },
  event: {
    position: 'absolute',
    overflow: 'hidden',
    paddingHorizontal: 6,
    paddingVertical: 5,
    borderRadius: 7,
    borderCurve: 'continuous',
    backgroundColor: design.secondary,
  },
  strongEvent: {
    backgroundColor: design.primary,
  },
  title: {
    color: design.foreground,
    fontSize: 10,
    fontWeight: '600',
  },
  strongTitle: {
    color: design.primaryForeground,
  },
  now: {
    position: 'absolute',
    top: 44,
    start: 0,
    width: DAY_WIDTH,
    height: 2,
    borderRadius: 1,
    backgroundColor: design.primary,
  },
})
