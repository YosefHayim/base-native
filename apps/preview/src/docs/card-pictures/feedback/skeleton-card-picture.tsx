import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'
import { design } from 'touchmade/design'
import { Skeleton } from 'touchmade/skeleton'

interface SkeletonBar {
  barKey: string
  plate: StyleProp<ViewStyle>
}

export function SkeletonCardPicture() {
  return (
    <View style={styles.card}>
      <View style={styles.line}>
        <Skeleton entrance="none" style={styles.circle} />
        <View style={styles.bars}>{skeletonBars.map(showSkeletonBar)}</View>
      </View>

      <Skeleton entrance="none" style={styles.block} />
    </View>
  )
}

const skeletonCircleSide = design.controlHeightLarge + design.actionGap
const skeletonBarHeight = design.bodySize
const skeletonWideBarWidth = design.controlHeight * 3
const skeletonNarrowBarWidth = design.controlHeight * 2
const skeletonBlockHeight = design.controlHeightLarge * 2
const skeletonBlockWidth =
  skeletonCircleSide + design.dialogGap + skeletonWideBarWidth

const styles = StyleSheet.create({
  card: {
    alignItems: 'flex-start',
    gap: design.dialogGap,
  },
  line: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: design.dialogGap,
  },
  bars: {
    gap: design.actionGap,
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
  { barKey: 'wide', plate: styles.wideBar },
  { barKey: 'narrow', plate: styles.narrowBar },
]
