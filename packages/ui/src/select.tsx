import {
  Children,
  createContext,
  isValidElement,
  type ReactNode,
  type RefObject,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import {
  Animated,
  type LayoutChangeEvent,
  Modal,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Pressable,
  ScrollView,
  type ScrollViewInstance,
  type StyleProp,
  StyleSheet,
  Text,
  type TextStyle,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'

import { CheckMark } from './check-mark'
import { Entrance, type EntrancePreset } from './entrance'
import { GrowingPanel } from './growing-panel'
import { ChevronDownMark, ChevronUpMark } from './marks'
import { nameWithChoice } from './spoken-name'
import type { Theme } from './theme'
import { prepareLooks, useLooks, useTheme } from './theme-provider'
import { useControlledOpen } from './use-controlled-open'
import { usePanelWindow } from './use-panel-window'
import { pickMotionMilliseconds, useReducedMotion } from './use-reduced-motion'
import { useSelectionMotion } from './use-selection-motion'

type SelectAlign = 'center' | 'start' | 'end'
export type SelectPosition = 'item-aligned' | 'popper'
export type SelectTriggerSize = 'sm' | 'md'

interface TriggerFrame {
  height: number
  left: number
  top: number
  width: number
}

type ListScroller = (distance: number) => void
type ScrollEdge = 'up' | 'down'

interface SelectShared {
  changeOpen: (nextOpen: boolean) => void
  chooseOption: (choice: string, label: string | null) => void
  claimScrollEdge: (edge: ScrollEdge) => void
  isDownClaimed: boolean
  isOpen: boolean
  isSelectDisabled: boolean
  isUpClaimed: boolean
  releaseScrollEdge: (edge: ScrollEdge) => void
  rememberLabel: (choice: string, label: string) => void
  rememberListScroller: (scroller: ListScroller) => void
  rememberSelectedOffset: (offset: number) => void
  rememberTriggerFrame: (frame: TriggerFrame) => void
  scrollList: (distance: number) => void
  selectedChoice: string | null
  selectedLabel: string | null
  selectedOffset: number | null
  triggerFrame: TriggerFrame | null
}

interface ListPlacement {
  align: SelectAlign
  frame: TriggerFrame | null
  measuredCardWidth: number | null
  position: SelectPosition
  selectedOffset: number | null
}

interface ChoiceWordsProps {
  children: ReactNode
}

interface ChoiceMarkProps {
  isSelected: boolean
}

interface SelectProps {
  value?: string
  defaultValue?: string
  onValueChange?: (selected: string) => void
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  disabled?: boolean
  children: ReactNode
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface SelectGroupProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface SelectValueProps {
  placeholder?: string
  style?: StyleProp<TextStyle>
}

interface SelectTriggerProps {
  children: ReactNode
  // What a screen reader says before the choice. Nothing is shown.
  label?: string
  size?: SelectTriggerSize
  disabled?: boolean
  style?: StyleProp<ViewStyle>
}

interface SelectContentProps {
  children: ReactNode
  position?: SelectPosition
  align?: SelectAlign
  style?: StyleProp<ViewStyle>
}

interface FadingSelectCardProps {
  children: ReactNode
  style: StyleProp<ViewStyle>
  onLayout: (layoutEvent: LayoutChangeEvent) => void
}

interface SelectListCardProps extends FadingSelectCardProps {
  isClosing: boolean
  placedList: PlacedList | null
  position: SelectPosition
  triggerFrame: TriggerFrame | null
}

interface PlacedList {
  place: { left: number; top: number }
  size: ViewStyle | null
}

interface ScrollEdgeButtonProps {
  edge: ScrollEdge
  isShown: boolean
  onPress: () => void
}

interface ScrollCueMarkProps {
  edge: ScrollEdge
}

interface SelectLabelProps {
  children: ReactNode
  style?: StyleProp<TextStyle>
}

interface SelectItemProps {
  value: string
  children: ReactNode
  disabled?: boolean
  style?: StyleProp<ViewStyle>
}

interface LabelSearchProps {
  value?: string
  children?: ReactNode
}

interface SelectSeparatorProps {
  style?: StyleProp<ViewStyle>
}

interface SelectScrollUpButtonProps {
  children?: ReactNode
  style?: StyleProp<ViewStyle>
}

interface SelectScrollDownButtonProps {
  children?: ReactNode
  style?: StyleProp<ViewStyle>
}

function ChoiceWords({ children }: ChoiceWordsProps) {
  const looks = useLooks(describeLooks)
  const label = readChoiceLabel(children)
  const isWords = label != null

  if (isWords) {
    return <Text style={looks.choiceWords}>{label}</Text>
  }

  return children
}

function ChoiceMark({ isSelected }: ChoiceMarkProps) {
  const isMarkHidden = isSelected == false

  if (isMarkHidden) {
    return null
  }

  return <CheckMark />
}

export function Select({
  value: controlledChoice,
  defaultValue,
  onValueChange,
  open,
  defaultOpen = false,
  onOpenChange,
  disabled = false,
  children,
  style,
  entrance = 'rise',
}: SelectProps) {
  const [storedChoice, setStoredChoice] = useState(
    readInitialChoice(defaultValue),
  )
  const { isOpen, changeOpen } = useControlledOpen(
    open,
    defaultOpen,
    onOpenChange,
  )
  const [choiceLabels, setChoiceLabels] = useState<
    Readonly<Record<string, string>>
  >({})
  const [triggerFrame, setTriggerFrame] = useState<TriggerFrame | null>(null)
  const [selectedOffset, setSelectedOffset] = useState<number | null>(null)
  const [isUpClaimed, setIsUpClaimed] = useState(false)
  const [isDownClaimed, setIsDownClaimed] = useState(false)
  const listScroller = useRef<ListScroller | null>(null)
  const listNode = useRef<ScrollViewInstance | null>(null)
  const selectedChoice = controlledChoice ?? storedChoice
  const rememberedLabel = readSelectedLabel(choiceLabels, selectedChoice)
  const selectedLabel =
    rememberedLabel ?? findItemLabel(children, selectedChoice)

  function rememberLabel(choice: string, label: string) {
    function keepKnownLabel(previousLabels: Readonly<Record<string, string>>) {
      const previousLabel = previousLabels[choice]
      const isSameLabel = previousLabel == label

      if (isSameLabel) {
        return previousLabels
      }

      return { ...previousLabels, [choice]: label }
    }

    setChoiceLabels(keepKnownLabel)
  }

  function rememberTriggerFrame(frame: TriggerFrame) {
    function keepSameFrame(previousFrame: TriggerFrame | null) {
      const isSameFrame = readIsSameFrame(previousFrame, frame)

      if (isSameFrame) {
        return previousFrame
      }

      return frame
    }

    setTriggerFrame(keepSameFrame)
  }

  function rememberSelectedOffset(offset: number) {
    function keepOffset(previousOffset: number | null) {
      const isSameOffset = previousOffset == offset

      if (isSameOffset) {
        return previousOffset
      }

      return offset
    }

    setSelectedOffset(keepOffset)
  }

  function claimScrollEdge(edge: ScrollEdge) {
    switch (edge) {
      case 'up':
        setIsUpClaimed(true)
        return

      case 'down':
        setIsDownClaimed(true)
        return
    }
  }

  function releaseScrollEdge(edge: ScrollEdge) {
    switch (edge) {
      case 'up':
        setIsUpClaimed(false)
        return

      case 'down':
        setIsDownClaimed(false)
        return
    }
  }

  function rememberListScroller(scroller: ListScroller) {
    listScroller.current = scroller
  }

  function scrollList(distance: number) {
    const scroller = listScroller.current
    const isMissingScroller = scroller == null

    if (isMissingScroller) {
      return
    }

    scroller(distance)
  }

  function chooseOption(choice: string, label: string | null) {
    const isBlocked = disabled

    if (isBlocked) {
      return
    }

    const isChoiceUncontrolled = controlledChoice == null

    if (isChoiceUncontrolled) {
      setStoredChoice(choice)
    }

    const hasLabel = label != null

    if (hasLabel) {
      rememberLabel(choice, label)
    }

    publishChoice(onValueChange, choice)
    changeOpen(false)
  }

  const shared: SelectShared = {
    changeOpen,
    chooseOption,
    claimScrollEdge,
    isDownClaimed,
    isOpen,
    isSelectDisabled: disabled,
    isUpClaimed,
    releaseScrollEdge,
    rememberLabel,
    rememberListScroller,
    rememberSelectedOffset,
    rememberTriggerFrame,
    scrollList,
    selectedChoice,
    selectedLabel,
    selectedOffset,
    triggerFrame,
  }

  return (
    <Entrance preset={entrance} style={style}>
      <sharedSelect.Provider value={shared}>
        <sharedSelectList.Provider value={listNode}>
          {children}
        </sharedSelectList.Provider>
      </sharedSelect.Provider>
    </Entrance>
  )
}

export function SelectGroup({ children, style }: SelectGroupProps) {
  const isStyleMissing = style == null

  if (isStyleMissing) {
    return <View>{children}</View>
  }

  return <View style={style}>{children}</View>
}

export function SelectValue({ placeholder, style }: SelectValueProps) {
  const looks = useLooks(describeLooks)
  const shared = useSelectShared()
  const isNothingSelected = shared.selectedLabel == null

  if (isNothingSelected) {
    return (
      <Text numberOfLines={1} style={[looks.placeholderWords, style]}>
        {placeholder}
      </Text>
    )
  }

  return (
    <Text numberOfLines={1} style={[looks.selectedWords, style]}>
      {shared.selectedLabel}
    </Text>
  )
}

export function SelectTrigger({
  children,
  label,
  size = 'md',
  disabled = false,
  style,
}: SelectTriggerProps) {
  const looks = useLooks(describeLooks)
  const theme = useTheme()
  const shared = useSelectShared()
  const anchorNode = useRef<ViewInstance | null>(null)
  const chosenSize = pickTriggerSize(size, looks)
  const isTriggerBlocked = readIsBlocked(shared.isSelectDisabled, disabled)
  const chosenTriggerLook = pickBlockedLook(isTriggerBlocked, looks)

  // measureInWindow passes left, top, width, and height as four numbers.
  function publishWindowFrame(
    windowLeft: number,
    windowTop: number,
    windowWidth: number,
    windowHeight: number,
  ) {
    shared.rememberTriggerFrame({
      height: windowHeight,
      left: windowLeft,
      top: windowTop,
      width: windowWidth,
    })
  }

  function measureAnchor() {
    const node = anchorNode.current
    const isMissingNode = node == null

    if (isMissingNode) {
      return
    }

    node.measureInWindow(publishWindowFrame)
  }

  function handleAnchorLayout() {
    measureAnchor()
  }

  function handleTriggerPress() {
    const isPressBlocked = isTriggerBlocked

    if (isPressBlocked) {
      return
    }

    measureAnchor()

    const willOpen = shared.isOpen == false

    shared.changeOpen(willOpen)
  }

  return (
    <View
      ref={anchorNode}
      collapsable={false}
      style={looks.anchor}
      onLayout={handleAnchorLayout}
    >
      <Pressable
        accessibilityLabel={nameWithChoice(label, shared.selectedLabel)}
        accessibilityRole="button"
        accessibilityState={{
          disabled: isTriggerBlocked,
          expanded: shared.isOpen,
        }}
        disabled={isTriggerBlocked}
        style={[looks.trigger, chosenSize, chosenTriggerLook, style]}
        onPress={handleTriggerPress}
      >
        {children}
        <ChevronDownMark color={theme.mutedForeground} />
      </Pressable>
    </View>
  )
}

function FadingSelectCard({
  children,
  style,
  onLayout,
}: FadingSelectCardProps) {
  function rememberOpacity() {
    return createHiddenOpacity()
  }

  function rememberSlide() {
    return createEntranceSlide()
  }

  const isMotionReduced = useReducedMotion()
  const [opacity] = useState(rememberOpacity)
  const [slide] = useState(rememberSlide)

  useEffect(
    function fadeListIn() {
      playListEntrance(opacity, slide, isMotionReduced)
    },
    [isMotionReduced, opacity, slide],
  )

  const entranceLook = {
    opacity,
    transform: [{ translateY: slide }],
  }

  return (
    <Animated.View onLayout={onLayout} style={[style, entranceLook]}>
      {children}
    </Animated.View>
  )
}

function SelectListCard({
  children,
  isClosing,
  placedList,
  position,
  style,
  triggerFrame,
  onLayout,
}: SelectListCardProps) {
  const looks = useLooks(describeLooks)
  const selectionMotion = useSelectionMotion()
  const isPlaced = placedList != null && triggerFrame != null

  if (isPlaced && selectionMotion == 'liquid') {
    return (
      <GrowingPanel
        from={triggerFrame}
        isClosing={isClosing}
        onLayout={onLayout}
        place={placedList.place}
        style={[looks.list, placedList.size, style]}
      >
        {children}
      </GrowingPanel>
    )
  }

  const placeLook = isPlaced && [
    looks.placedList,
    placedList.place,
    placedList.size,
  ]
  const cardLook = [looks.list, placeLook, style]
  const isPopper = position == 'popper'

  if (isPopper) {
    return (
      <FadingSelectCard onLayout={onLayout} style={cardLook}>
        {children}
      </FadingSelectCard>
    )
  }

  return (
    <View onLayout={onLayout} style={cardLook}>
      {children}
    </View>
  )
}

function ScrollEdgeButton({ edge, isShown, onPress }: ScrollEdgeButtonProps) {
  const looks = useLooks(describeLooks)
  const isHidden = isShown == false

  if (isHidden) {
    return null
  }

  return (
    <Pressable
      accessibilityRole="button"
      style={looks.scrollButton}
      onPress={onPress}
    >
      <ScrollCueMark edge={edge} />
    </Pressable>
  )
}

function ScrollCueMark({ edge }: ScrollCueMarkProps) {
  const theme = useTheme()
  const isUp = edge == 'up'

  if (isUp) {
    return <ChevronUpMark color={theme.mutedForeground} />
  }

  return <ChevronDownMark color={theme.mutedForeground} />
}

export function SelectContent({
  children,
  position = 'item-aligned',
  align = 'center',
  style,
}: SelectContentProps) {
  const looks = useLooks(describeLooks)
  const shared = useSelectShared()
  const isMotionReduced = useReducedMotion()
  const { isShown, isClosing, shrinkWhenClosed } = usePanelWindow(shared.isOpen)
  const listNode = useSelectListNode()
  const listTop = useRef<number>(0)
  const [measuredCardWidth, setMeasuredCardWidth] = useState<number | null>(
    null,
  )
  const [contentHeight, setContentHeight] = useState<number | null>(null)
  const [viewportHeight, setViewportHeight] = useState<number | null>(null)

  function scrollListBy(distance: number) {
    const nextTop = listTop.current + distance
    const isAboveStart = nextTop < 0
    const clampedTop = isAboveStart ? 0 : nextTop

    listTop.current = clampedTop

    const node = listNode.current
    const isMissingNode = node == null

    if (isMissingNode) {
      return
    }

    node.scrollTo({ y: clampedTop, animated: isMotionReduced == false })
  }

  function handleListScroll(
    scrollEvent: NativeSyntheticEvent<NativeScrollEvent>,
  ) {
    listTop.current = scrollEvent.nativeEvent.contentOffset.y
  }

  function handleCardLayout(layoutEvent: LayoutChangeEvent) {
    const nextWidth = layoutEvent.nativeEvent.layout.width
    const isSameWidth = nextWidth == measuredCardWidth

    if (isSameWidth) {
      return
    }

    setMeasuredCardWidth(nextWidth)
  }

  function handleContentSize(_measuredWidth: number, nextHeight: number) {
    const isSameHeight = nextHeight == contentHeight

    if (isSameHeight) {
      return
    }

    setContentHeight(nextHeight)
  }

  function handleViewportLayout(layoutEvent: LayoutChangeEvent) {
    const nextHeight = layoutEvent.nativeEvent.layout.height
    const isSameHeight = nextHeight == viewportHeight

    if (isSameHeight) {
      return
    }

    setViewportHeight(nextHeight)
  }

  function handleScrollUpPress() {
    shared.scrollList(-LIST_SCROLL_STEP)
  }

  function handleScrollDownPress() {
    shared.scrollList(LIST_SCROLL_STEP)
  }

  function handleRequestClose() {
    shrinkWhenClosed()
    shared.changeOpen(false)
  }

  function handleOutsidePress() {
    shrinkWhenClosed()
    shared.changeOpen(false)
  }

  function attachListScroller() {
    shared.rememberListScroller(scrollListBy)
  }

  useEffect(attachListScroller)

  if (isShown == false) {
    return null
  }

  const listScrollThrottle = 16
  const placedList = readPlacedList({
    align,
    frame: shared.triggerFrame,
    measuredCardWidth,
    position,
    selectedOffset: shared.selectedOffset,
  })
  const listOverflows = readListOverflows(contentHeight, viewportHeight)
  const showUp = readShowScrollButton(shared.isUpClaimed, listOverflows)
  const showDown = readShowScrollButton(shared.isDownClaimed, listOverflows)

  return (
    <Modal
      animationType="none"
      transparent
      visible
      onRequestClose={handleRequestClose}
    >
      <View style={looks.frame}>
        <Pressable style={looks.overlay} onPress={handleOutsidePress} />

        <SelectListCard
          isClosing={isClosing}
          placedList={placedList}
          position={position}
          style={style}
          triggerFrame={shared.triggerFrame}
          onLayout={handleCardLayout}
        >
          <ScrollEdgeButton
            edge="up"
            isShown={showUp}
            onPress={handleScrollUpPress}
          />

          <ScrollView
            ref={listNode}
            scrollEventThrottle={listScrollThrottle}
            style={looks.scroller}
            onContentSizeChange={handleContentSize}
            onLayout={handleViewportLayout}
            onScroll={handleListScroll}
          >
            {children}
          </ScrollView>

          <ScrollEdgeButton
            edge="down"
            isShown={showDown}
            onPress={handleScrollDownPress}
          />
        </SelectListCard>
      </View>
    </Modal>
  )
}

export function SelectLabel({ children, style }: SelectLabelProps) {
  const looks = useLooks(describeLooks)

  return <Text style={[looks.groupLabel, style]}>{children}</Text>
}

export function SelectItem({
  value: choice,
  children,
  disabled = false,
  style,
}: SelectItemProps) {
  const looks = useLooks(describeLooks)
  const shared = useSelectShared()
  const listNode = useSelectListNode()
  const choiceNode = useRef<ViewInstance | null>(null)
  const isChoiceBlocked = readIsBlocked(shared.isSelectDisabled, disabled)
  const isSelected = shared.selectedChoice == choice
  const chosenChoiceLook = pickBlockedLook(isChoiceBlocked, looks)

  function publishChosenOffset(_rowLeft: number, offsetTop: number) {
    shared.rememberSelectedOffset(offsetTop)
  }

  function reportMeasureMiss() {
    console.error({ choice, note: 'Select could not measure the chosen row' })
  }

  function measureChosenRow() {
    const isNotChosen = isSelected == false

    if (isNotChosen) {
      return
    }

    const node = choiceNode.current
    const isMissingNode = node == null

    if (isMissingNode) {
      return
    }

    const list = listNode.current
    const isMissingList = list == null

    if (isMissingList) {
      return
    }

    node.measureLayout(list, publishChosenOffset, reportMeasureMiss)
  }

  function recordChoiceLabel() {
    const label = readChoiceLabel(children)
    const isMissingLabel = label == null

    if (isMissingLabel) {
      return
    }

    shared.rememberLabel(choice, label)
  }

  useEffect(recordChoiceLabel)

  function handleChoicePress() {
    const isPressBlocked = isChoiceBlocked

    if (isPressBlocked) {
      return
    }

    const label = readChoiceLabel(children)

    shared.chooseOption(choice, label)
  }

  return (
    <View ref={choiceNode} collapsable={false} onLayout={measureChosenRow}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{
          disabled: isChoiceBlocked,
          selected: isSelected,
        }}
        disabled={isChoiceBlocked}
        style={[looks.choice, chosenChoiceLook, style]}
        onPress={handleChoicePress}
      >
        <View style={looks.markSlot}>
          <ChoiceMark isSelected={isSelected} />
        </View>
        <ChoiceWords>{children}</ChoiceWords>
      </Pressable>
    </View>
  )
}

export function SelectSeparator({ style }: SelectSeparatorProps) {
  const looks = useLooks(describeLooks)

  return <View style={[looks.separator, style]} />
}

const HAIRLINE_WIDTH = 1

const listCardLayer = 1
const listCardMinWidth = 128

// A ScrollView only scrolls when its height is bounded.
const listRowCount = 6

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    anchor: {
      alignSelf: 'flex-start',
    },
    trigger: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: theme.actionGap,
      borderWidth: HAIRLINE_WIDTH,
      borderColor: theme.input,
      borderRadius: theme.radiusMedium,
      paddingHorizontal: theme.fieldPaddingHorizontal,
      backgroundColor: theme.background,
    },
    sizeDefault: {
      height: theme.controlHeight,
    },
    sizeSmall: {
      height: theme.controlHeightSmall,
    },
    disabled: {
      opacity: theme.disabledOpacity,
    },
    selectedWords: {
      color: theme.foreground,
      flexShrink: 1,
      fontSize: theme.labelSize,
    },
    placeholderWords: {
      color: theme.mutedForeground,
      flexShrink: 1,
      fontSize: theme.labelSize,
    },
    frame: {
      ...StyleSheet.absoluteFill,
    },
    overlay: {
      ...StyleSheet.absoluteFill,
      backgroundColor: theme.transparent,
    },
    placedList: {
      position: 'absolute',
    },
    list: {
      zIndex: listCardLayer,
      minWidth: listCardMinWidth,
      backgroundColor: theme.background,
      borderWidth: HAIRLINE_WIDTH,
      borderColor: theme.border,
      borderRadius: theme.radiusMedium,
      padding: theme.captionGap,
    },
    scroller: {
      maxHeight: theme.controlHeightLarge * listRowCount,
    },
    groupLabel: {
      // Starts where the rows' words start: past their padding, mark and gap.
      paddingStart: theme.actionGap + theme.labelSize + theme.actionGap,
      paddingEnd: theme.actionGap,
      color: theme.mutedForeground,
      fontSize: theme.labelSize,
    },
    choice: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.actionGap,
      minHeight: theme.controlHeightSmall,
      paddingHorizontal: theme.actionGap,
    },
    markSlot: {
      alignItems: 'center',
      flexShrink: 0,
      width: theme.labelSize,
    },
    choiceWords: {
      color: theme.foreground,
      flexShrink: 1,
      fontSize: theme.labelSize,
    },
    separator: {
      height: HAIRLINE_WIDTH,
      width: '100%',
      backgroundColor: theme.border,
    },
    scrollButton: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: theme.captionGap,
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

