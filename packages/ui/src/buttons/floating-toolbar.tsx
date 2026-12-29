import { Fragment, useRef, useState } from 'react'
import {
  type KeyDownEvent,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useLooks, useVibration } from '../design/design-provider'
import { drawInsideRing } from '../design/inside-ring'
import type { SomeWords } from '../design/language'
import { nameWithChoice } from '../design/spoken-name'
import { useBackButton } from '../hooks/use-back-button'
import { useControlledOpen } from '../hooks/use-controlled-open'
import { useMarkerChoices } from '../hooks/use-marker-choices'
import { useMovingPose } from '../hooks/use-moving-pose'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { useMarkerStrength } from '../hooks/use-selection-motion'
import { useWords } from '../hooks/use-words'
import { Icon, type IconName } from '../icons/icon'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { MovingMarker } from '../motion/moving-marker'
import { pickPhoneDirection } from '../motion/moving-number'
import {
  createRestingToolbar,
  DIVIDER_ROOM,
  followScroll,
  isToolbarStill,
  MORE_COLUMNS,
  MORE_PADDING,
  moveToolbar,
  PILL_HEIGHT,
  PILL_PADDING,
  readMoreSize,
  readNextPlace,
  readRowWidthOf,
  readToolbarPicture,
  readToolCenter,
  type ScrollMemory,
  splitTools,
  TOOL_SIDE,
  type ToolbarPose,
  type ToolGroup,
} from './floating-toolbar-shape'
import {
  type FloatingTool,
  MoreTool,
  RowTool,
  readToolbarRadius,
} from './floating-toolbar-tool'

export type { FloatingTool } from './floating-toolbar-tool'

// React Native's View types omit inert. React Native Web gives it to the element,
// where it keeps the keyboard and the screen reader out.
declare module 'react-native' {
  interface ViewProps {
    inert?: boolean
  }
}

interface FloatingToolbarWords {
  tools: string
  showTools: string
  moreTools: string
  fewerTools: string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    floatingToolbar: FloatingToolbarWords
  }
}

const englishWords = {
  // Only heard, with a screen reader.
  tools: 'Tools',
  showTools: 'Show tools',
  moreTools: 'More tools',
  fewerTools: 'Fewer tools',
}

export type FloatingToolGroup = ToolGroup<FloatingTool>

interface FloatingToolbarProps {
  // A thin line stands between two groups.
  groups: readonly FloatingToolGroup[]
  // Behind the last button. Tools that find no room go there too.
  moreTools?: readonly FloatingTool[]
  // The id of the chosen tool, or null for none.
  value?: string | null
  defaultValue?: string | null
  onValueChange?: (toolId: string) => void
  folded?: boolean
  defaultFolded?: boolean
  onFoldedChange?: (isFolded: boolean) => void
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (isOpen: boolean) => void
  // The edge it stands at. It grows away from it.
  side?: 'top' | 'bottom'
  label?: string
  words?: SomeWords<FloatingToolbarWords>
  entrance?: EntrancePreset
  style?: StyleProp<ViewStyle>
}

