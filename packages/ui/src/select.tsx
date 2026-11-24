import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type ScrollViewInstance,
  type StyleProp,
  type TextStyle,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'

import { theme } from './theme'

const HAIRLINE_WIDTH = 1
const LIST_SCROLL_STEP = 40

const listCardLayer = 1
const listCardMinWidth = 128

// A ScrollView only scrolls when its height is bounded.
const listRowCount = 6
const listMaxHeight = theme.controlHeightLarge * listRowCount

type SelectAlign = 'center' | 'start' | 'end'
export type SelectPosition = 'item-aligned' | 'popper'
export type SelectTriggerSize = 'sm' | 'default'

interface TriggerFrame {
  height: number
  left: number
  top: number
  width: number
}

type ListScroller = (distance: number) => void

interface SelectShared {
  changeOpen: (nextOpen: boolean) => void
  chooseOption: (choice: string, label: string | null) => void
  isOpen: boolean
  isSelectDisabled: boolean
  rememberLabel: (choice: string, label: string) => void
  rememberListScroller: (scroller: ListScroller) => void
  rememberTriggerFrame: (frame: TriggerFrame) => void
  scrollList: (distance: number) => void
  selectedChoice: string | null
  selectedLabel: string | null
  triggerFrame: TriggerFrame | null
}

// A missing parent is a bug, so the parts throw instead of guessing a flag.
const sharedSelect = createContext<SelectShared | null>(null)

interface ListPlacement {
  align: SelectAlign
  frame: TriggerFrame | null
  measuredCardWidth: number | null
  position: SelectPosition
}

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
    backgroundColor: theme.transparent,
  },
  sizeDefault: {
    height: theme.controlHeight,
  },
  sizeSmall: {
    height: theme.controlHeightSmall,
  },
  chevron: {
    color: theme.mutedForeground,
    flexShrink: 0,
    fontSize: theme.labelSize,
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
  list: {
    zIndex: listCardLayer,
    minWidth: listCardMinWidth,
    backgroundColor: theme.background,
    borderWidth: HAIRLINE_WIDTH,
    borderColor: theme.border,
    borderRadius: theme.radiusMedium,
    maxHeight: listMaxHeight,
    padding: theme.captionGap,
  },
  groupLabel: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  choice: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.actionGap,
    minHeight: theme.controlHeightSmall,
    paddingHorizontal: theme.actionGap,
  },
  choiceWords: {
    color: theme.foreground,
    flexShrink: 1,
    fontSize: theme.labelSize,
  },
  checkMark: {
    color: theme.foreground,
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
  scrollMark: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
})

function readInitialChoice(defaultChoice: string | undefined): string | null {
  const isMissingDefault = defaultChoice == null

  if (isMissingDefault) {
    return null
  }

  return defaultChoice
}

