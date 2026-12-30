import { Children, isValidElement, type ReactNode } from 'react'
import {
  type AccessibilityRole,
  type KeyDownEvent,
  Platform,
  Pressable,
  ScrollView,
  type StyleProp,
  StyleSheet,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import { nameWithChoice } from '../design/spoken-name'
import { CheckMark } from '../icons/check-mark'
import { ChevronDownIcon } from '../icons/single/chevron-down-glyph'
import { ChevronUpIcon } from '../icons/single/chevron-up-glyph'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { FloatingPanel } from '../overlays/floating-panel'
import type { PanelAlign } from '../overlays/floating-panel-rules'
import { opensPanel } from '../overlays/panel-keys'
import { describePanelLooks } from '../overlays/panel-looks'
import { PanelRow, PanelWords } from '../overlays/panel-row'
import { readPlainWords } from '../words-and-labels/plain-words'
import { Text } from '../words-and-labels/text'
import {
  SharedScrolling,
  useClaimedEdge,
  useSelectScrolling,
} from './select-scrolling'
import {
  SharedSelect,
  useSelect,
  useSelectName,
  useSelectRow,
  useSelectState,
} from './select-state'

export type SelectPosition = 'item-aligned' | 'popper'
export type SelectTriggerSize = 'sm' | 'md'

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

export function Select({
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
}: SelectProps) {
  const select = useSelectState({
    value,
    defaultValue,
    onValueChange,
    open,
    defaultOpen,
    onOpenChange,
    disabled,
    findLabel(choice) {
      return findItemLabel(children, choice)
    },
  })

  return (
    <Entrance preset={entrance} style={style}>
      <SharedSelect value={select}>{children}</SharedSelect>
    </Entrance>
  )
}

interface SelectTriggerProps {
  children: ReactNode
  // What a screen reader says before the choice. Nothing is shown.
  label?: string
  size?: SelectTriggerSize
  disabled?: boolean
  style?: StyleProp<ViewStyle>
}

export function SelectTrigger({
  children,
  label,
  size = 'md',
  disabled = false,
  style,
}: SelectTriggerProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const { isOpen, isSelectDisabled, changeOpen, triggerRef, selectedLabel } =
    useSelect()
  const isBlocked = isSelectDisabled || disabled

  useSelectName(label)

  function openWithKeys(event: KeyDownEvent) {
    const { key } = event.nativeEvent

    if (opensPanel(key) || key == ' ') {
      event.preventDefault()
      changeOpen(true)
    }
  }

  return (
    <View collapsable={false} ref={triggerRef} style={styles.anchor}>
      <Pressable
        accessibilityLabel={nameWithChoice(label, selectedLabel)}
        accessibilityRole={pickTriggerRole(label)}
        aria-disabled={isBlocked}
        aria-expanded={isOpen}
        aria-haspopup={pickListPopup()}
        disabled={isBlocked}
        onKeyDown={openWithKeys}
        onPress={function toggleList() {
          changeOpen(isOpen == false)
        }}
        style={[
          styles.trigger,
          size == 'sm' && styles.triggerSmall,
          isBlocked && styles.disabled,
          style,
        ]}
      >
        {children}
        <ChevronDownIcon color={design.mutedForeground} width={16} />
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

interface SelectValueProps {
  placeholder?: string
  style?: StyleProp<TextStyle>
}

export function SelectValue({ placeholder, style }: SelectValueProps) {
  const styles = useStyles(createStyles)
  const { selectedLabel } = useSelect()

  if (selectedLabel == null) {
    return (
      <Text
        numberOfLines={1}
        style={[styles.selectedWords, styles.placeholderWords, style]}
      >
        {placeholder}
      </Text>
    )
  }

  return (
    <Text numberOfLines={1} style={[styles.selectedWords, style]}>
      {selectedLabel}
    </Text>
  )
}

interface SelectContentProps {
  children: ReactNode
  position?: SelectPosition
  align?: PanelAlign
  style?: StyleProp<ViewStyle>
}

export function SelectContent({
  children,
  position = 'popper',
  align = 'start',
  style,
}: SelectContentProps) {
  const styles = useStyles(createStyles)
  const { rows } = useStyles(describePanelLooks)
  const { isOpen, changeOpen, label, listNode, triggerRef } = useSelect()
  const scrolling = useSelectScrolling()
  let readCoveredTop: typeof scrolling.readCoveredTop | undefined

  if (position == 'item-aligned') {
    readCoveredTop = scrolling.readCoveredTop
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
      onClose={function closeList() {
        changeOpen(false)
      }}
      readCoveredTop={readCoveredTop}
      role="listbox"
      style={[rows, style]}
    >
      {scrolling.showsUpButton && (
        <ScrollEdgeButton edge="up" onPress={scrolling.scrollUp} />
      )}

      <ScrollView
        onContentSizeChange={scrolling.rememberContent}
        onLayout={scrolling.rememberViewport}
        onScroll={scrolling.rememberTop}
        ref={listNode}
        scrollEventThrottle={16}
        style={styles.scroller}
      >
        <SharedScrolling value={scrolling}>{children}</SharedScrolling>
      </ScrollView>

      {scrolling.showsDownButton && (
        <ScrollEdgeButton edge="down" onPress={scrolling.scrollDown} />
      )}
    </FloatingPanel>
  )
}

interface SelectItemProps {
  value: string
  children: ReactNode
  disabled?: boolean
  style?: StyleProp<ViewStyle>
}

export function SelectItem({
  value,
  children,
  disabled = false,
  style,
}: SelectItemProps) {
  const { markSlot, wordsChosen } = useStyles(describePanelLooks)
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
      <View style={markSlot}>{isChosen && <CheckMark />}</View>
      <PanelWords style={isChosen && wordsChosen}>{children}</PanelWords>
    </PanelRow>
  )
}

interface SelectGroupProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function SelectGroup({ children, style }: SelectGroupProps) {
  return (
    <View role="group" style={style}>
      {children}
    </View>
  )
}

interface SelectLabelProps {
  children: ReactNode
  style?: StyleProp<TextStyle>
}

export function SelectLabel({ children, style }: SelectLabelProps) {
  const { label } = useStyles(describePanelLooks)
  const styles = useStyles(createStyles)

  return <Text style={[label, styles.groupLabel, style]}>{children}</Text>
}

interface SelectSeparatorProps {
  style?: StyleProp<ViewStyle>
}

export function SelectSeparator({ style }: SelectSeparatorProps) {
  const { separator } = useStyles(describePanelLooks)

  return <View style={[separator, style]} />
}

interface SelectScrollButtonProps {
  children?: ReactNode
  style?: StyleProp<ViewStyle>
}

export function SelectScrollUpButton(_props: SelectScrollButtonProps) {
  useClaimedEdge('up')

  return null
}

export function SelectScrollDownButton(_props: SelectScrollButtonProps) {
  useClaimedEdge('down')

  return null
}

interface ScrollEdgeButtonProps {
  edge: 'up' | 'down'
  onPress: () => void
}

// The keys scroll the list on their own, so these are only for the mouse.
function ScrollEdgeButton({ edge, onPress }: ScrollEdgeButtonProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()

  return (
    <Pressable
      accessible={false}
      aria-hidden
      focusable={false}
      onPress={onPress}
      style={styles.scrollButton}
    >
      {edge == 'up' && (
        <ChevronUpIcon color={design.mutedForeground} width={16} />
      )}
      {edge == 'down' && (
        <ChevronDownIcon color={design.mutedForeground} width={16} />
      )}
    </Pressable>
  )
}

interface LabelSearchProps {
  value?: string
  children?: ReactNode
}

// The rows are not mounted until the list opens, so a value that was set
// from the start finds its words in the elements themselves.
export function findItemLabel(
  children: ReactNode,
  choice: string,
): string | null {
  for (const child of Children.toArray(children)) {
    if (isValidElement<LabelSearchProps>(child) == false) {
      continue
    }

    if (child.type == SelectItem && child.props.value == choice) {
      return readPlainWords(child.props.children)
    }

    const nestedLabel = findItemLabel(child.props.children, choice)

    if (nestedLabel != null) {
      return nestedLabel
    }
  }

  return null
}

// A ScrollView only scrolls when its height is bounded.
const SHOWN_ROWS = 7.5

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    anchor: {
      alignSelf: 'flex-start',
    },
    trigger: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: design.actionGap,
      height: design.controlHeight,
      borderWidth: 1,
      borderColor: design.input,
      borderRadius: design.radiusMedium,
      paddingHorizontal: design.fieldPaddingHorizontal,
      backgroundColor: design.background,
    },
    triggerSmall: {
      height: design.controlHeightSmall,
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    selectedWords: {
      color: design.foreground,
      flexShrink: 1,
      fontSize: design.labelSize,
    },
    placeholderWords: {
      color: design.mutedForeground,
    },
    scroller: {
      flexGrow: 0,
      flexShrink: 1,
      maxHeight: design.controlHeight * SHOWN_ROWS,
    },
    groupLabel: {
      // Starts where the rows' words start: past their padding, mark and gap.
      paddingStart: design.actionGap + design.switchThumb + design.actionGap,
    },
    scrollButton: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: design.captionGap,
    },
  })

  return styles
}

prepareStyles(createStyles)
