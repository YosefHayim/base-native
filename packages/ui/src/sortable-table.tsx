import {
  Pressable,
  type StyleProp,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native'

import type { EntrancePreset } from './entrance'
import { ArrowDownMark, ArrowUpMark } from './marks'
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from './table'
import type { Theme } from './theme'
import { prepareLooks, useLooks } from './theme-provider'

export type SortDirection = 'ascending' | 'descending'

export interface SortableColumn {
  columnKey: string
  heading: string
  widthShare?: number
}

export interface SortableCell {
  columnKey: string
  label: string
}

export interface SortableLine {
  cells: readonly SortableCell[]
  lineKey: string
}

export interface TableSort {
  columnKey: string
  direction: SortDirection
}

export interface SortedTablePage {
  lines: readonly SortableLine[]
  pageCount: number
  pageNumber: number
}

export interface SortableTableRoster {
  columns: readonly SortableColumn[]
  lines: readonly SortableLine[]
}

export interface SortableTableSortPage {
  pageNumber: number
  pageSize: number
  sort: TableSort
}

export interface SortableTableLabels {
  ascendingWord: string
  descendingWord: string
  nextLabel: string
  pageJoiner: string
  previousLabel: string
}

interface SortableTableProps {
  entrance?: EntrancePreset
  labels: SortableTableLabels
  onSortChange: (nextSort: TableSort) => void
  onPageChange: (nextPageNumber: number) => void
  roster: SortableTableRoster
  sortPage: SortableTableSortPage
  style?: StyleProp<ViewStyle>
}

interface RankedLine {
  line: SortableLine
  place: number
}

interface PressedFace {
  pressed: boolean
}

interface SortableColumnHeadingProps {
  ascendingWord: string
  column: SortableColumn
  descendingWord: string
  onSortColumn: (nextSort: TableSort) => void
  sort: TableSort
}

interface SortDirectionMarkProps {
  direction: SortDirection | null
}

interface SortableLineCellProps {
  column: SortableColumn
  line: SortableLine
}

interface SortableTableLineProps {
  columns: readonly SortableColumn[]
  line: SortableLine
}

interface SortablePageStepProps {
  isQuiet: boolean
  label: string
  onPress: () => void
}

interface SortableFooterStep {
  isQuiet: boolean
  label: string
  onPress: () => void
}

interface SortableTableFooterProps {
  nextStep: SortableFooterStep
  pageLabel: string
  previousStep: SortableFooterStep
}

function SortableColumnHeading({
  ascendingWord,
  column,
  descendingWord,
  onSortColumn,
  sort,
}: SortableColumnHeadingProps) {
  const looks = useLooks(describeLooks)
  const direction = readColumnDirection(sort, column.columnKey)
  const isSorted = direction != null
  const directionWord = readDirectionWord(
    direction,
    ascendingWord,
    descendingWord,
  )
  const accessibleHeading = getAccessibleHeading(column.heading, directionWord)

  function handlePressColumn() {
    const nextSort = pickNextTableSort(sort, column.columnKey)

    onSortColumn(nextSort)
  }

  function pickHeadingLook({ pressed }: PressedFace) {
    if (pressed) {
      return [looks.heading, looks.headingPressed]
    }

    return looks.heading
  }

  return (
    <TableHead style={[looks.column, readColumnShare(column)]}>
      <Pressable
        accessibilityLabel={accessibleHeading}
        accessibilityRole="button"
        accessibilityState={{ selected: isSorted }}
        onPress={handlePressColumn}
        style={pickHeadingLook}
      >
        <Text style={looks.headingLabel}>{column.heading}</Text>
        <SortDirectionMark direction={direction} />
      </Pressable>
    </TableHead>
  )
}

function SortDirectionMark({ direction }: SortDirectionMarkProps) {
  switch (direction) {
    case null:
      return null

    case 'ascending':
      return <ArrowUpMark />

    case 'descending':
      return <ArrowDownMark />
  }
}

function SortableLineCell({ column, line }: SortableLineCellProps) {
  const looks = useLooks(describeLooks)
  const label = readCellLabel(line, column.columnKey)

  return (
    <TableCell style={[looks.column, readColumnShare(column)]}>
      {label}
    </TableCell>
  )
}

function SortableTableLine({ columns, line }: SortableTableLineProps) {
  return (
    <TableRow>
      {columns.map((column) => (
        <SortableLineCell column={column} key={column.columnKey} line={line} />
      ))}
    </TableRow>
  )
}

function SortablePageStep({ isQuiet, label, onPress }: SortablePageStepProps) {
  const looks = useLooks(describeLooks)

  function handlePress() {
    if (isQuiet) {
      return
    }

    onPress()
  }

  function pickPageStepLook({ pressed }: PressedFace) {
    if (isQuiet) {
      return [looks.pageStep, looks.pageStepQuiet]
    }

    if (pressed) {
      return [looks.pageStep, looks.pageStepPressed]
    }

    return looks.pageStep
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isQuiet }}
      disabled={isQuiet}
      onPress={handlePress}
      style={pickPageStepLook}
    >
      <Text style={looks.pageStepLabel}>{label}</Text>
    </Pressable>
  )
}