function readOpenFlag(
  passedOpen: boolean | undefined,
  storedOpen: boolean,
): boolean {
  const isControlled = passedOpen != null

  if (isControlled) {
    return passedOpen
  }

  return storedOpen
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

function pickTriggerSize(size: SelectTriggerSize): ViewStyle {
  switch (size) {
    case 'sm':
      return looks.sizeSmall

    case 'default':
      return looks.sizeDefault
  }
}

function pickBlockedLook(isBlocked: boolean) {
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

function placeList(
  alignedLeft: number,
  alignedTop: number,
  popperWidth: number | null,
): ViewStyle {
  const isPopper = popperWidth != null

  if (isPopper) {
    return {
      position: 'absolute',
      top: alignedTop,
      left: alignedLeft,
      width: popperWidth,
    }
  }

  return {
    position: 'absolute',
    top: alignedTop,
    left: alignedLeft,
  }
}

function readPlacedList(placement: ListPlacement): ViewStyle | null {
  const isFrameMissing = placement.frame == null

  if (isFrameMissing) {
    return null
  }

  const cardWidth = readCardWidth(placement.measuredCardWidth, placement.frame)
  const alignedLeft = pickAlignedLeft(
    placement.align,
    placement.frame,
    cardWidth,
  )
  const popperWidth = readPopperWidth(placement.position, placement.frame)
  const alignedTop = placement.frame.top + placement.frame.height

  return placeList(alignedLeft, alignedTop, popperWidth)
}

function useSelectShared(): SelectShared {
  const shared = useContext(sharedSelect)
  const isMissingSelect = shared == null

  if (isMissingSelect) {
    throw new Error('Select parts must sit inside Select')
  }

  return shared
}

interface ChoiceWordsProps {
  children: ReactNode
}

function ChoiceWords({ children }: ChoiceWordsProps) {
  const label = readChoiceLabel(children)
  const isWords = label != null

  if (isWords) {
    return <Text style={looks.choiceWords}>{label}</Text>
  }

  return children
}

interface ChoiceMarkProps {
  isSelected: boolean
}

function ChoiceMark({ isSelected }: ChoiceMarkProps) {
  const isMarkHidden = isSelected == false

  if (isMarkHidden) {
    return null
  }

  return <Text style={looks.checkMark}>✓</Text>
}

interface ScrollButtonChildrenProps {
  children?: ReactNode
  mark: string
}

function ScrollButtonChildren({ children, mark }: ScrollButtonChildrenProps) {
  const hasNoChildren = children == null

  if (hasNoChildren) {
    return <Text style={looks.scrollMark}>{mark}</Text>
  }

  return children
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
}: SelectProps) {
  const [storedChoice, setStoredChoice] = useState(
    readInitialChoice(defaultValue),
  )
  const [storedOpen, setStoredOpen] = useState(defaultOpen)
  const [choiceLabels, setChoiceLabels] = useState<
    Readonly<Record<string, string>>
  >({})
  const [triggerFrame, setTriggerFrame] = useState<TriggerFrame | null>(null)
  const listScroller = useRef<ListScroller | null>(null)
  const isOpen = readOpenFlag(open, storedOpen)
  const selectedChoice = controlledChoice ?? storedChoice
  const selectedLabel = readSelectedLabel(choiceLabels, selectedChoice)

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

  function changeOpen(nextOpen: boolean) {
    const isUncontrolled = open == null

    if (isUncontrolled) {
      setStoredOpen(nextOpen)
    }

    const isMissingChange = onOpenChange == null

    if (isMissingChange) {
      return
    }

    onOpenChange(nextOpen)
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
    isOpen,
    isSelectDisabled: disabled,
    rememberLabel,
    rememberListScroller,
    rememberTriggerFrame,
    scrollList,
    selectedChoice,
    selectedLabel,
    triggerFrame,
  }

  return (
    <sharedSelect.Provider value={shared}>{children}</sharedSelect.Provider>
  )
}

interface SelectGroupProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function SelectGroup({ children, style }: SelectGroupProps) {
  const isStyleMissing = style == null

  if (isStyleMissing) {
    return <View>{children}</View>
  }

  return <View style={style}>{children}</View>
}

interface SelectValueProps {
  placeholder?: string
  style?: StyleProp<TextStyle>
}

export function SelectValue({ placeholder, style }: SelectValueProps) {
  const shared = useSelectShared()
  const isNothingSelected = shared.selectedLabel == null

  if (isNothingSelected) {
    return <Text style={[looks.placeholderWords, style]}>{placeholder}</Text>
  }

  return (
    <Text style={[looks.selectedWords, style]}>{shared.selectedLabel}</Text>
  )
}

interface SelectTriggerProps {
  children: ReactNode
  size?: SelectTriggerSize
  disabled?: boolean
  style?: StyleProp<ViewStyle>
}

export function SelectTrigger({
  children,
  size = 'default',
  disabled = false,
  style,
}: SelectTriggerProps) {
  const shared = useSelectShared()
  const anchorNode = useRef<ViewInstance | null>(null)
  const chosenSize = pickTriggerSize(size)
  const isTriggerBlocked = readIsBlocked(shared.isSelectDisabled, disabled)
  const chosenTriggerLook = pickBlockedLook(isTriggerBlocked)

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
        <Text style={looks.chevron}>▾</Text>
      </Pressable>
    </View>
  )
}

