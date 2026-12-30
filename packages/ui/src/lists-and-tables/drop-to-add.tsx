import { StyleSheet } from 'react-native'

import { Button } from '../buttons/button'
import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import { neverScrolls } from '../device/web-touches'
import { Text } from '../words-and-labels/text'
import {
  type CancelButtonProps,
  type DropToAddItem,
  DropToAddList,
  type DropToAddProps,
} from './drop-to-add-parts'
import { PLUS_SIZE } from './drop-to-add-row'
import { hasVeryLongWord, ROW_GAP } from './drop-to-add-rules'

export type { DropToAddItem, NewItemPlace } from './drop-to-add-parts'

export function DropToAdd<Item extends DropToAddItem>({
  renderItem,
  style,
  ...settings
}: DropToAddProps<Item>) {
  const styles = useStyles(createStyles)
  const design = useDesign()

  // What one row says. renderItem draws your own in its place.
  function showRow(item: Item) {
    if (renderItem != null) {
      return renderItem(item)
    }

    return (
      <>
        <Text
          style={[
            styles.rowLabel,
            hasVeryLongWord(item.label) && styles.smallerLabel,
          ]}
        >
          {item.label}
        </Text>
        {item.description != null && (
          <Text style={styles.quiet}>{item.description}</Text>
        )}
      </>
    )
  }

  const looks = {
    rows: styles.rows,
    card: styles.card,
    grownPlus: styles.grownPlus,
    empty: styles.empty,
    emptyPlace: styles.emptyPlace,
    footer: styles.footer,
    hint: styles.hint,
    gapWords: styles.gapWords,
    gapHint: styles.gapHint,
    unseen: styles.unseen,
    quiet: styles.quiet,
    plusPlace: styles.plusPlace,
    plusShadow: styles.plusShadow,
    plus: styles.plus,
  }

  return (
    <DropToAddList
      {...settings}
      CancelButton={CancelButton}
      looks={looks}
      plusInk={design.primaryForeground}
      renderItem={showRow}
      style={[styles.outside, settings.disabled && styles.disabled, style]}
    />
  )
}

// Stands in the open gap, for somebody who adds the row by presses.
function CancelButton({ label, onPress }: CancelButtonProps) {
  return (
    <Button
      entrance="none"
      label={label}
      onPress={onPress}
      size="sm"
      variant="outline"
    />
  )
}

const EMPTY_HEIGHT = 56
// The padding of a row and its line, so all words start at one edge.
const WORDS_EDGE = 17

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    outside: {
      width: '100%',
      gap: ROW_GAP,
      userSelect: 'none',
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    rows: {
      gap: ROW_GAP,
    },
    card: {
      minHeight: PLUS_SIZE,
      justifyContent: 'center',
      paddingVertical: 12,
      paddingHorizontal: 16,
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      backgroundColor: design.background,
    },
    // The plus while it grows into the new row.
    grownPlus: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      pointerEvents: 'none',
      backgroundColor: design.primary,
    },
    empty: {
      minHeight: EMPTY_HEIGHT,
      alignItems: 'center',
      justifyContent: 'center',
      padding: 12,
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      backgroundColor: design.secondary,
    },
    emptyPlace: {
      height: EMPTY_HEIGHT,
    },
    // Always as high as the plus, because the gap at the end opens over it.
    footer: {
      zIndex: 1,
      minHeight: PLUS_SIZE + 4,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      pointerEvents: 'box-none',
    },
    hint: {
      flex: 1,
      minWidth: 0,
      paddingStart: WORDS_EDGE,
      pointerEvents: 'none',
    },
    // Beside the plus, which waits at the end of the gap.
    gapWords: {
      position: 'absolute',
      start: 0,
      end: 0,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      paddingStart: WORDS_EDGE,
      // The plus is a little larger while it waits there.
      paddingEnd: PLUS_SIZE + 14,
    },
    gapHint: {
      flex: 1,
      minWidth: 0,
    },
    unseen: {
      opacity: 0,
    },
    quiet: {
      color: design.mutedForeground,
      fontSize: 13,
      lineHeight: 18,
    },
    plusPlace: {
      width: PLUS_SIZE,
      height: PLUS_SIZE,
    },
    plusShadow: {
      ...StyleSheet.absoluteFill,
      borderRadius: PLUS_SIZE / 2,
      boxShadow: design.dialogShadow,
    },
    plus: {
      width: PLUS_SIZE,
      height: PLUS_SIZE,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: PLUS_SIZE / 2,
      cursor: 'pointer',
      backgroundColor: design.primary,
      ...neverScrolls,
    },
    rowLabel: {
      color: design.foreground,
      fontSize: design.bodySize,
      fontWeight: '500',
      lineHeight: 22,
    },
    // On a narrow phone its last letter would stand alone on a second line.
    smallerLabel: {
      fontSize: design.labelSize - 1,
    },
  })

  return styles
}

prepareStyles(createStyles)
