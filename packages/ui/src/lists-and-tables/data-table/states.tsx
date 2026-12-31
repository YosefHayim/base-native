import { StyleSheet, View } from 'react-native'
import { Button } from '../../buttons/button/button'
import type { Design } from '../../design/design/design'
import { prepareStyles, useStyles } from '../../design/design-provider'
import { Skeleton } from '../../feedback/skeleton/skeleton'
import { Icon, type IconName } from '../../icons/icon/icon'
import { WarningIcon } from '../../icons/single/warning-glyph'
import { Text } from '../../words-and-labels/text/text'
import { DataTableSlot } from './scroller'
import { CHECK_COLUMN_WIDTH, type ShownColumn, useDataTable } from './state'
import type { DataTableWords } from './words'

type MessageView = 'error' | 'empty' | 'no-match'

interface TableMessageProps {
  view: MessageView
}

interface MessageWords {
  icon: IconName
  title: string
  description: string
}

interface WaitingCellProps {
  column: ShownColumn
  rowIndex: number
}

export function TableMessage({ view }: TableMessageProps) {
  const styles = useStyles(createStyles)
  const { empty, words, onRetry, clearFilters } = useDataTable()
  const { icon, title, description } = pickMessage(view, words)

  if (view == 'empty' && empty != null) {
    return <View style={styles.message}>{empty}</View>
  }

  return (
    <View style={styles.message}>
      <View style={styles.iconPlate}>
        <Icon color="mutedForeground" height={18} name={icon} width={18} />
      </View>

      <Text accessibilityRole="header" style={styles.title}>
        {title}
      </Text>
      <Text style={styles.description}>{description}</Text>

      {view == 'error' && onRetry != null && (
        <Button
          entrance="none"
          label={words.tryAgain}
          onPress={onRetry}
          style={styles.action}
          variant="outline"
        />
      )}

      {view == 'no-match' && (
        <Button
          entrance="none"
          label={words.clearFilters}
          onPress={clearFilters}
          style={styles.action}
          variant="outline"
        />
      )}
    </View>
  )
}

// The rows from before stay, so this says that they are not the new ones.
export function OldRowsNotice() {
  const styles = useStyles(createStyles)
  const { words, onRetry } = useDataTable()

  return (
    <View accessibilityRole="alert" style={styles.notice}>
      <WarningIcon color="destructive" height={16} width={16} />
      <Text style={styles.noticeWords}>{words.oldRows}</Text>

      {onRetry != null && (
        <Button
          entrance="none"
          label={words.tryAgain}
          onPress={onRetry}
          size="sm"
          variant="outline"
        />
      )}
    </View>
  )
}

function pickMessage(view: MessageView, words: DataTableWords): MessageWords {
  switch (view) {
    case 'error':
      return {
        icon: 'warning',
        title: words.errorTitle,
        description: words.errorDescription,
      }

    case 'empty':
      return {
        icon: 'list',
        title: words.emptyTitle,
        description: words.emptyDescription,
      }

    case 'no-match':
      return {
        icon: 'search',
        title: words.noMatchTitle,
        description: words.noMatchDescription,
      }
  }
}

const WAITING_ROWS = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']

// The bars stand in the real columns, so nothing moves when the rows arrive.
export function WaitingRows() {
  const styles = useStyles(createStyles)
  const { isSelectable, pageSize, rowHeight, shownColumns } = useDataTable()
  const rowNames = WAITING_ROWS.slice(0, pageSize)

  return rowNames.map(function showWaitingRow(rowName, rowIndex) {
    return (
      <View
        aria-hidden
        key={rowName}
        style={[
          styles.waitingRow,
          rowIndex > 0 && styles.waitingRowBelowAnother,
          { height: rowHeight },
        ]}
      >
        {isSelectable && (
          <DataTableSlot
            grows={false}
            isPinned
            start={0}
            width={CHECK_COLUMN_WIDTH}
          >
            <View style={styles.waitingCheck}>
              <Skeleton entrance="none" style={styles.checkBar} />
            </View>
          </DataTableSlot>
        )}

        {shownColumns.map(function showBar(column) {
          return (
            <WaitingCell column={column} key={column.id} rowIndex={rowIndex} />
          )
        })}
      </View>
    )
  })
}

function WaitingCell({ column, rowIndex }: WaitingCellProps) {
  const styles = useStyles(createStyles)
  const share = BAR_SHARES[(rowIndex + column.start) % BAR_SHARES.length]

  return (
    <DataTableSlot
      grows={column.grows}
      isPinned={column.isPinned}
      start={column.start}
      width={column.width}
    >
      <View
        style={[
          styles.waitingCell,
          column.kind == 'number' && styles.waitingNumber,
        ]}
      >
        <Skeleton
          entrance="none"
          style={[
            styles.bar,
            { width: (column.width - CELL_PADDING * 2) * (share ?? 1) },
          ]}
        />
      </View>
    </DataTableSlot>
  )
}

const BAR_SHARES = [0.72, 0.5, 0.86, 0.6, 0.78]
const CELL_PADDING = 12

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    message: {
      minHeight: 264,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 4,
      padding: 24,
    },
    iconPlate: {
      width: 40,
      height: 40,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 8,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: design.border,
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
    },
    title: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '600',
      textAlign: 'center',
    },
    description: {
      maxWidth: 280,
      color: design.mutedForeground,
      fontSize: design.labelSize - 1,
      lineHeight: 19,
      textAlign: 'center',
    },
    action: {
      marginTop: 12,
    },
    notice: {
      minHeight: 44,
      alignItems: 'center',
      flexDirection: 'row',
      gap: 8,
      paddingStart: 12,
    },
    noticeWords: {
      flex: 1,
      color: design.foreground,
      fontSize: design.labelSize - 1,
    },
    waitingRow: {
      flexDirection: 'row',
      alignItems: 'stretch',
    },
    waitingRowBelowAnother: {
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: design.border,
    },
    waitingCheck: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: design.background,
    },
    checkBar: {
      width: design.switchThumb,
      height: design.switchThumb,
      borderRadius: Math.min(design.radiusMedium / 2, 5),
    },
    waitingCell: {
      flex: 1,
      justifyContent: 'center',
      paddingHorizontal: CELL_PADDING,
      backgroundColor: design.background,
    },
    waitingNumber: {
      alignItems: 'flex-end',
    },
    bar: {
      height: 10,
      borderRadius: Math.min(design.radiusMedium, 5),
    },
  })

  return styles
}

prepareStyles(createStyles)
