import { StyleSheet, View } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { Text } from '../words-and-labels/text'
import { SectionListFrame, type SectionListProps } from './section-list-parts'
import type { ListRow } from './section-list-places'

export type { SectionListControls } from './section-list-parts'
export type { ListRow, ListSection } from './section-list-places'

export function SectionList<Row extends ListRow = ListRow>({
  renderRow,
  rowHeight = ROW_HEIGHT,
  style,
  ...settings
}: SectionListProps<Row>) {
  const styles = useStyles(createStyles)

  function showHeader(title: string, height: number) {
    return (
      <View style={[styles.header, { height }]}>
        <Text accessibilityRole="header" numberOfLines={1} style={styles.title}>
          {title}
        </Text>
      </View>
    )
  }

  // What one row says. renderRow draws your own in its place.
  function showRow(row: Row) {
    if (renderRow != null) {
      return renderRow(row)
    }

    return (
      <>
        <Text numberOfLines={1} style={styles.rowTitle}>
          {row.title}
        </Text>

        {row.description != null && (
          <Text numberOfLines={1} style={styles.rowDescription}>
            {row.description}
          </Text>
        )}
      </>
    )
  }

  return (
    <SectionListFrame
      {...settings}
      renderRow={showRow}
      showHeader={showHeader}
      rowHeight={rowHeight}
      headerHeight={HEADER_HEIGHT}
      style={[styles.frame, style]}
      rowStyle={styles.row}
      pressedRowStyle={styles.rowPressed}
      rowLineStyle={styles.rowLine}
      refreshingStyle={styles.refreshing}
    />
  )
}

// Both grow with the size of letters chosen on the phone.
const ROW_HEIGHT = 56
const HEADER_HEIGHT = 30

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    frame: {
      flexGrow: 1,
      flexShrink: 1,
      minHeight: 0,
      flexDirection: 'row',
      alignSelf: 'stretch',
      overflow: 'hidden',
      backgroundColor: design.background,
    },
    row: {
      justifyContent: 'center',
      paddingHorizontal: design.dialogGap,
    },
    rowPressed: {
      backgroundColor: design.accent,
    },
    rowTitle: {
      color: design.foreground,
      fontSize: design.bodySize,
      fontWeight: '500',
    },
    rowDescription: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      marginTop: 2,
    },
    rowLine: {
      position: 'absolute',
      bottom: 0,
      start: design.dialogGap,
      end: 0,
      height: StyleSheet.hairlineWidth,
      backgroundColor: design.border,
    },
    header: {
      justifyContent: 'center',
      paddingHorizontal: design.dialogGap,
      backgroundColor: design.secondary,
    },
    title: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      fontWeight: '600',
    },
    refreshing: {
      alignItems: 'center',
      paddingVertical: design.dialogGap,
    },
  })

  return styles
}

prepareStyles(createStyles)
