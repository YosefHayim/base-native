import { useEffect, useEffectEvent, useState } from 'react'
import {
  type Animated,
  type StyleProp,
  View,
  type ViewStyle,
} from 'react-native'
import { useMarkerStrength } from '../hooks/use-selection-motion'
import { useMarkerPose } from '../motion/moving-marker'
import {
  type MarkerFrame,
  type MarkerGoal,
  readHeldGoal,
  readMarkerBox,
  readRestingGoal,
} from '../motion/moving-marker-shape'
import { readCenterBetweenPages } from './tabs-marker-place'

interface MarkerAcross {
  // The side that does not move: from the top of a row, or the left of a column.
  start: number
  size: number
}

interface TabsMarkerLook {
  across: MarkerAcross
  isInColumn: boolean
  // Told on every picture where the middle is, so the words change under it.
  onMove: (center: number) => void
  style: StyleProp<ViewStyle>
}

interface TabsMarkerProps extends TabsMarkerLook {
  goal: MarkerGoal
}

interface SwipedTabsMarkerProps extends TabsMarkerLook {
  frames: readonly MarkerFrame[]
  position: Animated.Value
  selectedPage: number
}

export function TabsMarker({
  across,
  goal,
  isInColumn,
  onMove,
  style,
}: TabsMarkerProps) {
  const strength = useMarkerStrength()
  const pose = useMarkerPose(goal)
  const center = (pose.left.at + pose.right.at) / 2
  const box = readMarkerBox({ pose, thickness: across.size, strength })
  const acrossStart = across.start + (across.size - box.height) / 2

  const tellCenter = useEffectEvent(onMove)

  useEffect(
    function followCenter() {
      tellCenter(center)
    },
    [center],
  )

  if (isInColumn) {
    return (
      <View
        style={[
          style,
          {
            left: acrossStart,
            top: box.left,
            width: box.height,
            height: box.width,
          },
        ]}
      />
    )
  }

  return (
    <View
      style={[
        style,
        {
          left: box.left,
          top: acrossStart,
          width: box.width,
          height: box.height,
        },
      ]}
    />
  )
}

// While a finger swipes the pages, the marker is on its way between two tabs.
export function SwipedTabsMarker({
  frames,
  position,
  selectedPage,
  ...marker
}: SwipedTabsMarkerProps) {
  const [page, setPage] = useState(selectedPage)

  useEffect(
    function followPages() {
      const listener = position.addListener(function rememberPage({ value }) {
        setPage(value)
      })

      return function stopFollowing() {
        position.removeListener(listener)
      }
    },
    [position],
  )

  const restingFrame = frames[page]

  if (restingFrame != null) {
    return (
      <TabsMarker {...marker} goal={readRestingGoal(restingFrame, false)} />
    )
  }

  const center = readCenterBetweenPages(frames, page)

  return <TabsMarker {...marker} goal={readHeldGoal({ center, frames })} />
}