function SortableTableFooter({
  nextStep,
  pageLabel,
  previousStep,
}: SortableTableFooterProps) {
  const looks = useLooks(describeLooks)

  return (
    <TableFooter>
      <View style={looks.footerBar}>
        <SortablePageStep
          isQuiet={previousStep.isQuiet}
          label={previousStep.label}
          onPress={previousStep.onPress}
        />
        <Text style={looks.pageLabel}>{pageLabel}</Text>
        <SortablePageStep
          isQuiet={nextStep.isQuiet}
          label={nextStep.label}
          onPress={nextStep.onPress}
        />
      </View>
    </TableFooter>
  )
}

export function SortableTable({
  entrance = 'rise',
  labels,
  onSortChange,
  onPageChange,
  roster,
  sortPage,
  style,
}: SortableTableProps) {
  const looks = useLooks(describeLooks)
  const sortedPage = pickSortedTablePage(
    roster.lines,
    sortPage.sort,
    sortPage.pageSize,
    sortPage.pageNumber,
  )
  const pageLabel = readPageLabel(
    sortedPage.pageNumber,
    sortedPage.pageCount,
    labels.pageJoiner,
  )
  const isPreviousQuiet = sortedPage.pageNumber <= 1
  const isNextQuiet = sortedPage.pageNumber >= sortedPage.pageCount

  function handlePressPrevious() {
    if (isPreviousQuiet) {
      return
    }

    onPageChange(sortedPage.pageNumber - 1)
  }

  function handlePressNext() {
    if (isNextQuiet) {
      return
    }

    onPageChange(sortedPage.pageNumber + 1)
  }

  return (
    <Table entrance={entrance} style={[looks.frame, style]}>
      <TableHeader>
        <TableRow>
          {roster.columns.map((column) => (
            <SortableColumnHeading
              ascendingWord={labels.ascendingWord}
              column={column}
              descendingWord={labels.descendingWord}
              key={column.columnKey}
              onSortColumn={onSortChange}
              sort={sortPage.sort}
            />
          ))}
        </TableRow>
      </TableHeader>

      <TableBody>
        {sortedPage.lines.map((line) => (
          <SortableTableLine
            columns={roster.columns}
            key={line.lineKey}
            line={line}
          />
        ))}
      </TableBody>

      <SortableTableFooter
        nextStep={{
          isQuiet: isNextQuiet,
          label: labels.nextLabel,
          onPress: handlePressNext,
        }}
        pageLabel={pageLabel}
        previousStep={{
          isQuiet: isPreviousQuiet,
          label: labels.previousLabel,
          onPress: handlePressPrevious,
        }}
      />
    </Table>
  )
}

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    // Share the card so the last column and the page step stay on screen.
    frame: {
      alignSelf: 'stretch',
      maxWidth: '100%',
      width: '100%',
    },
    column: {
      flexBasis: 0,
      flexGrow: 1,
      flexShrink: 1,
      minWidth: 0,
    },
    heading: {
      alignItems: 'center',
      flexDirection: 'row',
      gap: theme.captionGap,
      maxWidth: '100%',
    },
    headingPressed: {
      opacity: theme.disabledOpacity,
    },
    headingLabel: {
      color: theme.foreground,
      fontSize: theme.labelSize,
      fontWeight: '500',
    },
    footerBar: {
      alignItems: 'center',
      flexDirection: 'row',
      gap: theme.actionGap,
      justifyContent: 'space-between',
      paddingVertical: theme.actionGap,
    },
    pageStep: {
      alignItems: 'center',
      backgroundColor: theme.background,
      borderRadius: theme.radiusMedium,
      justifyContent: 'center',
      minHeight: theme.controlHeightSmall,
      paddingHorizontal: theme.actionGap,
    },
    pageStepPressed: {
      backgroundColor: theme.secondaryPressed,
    },
    pageStepQuiet: {
      opacity: theme.disabledOpacity,
    },
    pageStepLabel: {
      color: theme.foreground,
      fontSize: theme.labelSize,
    },
    pageLabel: {
      color: theme.foreground,
      fontSize: theme.labelSize,
      fontWeight: '500',
      fontVariant: ['tabular-nums'],
    },
  })

  return looks
}

function readColumnShare(column: SortableColumn) {
  if (column.widthShare == null) {
    return null
  }

  return { flexGrow: column.widthShare }
}