export function FloatingToolbar({
  groups,
  moreTools = NO_TOOLS,
  value,
  defaultValue = null,
  onValueChange,
  folded,
  defaultFolded = false,
  onFoldedChange,
  open,
  defaultOpen = false,
  onOpenChange,
  side = 'bottom',
  label,
  words: ownWords,
  entrance,
  style,
}: FloatingToolbarProps) {
  const looks = useLooks(describeLooks)
  const words = useWords('floatingToolbar', englishWords, {
    ...ownWords,
    tools: label ?? ownWords?.tools,
  })
  const vibrate = useVibration()
  const strength = useMarkerStrength()
  const isRightToLeft = useRightToLeft()
  const folding = useControlledOpen(folded, defaultFolded, onFoldedChange)
  const growing = useControlledOpen(open, defaultOpen, onOpenChange)
  const [roomWidth, setRoomWidth] = useState<number | null>(null)
  const [storedId, setStoredId] = useState(defaultValue)
  const nodes = useRef(new Map<string, ViewInstance>())
  const focusedSlot = useRef<string | null>(null)

  const { shownGroups, hiddenTools } = splitTools({
    groups,
    moreTools,
    roomWidth,
  })
  const hasMore = hiddenTools.length > 0
  const isFolded = folding.isOpen
  const isOpen = growing.isOpen && isFolded == false && hasMore

  useBackButton(isOpen, closeMore)

  const chosenId = readChosenId(value, storedId)
  const rowTools = shownGroups.flatMap(function listTools(group) {
    return group.tools
  })
  const hiddenChoice = hiddenTools.find(isChosen)
  const chosenTool = rowTools.find(isChosen) ?? hiddenChoice
  const markedSlot = pickMarkedSlot()
  const marker = useMarkerChoices({ value: markedSlot, onChoose: pressSlot })

  const rowWidth = readRowWidthOf(shownGroups, hiddenTools)
  const moreSize = readMoreSize({
    toolCount: hiddenTools.length,
    rowWidth,
    roomWidth,
  })
  const goal = { isFolded, isOpen }
  const pose = useMovingPose<ToolbarPose>({
    restingPose: createRestingToolbar(goal),
    movePose: function moveToGoal(frame) {
      return moveToolbar({ ...frame, goal, strength })
    },
    isStill: function isAtGoal(lastPose) {
      return isToolbarStill(lastPose, goal)
    },
  })
  const picture = readToolbarPicture(
    {
      rowWidth,
      moreWidth: moreSize.width,
      moreHeight: moreSize.height,
      chosenCenter: readChosenCenter(),
    },
    pose,
  )
  const showsMore = isOpen || pose.down.at > 0.01

  function isChosen(tool: FloatingTool) {
    return tool.id == chosenId
  }

  // A tool from behind "more" borrows its button, so the choice is always seen.
  function pickMarkedSlot() {
    if (hiddenChoice != null) {
      return MORE_SLOT
    }

    return chosenTool?.id ?? null
  }

  function readChosenCenter() {
    const fromStart = readToolCenter({
      groups: shownGroups,
      hiddenTools,
      toolId: chosenId,
    })

    if (isRightToLeft) {
      return rowWidth - fromStart
    }

    return fromStart
  }

  function measureRoom(event: LayoutChangeEvent) {
    setRoomWidth(event.nativeEvent.layout.width)
  }

  function closeMore() {
    growing.changeOpen(false)
  }

  function unfold() {
    // What was open before it folded stays closed now.
    if (growing.isOpen) {
      closeMore()
    }

    folding.changeOpen(false)
  }

  function runTool(tool: FloatingTool) {
    if (tool.onPress != null) {
      tool.onPress()
      return
    }

    if (tool.id == chosenId) {
      return
    }

    vibrate('tick')
    setStoredId(tool.id)
    onValueChange?.(tool.id)
  }

  function pressSlot(slot: string) {
    if (slot == MORE_SLOT) {
      growing.changeOpen(isOpen == false)
      return
    }

    const pressedTool = rowTools.find(function isPressed(tool) {
      return tool.id == slot
    })

    if (pressedTool != null) {
      runTool(pressedTool)
    }
  }

  function focusSlot(slot: string) {
    nodes.current.get(slot)?.focus()
  }

  function followKeys(event: KeyDownEvent) {
    const { key } = event.nativeEvent

    if (key == 'Escape' && isOpen) {
      event.stopPropagation()
      closeMore()
      focusSlot(MORE_SLOT)
      return
    }

    const nextSlot = findNextSlot(key)

    if (nextSlot != null) {
      event.preventDefault()
      focusSlot(nextSlot)
    }
  }

  // The arrows walk along the row, and on into the tools behind "more".
  function findNextSlot(key: string) {
    const slots = rowTools.map(readToolId)

    if (hasMore) {
      slots.push(MORE_SLOT)
    }

    if (isOpen) {
      slots.push(...hiddenTools.map(readToolId))
    }

    const place = slots.findIndex(function hasFocus(slot) {
      return slot == focusedSlot.current
    })
    const nextPlace = readNextPlace({
      key,
      place,
      last: slots.length - 1,
      isRightToLeft,
    })

    if (nextPlace == place) {
      return null
    }

    return slots[nextPlace]
  }

  function rememberNode(slot: string, node: ViewInstance | null) {
    if (node == null) {
      nodes.current.delete(slot)
      return
    }

    nodes.current.set(slot, node)
  }

  function rememberFocus(slot: string) {
    focusedSlot.current = slot
  }

  function readSlotOpacity(slot: string) {
    if (slot == markedSlot) {
      return 1
    }

    return picture.otherToolsShare
  }

  function isUnderMarker(slot: string) {
    return markedSlot != null && marker.shownValue == slot
  }

  function showRowTool(tool: FloatingTool) {
    return (
      <RowTool
        canBeChosen={tool.onPress == null}
        isChosen={isChosen(tool)}
        isUnderMarker={isUnderMarker(tool.id)}
        key={tool.id}
        marker={marker}
        opacity={readSlotOpacity(tool.id)}
        tool={tool}
        onFocusTool={rememberFocus}
        onNode={rememberNode}
      />
    )
  }

  function showGroup(group: FloatingToolGroup, place: number) {
    return (
      <Fragment key={group.id}>
        {place > 0 && (
          <View style={[looks.divider, { opacity: picture.otherToolsShare }]} />
        )}
        {group.tools.map(showRowTool)}
      </Fragment>
    )
  }

  function showMoreTool(tool: FloatingTool) {
    function pressMoreTool() {
      runTool(tool)
      closeMore()
      focusSlot(MORE_SLOT)
    }

    return (
      <MoreTool
        isChosen={isChosen(tool)}
        key={tool.id}
        onPress={pressMoreTool}
        tool={tool}
        width={(moreSize.width - MORE_PADDING * 2) / MORE_COLUMNS}
        onFocusTool={rememberFocus}
        onNode={rememberNode}
      />
    )
  }

  const moreButton = {
    id: MORE_SLOT,
    label: pickMoreLabel(words, isOpen),
    icon: pickMoreIcon(isOpen, hiddenChoice),
  }
  const isAtTop = side == 'top'
  let pageDirection: 'ltr' | 'rtl' = 'ltr'

  if (isRightToLeft) {
    pageDirection = 'rtl'
  }

  // Places are measured from the left, so between the frame and the tools left
  // stays left.
  return (
    <View
      pointerEvents="box-none"
      style={[looks.frame, looks.atBottom, isAtTop && looks.atTop, style]}
    >
      <View
        dir="ltr"
        onLayout={measureRoom}
        pointerEvents="box-none"
        style={[looks.room, pickPhoneDirection('ltr')]}
      >
        <Entrance preset={entrance}>
          <View
            accessibilityLabel={words.tools}
            onKeyDown={followKeys}
            role="toolbar"
            style={[
              looks.pill,
              { width: picture.width, height: picture.height },
            ]}
          >
            <View style={looks.window}>
              <View
                aria-hidden={isFolded}
                dir={pageDirection}
                inert={isFolded}
                style={[
                  looks.row,
                  isAtTop && looks.rowAtTop,
                  pickPhoneDirection(pageDirection),
                  { left: picture.rowLeft, width: rowWidth },
                ]}
                {...marker.touches}
              >
                {marker.goal != null && (
                  <MovingMarker
                    goal={marker.goal}
                    onMove={marker.followMarker}
                    radius={PILL_HEIGHT}
                    raised={false}
                    style={looks.marker}
                    thickness={marker.thickness}
                  />
                )}

                {shownGroups.map(showGroup)}

                {hasMore && (
                  <RowTool
                    canBeChosen={hiddenChoice != null}
                    isChosen={false}
                    isExpanded={isOpen}
                    isUnderMarker={isUnderMarker(MORE_SLOT)}
                    marker={marker}
                    opacity={readSlotOpacity(MORE_SLOT)}
                    tool={moreButton}
                    onFocusTool={rememberFocus}
                    onNode={rememberNode}
                  />
                )}
              </View>

              {showsMore && (
                <View
                  aria-hidden={isOpen == false}
                  dir={pageDirection}
                  inert={isOpen == false}
                  style={[
                    looks.more,
                    isAtTop && looks.moreAtTop,
                    pickPhoneDirection(pageDirection),
                    {
                      left: (picture.width - moreSize.width) / 2,
                      width: moreSize.width,
                      height: moreSize.height,
                      opacity: picture.moreShare,
                    },
                  ]}
                >
                  {hiddenTools.map(showMoreTool)}
                </View>
              )}

              {isFolded && (
                <Pressable
                  accessibilityLabel={nameWithChoice(
                    words.showTools,
                    chosenTool?.label,
                  )}
                  accessibilityRole="button"
                  aria-expanded={false}
                  onPress={unfold}
                  style={looks.unfold}
                >
                  {chosenTool == null && (
                    <View style={{ opacity: 1 - picture.otherToolsShare }}>
                      <Icon
                        color="foreground"
                        height={20}
                        name="tool"
                        width={20}
                      />
                    </View>
                  )}
                </Pressable>
              )}

              <View style={looks.rim} />
            </View>
          </View>
        </Entrance>
      </View>
    </View>
  )
}

