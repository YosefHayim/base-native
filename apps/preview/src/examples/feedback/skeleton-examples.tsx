import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'
import { design } from 'touchmade/design'
import { Skeleton } from 'touchmade/skeleton'
import copy from '@/copy/skeleton.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

const CIRCLE_SIZE = 48
const LINE_HEIGHT = 16
const PLACEHOLDER_WIDTH = 240

interface SkeletonLine {
  label: string
  plate: StyleProp<ViewStyle>
}

function showSkeletonLine(line: SkeletonLine) {
  return <Skeleton entrance="none" key={line.label} style={line.plate} />
}

function SkeletonCard() {
  return (
    <View style={looks.card}>
      <View style={looks.avatarLine}>
        <Skeleton entrance="none" style={looks.circle} />
        <View style={looks.lines}>{SKELETON_LINES.map(showSkeletonLine)}</View>
      </View>

      <Skeleton entrance="none" style={looks.block} />
    </View>
  )
}

export function SkeletonExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.shapesNote} title={copy.shapesTitle}>
        <ExampleCase api={copy.shapesApi} name={copy.placeholder} span="half">
          <SkeletonCard />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

const narrowLineWidth = 200
const blockHeight = 80
const circleRadius = 999

const looks = StyleSheet.create({
  card: {
    alignItems: 'flex-start',
    backgroundColor: design.background,
    borderRadius: design.radiusMedium,
    gap: design.dialogGap,
    padding: design.dialogGap,
  },
  avatarLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: design.dialogGap,
  },
  lines: {
    alignItems: 'flex-start',
    gap: design.actionGap,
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

const SKELETON_LINES: readonly SkeletonLine[] = [
  { label: 'wide', plate: looks.wideLine },
  { label: 'narrow', plate: looks.narrowLine },
]
