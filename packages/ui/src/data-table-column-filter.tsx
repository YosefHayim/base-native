import { useState } from 'react'
import {
  Pressable,
  type PressableStateCallbackType,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native'

import { Calendar } from './calendar'
import type { CalendarSpan } from './calendar-days'
import { CheckMark } from './check-mark'
import { PanelLine } from './data-table-panel'
import {
  addIds,
  countChoices,
  type DataTableFilter,
  type DataTableLine,
  filterLines,
  readDay,
  removeIds,
  writeDay,
} from './data-table-rules'
import { type PreparedColumn, useDataTable } from './data-table-state'
import { TextField } from './text-field'
import type { Theme } from './theme'
import { prepareLooks, useLooks, useTheme } from './theme-provider'

interface ColumnFilterProps {
  column: PreparedColumn
}

interface ChoiceLineProps {
  label: string
  count: string | null
  isChosen: boolean
  onPress: () => void
}

// What a column can be filtered by follows from what it holds.
export function ColumnFilter({ column }: ColumnFilterProps) {
  switch (column.kind) {
    case 'text':
      return <TextFilter column={column} />

    case 'number':
      return <RangeFilter column={column} />

    case 'date':
      return <DateFilter column={column} />

    case 'choice':
      return <ChoiceFilter column={column} />
  }
}

function TextFilter({ column }: ColumnFilterProps) {
  const looks = useLooks(describeLooks)
  const { filters, labels, putFilter } = useDataTable()
  const filter = findFilter(filters, column.id)
  let typedText = ''

  if (filter?.kind == 'text') {
    typedText = filter.text
  }

  function handleType(text: string) {
    putFilter({ kind: 'text', columnId: column.id, text })
  }

  return (
    <View style={looks.fields}>
      <TextField
        entrance="none"
        label={`${column.heading} ${labels.contains}`}
        onChangeText={handleType}
        placeholder=""
        value={typedText}
      />
    </View>
  )
}

function RangeFilter({ column }: ColumnFilterProps) {
  const looks = useLooks(describeLooks)
  const { filters, labels, putFilter } = useDataTable()
  const filter = findFilter(filters, column.id)
  let startingLeast = ''
  let startingMost = ''

  if (filter?.kind == 'range') {
    startingLeast = String(filter.least ?? '')
    startingMost = String(filter.most ?? '')
  }

  // Half a number, such as "12.", stays in the field while somebody types.
  const [typedLeast, setTypedLeast] = useState(startingLeast)
  const [typedMost, setTypedMost] = useState(startingMost)

  function changeRange(least: string, most: string) {
    putFilter({
      kind: 'range',
      columnId: column.id,
      least: readNumber(least),
      most: readNumber(most),
    })
  }

  function handleLeast(text: string) {
    setTypedLeast(text)
    changeRange(text, typedMost)
  }

  function handleMost(text: string) {
    setTypedMost(text)
    changeRange(typedLeast, text)
  }

  return (
    <View style={[looks.fields, looks.range]}>
      <TextField
        entrance="none"
        kind="number"
        label={labels.from}
        onChangeText={handleLeast}
        placeholder="0"
        style={looks.rangeField}
        value={typedLeast}
      />
      <TextField
        entrance="none"
        kind="number"
        label={labels.to}
        onChangeText={handleMost}
        placeholder=""
        style={looks.rangeField}
        value={typedMost}
      />
    </View>
  )
}

// One day means from that day on, a second day closes the span.
function DateFilter({ column }: ColumnFilterProps) {
  const looks = useLooks(describeLooks)
  const { allLines, filters, labels, putFilter } = useDataTable()
  const filter = findFilter(filters, column.id)
  let earliest: string | null = null
  let latest: string | null = null

  if (filter?.kind == 'dates') {
    earliest = filter.earliest
    latest = filter.latest
  }

  function chooseSpan({ from, to }: CalendarSpan) {
    putFilter({
      kind: 'dates',
      columnId: column.id,
      earliest: from && writeDay(from),
      latest: to && writeDay(to),
    })
  }

  function turnAround() {
    putFilter({
      kind: 'dates',
      columnId: column.id,
      earliest: latest,
      latest: earliest,
    })
  }

  const firstChosenDay = earliest ?? latest
  const hasOneEnd = (earliest == null) != (latest == null)
  let chosenSpan: CalendarSpan | null = null
  let turnAroundLabel = labels.byDayInstead

  if (firstChosenDay != null) {
    chosenSpan = { from: readDay(firstChosenDay), to: null }
  }

  if (earliest != null && latest != null) {
    chosenSpan = { from: readDay(earliest), to: readDay(latest) }
  }

  if (earliest == null) {
    turnAroundLabel = labels.fromDayInstead
  }

  // Opens where the rows are, which may be years from today.
  const openingDay = firstChosenDay ?? readFirstDay(allLines, column.id)

  return (
    <View style={looks.calendar}>
      <Calendar
        entrance="none"
        mode="range"
        onValueChange={chooseSpan}
        showToday={false}
        value={chosenSpan}
        {...(openingDay != null && { defaultMonth: readDay(openingDay) })}
      />

      {hasOneEnd && (
        <PanelLine
          icon="calendar"
          label={turnAroundLabel}
          onPress={turnAround}
        />
      )}
    </View>
  )
}

function readFirstDay(
  lines: readonly DataTableLine[],
  columnId: string,
): string | null {
  for (const line of lines) {
    const day = line.cells.get(columnId)?.value

    if (typeof day == 'string' && day != '') {
      return day
    }
  }

  return null
}

function ChoiceFilter({ column }: ColumnFilterProps) {
  const looks = useLooks(describeLooks)
  const table = useDataTable()
  const filter = findFilter(table.filters, column.id)
  let chosen: readonly string[] = []

  if (filter?.kind == 'choices') {
    chosen = filter.choices
  }

  // Counted under the other filters: what each choice would bring now.
  const reachableLines = filterLines(table.allLines, {
    filters: table.filters.filter(function isOtherColumn(otherFilter) {
      return otherFilter.columnId != column.id
    }),
    search: table.search,
  })

  const counts = new Map(
    countChoices(reachableLines, column.id).map(function toPair(choiceCount) {
      return [choiceCount.choice, choiceCount.count]
    }),
  )

  let choices = column.choices

  if (choices == null) {
    choices = countChoices(table.allLines, column.id).map(
      function readChoice(choiceCount) {
        return choiceCount.choice
      },
    )
  }

  // The app's server knows the counts, the table does not.
  const isCounted = column.choices == null && table.isSortedElsewhere == false

  return (
    <ScrollView keyboardShouldPersistTaps="handled" style={looks.choices}>
      {choices.map(function showChoice(choice) {
        const isChosen = chosen.includes(choice)
        let count = null

        if (isCounted) {
          count = String(counts.get(choice) ?? 0)
        }

        function toggleChoice() {
          let nextChoices = addIds(chosen, [choice])

          if (isChosen) {
            nextChoices = removeIds(chosen, [choice])
          }

          table.putFilter({
            kind: 'choices',
            columnId: column.id,
            choices: nextChoices,
          })
        }

        return (
          <ChoiceLine
            count={count}
            isChosen={isChosen}
            key={choice}
            label={choice}
            onPress={toggleChoice}
          />
        )
      })}
    </ScrollView>
  )
}

export function ChoiceLine({
  label,
  count,
  isChosen,
  onPress,
}: ChoiceLineProps) {
  const looks = useLooks(describeLooks)
  const theme = useTheme()

  function pickLineLook({ pressed }: PressableStateCallbackType) {
    return [looks.choice, pressed && looks.choicePressed]
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: isChosen }}
      aria-checked={isChosen}
      onPress={onPress}
      style={pickLineLook}
    >
      <View style={looks.mark}>
        {isChosen && <CheckMark color={theme.foreground} />}
      </View>

      <Text numberOfLines={1} style={looks.choiceLabel}>
        {label}
      </Text>

      {count != null && <Text style={looks.count}>{count}</Text>}
    </Pressable>
  )
}

