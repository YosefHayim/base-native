import { StyleSheet, View } from 'react-native'

import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import { Text } from '../words-and-labels/text'
import {
  ReorderListFrame,
  type ReorderListProps,
  type ReorderPlace,
} from './reorder-list-parts'
import type { ReorderListItem } from './reorder-list-rules'

export type {
  ReorderListItem,
  ReorderListLayout,
  ReorderMove,
  ReorderPlace,
} from './reorder-list-parts'

export function ReorderList<Item extends ReorderListItem>({
  renderItem,
  style,
  ...settings
}: ReorderListProps<Item>) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const rowStyles = {
    card: styles.card,
    liftedCard: styles.liftedCard,
    liftedWholeRow: styles.liftedWholeRow,
    content: styles.content,
    handle: styles.handle,
    shadow: styles.shadow,
    gap: styles.gap,
  }
  const inks = {
    handle: design.mutedForeground,
    liftedHandle: design.primaryInk,
    fixedMark: design.mutedForeground,
  }

  // What one row says. renderItem draws your own in its place.
  function showRow(item: Item, place: ReorderPlace<Item>) {
    if (renderItem != null) {
      return renderItem(item, place)
    }

    return (
      <View style={styles.words}>
        <Text style={styles.label}>{item.label}</Text>
        {item.description != null && (
          <Text style={styles.description}>{item.description}</Text>
        )}
      </View>
    )
  }

  return (
    <ReorderListFrame
      {...settings}
      renderItem={showRow}
      style={[styles.outside, style]}
      scrolledStyle={styles.scrolled}
      disabledStyle={styles.disabled}
      rowStyles={rowStyles}
      inks={inks}
    />
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    outside: {
      width: '100%',
    },
    // Room for the shadow of a lifted row in a list with a maxHeight.
    scrolled: {
      paddingHorizontal: 6,
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    card: {
      minHeight: design.controlHeightLarge + 16,
      flexDirection: 'row',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      backgroundColor: design.background,
    },
    liftedCard: {
      borderColor: design.switchTrack,
    },
    // No dots change their color here, so the border shows which row waits.
    liftedWholeRow: {
      borderColor: design.primaryInk,
    },
    // Fades in under a lifted row.
    shadow: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      boxShadow:
        '0 20px 28px -14px rgba(0, 0, 0, 0.3), 0 4px 10px -2px rgba(0, 0, 0, 0.12)',
    },
    // Shows where the lifted row will land.
    gap: {
      backgroundColor: design.secondary,
    },
    content: {
      flex: 1,
      minWidth: 0,
      paddingVertical: 12,
      paddingHorizontal: 16,
    },
    handle: {
      width: design.controlHeightLarge + 8,
      alignSelf: 'stretch',
      alignItems: 'center',
      justifyContent: 'center',
    },
    words: {
      gap: 2,
    },
    label: {
      color: design.foreground,
      fontSize: design.bodySize,
      fontWeight: '500',
      letterSpacing: -0.2,
    },
    description: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      lineHeight: design.labelSize + 6,
    },
  })

  return styles
}

prepareStyles(createStyles)
