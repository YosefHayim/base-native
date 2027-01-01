import { StyleSheet, Text, View } from 'react-native'
import Svg, { Path } from 'react-native-svg'
import { design } from 'touchmade/design'

import copy from '@/copy/project-timeline.json'

interface SmallTask {
  title: string
  top: number
  left: number
  width: number
  done: number
}

const WIDTH = 210
const HEIGHT = 122
const WEEKS = [0, 52, 104, 156, 208]

// A few weeks of the plan, small enough for the gallery.
const SMALL_TASKS: readonly SmallTask[] = [
  {
    title: copy.shopTasks[1]?.title ?? '',
    top: 8,
    left: 0,
    width: 84,
    done: 48,
  },
  {
    title: copy.shopTasks[2]?.title ?? '',
    top: 48,
    left: 96,
    width: 66,
    done: 0,
  },
]

export function ProjectTimelineCardPicture() {
  return (
    <View aria-hidden style={styles.frame}>
      {WEEKS.map(function drawWeek(left) {
        return <View key={left} style={[styles.week, { left }]} />
      })}

      <Svg height={HEIGHT} style={styles.lines} width={WIDTH}>
        <Path
          d="M84 28 H86 Q90 28 90 32 V64 Q90 68 94 68 H96 M162 68 H168 Q172 68 172 72 V104 Q172 108 176 108 H184"
          fill="none"
          stroke={design.ring}
          strokeWidth={1.25}
        />
      </Svg>

      {SMALL_TASKS.map(function drawTask({ title, top, left, width, done }) {
        return (
          <View key={title} style={[styles.task, { top, left }]}>
            <Text numberOfLines={1} style={styles.title}>
              {title}
            </Text>
            <View style={[styles.bar, { width }]}>
              <View style={[styles.done, { width: done }]} />
            </View>
          </View>
        )
      })}

      <View style={styles.milestone} />
      <Text style={styles.opening}>{copy.shopTasks[7]?.title}</Text>
      <View style={styles.today} />
    </View>
  )
}

const styles = StyleSheet.create({
  frame: {
    width: WIDTH,
    height: HEIGHT,
  },
  week: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 1,
    backgroundColor: design.border,
  },
  lines: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  task: {
    position: 'absolute',
    gap: 1,
  },
  title: {
    color: design.foreground,
    fontSize: 10,
    fontWeight: '600',
    lineHeight: 13,
  },
  bar: {
    height: 14,
    overflow: 'hidden',
    borderRadius: 5,
    borderCurve: 'continuous',
    backgroundColor: design.switchTrack,
  },
  done: {
    position: 'absolute',
    top: 0,
    left: 0,
    height: 14,
    backgroundColor: design.primary,
  },
  milestone: {
    position: 'absolute',
    top: 102,
    left: 186,
    width: 12,
    height: 12,
    borderRadius: 2,
    backgroundColor: design.primary,
    transform: [{ rotate: '45deg' }],
  },
  opening: {
    position: 'absolute',
    top: 101,
    right: 46,
    color: design.foreground,
    fontSize: 10,
    fontWeight: '600',
    lineHeight: 14,
  },
  today: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 47,
    width: 1.5,
    backgroundColor: design.primary,
    opacity: 0.55,
  },
})
