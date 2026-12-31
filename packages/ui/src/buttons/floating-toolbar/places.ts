import type { GrowingPose } from '../../motion/growing-shape'
import { mix, readFade } from '../../motion/growing-shape'
import {
  isSpringStill,
  type MarkerStrength,
  moveSpring,
  pickMarkerFeel,
  type Spring,
} from '../../motion/moving-marker-shape'

export const TOOL_SIDE = 44
export const PILL_PADDING = 4
export const PILL_HEIGHT = TOOL_SIDE + PILL_PADDING * 2
export const DIVIDER_ROOM = 13
export const MORE_ROW_HEIGHT = 72
export const MORE_COLUMNS = 4

const LEAST_MORE_WIDTH = 304
export const MORE_PADDING = 8

interface Named {
  id: string
}

export interface ToolGroup<Tool extends Named> {
  id: string
  tools: readonly Tool[]
}

interface ToolRoom<Tool extends Named> {
  groups: readonly ToolGroup<Tool>[]
  moreTools: readonly Tool[]
  // Null until the place around the toolbar is measured.
  roomWidth: number | null
}

interface RowSize {
  toolCount: number
  groupCount: number
  hasMore: boolean
}

export interface ToolbarSizes {
  rowWidth: number
  moreWidth: number
  moreHeight: number
  // The middle of the chosen tool, from the left end of the row.
  chosenCenter: number
}

export interface ToolbarGoal {
  isFolded: boolean
  isOpen: boolean
}

// 0 is the plain row. Folding and growing are two movements of their own, so
// one can start before the other has ended.
export interface ToolbarPose extends GrowingPose {
  fold: Spring
}

interface ToolbarMove {
  pose: ToolbarPose
  goal: ToolbarGoal
  strength: MarkerStrength
  seconds: number
}

// The tools that don't fit go to the others behind "more", from the last one on.
export function splitTools<Tool extends Named>({
  groups,
  moreTools,
  roomWidth,
}: ToolRoom<Tool>) {
  let shownGroups = groups.filter(hasTools)
  let hiddenTools = moreTools

  while (roomWidth != null && countTools(shownGroups) > 1) {
    const rowWidth = readRowWidth({
      toolCount: countTools(shownGroups),
      groupCount: shownGroups.length,
      hasMore: hiddenTools.length > 0,
    })

    if (rowWidth <= roomWidth) {
      break
    }

    const lastTool = shownGroups.at(-1)?.tools.at(-1)

    if (lastTool == null) {
      break
    }

    hiddenTools = [lastTool, ...hiddenTools]
    shownGroups = dropTool(shownGroups, lastTool.id)
  }

  return { shownGroups, hiddenTools }
}

function hasTools<Tool extends Named>(group: ToolGroup<Tool>): boolean {
  return group.tools.length > 0
}

function dropTool<Tool extends Named>(
  groups: readonly ToolGroup<Tool>[],
  toolId: string,
) {
  const smallerGroups = groups.map(function withoutTool(group) {
    const tools = group.tools.filter(function isKept(tool) {
      return tool.id != toolId
    })

    return { ...group, tools }
  })

  return smallerGroups.filter(hasTools)
}

export function countTools<Tool extends Named>(
  groups: readonly ToolGroup<Tool>[],
): number {
  let toolCount = 0

  for (const group of groups) {
    toolCount += group.tools.length
  }

  return toolCount
}

export function readRowWidth({
  toolCount,
  groupCount,
  hasMore,
}: RowSize): number {
  const slotCount = toolCount + Number(hasMore)
  const dividerCount = Math.max(groupCount - 1, 0)

  return PILL_PADDING * 2 + slotCount * TOOL_SIDE + dividerCount * DIVIDER_ROOM
}

export function readMoreSize({
  toolCount,
  rowWidth,
  roomWidth,
}: {
  toolCount: number
  rowWidth: number
  roomWidth: number | null
}) {
  const rows = Math.ceil(toolCount / MORE_COLUMNS)
  const wantedWidth = Math.max(rowWidth, LEAST_MORE_WIDTH)
  const width = Math.min(wantedWidth, roomWidth ?? wantedWidth)

  return {
    width,
    height: rows * MORE_ROW_HEIGHT + MORE_PADDING,
  }
}

// The middle of a tool in the row, or of the last place for a tool that stands
// behind "more". Without a chosen tool it is the middle of the row.
export function readToolCenter<Tool extends Named>({
  groups,
  hiddenTools,
  toolId,
}: {
  groups: readonly ToolGroup<Tool>[]
  hiddenTools: readonly Tool[]
  toolId: string | null
}): number {
  let left = PILL_PADDING

  for (const [groupPlace, group] of groups.entries()) {
    if (groupPlace > 0) {
      left += DIVIDER_ROOM
    }

    for (const tool of group.tools) {
      if (tool.id == toolId) {
        return left + TOOL_SIDE / 2
      }

      left += TOOL_SIDE
    }
  }

  const isBehindMore = hiddenTools.some(function isChosen(tool) {
    return tool.id == toolId
  })

  if (isBehindMore) {
    return left + TOOL_SIDE / 2
  }

  return readRowWidthOf(groups, hiddenTools) / 2
}

export function readRowWidthOf<Tool extends Named>(
  groups: readonly ToolGroup<Tool>[],
  hiddenTools: readonly Tool[],
): number {
  return readRowWidth({
    toolCount: countTools(groups),
    groupCount: groups.length,
    hasMore: hiddenTools.length > 0,
  })
}