function readInitialChoice(defaultChoice: string | undefined): string | null {
  const isMissingDefault = defaultChoice == null

  if (isMissingDefault) {
    return null
  }

  return defaultChoice
}

function readSelectedLabel(
  choiceLabels: Readonly<Record<string, string>>,
  selectedChoice: string | null,
): string | null {
  const isNothingSelected = selectedChoice == null

  if (isNothingSelected) {
    return null
  }

  const knownLabel = choiceLabels[selectedChoice]
  const isLabelMissing = knownLabel == null

  if (isLabelMissing) {
    return null
  }

  return knownLabel
}

function readIsSameFrame(
  previousFrame: TriggerFrame | null,
  frame: TriggerFrame,
): boolean {
  const isMissingFrame = previousFrame == null

  if (isMissingFrame) {
    return false
  }

  const isLeftDifferent = previousFrame.left != frame.left

  if (isLeftDifferent) {
    return false
  }

  const isTopDifferent = previousFrame.top != frame.top

  if (isTopDifferent) {
    return false
  }

  const isWidthDifferent = previousFrame.width != frame.width

  if (isWidthDifferent) {
    return false
  }

  const isHeightDifferent = previousFrame.height != frame.height

  if (isHeightDifferent) {
    return false
  }

  return true
}

// The rows are not mounted until the list opens, so a value that was set
// from the start finds its words in the elements themselves.
export function findItemLabel(
  children: ReactNode,
  choice: string | null,
): string | null {
  for (const child of Children.toArray(children)) {
    if (isValidElement<LabelSearchProps>(child) == false) {
      continue
    }

    if (child.type == SelectItem && child.props.value == choice) {
      return readChoiceLabel(child.props.children)
    }

    const nestedLabel = findItemLabel(child.props.children, choice)

    if (nestedLabel != null) {
      return nestedLabel
    }
  }

  return null
}

