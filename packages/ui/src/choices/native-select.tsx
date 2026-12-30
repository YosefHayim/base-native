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
  type KeyDownEvent,
  Pressable,
  type StyleProp,
  StyleSheet,
  type TextStyle,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import { nameWithChoice } from '../design/spoken-name'
import { useOwnValue } from '../hooks/use-own-value'
import { ChevronDownIcon } from '../icons/single/chevron-down-glyph'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { FloatingPanel } from '../overlays/floating-panel'
import { opensPanel } from '../overlays/panel-keys'
import { PanelRow } from '../overlays/panel-row'
import { areOnlyWords, readPlainWords } from '../words-and-labels/plain-words'
import { Text } from '../words-and-labels/text'

export type NativeSelectSize = 'sm' | 'md'

interface NativeSelectShare {
  isSelectDisabled: boolean
  selectedChoice: string | null
  choose: (choice: string) => void
  closeList: () => void
}

type NativeSelectSizeLook = Styles['sizeSmall'] | Styles['sizeDefault']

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
  if (children == null) {
    return null
  }

  if (areOnlyWords(children)) {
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
  const styles = useStyles(createStyles)
  const share = useNativeSelectShare()
  const isSelected = share.selectedChoice == choice
  const isOptionBlocked = readIsOptionBlocked(share.isSelectDisabled, disabled)

  function handleOptionPress() {
    share.choose(choice)
    share.closeList()
  }

  return (
    <PanelRow
      disabled={isOptionBlocked}
      isChosen={isSelected}
      onPress={handleOptionPress}
      role="option"
      style={[isSelected && styles.rowSelected, style]}
    >
      <PlainWords style={styles.optionWords}>{children}</PlainWords>
    </PanelRow>
  )
}

export function NativeSelectOptGroup({
  label,
  children,
  style,
}: NativeSelectOptGroupProps) {
  const styles = useStyles(createStyles)

  return (
    <View style={[styles.group, style]}>
      <Text style={styles.groupLabel}>{label}</Text>
      {children}
    </View>
  )
}

export function NativeSelect({
  label,
  value,
  defaultValue,
  onValueChange,
  size = 'md',
  disabled = false,
  invalid = false,
  children,
  style,
  entrance,
}: NativeSelectProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const anchorNode = useRef<ViewInstance | null>(null)
  const [isListOpen, setIsListOpen] = useState(false)
  const [selectedChoice, choose] = useOwnValue(
    value,
    defaultValue ?? null,
    onValueChange,
  )
  const chosenLabel = readChosenLabel(children, selectedChoice)
  const spokenLabel = readPlainWords(chosenLabel)
  const sizeLook = pickSizeLook(size, styles)

  function closeList() {
    setIsListOpen(false)
  }

  function handleTriggerPress() {
    if (disabled) {
      return
    }

    setIsListOpen(true)
  }

  function openWithKeys(event: KeyDownEvent) {
    const { key } = event.nativeEvent

    if (opensPanel(key) || key == ' ') {
      event.preventDefault()
      setIsListOpen(true)
    }
  }

  const share: NativeSelectShare = {
    isSelectDisabled: disabled,
    selectedChoice,
    choose,
    closeList,
  }

  return (
    <Entrance preset={entrance}>
      <SharedNativeSelect value={share}>
        <View ref={anchorNode} collapsable={false} style={styles.anchor}>
          <Pressable
            accessibilityLabel={nameWithChoice(label, spokenLabel)}
            accessibilityRole="combobox"
            aria-disabled={disabled}
            aria-expanded={isListOpen}
            disabled={disabled}
            style={[
              styles.trigger,
              sizeLook,
              invalid && styles.invalidBorder,
              disabled && styles.blocked,
              style,
            ]}
            onKeyDown={openWithKeys}
            onPress={handleTriggerPress}
          >
            <PlainWords style={styles.chosen}>{chosenLabel}</PlainWords>
            <ChevronDownIcon color={design.mutedForeground} width={16} />
          </Pressable>
        </View>

        <FloatingPanel
          anchorRef={anchorNode}
          canShrink
          isAsWideAsAnchor
          isOpen={isListOpen}
          keys="list"
          label={label}
          onClose={closeList}
          role="listbox"
          scrolls
        >
          {children}
        </FloatingPanel>
      </SharedNativeSelect>
    </Entrance>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    anchor: {
      alignSelf: 'flex-start',
    },
    trigger: {
      flexDirection: 'row',
      alignItems: 'center',
      alignSelf: 'flex-start',
      justifyContent: 'space-between',
      gap: design.actionGap,
      borderWidth: 1,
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
    group: {
      flexDirection: 'column',
    },
    groupLabel: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      paddingHorizontal: design.fieldPaddingHorizontal,
      paddingVertical: design.actionGap,
    },
    rowSelected: {
      backgroundColor: design.accent,
    },
    optionWords: {
      color: design.foreground,
      fontSize: design.labelSize,
    },
  })

  return styles
}

type Styles = ReturnType<typeof createStyles>

function pickSizeLook(
  size: NativeSelectSize,
  styles: Styles,
): NativeSelectSizeLook {
  switch (size) {
    case 'sm':
      return styles.sizeSmall

    case 'md':
      return styles.sizeDefault
  }
}

function readIsOptionBlocked(
  isSelectDisabled: boolean,
  isOptionDisabled: boolean,
) {
  if (isSelectDisabled) {
    return true
  }

  return isOptionDisabled
}

function useNativeSelectShare(): NativeSelectShare {
  const shared = useContext(SharedNativeSelect)

  if (shared == null) {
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
  if (element.props.value == selectedChoice) {
    return element.props.children
  }

  return null
}

function readElementLabel(
  element: ReactElement,
  selectedChoice: string,
): ReactNode {
  if (isNativeSelectOption(element)) {
    return readOptionLabel(element, selectedChoice)
  }

  if (isNativeSelectOptGroup(element)) {
    return findChosenLabel(element.props.children, selectedChoice)
  }

  return null
}

function readListedLabel(child: ReactNode, selectedChoice: string): ReactNode {
  if (isValidElement(child) == false) {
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

  if (chosenLabel == null) {
    return null
  }

  return chosenLabel
}

function readChosenLabel(
  children: ReactNode,
  selectedChoice: string | null,
): ReactNode {
  if (selectedChoice == null) {
    return null
  }

  return findChosenLabel(children, selectedChoice)
}

const SharedNativeSelect = createContext<NativeSelectShare | null>(null)

prepareStyles(createStyles)
