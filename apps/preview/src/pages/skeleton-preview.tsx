import { Skeleton } from 'base-native/skeleton'
import { theme } from 'base-native/theme'
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'
import copy from '@/copy/skeleton.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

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

export function SkeletonPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.shapesNote} title={copy.shapesTitle}>
        <SampleCase api={copy.shapesApi} name={copy.placeholder} span="half">
          <SkeletonCard />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

const looks = StyleSheet.create({
  card: {
    alignItems: 'flex-start',
    backgroundColor: theme.background,
    borderRadius: theme.radiusMedium,
    gap: theme.dialogGap,
    padding: theme.dialogGap,
  },
  avatarLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.dialogGap,
  },
  lines: {
    alignItems: 'flex-start',
    gap: theme.actionGap,
  },
  circle: {
    width: 48,
    height: 48,
    borderRadius: 999,
  },
  wideLine: {
    height: 16,
    width: 240,
  },
  narrowLine: {
    height: 16,
    width: 200,
  },
  block: {
    height: 80,
    width: 240,
  },
})

const SKELETON_LINES: readonly SkeletonLine[] = [
  { label: 'wide', plate: looks.wideLine },
  { label: 'narrow', plate: looks.narrowLine },
]
