import { useEffect, useEffectEvent, useState } from 'react'
import { type Animated, StyleSheet, View } from 'react-native'

import type { Design } from '../../design/design/design'
import { prepareStyles, useStyles } from '../../design/design-provider'
import { useMarkerStrength } from '../../hooks/use-selection-motion'
import { useMarkerPose } from '../../motion/moving-marker'
import {
  type MarkerFrame,
  type MarkerGoal,
  readHeldGoal,
  readMarkerBox,
  readRestingGoal,
} from '../../motion/moving-marker-shape'
import { readCenterBetweenPages } from './marker-places'
import { LineOverTab, OpenTab, TRAY_EDGE } from './open-tab'
import {
  type PageSide,
  placeInList,
  readListDepth,
  type TabListSize,
} from './opening'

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

export const UNDERLINE_WIDTH = 2

export function TabsMarker({
  goal,
  variant,
  list,
  pageSide,
  onMove,
}: TabsMarkerProps) {
  const styles = useStyles(createStyles)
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

  const box = readMarkerBox({
    pose,
    thickness: pickThickness(variant, listDepth),
    strength,
  })
  const place = { start: box.left, length: box.width, thickness: box.height }

  switch (variant) {
    case 'minimal':
      return null

    case 'default':
      return <OpenTab {...place} list={list} pageSide={pageSide} />

    case 'border':
      return <LineOverTab {...place} list={list} pageSide={pageSide} />

    case 'line':
    case 'underline':
      return (
        <View
          style={[
            styles.underline,
            placeInList(
              { ...place, depth: listDepth - box.height },
              list,
              pageSide,
            ),
          ]}
        />
      )

    case 'gray':
    case 'brand':
      return (
        <View
          style={[
            styles.plate,
            variant == 'brand' && styles.brandPlate,
            placeInList(
              { ...place, depth: (listDepth - box.height) / 2 },
              list,
              pageSide,
            ),
          ]}
        />
      )
  }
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

function pickThickness(variant: TabsListVariant, listDepth: number): number {
  switch (variant) {
    case 'default':
    case 'border':
      return listDepth - TRAY_EDGE

    case 'line':
    case 'underline':
      return UNDERLINE_WIDTH

    case 'gray':
    case 'brand':
    case 'minimal':
      return listDepth
  }
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    underline: {
      position: 'absolute',
      backgroundColor: design.foreground,
    },
    plate: {
      position: 'absolute',
      backgroundColor: design.secondary,
      borderRadius: design.radiusMedium,
    },
    brandPlate: {
      backgroundColor: design.primary,
    },
  })

  return styles
}

prepareStyles(createStyles)
