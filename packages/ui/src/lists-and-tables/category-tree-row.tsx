import type { Ref } from 'react'
import {
  type AccessibilityActionEvent,
  type KeyDownEvent,
  Platform,
  Pressable,
  StyleSheet,
  View,
  type ViewInstance,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import { CheckMark } from '../icons/check-mark'
import { ChevronDownIcon } from '../icons/single/chevron-down-glyph'
import { ChevronRightIcon } from '../icons/single/chevron-right-glyph'
import { MinusIcon } from '../icons/single/minus-glyph'
import { Text } from '../words-and-labels/text'
import type { CategoryRow, PickedPart } from './category-tree-rules'

interface CategoryTreeRowProps {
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
}: CategoryTreeRowProps) {
  const { category, level, hasChildren, isOpen, isDisabled } = row
  const styles = useStyles(createStyles)
  const design = useDesign()
  const indentSteps = Math.min(level - 1, MOST_INDENT_STEPS)

  function handleChevronPress() {
    onOpenChange(isOpen == false)
  }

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
        return [
          styles.row,
          { paddingStart: indentSteps * INDENT },
          pressed && isDisabled == false && styles.pressedRow,
        ]
      }}
      tabIndex={pickTabIndex(isTabStop)}
      onAccessibilityAction={handleAccessibilityAction}
      onFocus={onFocus}
      onKeyDown={onKeyDown}
      onPress={onPick}
    >
      {listSteps(indentSteps).map(function drawGuide(step) {
        return (
          <View
            key={step}
            style={[styles.guide, { start: step * INDENT + CHEVRON_WIDTH / 2 }]}
          />
        )
      })}

      {hasChildren == false && <View style={styles.chevron} />}

      {hasChildren && (
        <Pressable
          accessible={false}
          aria-hidden={true}
          focusable={false}
          style={styles.chevron}
          tabIndex={-1}
          onPress={handleChevronPress}
        >
          {isOpen && (
            <ChevronDownIcon color={design.mutedForeground} width={16} />
          )}
          {isOpen == false && (
            <ChevronRightIcon color={design.mutedForeground} width={16} />
          )}
        </Pressable>
      )}

      <View
        style={[
          styles.box,
          pickedPart != 'none' && styles.filledBox,
          isDisabled && styles.disabled,
        ]}
      >
        {pickedPart == 'all' && <CheckMark color={design.primaryForeground} />}
        {pickedPart == 'some' && (
          <MinusIcon
            color="primaryForeground"
            height={PARTLY_MARK_SIDE}
            strokeWidth={2.5}
            width={PARTLY_MARK_SIDE}
          />
        )}
      </View>

      <Text style={[styles.label, isDisabled && styles.disabled]}>
        {category.label}
      </Text>

      {countWords != '' && <Text style={styles.count}>{countWords}</Text>}
    </Pressable>
  )
}

const ROW_HEIGHT = 44
const INDENT = 20
const CHEVRON_WIDTH = 28
const PARTLY_MARK_SIDE = 14

// A deeper category stays at this step, so its name keeps room on a phone.
const MOST_INDENT_STEPS = 6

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

function listSteps(stepCount: number): readonly number[] {
  return [...Array(stepCount).keys()]
}

function createStyles(design: Design) {
  const roundestCorner = 5

  const styles = StyleSheet.create({
    row: {
      minHeight: ROW_HEIGHT,
      flexDirection: 'row',
      alignItems: 'center',
      paddingEnd: design.actionGap,
      borderRadius: design.radiusMedium,
    },
    pressedRow: {
      backgroundColor: design.accent,
    },
    guide: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      width: 1,
      backgroundColor: design.border,
    },
    chevron: {
      width: CHEVRON_WIDTH,
      height: ROW_HEIGHT,
      alignItems: 'center',
      justifyContent: 'center',
    },
    box: {
      width: design.switchThumb,
      height: design.switchThumb,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1.5,
      borderColor: design.emptyControl,
      borderRadius: Math.min(design.radiusMedium / 2, roundestCorner),
      backgroundColor: design.background,
    },
    filledBox: {
      borderColor: design.chosenControl,
      backgroundColor: design.primary,
    },
    label: {
      flexGrow: 1,
      flexShrink: 1,
      minWidth: 0,
      marginStart: design.fieldPaddingHorizontal,
      paddingVertical: design.actionGap,
      color: design.foreground,
      fontSize: design.labelSize,
      lineHeight: design.labelSize * 1.4,
    },
    count: {
      marginStart: design.actionGap,
      color: design.mutedForeground,
      fontSize: design.labelSize,
      fontVariant: ['tabular-nums'],
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
  })

  return styles
}

prepareStyles(createStyles)