function getAccessibleHeading(
  heading: string,
  directionWord: string | null,
): string {
  const isUnsorted = directionWord == null

  if (isUnsorted) {
    return heading
  }

  return `${heading}, ${directionWord}`
}

function readColumnDirection(
  sort: TableSort,
  columnKey: string,
): SortDirection | null {
  const isSorted = sort.columnKey == columnKey

  if (isSorted == false) {
    return null
  }

  return sort.direction
}

function readDirectionWord(
  direction: SortDirection | null,
  ascendingWord: string,
  descendingWord: string,
): string | null {
  switch (direction) {
    case null:
      return null

    case 'ascending':
      return ascendingWord

    case 'descending':
      return descendingWord
  }
}

function pickNextTableSort(sort: TableSort, columnKey: string): TableSort {
  const isDifferentColumn = sort.columnKey != columnKey

  if (isDifferentColumn) {
    return {
      columnKey,
      direction: 'ascending',
    }
  }

  switch (sort.direction) {
    case 'ascending':
      return {
        columnKey,
        direction: 'descending',
      }

    case 'descending':
      return {
        columnKey,
        direction: 'ascending',
      }
  }
}

function readCellLabel(line: SortableLine, columnKey: string): string | null {
  const cell = line.cells.find(function hasColumn(lineCell: SortableCell) {
    return lineCell.columnKey == columnKey
  })
  const isMissing = cell == null

  if (isMissing) {
    return null
  }

  return cell.label
}

// An absent label stays last in either direction.
function compareLabels(
  left: string | null,
  right: string | null,
  direction: SortDirection,
): number {
  const isLeftAbsent = left == null
  const isRightAbsent = right == null

  if (isLeftAbsent && isRightAbsent) {
    return 0
  }

  if (isLeftAbsent) {
    return 1
  }

  if (isRightAbsent) {
    return -1
  }

  const ascendingOrder = comparePresentLabels(left, right)
  const isDescending = direction == 'descending'

  if (isDescending) {
    return -ascendingOrder
  }

  return ascendingOrder
}

function comparePresentLabels(left: string, right: string): number {
  const isSame = left == right

  if (isSame) {
    return 0
  }

  const isLeftFirst = left < right

  if (isLeftFirst) {
    return -1
  }

  return 1
}

function compareTableLines(
  left: RankedLine,
  right: RankedLine,
  sort: TableSort,
): number {
  const leftLabel = readCellLabel(left.line, sort.columnKey)
  const rightLabel = readCellLabel(right.line, sort.columnKey)
  const labelOrder = compareLabels(leftLabel, rightLabel, sort.direction)
  const isTied = labelOrder == 0

  if (isTied == false) {
    return labelOrder
  }

  return left.place - right.place
}

function countTablePages(lineCount: number, pageSize: number): number {
  const isPageSizeTooSmall = pageSize < 1

  if (isPageSizeTooSmall) {
    return 0
  }

  const isEmpty = lineCount < 1

  if (isEmpty) {
    return 0
  }

  return Math.ceil(lineCount / pageSize)
}

function clampPageNumber(pageNumber: number, pageCount: number): number {
  const isEmpty = pageCount < 1

  if (isEmpty) {
    return 0
  }

  const isBeforeFirst = pageNumber < 1

  if (isBeforeFirst) {
    return 1
  }

  const isAfterLast = pageNumber > pageCount

  if (isAfterLast) {
    return pageCount
  }

  return pageNumber
}

function readPageLines(
  orderedLines: readonly RankedLine[],
  pageNumber: number,
  pageSize: number,
): readonly SortableLine[] {
  const isEmpty = pageNumber < 1

  if (isEmpty) {
    return []
  }

  const start = (pageNumber - 1) * pageSize
  const end = start + pageSize
  const pageSlice = orderedLines.slice(start, end)

  return pageSlice.map(function readRankedLine(rankedLine: RankedLine) {
    return rankedLine.line
  })
}

function readPageLabel(
  pageNumber: number,
  pageCount: number,
  pageJoiner: string,
): string {
  return `${pageNumber}${pageJoiner}${pageCount}`
}

export function pickSortedTablePage(
  lines: readonly SortableLine[],
  sort: TableSort,
  pageSize: number,
  pageNumber: number,
): SortedTablePage {
  const rankedLines = lines.map(function rankSortableLine(
    line: SortableLine,
    place: number,
  ): RankedLine {
    return {
      line,
      place,
    }
  })

  rankedLines.sort(function compareRankedLines(left, right) {
    return compareTableLines(left, right, sort)
  })

  const pageCount = countTablePages(rankedLines.length, pageSize)
  const shownPageNumber = clampPageNumber(pageNumber, pageCount)
  const pageLines = readPageLines(rankedLines, shownPageNumber, pageSize)

  return {
    lines: pageLines,
    pageCount,
    pageNumber: shownPageNumber,
  }
}

prepareLooks(describeLooks)
