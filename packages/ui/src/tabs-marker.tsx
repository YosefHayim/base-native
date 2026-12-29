import { useEffect, useEffectEvent, useState } from 'react'
import { type Animated, StyleSheet, View } from 'react-native'
import Svg, { Path } from 'react-native-svg'
import type { Design } from './design'
import { prepareLooks, useDesign, useLooks } from './design-provider'
import { useMarkerPose } from './moving-marker'
import {
  type MarkerFrame,
  type MarkerGoal,
  readHeldGoal,
  readMarkerBox,
  readRestingGoal,
} from './moving-marker-shape'
import { readCenterBetweenPages } from './tabs-marker-place'
import {
  drawLineOverTab,
  drawOpenTab,
  type PageSide,
  placeMarker,
  readListDepth,
  type TabListSize,
} from './tabs-opening'
import { useMarkerStrength } from './use-selection-motion'

export type TabsListVariant =
  'default' | 'line' | 'brand' | 'gray' | 'border' | 'minimal' | 'underline'

interface TabsMarkerLook {
  variant: TabsListVariant
  list: TabListSize
  pageSide: PageSide
  // Told on every picture where the middle is, so the words change under it.
  onMove: (center: number) => void
}

interface TabsMarkerProps extends TabsMarkerLook {
  goal: MarkerGoal
}

interface SwipedTabsMarkerProps extends TabsMarkerLook {
  frames: readonly MarkerFrame[]
  position: Animated.Value
  selectedPage: number
}

// The tray stays this wide around the open tab.
export const TRAY_EDGE = 4

export const OUTLINE_WIDTH = 1.5
export const UNDERLINE_WIDTH = 2

export function TabsMarker({
  goal,
  variant,
  list,
  pageSide,
  onMove,
}: TabsMarkerProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()
  const strength = useMarkerStrength()
  const pose = useMarkerPose(goal)
  const center = (pose.left.at + pose.right.at) / 2
  const listDepth = readListDepth(list, pageSide)
  const tellCenter = useEffectEvent(onMove)

  useEffect(
    function followCenter() {
      tellCenter(center)
    },
    [center],
  )

  if (variant == 'minimal') {
    return null
  }

  if (variant == 'default' || variant == 'border') {
    const thickness = listDepth - TRAY_EDGE
    const box = readMarkerBox({ pose, thickness, strength })
    const opening = {
      start: box.left,
      end: box.left + box.width,
      top: listDepth - box.height,
      base: listDepth,
      corner: readTabCorner(design),
      list,
      pageSide,
    }

    if (variant == 'default') {
      return (
        <Svg height={list.height} width={list.width}>
          <Path d={drawOpenTab(opening)} fill={design.background} />
        </Svg>
      )
    }

    // A line is drawn half on each side of its path, and none may be cut off.
    const lineBase = listDepth - OUTLINE_WIDTH / 2

    return (
      <Svg height={list.height} width={list.width}>
        <Path
          d={drawLineOverTab({ ...opening, base: lineBase })}
          fill="none"
          stroke={design.foreground}
          strokeWidth={OUTLINE_WIDTH}
        />
      </Svg>
    )
  }

  if (variant == 'line' || variant == 'underline') {
    const box = readMarkerBox({ pose, thickness: UNDERLINE_WIDTH, strength })
    const place = placeMarker(
      {
        start: box.left,
        length: box.width,
        depth: listDepth - UNDERLINE_WIDTH,
        thickness: UNDERLINE_WIDTH,
      },
      list,
      pageSide,
    )

    return <View style={[looks.marker, looks.inkMarker, place]} />
  }

  const box = readMarkerBox({ pose, thickness: listDepth, strength })
  const place = placeMarker(
    {
      start: box.left,
      length: box.width,
      depth: (listDepth - box.height) / 2,
      thickness: box.height,
    },
    list,
    pageSide,
  )

  return (
    <View
      style={[
        looks.marker,
        looks.plate,
        variant == 'brand' && looks.brandPlate,
        place,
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

// The edge around the open tab stays even, also around its corners.
export function readTabCorner(design: Design): number {
  return Math.max(design.radiusLarge - TRAY_EDGE, 0)
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    marker: {
      position: 'absolute',
    },
    inkMarker: {
      backgroundColor: design.foreground,
    },
    plate: {
      backgroundColor: design.secondary,
      borderRadius: design.radiusMedium,
    },
    brandPlate: {
      backgroundColor: design.primary,
    },
  })

  return looks
}

prepareLooks(describeLooks)