// Folds the toolbar while the person reads on, and opens it when they go back.
// Give `toolbar` to the toolbar and `page` to what scrolls.
export function useToolbarFold() {
  const [isFolded, setIsFolded] = useState(false)
  const memory = useRef<ScrollMemory>({
    offset: 0,
    turnedAt: 0,
    isFolded: false,
  })

  function followPage(event: NativeSyntheticEvent<NativeScrollEvent>) {
    const { contentOffset, contentSize, layoutMeasurement } = event.nativeEvent
    const lastOffset = contentSize.height - layoutMeasurement.height

    // An iPhone swings past the end of the page and back. That is no way back.
    memory.current = followScroll(
      memory.current,
      Math.min(contentOffset.y, lastOffset),
    )
    setIsFolded(memory.current.isFolded)
  }

  function changeFolded(nextFolded: boolean) {
    const { offset } = memory.current

    memory.current = { offset, turnedAt: offset, isFolded: nextFolded }
    setIsFolded(nextFolded)
  }

  return {
    toolbar: { folded: isFolded, onFoldedChange: changeFolded },
    page: { onScroll: followPage, scrollEventThrottle: 16 },
  }
}

function readChosenId(
  value: string | null | undefined,
  storedId: string | null,
) {
  // Null is a choice of the app: no tool.
  if (value === undefined) {
    return storedId
  }

  return value
}

