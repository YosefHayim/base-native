import { StyleSheet, View } from 'react-native'

import { Button } from '../buttons/button'
import { drawInsideRing } from '../design/inside-ring'
import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { Text } from '../words-and-labels/text'
import {
  type RankedListProps,
  RankedListRoot,
  RankedRowAmount,
  RankedRowBar,
  RankedRowPress,
} from './ranked-list-parts'

export type { RankedListRow } from './ranked-list-rules'
export type { RankedListWords } from './ranked-list-words'

// The name keeps its room, and longer amounts are written smaller.
const WIDEST_AMOUNTS = 0.5
const ROW_HEIGHT = 56
const ROW_INSET = 10
const NAME_LINE = 20
const BAR_GAP = 6
const BAR_HEIGHT = 8

export function RankedList(settings: RankedListProps) {
  const styles = useStyles(createStyles)

  return (
    <RankedListRoot
      {...settings}
      boxStyle={[styles.frame, settings.style]}
      movingRowStyle={styles.movingRow}
      rowHeight={ROW_HEIGHT}
      rowsStyle={styles.rows}
      widestAmounts={WIDEST_AMOUNTS}
      renderRow={function showRow({ row, isShown }) {
        return (
          <RankedRowPress style={[styles.row, isShown && styles.shownRow]}>
            <Text style={styles.place}>{row.place}</Text>

            <View style={styles.nameAndBar}>
              <View style={styles.nameLine}>
                <Text numberOfLines={1} style={styles.name}>
                  {row.name}
                </Text>
                <RankedRowAmount style={styles.amount} />
              </View>

              <RankedRowBar
                barStyle={styles.bar}
                row={row}
                style={styles.barRoom}
                zeroStyle={styles.zero}
              />
            </View>
          </RankedRowPress>
        )
      }}
      renderShowMore={function showMoreButton(label, onPress) {
        return (
          <Button
            entrance="none"
            label={label}
            onPress={onPress}
            variant="outline"
          />
        )
      }}
    />
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    frame: {
      width: '100%',
      gap: 16,
    },
    rows: {
      marginHorizontal: -ROW_INSET,
    },
    movingRow: {
      position: 'absolute',
      top: 0,
      start: 0,
      end: 0,
    },
    row: {
      height: ROW_HEIGHT,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      paddingHorizontal: ROW_INSET,
      borderRadius: design.radiusMedium,
      ...drawInsideRing(design.radiusMedium, 0),
    },
    shownRow: {
      backgroundColor: design.secondary,
    },
    place: {
      minWidth: 18,
      color: design.mutedForeground,
      fontSize: design.labelSize,
      fontVariant: ['tabular-nums'],
      lineHeight: NAME_LINE,
      // On the line of the name, not between the name and its bar.
      alignSelf: 'flex-start',
      marginTop: (ROW_HEIGHT - NAME_LINE - BAR_GAP - BAR_HEIGHT) / 2,
    },
    nameAndBar: {
      flex: 1,
      minWidth: 0,
      gap: BAR_GAP,
    },
    nameLine: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    name: {
      flex: 1,
      minWidth: 0,
      color: design.foreground,
      fontSize: design.labelSize,
      lineHeight: NAME_LINE,
    },
    amount: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
      lineHeight: NAME_LINE,
    },
    barRoom: {
      height: BAR_HEIGHT,
    },
    bar: {
      position: 'absolute',
      top: 0,
      height: BAR_HEIGHT,
      // A tiny amount is not nothing.
      minWidth: 2,
      borderRadius: 2,
    },
    zero: {
      position: 'absolute',
      top: -2,
      bottom: -2,
      width: 1,
      backgroundColor: design.mutedForeground,
    },
  })

  return styles
}

prepareStyles(createStyles)
