import { Skeleton } from 'base-native/skeleton'
import { theme } from 'base-native/theme'
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'

interface SkeletonBar {
  barKey: string
  plate: StyleProp<ViewStyle>
}

export function SkeletonSample() {
  return (
    <View style={looks.card}>
      <View style={looks.line}>
        <Skeleton entrance="none" style={looks.circle} />
        <View style={looks.bars}>{skeletonBars.map(showSkeletonBar)}</View>
      </View>

      <Skeleton entrance="none" style={looks.block} />
    </View>
  )
}

const skeletonCircleSide = theme.controlHeightLarge + theme.actionGap
const skeletonBarHeight = theme.bodySize
const skeletonWideBarWidth = theme.controlHeight * 3
const skeletonNarrowBarWidth = theme.controlHeight * 2
const skeletonBlockHeight = theme.controlHeightLarge * 2
const skeletonBlockWidth =
  skeletonCircleSide + theme.dialogGap + skeletonWideBarWidth

const looks = StyleSheet.create({
  card: {
    alignItems: 'flex-start',
    gap: theme.dialogGap,
  },
  line: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: theme.dialogGap,
  },
  bars: {
    gap: theme.actionGap,
  },
  circle: {
    borderRadius: skeletonCircleSide / 2,
    height: skeletonCircleSide,
    width: skeletonCircleSide,
  },
  wideBar: {
    height: skeletonBarHeight,
    width: skeletonWideBarWidth,
  },
  narrowBar: {
    height: skeletonBarHeight,
    width: skeletonNarrowBarWidth,
  },
  block: {
    height: skeletonBlockHeight,
    width: skeletonBlockWidth,
  },
})

function showSkeletonBar(bar: SkeletonBar) {
  return <Skeleton entrance="none" key={bar.barKey} style={bar.plate} />
}

const skeletonBars: readonly SkeletonBar[] = [
  { barKey: 'wide', plate: looks.wideBar },
  { barKey: 'narrow', plate: looks.narrowBar },
]
