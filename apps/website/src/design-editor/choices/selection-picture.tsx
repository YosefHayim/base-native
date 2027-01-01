import { Animated, StyleSheet, View } from 'react-native'
import type { SelectionMotion } from 'touchmade/design'

import { docsColors } from '@/docs/theme/docs-colors'

import type { PaintedPictureProps } from './choice-tile'
import { useReplay } from './use-replay'

interface SelectionPictureProps extends PaintedPictureProps {
  selection: SelectionMotion
}

const CELL_WIDTH = 17

// A marker on its way to the other side. Liquid: the front edge runs ahead.
// Classic: both edges go together.
export function SelectionPicture({
  selection,
  paint,
  playCount,
  isPlaying,
}: SelectionPictureProps) {
  const progress = useReplay(playCount, 900)
  let backEdgeWaits = 0

  if (selection == 'liquid') {
    backEdgeWaits = 0.45
  }

  const left = progress.interpolate({
    inputRange: [0, backEdgeWaits, 1],
    outputRange: [0, 0, CELL_WIDTH * 2],
  })
  const right = progress.interpolate({
    inputRange: [0, 1 - backEdgeWaits, 1],
    outputRange: [CELL_WIDTH * 2, 0, 0],
  })

  return (
    <View style={styles.track}>
      {isPlaying == false && (
        <View
          style={[
            styles.markerBefore,
            selection == 'liquid' && styles.stretchedMarkerBefore,
            { backgroundColor: paint },
          ]}
        />
      )}
      <Animated.View
        style={[styles.marker, { backgroundColor: paint, left, right }]}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  track: {
    width: CELL_WIDTH * 3 + 4,
    height: 18,
    padding: 2,
    borderRadius: 9,
    backgroundColor: docsColors.fill,
  },
  marker: {
    position: 'absolute',
    top: 2,
    bottom: 2,
    marginHorizontal: 2,
    borderRadius: 7,
  },
  markerBefore: {
    position: 'absolute',
    top: 2,
    bottom: 2,
    left: 2,
    width: CELL_WIDTH,
    borderRadius: 7,
    opacity: 0.22,
  },
  stretchedMarkerBefore: {
    top: 5,
    bottom: 5,
    width: CELL_WIDTH * 2 + 8,
  },
})