function readChoiceLabel(children: ReactNode): string | null {
  const isWords = typeof children == 'string'

  if (isWords) {
    return children
  }

  return null
}

function readIsBlocked(
  isParentDisabled: boolean,
  isSelfDisabled: boolean,
): boolean {
  const isBlockedByParent = isParentDisabled

  if (isBlockedByParent) {
    return true
  }

  return isSelfDisabled
}

function publishChoice(
  onValueChange: ((selected: string) => void) | undefined,
  choice: string,
) {
  const isMissingChange = onValueChange == null

  if (isMissingChange) {
    return
  }

  onValueChange(choice)
}

function pickTriggerSize(size: SelectTriggerSize, looks: Looks): ViewStyle {
  switch (size) {
    case 'sm':
      return looks.sizeSmall

    case 'md':
      return looks.sizeDefault
  }
}

function pickBlockedLook(isBlocked: boolean, looks: Looks) {
  const isLookBlocked = isBlocked

  if (isLookBlocked) {
    return looks.disabled
  }

  return null
}

function readCardWidth(
  measuredCardWidth: number | null,
  frame: TriggerFrame,
): number {
  const isUnmeasured = measuredCardWidth == null

  if (isUnmeasured) {
    return frame.width
  }

  return measuredCardWidth
}

function pickAlignedLeft(
  align: SelectAlign,
  frame: TriggerFrame,
  cardWidth: number,
): number {
  switch (align) {
    case 'start':
      return frame.left

    case 'center':
      return frame.left + (frame.width - cardWidth) / 2

    case 'end':
      return frame.left + frame.width - cardWidth
  }
}

