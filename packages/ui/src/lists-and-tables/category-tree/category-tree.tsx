import { StyleSheet, View } from 'react-native'

import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import { CheckMark } from '../icons/check-mark'
import { ChevronDownIcon } from '../icons/single/chevron-down-glyph'
import { ChevronRightIcon } from '../icons/single/chevron-right-glyph'
import { MinusIcon } from '../icons/single/minus-glyph'
import { Text } from '../words-and-labels/text'
import {
  CategoryTreeFrame,
  type CategoryTreeProps,
} from './category-tree-parts'
import {
  CategoryChevron,
  CategoryTreeRow,
  type CategoryTreeRowSettings,
} from './category-tree-row'

export type { Category } from './category-tree-rules'

export function CategoryTree({ style, ...settings }: CategoryTreeProps) {
  const styles = useStyles(createStyles)

  return (
    <CategoryTreeFrame
      {...settings}
      Row={TreeRow}
      emptyStyle={styles.empty}
      style={[styles.frame, style]}
    />
  )
}

// Guide lines, chevron, box, name and count, from the start of the row.
function TreeRow(treeRow: CategoryTreeRowSettings) {
  const { row, pickedPart, countWords, onOpenChange } = treeRow
  const { category, level, isOpen, isDisabled } = row
  const styles = useStyles(createStyles)
  const design = useDesign()
  const indentSteps = Math.min(level - 1, MOST_INDENT_STEPS)

  return (
    <CategoryTreeRow
      {...treeRow}
      pressedStyle={styles.pressedRow}
      style={[styles.row, { paddingStart: indentSteps * INDENT }]}
    >
      {listSteps(indentSteps).map(function drawGuide(step) {
        return (
          <View
            key={step}
            style={[styles.guide, { start: step * INDENT + CHEVRON_WIDTH / 2 }]}
          />
        )
      })}

      <CategoryChevron
        row={row}
        style={styles.chevron}
        onOpenChange={onOpenChange}
      >
        {isOpen && (
          <ChevronDownIcon color={design.mutedForeground} width={16} />
        )}
        {isOpen == false && (
          <ChevronRightIcon color={design.mutedForeground} width={16} />
        )}
      </CategoryChevron>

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
    </CategoryTreeRow>
  )
}

function listSteps(stepCount: number): readonly number[] {
  return [...Array(stepCount).keys()]
}

const ROW_HEIGHT = 44
const INDENT = 20
const CHEVRON_WIDTH = 28
const PARTLY_MARK_SIDE = 14
const ROUNDEST_CORNER = 5

// A deeper category stays at this step, so its name keeps room on a phone.
const MOST_INDENT_STEPS = 6

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    frame: {
      width: '100%',
    },
    empty: {
      paddingVertical: design.dialogGap,
      color: design.mutedForeground,
      fontSize: design.labelSize,
      textAlign: 'center',
    },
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
      borderRadius: Math.min(design.radiusMedium / 2, ROUNDEST_CORNER),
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
