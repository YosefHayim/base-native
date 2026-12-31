import { ScrollView, StyleSheet, View } from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useStyles } from '../design/design-provider'
import type { ColumnSide, TableBlock } from './markdown-blocks'
import { type ColumnWidth, measureColumns } from './markdown-columns'
import { MarkdownPhrases } from './markdown-phrases'
import { useLetterSize } from './markdown-reading'

interface MarkdownTableProps {
  table: TableBlock
  isStillWriting: boolean
}

interface TableRowProps {
  cells: readonly string[]
  columns: readonly ColumnWidth[]
  sides: readonly ColumnSide[]
  isHeader?: boolean
  isStillWriting?: boolean
}

export function MarkdownTable({ table, isStillWriting }: MarkdownTableProps) {
  const styles = useStyles(createStyles)
  const letterSize = useLetterSize()
  const columns = measureColumns([table.header, ...table.rows], letterSize)
  const leastWidth = columns.reduce(function addColumn(width, column) {
    return width + column.least
  }, 0)

  // Long cells wrap first. Only a table that is still too wide scrolls.
  return (
    <View style={styles.box}>
      <ScrollView
        contentContainerStyle={[styles.wide, { minWidth: leastWidth }]}
        horizontal
        showsHorizontalScrollIndicator={false}
      >
        <View role="table" style={styles.table}>
          <TableRow
            cells={table.header}
            columns={columns}
            isHeader
            sides={table.sides}
          />

          {table.rows.map(function showRow(cells, place) {
            const rowKey = String(place)

            return (
              <TableRow
                cells={cells}
                columns={columns}
                isStillWriting={
                  isStillWriting && place == table.rows.length - 1
                }
                key={rowKey}
                sides={table.sides}
              />
            )
          })}
        </View>
      </ScrollView>
    </View>
  )
}

function TableRow({
  cells,
  columns,
  sides,
  isHeader = false,
  isStillWriting = false,
}: TableRowProps) {
  const styles = useStyles(createStyles)

  return (
    <View role="row" style={[styles.row, isHeader == false && styles.laterRow]}>
      {cells.map(function showCell(words, column) {
        const widthLook = {
          flexBasis: columns[column]?.wished,
          minWidth: columns[column]?.least,
        }
        const cellKey = String(column)

        return (
          <View
            key={cellKey}
            role={pickCellRole(isHeader)}
            style={[styles.cell, widthLook]}
          >
            <MarkdownPhrases
              isStillWriting={isStillWriting}
              style={[
                pickSideLook(sides[column], styles),
                isHeader && styles.headerWords,
              ]}
              words={words}
            />
          </View>
        )
      })}
    </View>
  )
}

function pickCellRole(isHeader: boolean): 'columnheader' | 'cell' {
  if (isHeader) {
    return 'columnheader'
  }

  return 'cell'
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    box: {
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusNotice,
      borderCurve: 'continuous',
    },
    wide: {
      width: '100%',
    },
    table: {
      width: '100%',
    },
    row: {
      flexDirection: 'row',
    },
    laterRow: {
      borderTopWidth: 1,
      borderTopColor: design.border,
    },
    cell: {
      flexGrow: 1,
      flexShrink: 1,
      paddingHorizontal: 10,
      paddingVertical: 9,
    },
    headerWords: {
      color: design.mutedForeground,
      fontSize: design.labelSize - 1,
      fontWeight: '500',
    },
    start: {
      fontVariant: ['tabular-nums'],
    },
    center: {
      fontVariant: ['tabular-nums'],
      textAlign: 'center',
    },
    end: {
      fontVariant: ['tabular-nums'],
      textAlign: 'right',
    },
  })

  return styles
}

type Styles = ReturnType<typeof createStyles>

function pickSideLook(side: ColumnSide | undefined, styles: Styles) {
  switch (side) {
    case 'center':
      return styles.center

    case 'end':
      return styles.end

    default:
      return styles.start
  }
}

prepareStyles(createStyles)
