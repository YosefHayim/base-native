import {
  createContext,
  Fragment,
  type ReactNode,
  useContext,
  useRef,
  useState,
} from 'react'
import {
  type KeyDownEvent,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Pressable,
  type StyleProp,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'

import { useVibration } from '../../design/design-provider'
import type { SomeWords } from '../../design/language'
import { nameWithChoice } from '../../design/spoken-name'
import { useBackButton } from '../../hooks/use-back-button'
import { useControlledOpen } from '../../hooks/use-controlled-open'
import { useMarkerChoices } from '../../hooks/use-marker-choices'
import { useMovingPose } from '../../hooks/use-moving-pose'
import { useOwnValue } from '../../hooks/use-own-value'
import { useRightToLeft } from '../../hooks/use-right-to-left'
import { useMarkerStrength } from '../../hooks/use-selection-motion'
import { useWords } from '../../hooks/use-words'
import type { IconName } from '../../icons/icon/icon'
import { ToolIcon } from '../../icons/single/tool-glyph'
import { Entrance, type EntrancePreset } from '../../motion/entrance/entrance'
import { MovingMarker } from '../../motion/moving-marker'
import { pickPhoneDirection } from '../../motion/moving-number/moving-number'
import {
  createRestingToolbar,
  followScroll,
  isToolbarStill,
  MORE_COLUMNS,
  MORE_PADDING,
  moveToolbar,
  PILL_HEIGHT,
  readMoreSize,
  readNextPlace,
  readRowWidthOf,
  readToolbarPicture,
  readToolCenter,
  type ScrollMemory,
  splitTools,
  type ToolbarPose,
  type ToolGroup,
} from './places'
import { type FloatingTool, MoreTool, RowTool } from './tool'
import { englishFloatingToolbarWords, type FloatingToolbarWords } from './words'

// React Native's View types omit inert. React Native Web gives it to the element,
// where it keeps the keyboard and the screen reader out.
declare module 'react-native' {
  interface ViewProps {
    inert?: boolean
  }
}

export type FloatingToolGroup = ToolGroup<FloatingTool>

export interface FloatingToolbarProps {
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

interface FloatingToolbarBoxProps extends FloatingToolbarProps {
  children: ReactNode
  frameStyle: StyleProp<ViewStyle>
  roomStyle: StyleProp<ViewStyle>
  pillStyle: StyleProp<ViewStyle>
  windowStyle: StyleProp<ViewStyle>
}

// The box works everything out once, and its parts read it here.
function useToolbarState({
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
  label,
  words: passedWords,
}: FloatingToolbarProps) {
  const words = useWords('floatingToolbar', englishFloatingToolbarWords, {
    ...passedWords,
    tools: label ?? passedWords?.tools,
  })
  const vibrate = useVibration()
  const strength = useMarkerStrength()
  const isRightToLeft = useRightToLeft()
  const folding = useControlledOpen(folded, defaultFolded, onFoldedChange)
  const growing = useControlledOpen(open, defaultOpen, onOpenChange)
  const [roomWidth, setRoomWidth] = useState<number | null>(null)
  const [chosenId, changeChosenId] = useOwnValue(
    value,
    defaultValue,
    onValueChange,
  )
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
  let pageDirection: 'ltr' | 'rtl' = 'ltr'

  if (isRightToLeft) {
    pageDirection = 'rtl'
  }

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
    changeChosenId(tool.id)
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

  return {
    words,
    isFolded,
    isOpen,
    hasMore,
    showsMore,
    pageDirection,
    shownGroups,
    hiddenTools,
    hiddenChoice,
    chosenTool,
    marker,
    rowWidth,
    moreSize,
    picture,
    isChosen,
    measureRoom,
    followKeys,
    unfold,
    runTool,
    closeMore,
    focusSlot,
    rememberNode,
    rememberFocus,
    readSlotOpacity,
    isUnderMarker,
  }
}

const Toolbar = createContext<ReturnType<typeof useToolbarState> | null>(null)

function useToolbar() {
  const toolbar = useContext(Toolbar)

  if (toolbar == null) {
    throw new Error('This part belongs inside a FloatingToolbarBox.')
  }

  return toolbar
}

export function FloatingToolbarBox({
  children,
  frameStyle,
  roomStyle,
  pillStyle,
  windowStyle,
  entrance,
  style,
  ...settings
}: FloatingToolbarBoxProps) {
  const toolbar = useToolbarState(settings)

  // Places are measured from the left, so between the frame and the tools left
  // stays left.
  return (
    <View pointerEvents="box-none" style={[frameStyle, style]}>
      <View
        dir="ltr"
        onLayout={toolbar.measureRoom}
        pointerEvents="box-none"
        style={[roomStyle, pickPhoneDirection('ltr')]}
      >
        <Entrance preset={entrance}>
          <View
            accessibilityLabel={toolbar.words.tools}
            onKeyDown={toolbar.followKeys}
            role="toolbar"
            style={[
              pillStyle,
              {
                width: toolbar.picture.width,
                height: toolbar.picture.height,
              },
            ]}
          >
            <View style={windowStyle}>
              <Toolbar.Provider value={toolbar}>{children}</Toolbar.Provider>
            </View>
          </View>
        </Entrance>
      </View>
    </View>
  )
}

interface FloatingToolbarRowProps {
  style: StyleProp<ViewStyle>
  markerStyle: StyleProp<ViewStyle>
  dividerStyle: StyleProp<ViewStyle>
}

export function FloatingToolbarRow({
  style,
  markerStyle,
  dividerStyle,
}: FloatingToolbarRowProps) {
  const toolbar = useToolbar()
  const { marker, picture, isOpen, hiddenChoice } = toolbar
  const moreButton = {
    id: MORE_SLOT,
    label: pickMoreLabel(toolbar.words, isOpen),
    icon: pickMoreIcon(isOpen, hiddenChoice),
  }

  function showRowTool(tool: FloatingTool) {
    return (
      <RowTool
        canBeChosen={tool.onPress == null}
        isChosen={toolbar.isChosen(tool)}
        isUnderMarker={toolbar.isUnderMarker(tool.id)}
        key={tool.id}
        marker={marker}
        opacity={toolbar.readSlotOpacity(tool.id)}
        tool={tool}
        onFocusTool={toolbar.rememberFocus}
        onNode={toolbar.rememberNode}
      />
    )
  }

  function showGroup(group: FloatingToolGroup, place: number) {
    return (
      <Fragment key={group.id}>
        {place > 0 && (
          <View style={[dividerStyle, { opacity: picture.otherToolsShare }]} />
        )}
        {group.tools.map(showRowTool)}
      </Fragment>
    )
  }

  return (
    <View
      aria-hidden={toolbar.isFolded}
      dir={toolbar.pageDirection}
      inert={toolbar.isFolded}
      style={[
        style,
        pickPhoneDirection(toolbar.pageDirection),
        { left: picture.rowLeft, width: toolbar.rowWidth },
      ]}
      {...marker.touches}
    >
      {marker.goal != null && (
        <MovingMarker
          goal={marker.goal}
          onMove={marker.followMarker}
          radius={PILL_HEIGHT}
          raised={false}
          style={markerStyle}
          thickness={marker.thickness}
        />
      )}

      {toolbar.shownGroups.map(showGroup)}

      {toolbar.hasMore && (
        <RowTool
          canBeChosen={hiddenChoice != null}
          isChosen={false}
          isExpanded={isOpen}
          isUnderMarker={toolbar.isUnderMarker(MORE_SLOT)}
          marker={marker}
          opacity={toolbar.readSlotOpacity(MORE_SLOT)}
          tool={moreButton}
          onFocusTool={toolbar.rememberFocus}
          onNode={toolbar.rememberNode}
        />
      )}
    </View>
  )
}

export function FloatingToolbarMore({
  style,
}: {
  style: StyleProp<ViewStyle>
}) {
  const toolbar = useToolbar()
  const { moreSize, picture } = toolbar

  if (toolbar.showsMore == false) {
    return null
  }

  function showMoreTool(tool: FloatingTool) {
    function pressMoreTool() {
      toolbar.runTool(tool)
      toolbar.closeMore()
      toolbar.focusSlot(MORE_SLOT)
    }

    return (
      <MoreTool
        isChosen={toolbar.isChosen(tool)}
        key={tool.id}
        onPress={pressMoreTool}
        tool={tool}
        width={(moreSize.width - MORE_PADDING * 2) / MORE_COLUMNS}
        onFocusTool={toolbar.rememberFocus}
        onNode={toolbar.rememberNode}
      />
    )
  }

  return (
    <View
      aria-hidden={toolbar.isOpen == false}
      dir={toolbar.pageDirection}
      inert={toolbar.isOpen == false}
      style={[
        style,
        pickPhoneDirection(toolbar.pageDirection),
        {
          left: (picture.width - moreSize.width) / 2,
          width: moreSize.width,
          height: moreSize.height,
          opacity: picture.moreShare,
        },
      ]}
    >
      {toolbar.hiddenTools.map(showMoreTool)}
    </View>
  )
}

// The whole folded toolbar is one button that opens it again.
export function FloatingToolbarUnfold({
  style,
}: {
  style: StyleProp<ViewStyle>
}) {
  const toolbar = useToolbar()

  if (toolbar.isFolded == false) {
    return null
  }

  return (
    <Pressable
      accessibilityLabel={nameWithChoice(
        toolbar.words.showTools,
        toolbar.chosenTool?.label,
      )}
      accessibilityRole="button"
      aria-expanded={false}
      onPress={toolbar.unfold}
      style={style}
    >
      {toolbar.chosenTool == null && (
        <View style={{ opacity: 1 - toolbar.picture.otherToolsShare }}>
          <ToolIcon color="foreground" height={20} width={20} />
        </View>
      )}
    </Pressable>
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
