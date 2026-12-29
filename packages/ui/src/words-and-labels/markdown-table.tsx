import { ScrollView, StyleSheet, View } from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useLooks } from '../design/design-provider'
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
  const looks = useLooks(describeLooks)
  const letterSize = useLetterSize()
  const columns = measureColumns([table.header, ...table.rows], letterSize)
  const leastWidth = columns.reduce(function addColumn(width, column) {
    return width + column.least
  }, 0)

  // Long cells wrap first. Only a table that is still too wide scrolls.
  return (
    <View style={looks.box}>
      <ScrollView
        contentContainerStyle={[looks.wide, { minWidth: leastWidth }]}
        horizontal
        showsHorizontalScrollIndicator={false}
      >
        <View role="table" style={looks.table}>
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
  const looks = useLooks(describeLooks)

  return (
    <View role="row" style={[looks.row, isHeader == false && looks.laterRow]}>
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
            style={[looks.cell, widthLook]}
          >
            <MarkdownPhrases
              isStillWriting={isStillWriting}
              style={[
                pickSideLook(sides[column], looks),
                isHeader && looks.headerWords,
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

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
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

  return looks
}

type Looks = ReturnType<typeof describeLooks>

function pickSideLook(side: ColumnSide | undefined, looks: Looks) {
  switch (side) {
    case 'center':
      return looks.center

    case 'end':
      return looks.end

    default:
      return looks.start
  }
}

prepareLooks(describeLooks)
