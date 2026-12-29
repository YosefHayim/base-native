import { type ComponentProps, useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import { usePointedAt } from '../hooks/use-pointed-at'
import { useRadioKeys } from '../hooks/use-radio-keys'
import { Icon } from '../icons/icon'
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from '../overlays/popover'
import { Text } from '../words-and-labels/text'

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
  const looks = useLooks(describeLooks)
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
      <PopoverTrigger style={looks.button}>
        <Icon
          color={design.mutedForeground}
          height={16}
          name="scan"
          width={16}
        />
        <Text style={looks.buttonLabel}>{label}</Text>
      </PopoverTrigger>

      <PopoverContent align="end" style={looks.panel}>
        <PopoverHeader style={looks.heading}>
          <PopoverTitle>{guide.title}</PopoverTitle>
          {guide.note != null && (
            <PopoverDescription>{guide.note}</PopoverDescription>
          )}
        </PopoverHeader>

        <View accessibilityLabel={guide.title} role="radiogroup">
          <View aria-hidden={true} style={looks.row}>
            {guide.columns.map(function nameColumn(column, place) {
              return (
                <Text
                  key={column}
                  style={[
                    looks.cell,
                    looks.columnName,
                    place == 0 && looks.narrowCell,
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
  const looks = useLooks(describeLooks)
  const { isPointedAt, pointerParts } = usePointedAt()

  const spokenCells = row.cells.map(function nameCell(cell, place) {
    return `${columns[place] ?? ''} ${cell}`
  })

  return (
    <Pressable
      {...pointerParts}
      {...radioParts}
      accessibilityLabel={spokenCells.join(', ')}
      accessibilityState={{ checked: isChosen }}
      style={[
        looks.row,
        looks.pressableRow,
        isPointedAt && looks.pointedRow,
        isChosen && looks.chosenRow,
      ]}
    >
      {row.cells.map(function drawCell(cell, place) {
        return (
          <Text
            key={columns[place]}
            style={[
              looks.cell,
              place == 0 && [looks.narrowCell, looks.firstCell],
              isChosen && looks.chosenCell,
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

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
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

  return looks
}

prepareLooks(describeLooks)
