import { StyleSheet, View } from 'react-native'

import type { Design } from '../../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/design-provider'
import {
  type PageSide,
  pickOutline,
  pickRoundCorners,
  placeInList,
  readFeet,
  readListDepth,
  readListLength,
  type TabListSize,
} from './opening'

interface OpenTabProps {
  start: number
  length: number
  thickness: number
  list: TabListSize
  pageSide: PageSide
}

// The tray stays this wide around the open tab.
export const TRAY_EDGE = 4

// A browser rounds a border and a line of 1.5 differently, and they must meet.
export const OUTLINE_WIDTH = 1

// The tray is cut open here, so the tab and its page are one sheet.
export function OpenTab(openTab: OpenTabProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const { start, length, list, pageSide } = openTab
  const end = start + length
  // Half a pixel would leave a thin line of the tray under the open tab.
  const thickness = Math.round(openTab.thickness)
  const listDepth = readListDepth(list, pageSide)
  const listLength = readListLength(list, pageSide)
  const corner = readTabCorner(design)
  const { before, after } = readFeet({ start, end, corner, listLength })

  const tabPlace = placeInList(
    { start, length, depth: listDepth - thickness, thickness },
    list,
    pageSide,
  )
  const footBeforePlace = placeInList(
    {
      start: start - before,
      length: before,
      depth: listDepth - before,
      thickness: before,
    },
    list,
    pageSide,
  )
  const footAfterPlace = placeInList(
    {
      start: end,
      length: after,
      depth: listDepth - after,
      thickness: after,
    },
    list,
    pageSide,
  )

  // The tray's own corner lies on each foot, and what it leaves free is round.
  return (
    <>
      <View
        style={[styles.page, pickRoundCorners(pageSide, corner).tab, tabPlace]}
      />
      <View style={[styles.page, footBeforePlace]}>
        <View
          style={[
            styles.trayCorner,
            pickRoundCorners(pageSide, before).footBefore,
          ]}
        />
      </View>
      <View style={[styles.page, footAfterPlace]}>
        <View
          style={[
            styles.trayCorner,
            pickRoundCorners(pageSide, after).footAfter,
          ]}
        />
      </View>
    </>
  )
}

// One line along the whole list that climbs over the open tab.
export function LineOverTab(openTab: OpenTabProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const { start, length, list, pageSide } = openTab
  const end = start + length
  const thickness = Math.round(openTab.thickness)
  const listDepth = readListDepth(list, pageSide)
  const listLength = readListLength(list, pageSide)
  const corner = readTabCorner(design)
  const { before, after } = readFeet({ start, end, corner, listLength })
  // Both sides of the tab end at the same height, so both feet are as large.
  const foot = Math.floor(Math.min(before, after))
  const tabCorners = pickRoundCorners(pageSide, corner)
  const footCorners = pickRoundCorners(pageSide, foot)
  const outline = pickOutline(pageSide, OUTLINE_WIDTH)

  // A foot turns into the side of the tab, so both lie on the same line.
  const lineEndsAt = start + OUTLINE_WIDTH - foot
  const lineGoesOnAt = end - OUTLINE_WIDTH + foot

  const tabPlace = placeInList(
    {
      start,
      length,
      depth: listDepth - thickness,
      thickness: thickness - foot,
    },
    list,
    pageSide,
  )
  const footBeforePlace = placeInList(
    {
      start: lineEndsAt,
      length: foot,
      depth: listDepth - foot,
      thickness: foot,
    },
    list,
    pageSide,
  )
  const footAfterPlace = placeInList(
    {
      start: end - OUTLINE_WIDTH,
      length: foot,
      depth: listDepth - foot,
      thickness: foot,
    },
    list,
    pageSide,
  )
  const lineBeforePlace = placeInList(
    {
      start: 0,
      length: Math.max(lineEndsAt, 0),
      depth: listDepth - OUTLINE_WIDTH,
      thickness: OUTLINE_WIDTH,
    },
    list,
    pageSide,
  )
  const lineAfterPlace = placeInList(
    {
      start: lineGoesOnAt,
      length: Math.max(listLength - lineGoesOnAt, 0),
      depth: listDepth - OUTLINE_WIDTH,
      thickness: OUTLINE_WIDTH,
    },
    list,
    pageSide,
  )

  return (
    <>
      <View style={[styles.line, lineBeforePlace]} />
      <View
        style={[
          styles.outline,
          outline.footBefore,
          footCorners.footBefore,
          footBeforePlace,
        ]}
      />
      <View style={[styles.outline, outline.tab, tabCorners.tab, tabPlace]} />
      <View
        style={[
          styles.outline,
          outline.footAfter,
          footCorners.footAfter,
          footAfterPlace,
        ]}
      />
      <View style={[styles.line, lineAfterPlace]} />
    </>
  )
}

// The edge around the open tab stays even, also around its corners.
export function readTabCorner(design: Design): number {
  return Math.max(design.radiusLarge - TRAY_EDGE, 0)
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    page: {
      position: 'absolute',
      backgroundColor: design.background,
    },
    trayCorner: {
      flex: 1,
      backgroundColor: design.secondary,
    },
    outline: {
      position: 'absolute',
      borderColor: design.foreground,
    },
    line: {
      position: 'absolute',
      backgroundColor: design.foreground,
    },
  })

  return styles
}

prepareStyles(createStyles)