export function createRestingToolbar(goal: ToolbarGoal): ToolbarPose {
  const growth = readGrowthGoal(goal)

  return {
    across: { at: growth, speed: 0 },
    down: { at: growth, speed: 0 },
    fold: { at: Number(goal.isFolded), speed: 0 },
  }
}

export function moveToolbar({
  pose,
  goal,
  strength,
  seconds,
}: ToolbarMove): ToolbarPose {
  const { leading, following } = pickMarkerFeel(strength)
  const growth = readGrowthGoal(goal)
  const fold = Number(goal.isFolded)
  let across = leading
  let down = following

  // Closing, it runs down first and gets narrow last, so nothing is cut off.
  if (growth == 0) {
    across = { stiffness: 420, damping: 1 }
    down = { stiffness: 900, damping: 1 }
  }

  return {
    across: moveSpring({
      spring: pose.across,
      goal: growth,
      ...across,
      seconds,
    }),
    down: moveSpring({ spring: pose.down, goal: growth, ...down, seconds }),
    fold: moveSpring({
      spring: pose.fold,
      goal: fold,
      ...pickFoldPull(strength),
      seconds,
    }),
  }
}

// A long way for a small thing, so it is a little slower than a marker.
function pickFoldPull(strength: MarkerStrength) {
  if (strength == 'classic') {
    return { stiffness: 420, damping: 1 }
  }

  return { stiffness: 260, damping: 0.78 }
}

export function isToolbarStill(pose: ToolbarPose, goal: ToolbarGoal): boolean {
  const growth = readGrowthGoal(goal)

  return (
    isShareStill(pose.across, growth) &&
    isShareStill(pose.down, growth) &&
    isShareStill(pose.fold, Number(goal.isFolded))
  )
}

// A folded toolbar has nothing to show above it.
function readGrowthGoal({ isFolded, isOpen }: ToolbarGoal): number {
  return Number(isOpen && isFolded == false)
}

// The shares run from 0 to 1 over a way of about 250 pixels.
const PIXELS_PER_SHARE = 250

function isShareStill(share: Spring, goal: number): boolean {
  const spring = {
    at: share.at * PIXELS_PER_SHARE,
    speed: share.speed * PIXELS_PER_SHARE,
  }

  return isSpringStill(spring, goal * PIXELS_PER_SHARE)
}

// The pill closes around the chosen tool: while it gets narrow, the row slides
// until that tool stands in its middle.
export function readToolbarPicture(sizes: ToolbarSizes, pose: ToolbarPose) {
  const { rowWidth, moreWidth, moreHeight, chosenCenter } = sizes
  const fold = pose.fold.at
  const openWidth = mix(rowWidth, moreWidth, pose.across.at)
  const width = Math.max(mix(openWidth, PILL_HEIGHT, fold), TOOL_SIDE)
  const moreShown = Math.max(moreHeight * pose.down.at, 0)
  const keptFold = Math.min(Math.max(fold, 0), 1)
  const rowLeft = (width - rowWidth) / 2
  const foldedRowLeft = width / 2 - chosenCenter

  return {
    width,
    height: PILL_HEIGHT + moreShown,
    rowLeft: mix(rowLeft, foldedRowLeft, keptFold),
    // The other tools are gone before the pill is a circle.
    otherToolsShare: 1 - readFade({ share: fold, startsAt: 0.1, endsAt: 0.7 }),
    moreShare: readFade({ share: pose.down.at, startsAt: 0.25, endsAt: 0.85 }),
  }
}

interface KeyStep {
  key: string
  place: number
  last: number
  isRightToLeft: boolean
}

// The arrows follow the screen, so they turn around with the reading direction.
export function readNextPlace({
  key,
  place,
  last,
  isRightToLeft,
}: KeyStep): number {
  if (key == 'Home') {
    return 0
  }

  if (key == 'End') {
    return last
  }

  if (key != 'ArrowLeft' && key != 'ArrowRight') {
    return place
  }

  const isForward = (key == 'ArrowRight') != isRightToLeft

  if (isForward) {
    return Math.min(place + 1, last)
  }

  return Math.max(place - 1, 0)
}

export interface ScrollMemory {
  offset: number
  // Where the finger last turned around.
  turnedAt: number
  isFolded: boolean
}

const FOLDS_AFTER = 24
const OPENS_AFTER = 32
const TOP_OF_PAGE = 8

// Reading on folds the toolbar, going back a little opens it again. Small shakes
// of a finger change nothing, and at the top it is always open.
export function followScroll(
  memory: ScrollMemory,
  nextOffset: number,
): ScrollMemory {
  const { offset, isFolded } = memory
  let turnedAt = memory.turnedAt

  if (nextOffset <= TOP_OF_PAGE) {
    return { offset: nextOffset, turnedAt: nextOffset, isFolded: false }
  }

  const wentDown = offset > turnedAt
  const wentUp = offset < turnedAt
  const goesUpNow = nextOffset < offset
  const goesDownNow = nextOffset > offset

  if ((wentDown && goesUpNow) || (wentUp && goesDownNow)) {
    turnedAt = offset
  }

  const way = nextOffset - turnedAt

  if (way > FOLDS_AFTER) {
    return { offset: nextOffset, turnedAt, isFolded: true }
  }

  if (way < -OPENS_AFTER) {
    return { offset: nextOffset, turnedAt, isFolded: false }
  }

  return { offset: nextOffset, turnedAt, isFolded }
}
