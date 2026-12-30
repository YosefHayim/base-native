import { useEffect, useEffectEvent } from 'react'
import { StyleSheet, View } from 'react-native'

import { useRightToLeft } from '../hooks/use-right-to-left'
import { useMarkerStrength } from '../hooks/use-selection-motion'
import { MarkerLane, useMarkerPose } from '../motion/moving-marker'
import { readMarkerBox } from '../motion/moving-marker-shape'
import type { TabDropProps } from './tab-drop'

// How much larger the tabs get inside the drop while it moves.
const ENLARGED_BY = 0.22
// The room between the drop and the edge of the row.
const EDGE_ROOM = 3
const TINT = 'rgba(127, 127, 127, 0.1)'
const RIM = 'rgba(127, 127, 127, 0.35)'
const LIGHT_EDGE = 'inset 0 1px 2px rgba(255, 255, 255, 0.6)'

// A clear drop that glides in front of the tabs and enlarges what is under it.
export function GlassDrop({
  children,
  goal,
  row,
  rowStyle,
  surface,
  onMove,
}: TabDropProps) {
  const pose = useMarkerPose(goal)
  const strength = useMarkerStrength()
  const isRightToLeft = useRightToLeft()
  const center = (pose.left.at + pose.right.at) / 2

  const tellCenter = useEffectEvent(onMove)

  useEffect(
    function followCenter() {
      tellCenter(center)
    },
    [center],
  )

  const thickness = row.height - EDGE_ROOM * 2
  const box = readMarkerBox({ pose, thickness, strength })
  const top = (row.height - box.height) / 2
  // It lies flat again when it rests.
  const lift = Math.min(box.lift, 1)
  const scale = 1 + lift * ENLARGED_BY
  const shadow = `0 ${2 + lift * 4}px ${6 + lift * 10}px rgba(0, 0, 0, 0.18)`
  let direction: 'ltr' | 'rtl' = 'ltr'

  if (isRightToLeft) {
    direction = 'rtl'
  }

  return (
    <MarkerLane style={styles.lane}>
      <View
        style={[
          styles.drop,
          {
            width: box.width,
            height: box.height,
            borderRadius: box.height / 2,
            backgroundColor: surface,
            boxShadow: `${shadow}, ${LIGHT_EDGE}`,
            transform: [{ translateX: box.left }, { translateY: top }],
          },
        ]}
      >
        {/* The row again, moved the other way, so it stays where it was. */}
        <View
          style={[
            styles.copy,
            {
              width: row.width,
              height: row.height,
              transformOrigin: [center, row.height / 2, 0],
              transform: [
                { translateX: -box.left },
                { translateY: -top },
                { scale },
              ],
            },
          ]}
        >
          {/* Its own direction, inside a frame that counts from the left. */}
          <View
            dir={direction}
            style={[
              rowStyle,
              { direction, width: row.width, height: row.height },
            ]}
          >
            {children}
          </View>
        </View>
        <View style={styles.glass} />
      </View>
    </MarkerLane>
  )
}

const styles = StyleSheet.create({
  lane: {
    justifyContent: 'flex-start',
  },
  drop: {
    overflow: 'hidden',
    borderCurve: 'continuous',
  },
  copy: {
    position: 'absolute',
    top: 0,
    start: 0,
  },
  glass: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    start: 0,
    end: 0,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: RIM,
    backgroundColor: TINT,
  },
})
