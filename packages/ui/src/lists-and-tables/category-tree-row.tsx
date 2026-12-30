import type { ReactNode, Ref } from 'react'
import {
  type AccessibilityActionEvent,
  type KeyDownEvent,
  Platform,
  Pressable,
  type StyleProp,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'
import type { CategoryRow, PickedPart } from './category-tree-rules'

// What one row of the tree knows and does.
export interface CategoryTreeRowSettings {
  row: CategoryRow
  pickedPart: PickedPart
  // Beside a category that is picked in part, such as "2 of 5".
  countWords: string
  // Tab reaches one row of the tree. The arrow keys reach the others.
  isTabStop: boolean
  onOpenChange: (isOpen: boolean) => void
  onPick: () => void
  onKeyDown: (event: KeyDownEvent) => void
  onFocus: () => void
  ref: Ref<ViewInstance>
}

interface CategoryTreeRowProps extends CategoryTreeRowSettings {
  children: ReactNode
  style: StyleProp<ViewStyle>
  pressedStyle: StyleProp<ViewStyle>
}

export function CategoryTreeRow({
  row,
  pickedPart,
  countWords,
  isTabStop,
  onOpenChange,
  onPick,
  onKeyDown,
  onFocus,
  ref,
  children,
  style,
  pressedStyle,
}: CategoryTreeRowProps) {
  const { category, isDisabled } = row

  // A screen reader on a phone opens and closes here.
  function handleAccessibilityAction({
    nativeEvent,
  }: AccessibilityActionEvent) {
    switch (nativeEvent.actionName) {
      case 'expand':
        onOpenChange(true)
        return

      case 'collapse':
        onOpenChange(false)
        return

      case 'activate':
        onPick()
    }
  }

  return (
    <Pressable
      {...describeRow(row, pickedPart)}
      ref={ref}
      accessibilityActions={listActions(row)}
      accessibilityLabel={joinWords(category.label, countWords)}
      style={function pickRowLook({ pressed }) {
        return [style, pressed && isDisabled == false && pressedStyle]
      }}
      tabIndex={pickTabIndex(isTabStop)}
      onAccessibilityAction={handleAccessibilityAction}
      onFocus={onFocus}
      onKeyDown={onKeyDown}
      onPress={onPick}
    >
      {children}
    </Pressable>
  )
}

interface CategoryChevronProps {
  row: CategoryRow
  onOpenChange: (isOpen: boolean) => void
  style: StyleProp<ViewStyle>
  children: ReactNode
}

// Opens and closes without picking. The row itself says it to a screen reader.
export function CategoryChevron({
  row,
  onOpenChange,
  style,
  children,
}: CategoryChevronProps) {
  if (row.hasChildren == false) {
    return <View style={style} />
  }

  function handlePress() {
    onOpenChange(row.isOpen == false)
  }

  return (
    <Pressable
      accessible={false}
      aria-hidden={true}
      focusable={false}
      style={style}
      tabIndex={-1}
      onPress={handlePress}
    >
      {children}
    </Pressable>
  )
}

// A browser knows trees. The screen reader of a phone doesn't, and hears a
// checkbox that opens and closes.
function describeRow(row: CategoryRow, pickedPart: PickedPart): object {
  const { hasChildren, isOpen, isDisabled, level, place, siblingCount } = row
  const checked = pickChecked(pickedPart)
  let expanded: boolean | undefined

  if (hasChildren) {
    expanded = isOpen
  }

  if (Platform.OS != 'web') {
    return {
      accessibilityRole: 'checkbox',
      'aria-checked': checked,
      'aria-disabled': isDisabled,
      'aria-expanded': expanded,
    }
  }

  return {
    role: 'treeitem',
    'aria-checked': checked,
    'aria-disabled': isDisabled,
    'aria-expanded': expanded,
    'aria-level': level,
    'aria-posinset': place,
    'aria-setsize': siblingCount,
  }
}

function listActions({ hasChildren, isOpen }: CategoryRow) {
  if (hasChildren == false) {
    return [{ name: 'activate' }]
  }

  if (isOpen) {
    return [{ name: 'activate' }, { name: 'collapse' }]
  }

  return [{ name: 'activate' }, { name: 'expand' }]
}

function pickChecked(pickedPart: PickedPart): boolean | 'mixed' {
  switch (pickedPart) {
    case 'all':
      return true

    case 'some':
      return 'mixed'

    case 'none':
      return false
  }
}

function pickTabIndex(isTabStop: boolean): 0 | -1 {
  if (isTabStop) {
    return 0
  }

  return -1
}

function joinWords(label: string, countWords: string): string {
  if (countWords == '') {
    return label
  }

  return `${label}, ${countWords}`
}