function readPopperWidth(
  position: SelectPosition,
  frame: TriggerFrame,
): number | null {
  switch (position) {
    case 'item-aligned':
      return null

    case 'popper':
      return frame.width
  }
}

export function readPopperTop(frameTop: number, frameHeight: number): number {
  const popperGap = 4

  return frameTop + frameHeight + popperGap
}

export function readItemAlignedTop(
  frameTop: number,
  selectedOffset: number | null,
): number {
  const isNothingSelected = selectedOffset == null

  if (isNothingSelected) {
    return frameTop
  }

  return frameTop - selectedOffset
}

function readListTop(
  position: SelectPosition,
  frame: TriggerFrame,
  selectedOffset: number | null,
): number {
  switch (position) {
    case 'item-aligned':
      return readItemAlignedTop(frame.top, selectedOffset)

    case 'popper':
      return readPopperTop(frame.top, frame.height)
  }
}

export function readListOverflows(
  contentHeight: number | null,
  viewportHeight: number | null,
): boolean {
  const isContentMissing = contentHeight == null

  if (isContentMissing) {
    return false
  }

  const isViewportMissing = viewportHeight == null

  if (isViewportMissing) {
    return false
  }

  const isTallerThanViewport = contentHeight > viewportHeight

  return isTallerThanViewport
}

