// How a select works. How it looks is in select.tsx.
import {
  Children,
  type ElementType,
  isValidElement,
  type ReactNode,
} from 'react'
import {
  type AccessibilityRole,
  type KeyDownEvent,
  Platform,
  Pressable,
  ScrollView,
  type StyleProp,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'

import { nameWithChoice } from '../../design/spoken-name'
import { useSpokenLabel } from '../../fields/field/words'
import { Entrance, type EntrancePreset } from '../../motion/entrance/entrance'
import { FloatingPanel } from '../../overlays/floating-panel/floating-panel'
import type { PanelAlign } from '../../overlays/floating-panel/rules'
import { opensPanel } from '../../overlays/panel-keys'
import { PanelRow, PanelWords } from '../../overlays/panel-row'
import { readPlainWords } from '../../words-and-labels/plain-words'
import { Text } from '../../words-and-labels/text/text'
import {
  SharedScrolling,
  useClaimedEdge,
  useSelectScrolling,
} from './scrolling'
import {
  SharedSelect,
  useSelect,
  useSelectName,
  useSelectRow,
  useSelectState,
} from './state'

export type SelectPosition = 'item-aligned' | 'popper'
export type SelectTriggerSize = 'sm' | 'md'

export interface SelectProps {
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

export interface SelectTriggerProps {
  children: ReactNode
  // What a screen reader says before the choice. Nothing is shown.
  label?: string
  size?: SelectTriggerSize
  disabled?: boolean
  style?: StyleProp<ViewStyle>
}

export interface SelectValueProps {
  placeholder?: string
  style?: StyleProp<TextStyle>
}

export interface SelectContentProps {
  children: ReactNode
  position?: SelectPosition
  align?: PanelAlign
  style?: StyleProp<ViewStyle>
}

export interface SelectItemProps {
  value: string
  children: ReactNode
  disabled?: boolean
  style?: StyleProp<ViewStyle>
}

export interface SelectGroupProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export interface SelectLabelProps {
  children: ReactNode
  style?: StyleProp<TextStyle>
}

export interface SelectSeparatorProps {
  style?: StyleProp<ViewStyle>
}

export interface SelectScrollButtonProps {
  children?: ReactNode
  style?: StyleProp<ViewStyle>
}

interface SelectRootProps extends SelectProps {
  // SelectItem of select.tsx, to find the words of a value that is set.
  itemKind: ElementType
}

interface SelectBoxProps extends Omit<SelectTriggerProps, 'size'> {
  anchorStyle: StyleProp<ViewStyle>
  boxStyle: StyleProp<ViewStyle>
  blockedStyle: StyleProp<ViewStyle>
}

interface SelectWordsProps extends SelectValueProps {
  wordsStyle: StyleProp<TextStyle>
  placeholderStyle: StyleProp<TextStyle>
}

interface SelectListProps extends SelectContentProps {
  listStyle: StyleProp<ViewStyle>
  scrollerStyle: StyleProp<ViewStyle>
  scrollButtonStyle: StyleProp<ViewStyle>
  upSign: ReactNode
  downSign: ReactNode
}

interface SelectRowProps extends SelectItemProps {
  markStyle: StyleProp<ViewStyle>
  chosenWordsStyle: StyleProp<TextStyle>
  mark: ReactNode
}

interface ScrollEdgeButtonProps {
  onPress: () => void
  style: StyleProp<ViewStyle>
  children: ReactNode
}

interface LabelSearchProps {
  value?: string
  children?: ReactNode
}

export function SelectRoot({
  value,
  defaultValue,
  onValueChange,
  open,
  defaultOpen = false,
  onOpenChange,
  disabled = false,
  children,
  style,
  entrance,
  itemKind,
}: SelectRootProps) {
  const select = useSelectState({
    value,
    defaultValue,
    onValueChange,
    open,
    defaultOpen,
    onOpenChange,
    disabled,
    findLabel(choice) {
      return searchItemLabel(children, choice, itemKind)
    },
  })

  return (
    <Entrance preset={entrance} style={style}>
      <SharedSelect value={select}>{children}</SharedSelect>
    </Entrance>
  )
}

export function SelectBox({
  children,
  label,
  disabled = false,
  style,
  anchorStyle,
  boxStyle,
  blockedStyle,
}: SelectBoxProps) {
  const spokenName = useSpokenLabel(label)
  const { isOpen, isSelectDisabled, changeOpen, triggerRef, selectedLabel } =
    useSelect()
  const isBlocked = isSelectDisabled || disabled

  useSelectName(spokenName)

  function openWithKeys(event: KeyDownEvent) {
    const { key } = event.nativeEvent

    if (opensPanel(key) || key == ' ') {
      event.preventDefault()
      changeOpen(true)
    }
  }

  function toggleList() {
    changeOpen(isOpen == false)
  }

  return (
    <View collapsable={false} ref={triggerRef} style={anchorStyle}>
      <Pressable
        accessibilityLabel={nameWithChoice(spokenName, selectedLabel)}
        accessibilityRole={pickTriggerRole(spokenName)}
        aria-disabled={isBlocked}
        aria-expanded={isOpen}
        aria-haspopup={pickListPopup()}
        disabled={isBlocked}
        onKeyDown={openWithKeys}
        onPress={toggleList}
        style={[boxStyle, isBlocked && blockedStyle, style]}
      >
        {children}
      </Pressable>
    </View>
  )
}

// Browsers read the words in a button aloud, but not those in a combobox.
function pickTriggerRole(label: string | undefined): AccessibilityRole {
  if (Platform.OS == 'web' && label != null) {
    return 'combobox'
  }

  return 'button'
}

function pickListPopup() {
  if (Platform.OS == 'web') {
    return 'listbox'
  }

  return undefined
}

// The chosen words, or the placeholder while nothing is chosen.
export function SelectWords({
  placeholder,
  style,
  wordsStyle,
  placeholderStyle,
}: SelectWordsProps) {
  const { selectedLabel } = useSelect()

  if (selectedLabel == null) {
    return (
      <Text numberOfLines={1} style={[wordsStyle, placeholderStyle, style]}>
        {placeholder}
      </Text>
    )
  }

  return (
    <Text numberOfLines={1} style={[wordsStyle, style]}>
      {selectedLabel}
    </Text>
  )
}

export function SelectList({
  children,
  position = 'popper',
  align = 'start',
  style,
  listStyle,
  scrollerStyle,
  scrollButtonStyle,
  upSign,
  downSign,
}: SelectListProps) {
  const { isOpen, changeOpen, label, listNode, triggerRef } = useSelect()
  const scrolling = useSelectScrolling()
  let readCoveredTop: typeof scrolling.readCoveredTop | undefined

  if (position == 'item-aligned') {
    readCoveredTop = scrolling.readCoveredTop
  }

  function closeList() {
    changeOpen(false)
  }

  return (
    <FloatingPanel
      align={align}
      anchorRef={triggerRef}
      canShrink
      isAsWideAsAnchor
      isOpen={isOpen}
      keys="list"
      label={label}
      onClose={closeList}
      readCoveredTop={readCoveredTop}
      role="listbox"
      style={[listStyle, style]}
    >
      {scrolling.showsUpButton && (
        <ScrollEdgeButton
          onPress={scrolling.scrollUp}
          style={scrollButtonStyle}
        >
          {upSign}
        </ScrollEdgeButton>
      )}

      <ScrollView
        onContentSizeChange={scrolling.rememberContent}
        onLayout={scrolling.rememberViewport}
        onScroll={scrolling.rememberTop}
        ref={listNode}
        scrollEventThrottle={16}
        style={scrollerStyle}
      >
        <SharedScrolling value={scrolling}>{children}</SharedScrolling>
      </ScrollView>

      {scrolling.showsDownButton && (
        <ScrollEdgeButton
          onPress={scrolling.scrollDown}
          style={scrollButtonStyle}
        >
          {downSign}
        </ScrollEdgeButton>
      )}
    </FloatingPanel>
  )
}

export function SelectRow({
  value,
  children,
  disabled = false,
  style,
  markStyle,
  chosenWordsStyle,
  mark,
}: SelectRowProps) {
  const { chooseRow, isChosen, isSelectDisabled, rowRef } = useSelectRow(
    value,
    readPlainWords(children),
  )

  return (
    <PanelRow
      disabled={isSelectDisabled || disabled}
      isChosen={isChosen}
      onPress={chooseRow}
      role="option"
      rowRef={rowRef}
      style={style}
    >
      <View style={markStyle}>{isChosen && mark}</View>
      <PanelWords style={isChosen && chosenWordsStyle}>{children}</PanelWords>
    </PanelRow>
  )
}

export function SelectScrollUpButton(_props: SelectScrollButtonProps) {
  useClaimedEdge('up')

  return null
}

export function SelectScrollDownButton(_props: SelectScrollButtonProps) {
  useClaimedEdge('down')

  return null
}

// The keys scroll the list on their own, so these are only for the mouse.
function ScrollEdgeButton({ onPress, style, children }: ScrollEdgeButtonProps) {
  return (
    <Pressable
      accessible={false}
      aria-hidden
      focusable={false}
      onPress={onPress}
      style={style}
    >
      {children}
    </Pressable>
  )
}

// The rows are not mounted until the list opens, so a value that was set
// from the start finds its words in the elements themselves.
export function searchItemLabel(
  children: ReactNode,
  choice: string,
  itemKind: ElementType,
): string | null {
  for (const child of Children.toArray(children)) {
    if (isValidElement<LabelSearchProps>(child) == false) {
      continue
    }

    if (child.type == itemKind && child.props.value == choice) {
      return readPlainWords(child.props.children)
    }

    const nestedLabel = searchItemLabel(child.props.children, choice, itemKind)

    if (nestedLabel != null) {
      return nestedLabel
    }
  }

  return null
}
