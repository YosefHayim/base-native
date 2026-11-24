import { Skeleton } from 'base-native/skeleton'
import { theme } from 'base-native/theme'
import {
  type StyleProp,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native'

import copy from '@/copy/skeleton.json'

const CIRCLE_SIZE = 48
const LINE_HEIGHT = 16
const PLACEHOLDER_WIDTH = 240
const narrowLineWidth = 200
const blockHeight = 80
const circleRadius = 999

const looks = StyleSheet.create({
  sample: {
    alignItems: 'flex-start',
    gap: theme.captionGap,
  },
  caption: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  card: {
    alignItems: 'flex-start',
    gap: theme.dialogGap,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.dialogGap,
  },
  lines: {
    alignItems: 'flex-start',
    gap: theme.actionGap,
  },
  circle: {
    width: CIRCLE_SIZE,
    height: CIRCLE_SIZE,
    borderRadius: circleRadius,
  },
  wideLine: {
    height: LINE_HEIGHT,
    width: PLACEHOLDER_WIDTH,
  },
  narrowLine: {
    height: LINE_HEIGHT,
    width: narrowLineWidth,
  },
  block: {
    height: blockHeight,
    width: PLACEHOLDER_WIDTH,
  },
})

interface SkeletonLine {
  label: string
  plate: StyleProp<ViewStyle>
}

const SKELETON_LINES: readonly SkeletonLine[] = [
  { label: 'wide', plate: looks.wideLine },
  { label: 'narrow', plate: looks.narrowLine },
]

function showSkeletonLine(line: SkeletonLine) {
  return <Skeleton key={line.label} style={line.plate} />
}

export function SkeletonPreview() {
  return (
    <View style={looks.sample}>
      <Text style={looks.caption}>{copy.placeholder}</Text>

      <View style={looks.card}>
        <View style={looks.row}>
          <Skeleton style={looks.circle} />
          <View style={looks.lines}>
            {SKELETON_LINES.map(showSkeletonLine)}
          </View>
        </View>

        <Skeleton style={looks.block} />
      </View>
    </View>
  )
}
