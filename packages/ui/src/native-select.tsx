import {
  Children,
  createContext,
  isValidElement,
  type ReactElement,
  type ReactNode,
  useContext,
  useRef,
  useState,
} from 'react'
import {
  Modal,
  Pressable,
  type StyleProp,
  StyleSheet,
  type TextStyle,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'
import type { Design } from './design'
import { prepareLooks, useDesign, useLooks } from './design-provider'
import { Entrance, type EntrancePreset } from './entrance'
import { ChevronDownMark } from './marks'
import { nameWithChoice } from './spoken-name'
import { Text } from './text'

export type NativeSelectSize = 'sm' | 'md'

interface TriggerFrame {
  height: number
  left: number
  top: number
  width: number
}

interface NativeSelectShare {
  isSelectDisabled: boolean
  selectedChoice: string | null
  choose: (choice: string) => void
  closeList: () => void
}

type NativeSelectSizeLook = Looks['sizeSmall'] | Looks['sizeDefault']

interface PlainWordsProps {
  children: ReactNode
  style: StyleProp<TextStyle>
}

interface NativeSelectOptionProps {
  value: string
  children: ReactNode
  disabled?: boolean
  style?: StyleProp<ViewStyle>
}

interface NativeSelectOptGroupProps {
  label: string
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface NativeSelectProps {
  // What a screen reader says before the choice. Nothing is shown.
  label?: string
  value?: string
  defaultValue?: string
  onValueChange?: (selected: string) => void
  size?: NativeSelectSize
  disabled?: boolean
  invalid?: boolean
  children: ReactNode
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

function PlainWords({ children, style }: PlainWordsProps) {
  const isMissing = children == null

  if (isMissing) {
    return null
  }

  const isWords = typeof children == 'string'

  if (isWords) {
    return <Text style={style}>{children}</Text>
  }

  return children
}

export function NativeSelectOption({
  value: choice,
  children,
  disabled = false,
  style,
}: NativeSelectOptionProps) {
  const looks = useLooks(describeLooks)
  const share = useNativeSelectShare()
  const isSelected = share.selectedChoice == choice
  const isOptionBlocked = readIsOptionBlocked(share.isSelectDisabled, disabled)
  const selectedLook = pickSelectedLook(isSelected, looks)
  const blockedLook = pickBlockedLook(isOptionBlocked, looks)

  function handleOptionPress() {
    const isPressBlocked = isOptionBlocked

    if (isPressBlocked) {
      return
    }

    share.choose(choice)
    share.closeList()
  }

  return (
    <Pressable
      accessibilityState={{ disabled: isOptionBlocked, selected: isSelected }}
      aria-selected={isSelected}
      disabled={isOptionBlocked}
      role="option"
      style={[looks.row, selectedLook, blockedLook, style]}
      onPress={handleOptionPress}
    >
      <PlainWords style={looks.optionWords}>{children}</PlainWords>
    </Pressable>
  )
}

export function NativeSelectOptGroup({
  label,
  children,
  style,
}: NativeSelectOptGroupProps) {
  const looks = useLooks(describeLooks)

  return (
    <View style={[looks.group, style]}>
      <Text style={looks.groupLabel}>{label}</Text>
      {children}
    </View>
  )
}

export function NativeSelect({
  label,
  value: controlledChoice,
  defaultValue,
  onValueChange,
  size = 'md',
  disabled = false,
  invalid = false,
  children,
  style,
  entrance,
}: NativeSelectProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()
  const anchorNode = useRef<ViewInstance | null>(null)
  const [isListOpen, setIsListOpen] = useState(false)
  const [storedChoice, setStoredChoice] = useState(defaultValue ?? null)
  const [triggerFrame, setTriggerFrame] = useState<TriggerFrame | null>(null)

  const selectedChoice = readSelectedChoice(controlledChoice, storedChoice)
  const chosenLabel = readChosenLabel(children, selectedChoice)
  const sizeLook = pickSizeLook(size, looks)
  const borderLook = pickBorderLook(invalid, looks)
  const blockedLook = pickBlockedLook(disabled, looks)
  const placedList = readPlacedList(triggerFrame)
  const isListShown = readIsListShown(isListOpen, placedList)

  function choose(choice: string) {
    const isUncontrolled = controlledChoice == null

    if (isUncontrolled) {
      setStoredChoice(choice)
    }

    const isThereNoListener = onValueChange == null

    if (isThereNoListener) {
      return
    }

    onValueChange(choice)
  }

  function handleRequestClose() {
    setIsListOpen(false)
  }

  // measureInWindow passes left, top, width, and height as four numbers.
  function publishWindowFrame(
    windowLeft: number,
    windowTop: number,
    windowWidth: number,
    windowHeight: number,
  ) {
    const nextFrame = {
      height: windowHeight,
      left: windowLeft,
      top: windowTop,
      width: windowWidth,
    }

    function keepTriggerFrame(previousFrame: TriggerFrame | null) {
      const isSameFrame = readIsSameFrame(previousFrame, nextFrame)

      if (isSameFrame) {
        return previousFrame
      }

      return nextFrame
    }

    setTriggerFrame(keepTriggerFrame)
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
    const isPressBlocked = disabled

    if (isPressBlocked) {
      return
    }

    measureAnchor()
    setIsListOpen(true)
  }

  const share: NativeSelectShare = {
    isSelectDisabled: disabled,
    selectedChoice,
    choose,
    closeList: handleRequestClose,
  }

  return (
    <Entrance preset={entrance}>
      <sharedNativeSelect.Provider value={share}>
        <View
          ref={anchorNode}
          collapsable={false}
          style={looks.anchor}
          onLayout={handleAnchorLayout}
        >
          <Pressable
            accessibilityLabel={nameWithChoice(label, chosenLabel)}
            accessibilityRole="combobox"
            accessibilityState={{ disabled, expanded: isListOpen }}
            aria-expanded={isListOpen}
            disabled={disabled}
            style={[looks.trigger, sizeLook, borderLook, blockedLook, style]}
            onPress={handleTriggerPress}
          >
            <PlainWords style={looks.chosen}>{chosenLabel}</PlainWords>
            <ChevronDownMark color={design.mutedForeground} />
          </Pressable>
        </View>

        <Modal
          animationType="fade"
          transparent
          visible={isListShown}
          onRequestClose={handleRequestClose}
        >
          <View style={looks.frame}>
            <Pressable style={looks.backdrop} onPress={handleRequestClose} />

            <View accessibilityViewIsModal style={[looks.list, placedList]}>
              {children}
            </View>
          </View>
        </Modal>
      </sharedNativeSelect.Provider>
    </Entrance>
  )
}

const FIELD_BORDER_WIDTH = 1

const listLayer = 1

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    anchor: {
      alignSelf: 'flex-start',
    },
    trigger: {
      flexDirection: 'row',
      alignItems: 'center',
      alignSelf: 'flex-start',
      justifyContent: 'space-between',
      gap: design.actionGap,
      borderWidth: FIELD_BORDER_WIDTH,
      borderColor: design.input,
      borderRadius: design.radiusMedium,
      paddingHorizontal: design.fieldPaddingHorizontal,
      backgroundColor: design.background,
    },
    sizeSmall: {
      height: design.controlHeightSmall,
    },
    sizeDefault: {
      height: design.controlHeight,
    },
    invalidBorder: {
      borderColor: design.destructive,
    },
    blocked: {
      opacity: design.disabledOpacity,
    },
    chosen: {
      color: design.foreground,
      fontSize: design.labelSize,
    },
    frame: {
      ...StyleSheet.absoluteFill,
    },
    backdrop: {
      ...StyleSheet.absoluteFill,
      backgroundColor: design.transparent,
    },
    list: {
      zIndex: listLayer,
      alignSelf: 'flex-start',
      overflow: 'hidden',
      borderWidth: FIELD_BORDER_WIDTH,
      borderColor: design.border,
      borderRadius: design.radiusMedium,
      backgroundColor: design.background,
    },
    group: {
      flexDirection: 'column',
    },
    groupLabel: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      paddingHorizontal: design.fieldPaddingHorizontal,
      paddingVertical: design.actionGap,
    },
    row: {
      minHeight: design.controlHeight,
      justifyContent: 'center',
      paddingHorizontal: design.fieldPaddingHorizontal,
      backgroundColor: design.transparent,
    },
    rowSelected: {
      backgroundColor: design.accent,
    },
    optionWords: {
      color: design.foreground,
      fontSize: design.labelSize,
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

function pickSizeLook(
  size: NativeSelectSize,
  looks: Looks,
): NativeSelectSizeLook {
  switch (size) {
    case 'sm':
      return looks.sizeSmall

    case 'md':
      return looks.sizeDefault
  }
}

function pickBorderLook(isInvalid: boolean, looks: Looks) {
  const isBorderInvalid = isInvalid

  if (isBorderInvalid) {
    return looks.invalidBorder
  }

  return null
}

function pickBlockedLook(isBlocked: boolean, looks: Looks) {
  const isLookBlocked = isBlocked

  if (isLookBlocked) {
    return looks.blocked
  }

  return null
}

function pickSelectedLook(isSelected: boolean, looks: Looks) {
  const isRowSelected = isSelected

  if (isRowSelected) {
    return looks.rowSelected
  }

  return null
}

function readListTop(frameTop: number, frameHeight: number) {
  const listGap = 4

  return frameTop + frameHeight + listGap
}

function placeList(
  alignedLeft: number,
  alignedTop: number,
  triggerWidth: number,
): ViewStyle {
  return {
    position: 'absolute',
    top: alignedTop,
    left: alignedLeft,
    minWidth: triggerWidth,
  }
}

function readPlacedList(frame: TriggerFrame | null): ViewStyle | null {
  const isFrameMissing = frame == null

  if (isFrameMissing) {
    return null
  }

  const alignedTop = readListTop(frame.top, frame.height)

  return placeList(frame.left, alignedTop, frame.width)
}

function readIsListShown(isOpen: boolean, placedList: ViewStyle | null) {
  const isClosed = isOpen == false

  if (isClosed) {
    return false
  }

  const isUnplaced = placedList == null

  if (isUnplaced) {
    return false
  }

  return true
}

function readIsSameFrame(
  previousFrame: TriggerFrame | null,
  nextFrame: TriggerFrame,
) {
  const isMissingFrame = previousFrame == null

  if (isMissingFrame) {
    return false
  }

  const isLeftDifferent = previousFrame.left != nextFrame.left

  if (isLeftDifferent) {
    return false
  }

  const isTopDifferent = previousFrame.top != nextFrame.top

  if (isTopDifferent) {
    return false
  }

  const isWidthDifferent = previousFrame.width != nextFrame.width

  if (isWidthDifferent) {
    return false
  }

  const isHeightDifferent = previousFrame.height != nextFrame.height

  if (isHeightDifferent) {
    return false
  }

  return true
}

function readSelectedChoice(
  passedChoice: string | undefined,
  keptChoice: string | null,
): string | null {
  const isControlled = passedChoice != null

  if (isControlled) {
    return passedChoice
  }

  return keptChoice
}

function readIsOptionBlocked(
  isSelectDisabled: boolean,
  isOptionDisabled: boolean,
) {
  const isBlockedBySelect = isSelectDisabled

  if (isBlockedBySelect) {
    return true
  }

  return isOptionDisabled
}

function useNativeSelectShare(): NativeSelectShare {
  const shared = useContext(sharedNativeSelect)
  const isMissing = shared == null

  if (isMissing) {
    throw new Error('NativeSelectOption must sit inside NativeSelect')
  }

  return shared
}

function isNativeSelectOption(
  element: ReactElement,
): element is ReactElement<NativeSelectOptionProps> {
  return element.type == NativeSelectOption
}

function isNativeSelectOptGroup(
  element: ReactElement,
): element is ReactElement<NativeSelectOptGroupProps> {
  return element.type == NativeSelectOptGroup
}

function isLabelPresent(label: ReactNode) {
  return label != null
}

function readOptionLabel(
  element: ReactElement<NativeSelectOptionProps>,
  selectedChoice: string,
): ReactNode {
  const isSameChoice = element.props.value == selectedChoice

  if (isSameChoice) {
    return element.props.children
  }

  return null
}

function readElementLabel(
  element: ReactElement,
  selectedChoice: string,
): ReactNode {
  const isOption = isNativeSelectOption(element)

  if (isOption) {
    return readOptionLabel(element, selectedChoice)
  }

  const isGroup = isNativeSelectOptGroup(element)

  if (isGroup) {
    return findChosenLabel(element.props.children, selectedChoice)
  }

  return null
}

function readListedLabel(child: ReactNode, selectedChoice: string): ReactNode {
  const isElement = isValidElement(child)

  if (isElement == false) {
    return null
  }

  return readElementLabel(child, selectedChoice)
}

function findChosenLabel(
  children: ReactNode,
  selectedChoice: string,
): ReactNode {
  const childList = Children.toArray(children)

  function readListedChild(child: ReactNode) {
    return readListedLabel(child, selectedChoice)
  }

  const listedLabels = childList.map(readListedChild)
  const chosenLabel = listedLabels.find(isLabelPresent)
  const isLabelMissing = chosenLabel == null

  if (isLabelMissing) {
    return null
  }

  return chosenLabel
}

function readChosenLabel(
  children: ReactNode,
  selectedChoice: string | null,
): ReactNode {
  const isNothingChosen = selectedChoice == null

  if (isNothingChosen) {
    return null
  }

  return findChosenLabel(children, selectedChoice)
}

const sharedNativeSelect = createContext<NativeSelectShare | null>(null)

prepareLooks(describeLooks)
