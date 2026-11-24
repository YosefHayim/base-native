import {
  Children,
  createContext,
  isValidElement,
  type ReactElement,
  type ReactNode,
  useContext,
  useState,
} from 'react'
import {
  Modal,
  Pressable,
  type StyleProp,
  StyleSheet,
  Text,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'

import { Entrance, type EntrancePreset } from './entrance'
import { theme } from './theme'

const FIELD_BORDER_WIDTH = 1

const listLayer = 1

export type NativeSelectSize = 'sm' | 'default'

interface NativeSelectShare {
  isSelectDisabled: boolean
  selectedChoice: string | null
  choose: (choice: string) => void
  closeList: () => void
}

const sharedNativeSelect = createContext<NativeSelectShare | null>(null)

const looks = StyleSheet.create({
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: theme.actionGap,
    borderWidth: FIELD_BORDER_WIDTH,
    borderColor: theme.input,
    borderRadius: theme.radiusMedium,
    paddingHorizontal: theme.fieldPaddingHorizontal,
    backgroundColor: theme.transparent,
  },
  sizeSmall: {
    height: theme.controlHeightSmall,
  },
  sizeDefault: {
    height: theme.controlHeight,
  },
  invalidBorder: {
    borderColor: theme.destructive,
  },
  blocked: {
    opacity: theme.disabledOpacity,
  },
  chosen: {
    color: theme.foreground,
    fontSize: theme.labelSize,
  },
  chevron: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  frame: {
    flex: 1,
    justifyContent: 'center',
    padding: theme.dialogGap,
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: theme.transparent,
  },
  list: {
    zIndex: listLayer,
    width: '100%',
    maxWidth: theme.dialogMaxWidth,
    overflow: 'hidden',
    borderWidth: FIELD_BORDER_WIDTH,
    borderColor: theme.border,
    borderRadius: theme.radiusMedium,
    backgroundColor: theme.background,
  },
  group: {
    flexDirection: 'column',
  },
  groupLabel: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
    paddingHorizontal: theme.fieldPaddingHorizontal,
    paddingVertical: theme.actionGap,
  },
  row: {
    minHeight: theme.controlHeight,
    justifyContent: 'center',
    paddingHorizontal: theme.fieldPaddingHorizontal,
    backgroundColor: theme.transparent,
  },
  rowSelected: {
    backgroundColor: theme.accent,
  },
  optionWords: {
    color: theme.foreground,
    fontSize: theme.labelSize,
  },
})

type NativeSelectSizeLook =
  | (typeof looks)['sizeSmall']
  | (typeof looks)['sizeDefault']

function pickSizeLook(size: NativeSelectSize): NativeSelectSizeLook {
  switch (size) {
    case 'sm':
      return looks.sizeSmall

    case 'default':
      return looks.sizeDefault
  }
}

function pickBorderLook(isInvalid: boolean) {
  const isBorderInvalid = isInvalid

  if (isBorderInvalid) {
    return looks.invalidBorder
  }

  return null
}

function pickBlockedLook(isBlocked: boolean) {
  const isLookBlocked = isBlocked

  if (isLookBlocked) {
    return looks.blocked
  }

  return null
}

function pickSelectedLook(isSelected: boolean) {
  const isRowSelected = isSelected

  if (isRowSelected) {
    return looks.rowSelected
  }

  return null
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

interface PlainWordsProps {
  children: ReactNode
  style: StyleProp<TextStyle>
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

interface NativeSelectOptionProps {
  value: string
  children: ReactNode
  disabled?: boolean
  style?: StyleProp<ViewStyle>
}

export function NativeSelectOption({
  value: choice,
  children,
  disabled = false,
  style,
}: NativeSelectOptionProps) {
  const share = useNativeSelectShare()
  const isSelected = share.selectedChoice == choice
  const isOptionBlocked = readIsOptionBlocked(share.isSelectDisabled, disabled)
  const selectedLook = pickSelectedLook(isSelected)
  const blockedLook = pickBlockedLook(isOptionBlocked)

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

interface NativeSelectOptGroupProps {
  label: string
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function NativeSelectOptGroup({
  label,
  children,
  style,
}: NativeSelectOptGroupProps) {
  return (
    <View style={[looks.group, style]}>
      <Text style={looks.groupLabel}>{label}</Text>
      {children}
    </View>
  )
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

interface NativeSelectProps {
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

export function NativeSelect({
  value: controlledChoice,
  defaultValue,
  onValueChange,
  size = 'default',
  disabled = false,
  invalid = false,
  children,
  style,
  entrance = 'rise',
}: NativeSelectProps) {
  const [isListOpen, setIsListOpen] = useState(false)
  const [storedChoice, setStoredChoice] = useState(defaultValue ?? null)

  const selectedChoice = readSelectedChoice(controlledChoice, storedChoice)
  const chosenLabel = readChosenLabel(children, selectedChoice)
  const sizeLook = pickSizeLook(size)
  const borderLook = pickBorderLook(invalid)
  const blockedLook = pickBlockedLook(disabled)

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

  function handleTriggerPress() {
    const isPressBlocked = disabled

    if (isPressBlocked) {
      return
    }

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
        <Pressable
          accessibilityRole="combobox"
          accessibilityState={{ disabled, expanded: isListOpen }}
          aria-expanded={isListOpen}
          disabled={disabled}
          style={[looks.trigger, sizeLook, borderLook, blockedLook, style]}
          onPress={handleTriggerPress}
        >
          <PlainWords style={looks.chosen}>{chosenLabel}</PlainWords>
          <Text style={looks.chevron}>▾</Text>
        </Pressable>

        <Modal
          animationType="fade"
          transparent
          visible={isListOpen}
          onRequestClose={handleRequestClose}
        >
          <View style={looks.frame}>
            <Pressable style={looks.backdrop} onPress={handleRequestClose} />

            <View accessibilityViewIsModal style={looks.list}>
              {children}
            </View>
          </View>
        </Modal>
      </sharedNativeSelect.Provider>
    </Entrance>
  )
}