function readToolId(tool: FloatingTool) {
  return tool.id
}

function pickMoreLabel(words: FloatingToolbarWords, isOpen: boolean): string {
  if (isOpen) {
    return words.fewerTools
  }

  return words.moreTools
}

function pickMoreIcon(
  isOpen: boolean,
  hiddenChoice: FloatingTool | undefined,
): IconName {
  if (isOpen) {
    return 'close'
  }

  return hiddenChoice?.icon ?? 'ellipsis'
}

const NO_TOOLS: readonly FloatingTool[] = []
const MORE_SLOT = 'more-tools'
const EDGE_DISTANCE = 16

function describeLooks(design: Design) {
  const radius = readToolbarRadius(design)

  const looks = StyleSheet.create({
    frame: {
      position: 'absolute',
      start: 0,
      end: 0,
      paddingHorizontal: EDGE_DISTANCE,
    },
    atBottom: {
      bottom: EDGE_DISTANCE,
    },
    atTop: {
      top: EDGE_DISTANCE,
      bottom: 'auto',
    },
    room: {
      alignSelf: 'stretch',
      alignItems: 'center',
    },
    pill: {
      borderRadius: radius,
      borderCurve: 'continuous',
      boxShadow: design.panelShadow,
    },
    window: {
      ...StyleSheet.absoluteFill,
      overflow: 'hidden',
      borderRadius: radius,
      borderCurve: 'continuous',
      backgroundColor: design.background,
    },
    // On a dark screen a shadow can't be seen, so the edge holds the shape.
    rim: {
      ...StyleSheet.absoluteFill,
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: radius,
      borderCurve: 'continuous',
      pointerEvents: 'none',
    },
    row: {
      position: 'absolute',
      bottom: 0,
      height: PILL_HEIGHT,
      flexDirection: 'row',
      alignItems: 'center',
      padding: PILL_PADDING,
    },
    rowAtTop: {
      top: 0,
      bottom: 'auto',
    },
    marker: {
      borderRadius: radius - PILL_PADDING,
      backgroundColor: design.primary,
    },
    divider: {
      width: 1,
      height: TOOL_SIDE / 2,
      marginHorizontal: (DIVIDER_ROOM - 1) / 2,
      backgroundColor: design.border,
    },
    more: {
      position: 'absolute',
      bottom: PILL_HEIGHT,
      flexDirection: 'row',
      flexWrap: 'wrap',
      paddingHorizontal: MORE_PADDING,
      paddingTop: MORE_PADDING,
    },
    moreAtTop: {
      top: PILL_HEIGHT,
      bottom: 'auto',
      paddingTop: 0,
      paddingBottom: MORE_PADDING,
    },
    unfold: {
      ...StyleSheet.absoluteFill,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: radius,
      borderCurve: 'continuous',
      ...drawInsideRing(radius),
    },
  })

  return looks
}

prepareLooks(describeLooks)