export function findFilter(
  filters: readonly DataTableFilter[],
  columnId: string,
): DataTableFilter | undefined {
  return filters.find(function isOfThisColumn(filter) {
    return filter.columnId == columnId
  })
}

function readNumber(text: string): number | null {
  const amount = Number(text)

  if (text.trim() == '' || Number.isNaN(amount)) {
    return null
  }

  return amount
}

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    fields: {
      padding: 10,
    },
    calendar: {
      gap: 4,
    },
    range: {
      flexDirection: 'row',
      gap: 10,
    },
    rangeField: {
      flex: 1,
      minWidth: 0,
    },
    choices: {
      maxHeight: 264,
    },
    choice: {
      minHeight: 44,
      alignItems: 'center',
      flexDirection: 'row',
      gap: 8,
      paddingHorizontal: 10,
      borderRadius: theme.radiusMedium,
      outlineOffset: -2,
    },
    choicePressed: {
      backgroundColor: theme.accent,
    },
    mark: {
      width: 16,
      alignItems: 'center',
    },
    choiceLabel: {
      flex: 1,
      color: theme.foreground,
      fontSize: theme.labelSize,
    },
    count: {
      color: theme.mutedForeground,
      fontSize: theme.labelSize - 1,
      fontVariant: ['tabular-nums'],
    },
  })

  return looks
}

prepareLooks(describeLooks)