interface SelectContentProps {
  children: ReactNode
  position?: SelectPosition
  align?: SelectAlign
  style?: StyleProp<ViewStyle>
}

export function SelectContent({
  children,
  position = 'item-aligned',
  align = 'center',
  style,
}: SelectContentProps) {
  const shared = useSelectShared()
  const listNode = useRef<ScrollViewInstance | null>(null)
  const listTop = useRef<number>(0)
  const [measuredCardWidth, setMeasuredCardWidth] = useState<number | null>(
    null,
  )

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

    node.scrollTo({ y: clampedTop, animated: true })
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

  function handleRequestClose() {
    shared.changeOpen(false)
  }

  function handleOutsidePress() {
    shared.changeOpen(false)
  }

  function attachListScroller() {
    shared.rememberListScroller(scrollListBy)
  }

  useEffect(attachListScroller)

  const isClosed = shared.isOpen == false

  if (isClosed) {
    return null
  }

  const listScrollThrottle = 16
  const placedList = readPlacedList({
    align,
    frame: shared.triggerFrame,
    measuredCardWidth,
    position,
  })

  return (
    <Modal
      animationType="fade"
      transparent
      visible
      onRequestClose={handleRequestClose}
    >
      <View style={looks.frame}>
        <Pressable style={looks.overlay} onPress={handleOutsidePress} />
        <ScrollView
          ref={listNode}
          scrollEventThrottle={listScrollThrottle}
          style={[looks.list, placedList, style]}
          onLayout={handleCardLayout}
          onScroll={handleListScroll}
        >
          {children}
        </ScrollView>
      </View>
    </Modal>
  )
}

interface SelectLabelProps {
  children: ReactNode
  style?: StyleProp<TextStyle>
}

export function SelectLabel({ children, style }: SelectLabelProps) {
  return <Text style={[looks.groupLabel, style]}>{children}</Text>
}

interface SelectItemProps {
  value: string
  children: ReactNode
  disabled?: boolean
  style?: StyleProp<ViewStyle>
}

export function SelectItem({
  value: choice,
  children,
  disabled = false,
  style,
}: SelectItemProps) {
  const shared = useSelectShared()
  const isChoiceBlocked = readIsBlocked(shared.isSelectDisabled, disabled)
  const isSelected = shared.selectedChoice == choice
  const chosenChoiceLook = pickBlockedLook(isChoiceBlocked)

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
      <ChoiceWords>{children}</ChoiceWords>
      <ChoiceMark isSelected={isSelected} />
    </Pressable>
  )
}

interface SelectSeparatorProps {
  style?: StyleProp<ViewStyle>
}

export function SelectSeparator({ style }: SelectSeparatorProps) {
  return <View style={[looks.separator, style]} />
}

interface SelectScrollUpButtonProps {
  children?: ReactNode
  style?: StyleProp<ViewStyle>
}

export function SelectScrollUpButton({
  children,
  style,
}: SelectScrollUpButtonProps) {
  const shared = useSelectShared()

  function handleScrollUpPress() {
    shared.scrollList(-LIST_SCROLL_STEP)
  }

  return (
    <Pressable
      accessibilityRole="button"
      style={[looks.scrollButton, style]}
      onPress={handleScrollUpPress}
    >
      <ScrollButtonChildren mark="˄">{children}</ScrollButtonChildren>
    </Pressable>
  )
}

interface SelectScrollDownButtonProps {
  children?: ReactNode
  style?: StyleProp<ViewStyle>
}

export function SelectScrollDownButton({
  children,
  style,
}: SelectScrollDownButtonProps) {
  const shared = useSelectShared()

  function handleScrollDownPress() {
    shared.scrollList(LIST_SCROLL_STEP)
  }

  return (
    <Pressable
      accessibilityRole="button"
      style={[looks.scrollButton, style]}
      onPress={handleScrollDownPress}
    >
      <ScrollButtonChildren mark="˅">{children}</ScrollButtonChildren>
    </Pressable>
  )
}
