import { type ComponentProps, useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import type { Design } from '../../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/design-provider'
import { usePointedAt } from '../../hooks/use-pointed-at'
import { useRadioKeys } from '../../hooks/use-radio-keys'
import { ScanIcon } from '../../icons/single/scan-glyph'
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from '../../overlays/popover/popover'
import { Text } from '../../words-and-labels/text/text'

export interface ProductGuideRow {
  // The value that a press on this row chooses.
  valueId: string
  cells: readonly string[]
}

// The table behind "Size help".
export interface ProductGuide {
  title: string
  // How to measure, in one sentence.
  note?: string | undefined
  columns: readonly string[]
  rows: readonly ProductGuideRow[]
}

interface GuideButtonProps {
  guide: ProductGuide
  label: string
  chosenId: string | null
  onChoose: (valueId: string) => void
}

// The table is not only for reading: a press on a row chooses its size.
export function GuideButton({
  guide,
  label,
  chosenId,
  onChoose,
}: GuideButtonProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)
  const [isOpen, setIsOpen] = useState(false)

  // The arrow keys choose and stay, so one can compare. A press also closes.
  const readRadioParts = useRadioKeys({
    ids: guide.rows.map(function readId(row) {
      return row.valueId
    }),
    chosenId,
    onChoose,
  })

  return (
    <Popover entrance="none" open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger style={styles.button}>
        <ScanIcon color={design.mutedForeground} height={16} width={16} />
        <Text style={styles.buttonLabel}>{label}</Text>
      </PopoverTrigger>

      <PopoverContent align="end" style={styles.panel}>
        <PopoverHeader style={styles.heading}>
          <PopoverTitle>{guide.title}</PopoverTitle>
          {guide.note != null && (
            <PopoverDescription>{guide.note}</PopoverDescription>
          )}
        </PopoverHeader>

        <View accessibilityLabel={guide.title} role="radiogroup">
          <View aria-hidden={true} style={styles.row}>
            {guide.columns.map(function nameColumn(column, place) {
              return (
                <Text
                  key={column}
                  style={[
                    styles.cell,
                    styles.columnName,
                    place == 0 && styles.narrowCell,
                  ]}
                >
                  {column}
                </Text>
              )
            })}
          </View>

          {guide.rows.map(function drawRow(row) {
            return (
              <GuideRow
                {...readRadioParts(row.valueId)}
                columns={guide.columns}
                isChosen={row.valueId == chosenId}
                key={row.valueId}
                row={row}
                onPress={function chooseAndClose() {
                  setIsOpen(false)
                  onChoose(row.valueId)
                }}
              />
            )
          })}
        </View>
      </PopoverContent>
    </Popover>
  )
}

interface GuideRowProps extends ComponentProps<typeof Pressable> {
  columns: readonly string[]
  row: ProductGuideRow
  isChosen: boolean
}

function GuideRow({ columns, row, isChosen, ...radioParts }: GuideRowProps) {
  const styles = useStyles(createStyles)
  const { isPointedAt, pointerParts } = usePointedAt()

  const spokenCells = row.cells.map(function nameCell(cell, place) {
    return `${columns[place] ?? ''} ${cell}`
  })

  return (
    <Pressable
      {...pointerParts}
      {...radioParts}
      accessibilityLabel={spokenCells.join(', ')}
      aria-checked={isChosen}
      style={[
        styles.row,
        styles.pressableRow,
        isPointedAt && styles.pointedRow,
        isChosen && styles.chosenRow,
      ]}
    >
      {row.cells.map(function drawCell(cell, place) {
        return (
          <Text
            key={columns[place]}
            style={[
              styles.cell,
              place == 0 && [styles.narrowCell, styles.firstCell],
              isChosen && styles.chosenCell,
            ]}
          >
            {cell}
          </Text>
        )
      })}
    </Pressable>
  )
}

const ROW_PADDING = 10

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    button: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      minHeight: 44,
    },
    buttonLabel: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    panel: {
      width: 288,
      gap: 8,
      paddingHorizontal: 8,
      paddingTop: 16,
      paddingBottom: 8,
    },
    heading: {
      paddingHorizontal: ROW_PADDING,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: ROW_PADDING,
      paddingVertical: 6,
    },
    pressableRow: {
      minHeight: 44,
      borderRadius: design.radiusMedium,
      borderCurve: 'continuous',
    },
    pointedRow: {
      backgroundColor: design.accent,
    },
    chosenRow: {
      backgroundColor: design.secondary,
    },
    cell: {
      flex: 1,
      color: design.mutedForeground,
      fontSize: design.labelSize,
      fontVariant: ['tabular-nums'],
    },
    columnName: {
      fontSize: design.labelSize - 1,
    },
    narrowCell: {
      flex: 0.5,
    },
    firstCell: {
      color: design.foreground,
      fontWeight: '500',
    },
    chosenCell: {
      color: design.foreground,
      fontWeight: '600',
    },
  })

  return styles
}

prepareStyles(createStyles)