function readShowScrollButton(
  isClaimed: boolean,
  listOverflows: boolean,
): boolean {
  const isUnclaimed = isClaimed == false

  if (isUnclaimed) {
    return false
  }

  return listOverflows
}

function readListSize(popperWidth: number | null): ViewStyle | null {
  const isPopper = popperWidth != null

  if (isPopper) {
    return { width: popperWidth }
  }

  return null
}

function readPlacedList(placement: ListPlacement): PlacedList | null {
  const frame = placement.frame
  const isFrameMissing = frame == null

  if (isFrameMissing) {
    return null
  }

  const cardWidth = readCardWidth(placement.measuredCardWidth, frame)
  const alignedLeft = pickAlignedLeft(placement.align, frame, cardWidth)
  const popperWidth = readPopperWidth(placement.position, frame)
  const alignedTop = readListTop(
    placement.position,
    frame,
    placement.selectedOffset,
  )

  return {
    place: { left: alignedLeft, top: alignedTop },
    size: readListSize(popperWidth),
  }
}

function useSelectShared(): SelectShared {
  const shared = useContext(sharedSelect)
  const isMissingSelect = shared == null

  if (isMissingSelect) {
    throw new Error('Select parts must sit inside Select')
  }

  return shared
}

function useSelectListNode(): RefObject<ScrollViewInstance | null> {
  const listNode = useContext(sharedSelectList)
  const isMissingList = listNode == null

  if (isMissingList) {
    throw new Error('Select parts must sit inside Select')
  }

  return listNode
}

