import { useRef, useState } from 'react'
import {
  Pressable,
  type PressableInstance,
  type PressableStateCallbackType,
  ScrollView,
  type StyleProp,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native'

import { Announcement } from './announcement'
import {
  ChoiceLine,
  ColumnFilter,
  findFilter,
} from './data-table-column-filter'
import { PanelLine, TablePanel } from './data-table-panel'
import { countChosen, type DataTableFilter, readDay } from './data-table-rules'
import {
  type DataTableAction,
  type DataTableState,
  readId,
  useDataTable,
} from './data-table-state'
import { sayFilter } from './data-table-words'
import { FilterBar } from './filter-bar'
import { Icon, type IconName } from './icon'
import { SearchBar } from './search-bar'
import type { Theme } from './theme'
import { prepareLooks, useLooks } from './theme-provider'

interface TablePartProps {
  style?: StyleProp<ViewStyle>
}

interface ToolButtonProps {
  label: string
  icon: IconName
  isLabelShown: boolean
  onPress: () => void
  iconColor?: 'foreground' | 'destructive'
  disabled?: boolean
  expanded?: boolean
  buttonRef?: React.RefObject<PressableInstance | null>
}

interface HoverFace extends PressableStateCallbackType {
  hovered?: boolean
}

// While rows are chosen, what can be done with them takes the place of the
// search. The rows below never move.
export function DataTableToolbar({ style }: TablePartProps) {
  const looks = useLooks(describeLooks)
  const table = useDataTable()

  if (table.selectedIds.length > 0) {
    return (
      <View style={[looks.toolbar, style]}>
        <ChosenRows />
      </View>
    )
  }

  return (
    <View style={[looks.toolbar, style]}>
      {table.showSearch && (
        <SearchBar
          clearLabel={table.labels.clearSearch}
          entrance="none"
          onChangeText={table.searchFor}
          placeholder={table.labels.search}
          showCancel={false}
          style={looks.search}
          value={table.search}
        />
      )}

      <View style={looks.tools}>
        <FilterMenu />
        <ColumnsMenu />
      </View>
    </View>
  )
}

function ChosenRows() {
  const looks = useLooks(describeLooks)
  const table = useDataTable()
  const { labels, selectedIds, selected, matchingLines } = table
  const matchingIds = matchingLines.map(readId)
  const chosenInSight = countChosen(matchingIds, selected)
  const hiddenCount = selectedIds.length - chosenInSight
  const countLabel = labels.selected(writeCount(selectedIds.length, table))
  let hiddenLabel = ''

  // An action also reaches the rows that a filter hides, so this says so.
  if (hiddenCount > 0 && table.isFiltered) {
    hiddenLabel = labels.notShown(writeCount(hiddenCount, table))
  }

  // With a server the table knows one page only, and not why a row is missing.
  if (hiddenCount > 0 && table.isSortedElsewhere) {
    hiddenLabel = labels.notOnThisPage(writeCount(hiddenCount, table))
  }

  const isWholePageChosen =
    countChosen(table.shownIds, selected) == table.shownIds.length
  const isMoreToChoose = isWholePageChosen && chosenInSight < matchingIds.length

  return (
    <View role="toolbar" style={looks.chosen}>
      <Announcement words={`${countLabel} ${hiddenLabel}`} />

      <ToolButton
        icon="close"
        isLabelShown={false}
        label={labels.clearSelection}
        onPress={table.clearSelection}
      />

      <View style={looks.chosenWords}>
        <Text numberOfLines={1} style={looks.chosenCount}>
          {countLabel}
        </Text>
        {hiddenLabel != '' && (
          <Text numberOfLines={1} style={looks.hiddenCount}>
            {hiddenLabel}
          </Text>
        )}
      </View>

      {isMoreToChoose && (
        <Pressable
          accessibilityRole="button"
          onPress={table.selectMatching}
          style={looks.everyMatch}
        >
          <Text numberOfLines={1} style={looks.everyMatchLabel}>
            {labels.selectMatching(writeCount(matchingIds.length, table))}
          </Text>
        </Pressable>
      )}

      <View style={looks.actions}>
        {table.actions?.map(function showAction(action) {
          return <ChosenAction action={action} key={action.id} />
        })}
      </View>
    </View>
  )
}

interface ChosenActionProps {
  action: DataTableAction
}

function ChosenAction({ action }: ChosenActionProps) {
  const { isNarrow, selectedIds } = useDataTable()
  let iconColor: ToolButtonProps['iconColor'] = 'foreground'

  if (action.variant == 'destructive') {
    iconColor = 'destructive'
  }

  function runAction() {
    action.onPress(selectedIds)
  }

  return (
    <ToolButton
      disabled={action.disabled == true}
      icon={action.icon}
      iconColor={iconColor}
      isLabelShown={isNarrow == false}
      label={action.label}
      onPress={runAction}
    />
  )
}

function FilterMenu() {
  const { filters, isNarrow, labels, preparedColumns } = useDataTable()
  const buttonRef = useRef<PressableInstance | null>(null)
  const [isOpen, setIsOpen] = useState(false)
  const [columnId, setColumnId] = useState<string | null>(null)

  const filterableColumns = preparedColumns.filter(
    function isFilterable(column) {
      return column.isFilterable
    },
  )

  if (filterableColumns.length == 0) {
    return null
  }

  const chosenColumn = filterableColumns.find(function isChosen(column) {
    return column.id == columnId
  })

  function openMenu() {
    setColumnId(null)
    setIsOpen(true)
  }

  function closeMenu() {
    setIsOpen(false)
  }

  function goBack() {
    setColumnId(null)
  }

  return (
    <>
      <ToolButton
        buttonRef={buttonRef}
        expanded={isOpen}
        icon="filter"
        isLabelShown={isNarrow == false}
        label={labels.filter}
        onPress={openMenu}
      />

      {isOpen && (
        <TablePanel
          anchorRef={buttonRef}
          onClose={closeMenu}
          title={chosenColumn?.heading ?? labels.filter}
        >
          {chosenColumn != null && (
            <>
              <ColumnFilter column={chosenColumn} />
              <PanelLine
                icon="chevron-left"
                label={labels.back}
                onPress={goBack}
              />
            </>
          )}

          {chosenColumn == null &&
            filterableColumns.map(function showColumn(column) {
              function chooseColumn() {
                setColumnId(column.id)
              }

              return (
                <PanelLine
                  icon={pickColumnIcon(findFilter(filters, column.id))}
                  key={column.id}
                  label={column.heading}
                  onPress={chooseColumn}
                />
              )
            })}
        </TablePanel>
      )}
    </>
  )
}

function ColumnsMenu() {
  const looks = useLooks(describeLooks)
  const table = useDataTable()
  const { hiddenColumnIds, isNarrow, labels, preparedColumns } = table
  const buttonRef = useRef<PressableInstance | null>(null)
  const [isOpen, setIsOpen] = useState(false)

  function openMenu() {
    setIsOpen(true)
  }

  function closeMenu() {
    setIsOpen(false)
  }

  return (
    <>
      <ToolButton
        buttonRef={buttonRef}
        expanded={isOpen}
        icon="eye"
        isLabelShown={isNarrow == false}
        label={labels.columns}
        onPress={openMenu}
      />

      {isOpen && (
        <TablePanel
          anchorRef={buttonRef}
          onClose={closeMenu}
          title={labels.columns}
        >
          <ScrollView
            keyboardShouldPersistTaps="handled"
            style={looks.columnList}
          >
            {preparedColumns.map(function showColumn(column) {
              const isShown = hiddenColumnIds.includes(column.id) == false

              function toggleColumn() {
                table.showColumn(column.id, isShown == false)
              }

              return (
                <ChoiceLine
                  count={null}
                  isChosen={isShown}
                  key={column.id}
                  label={column.heading}
                  onPress={toggleColumn}
                />
              )
            })}
          </ScrollView>
        </TablePanel>
      )}
    </>
  )
}

// Every filter in plain words, each with its own way out.
export function DataTableFilterChips({ style }: TablePartProps) {
  const looks = useLooks(describeLooks)
  const table = useDataTable()

  if (table.filters.length == 0) {
    return null
  }

  return (
    <View style={[looks.chips, style]}>
      {table.filters.map(function showChip(filter) {
        return <FilterChip filter={filter} key={filter.columnId} />
      })}
    </View>
  )
}

interface FilterChipProps {
  filter: DataTableFilter
}

function FilterChip({ filter }: FilterChipProps) {
  const table = useDataTable()

  const column = table.preparedColumns.find(function isFiltered(candidate) {
    return candidate.id == filter.columnId
  })

  // Written like the cells below it, so with the same currency and dates.
  function writeValue(value: string | number): string {
    if (column?.formatValue != null) {
      return column.formatValue(value)
    }

    if (typeof value == 'number') {
      return writeCount(value, table)
    }

    const days = new Intl.DateTimeFormat(table.locale, { dateStyle: 'medium' })

    return days.format(readDay(value))
  }

  function removeChip() {
    table.removeFilter(filter.columnId)
  }

  const heading = column?.heading ?? filter.columnId
  const { link, picked } = sayFilter(filter, table.labels, writeValue)

  return (
    <FilterBar.Clause
      fieldLabel={heading}
      onRemove={removeChip}
      operatorLabel={link}
      pickedLabel={picked}
      removeLabel={table.labels.removeFilter(heading)}
    />
  )
}

function pickColumnIcon(filter: DataTableFilter | undefined): IconName {
  if (filter == null) {
    return 'plus'
  }

  return 'filter'
}

export function writeCount(count: number, table: DataTableState): string {
  return new Intl.NumberFormat(table.locale).format(count)
}

export function ToolButton({
  label,
  icon,
  isLabelShown,
  onPress,
  iconColor = 'foreground',
  disabled = false,
  expanded,
  buttonRef,
}: ToolButtonProps) {
  const looks = useLooks(describeLooks)

  function pickButtonLook({ pressed, hovered = false }: HoverFace) {
    return [
      looks.tool,
      isLabelShown == false && looks.toolWithoutLabel,
      (pressed || hovered || expanded == true) && looks.toolInUse,
      disabled && looks.disabled,
    ]
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      accessibilityState={{ disabled, expanded }}
      disabled={disabled}
      onPress={onPress}
      ref={buttonRef}
      style={pickButtonLook}
    >
      <Icon color={iconColor} height={16} name={icon} width={16} />
      {isLabelShown && (
        <Text numberOfLines={1} style={looks.toolLabel}>
          {label}
        </Text>
      )}
    </Pressable>
  )
}

const TOOLBAR_HEIGHT = 44

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    toolbar: {
      minHeight: TOOLBAR_HEIGHT,
      alignItems: 'center',
      flexDirection: 'row',
      gap: 8,
    },
    search: {
      flex: 1,
      maxWidth: 320,
      minWidth: 0,
    },
    tools: {
      flexDirection: 'row',
      marginStart: 'auto',
    },
    tool: {
      minWidth: 44,
      minHeight: 44,
      alignItems: 'center',
      flexDirection: 'row',
      justifyContent: 'center',
      gap: 6,
      paddingHorizontal: 12,
      borderRadius: theme.radiusMedium,
      borderCurve: 'continuous',
    },
    toolWithoutLabel: {
      paddingHorizontal: 0,
    },
    toolInUse: {
      backgroundColor: theme.accent,
    },
    toolLabel: {
      color: theme.foreground,
      fontSize: theme.labelSize - 1,
      fontWeight: '500',
    },
    disabled: {
      opacity: theme.disabledOpacity,
    },
    chosen: {
      flex: 1,
      minWidth: 0,
      alignItems: 'center',
      flexDirection: 'row',
      gap: 4,
    },
    chosenWords: {
      flexShrink: 1,
      minWidth: 0,
    },
    chosenCount: {
      color: theme.foreground,
      fontSize: theme.labelSize,
      fontVariant: ['tabular-nums'],
      fontWeight: '600',
    },
    hiddenCount: {
      color: theme.mutedForeground,
      fontSize: 12,
      fontVariant: ['tabular-nums'],
    },
    everyMatch: {
      minHeight: 44,
      flexShrink: 1,
      justifyContent: 'center',
      paddingHorizontal: 8,
    },
    everyMatchLabel: {
      color: theme.primaryInk,
      fontSize: theme.labelSize - 1,
      fontVariant: ['tabular-nums'],
      textDecorationLine: 'underline',
    },
    actions: {
      flexDirection: 'row',
      marginStart: 'auto',
    },
    chips: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
    },
    columnList: {
      maxHeight: 352,
    },
  })

  return looks
}

prepareLooks(describeLooks)