function createHiddenOpacity() {
  return new Animated.Value(0)
}

function createEntranceSlide() {
  const entranceSlide = 8

  return new Animated.Value(entranceSlide)
}

function playListEntrance(
  opacity: Animated.Value,
  slide: Animated.Value,
  isMotionReduced: boolean,
) {
  const fade = Animated.timing(opacity, {
    toValue: 1,
    duration: ENTRANCE_MILLISECONDS,
    useNativeDriver: true,
  })

  const rise = Animated.timing(slide, {
    toValue: 0,
    duration: pickMotionMilliseconds(isMotionReduced, ENTRANCE_MILLISECONDS),
    useNativeDriver: true,
  })

  Animated.parallel([fade, rise]).start()
}

export function SelectScrollUpButton({
  children: _children,
  style: _style,
}: SelectScrollUpButtonProps) {
  const shared = useSelectShared()
  const claimEdge = useRef(shared.claimScrollEdge)
  const releaseEdge = useRef(shared.releaseScrollEdge)

  function keepEdges() {
    claimEdge.current = shared.claimScrollEdge
    releaseEdge.current = shared.releaseScrollEdge
  }

  useLayoutEffect(keepEdges)

  function claimUpEdge() {
    claimEdge.current('up')

    function releaseUpEdge() {
      releaseEdge.current('up')
    }

    return releaseUpEdge
  }

  useLayoutEffect(claimUpEdge, [])

  return null
}

export function SelectScrollDownButton({
  children: _children,
  style: _style,
}: SelectScrollDownButtonProps) {
  const shared = useSelectShared()
  const claimEdge = useRef(shared.claimScrollEdge)
  const releaseEdge = useRef(shared.releaseScrollEdge)

  function keepEdges() {
    claimEdge.current = shared.claimScrollEdge
    releaseEdge.current = shared.releaseScrollEdge
  }

  useLayoutEffect(keepEdges)

  function claimDownEdge() {
    claimEdge.current('down')

    function releaseDownEdge() {
      releaseEdge.current('down')
    }

    return releaseDownEdge
  }

  useLayoutEffect(claimDownEdge, [])

  return null
}
const LIST_SCROLL_STEP = 40

// A missing parent is a bug, so the parts throw instead of guessing a flag.
const sharedSelect = createContext<SelectShared | null>(null)
const sharedSelectList =
  createContext<RefObject<ScrollViewInstance | null> | null>(null)

const ENTRANCE_MILLISECONDS = 200

prepareLooks(describeLooks)
