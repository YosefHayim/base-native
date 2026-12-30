import { useRef, useState } from 'react'
import {
  Pressable,
  type PressableInstance,
  ScrollView,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import { FilterClause } from '../choices/filter-bar'
import type { Design } from '../design/design'
import { prepareStyles, useStyles } from '../design/design-provider'
import { Announcement } from '../device/announcement'
import { SearchBar } from '../fields/search-bar'
import { Icon, type IconName } from '../icons/icon'
import { Text } from '../words-and-labels/text'
import {
  ChoiceLine,
  ColumnFilter,
  findFilter,
} from './data-table-column-filter'
import { PanelLine, TablePanel } from './data-table-panel'
import {
  countChosen,
  type DataTableFilter,
  writeDayInWords,
} from './data-table-rules'
import {
  type DataTableAction,
  type DataTableState,
  readId,
  useDataTable,
} from './data-table-state'
import { sayFilter } from './data-table-words'

interface TablePartProps {
  style?: StyleProp<ViewStyle>
}

interface ToolButtonProps {
  label: string
  icon: IconName
  isLabelShown: boolean
  onPress: () => void
  iconColor?: 'foreground' | 'destructiveInk'
  disabled?: boolean
  expanded?: boolean
  buttonRef?: React.RefObject<PressableInstance | null>
}

interface HoverFace {
  pressed: boolean
  hovered?: boolean | undefined
}

// While rows are chosen, what can be done with them takes the place of the
// search. The rows below never move.
export function DataTableToolbar({ style }: TablePartProps) {
  const styles = useStyles(createStyles)
  const table = useDataTable()

  if (table.selectedIds.length > 0) {
    return (
      <View style={[styles.toolbar, style]}>
        <ChosenRows />
      </View>
    )
  }

  return (
    <View style={[styles.toolbar, style]}>
      {table.showSearch && (
        <SearchBar
          words={{ clearSearch: table.words.clearSearch }}
          entrance="none"
          onChangeText={table.searchFor}
          placeholder={table.words.search}
          showCancel={false}
          style={styles.search}
          value={table.search}
        />
      )}

      <View style={styles.tools}>
        <FilterMenu />
        <ColumnsMenu />
      </View>
    </View>
  )
}

function ChosenRows() {
  const styles = useStyles(createStyles)
  const table = useDataTable()
  const { words, selectedIds, selected, matchingLines } = table
  const matchingIds = matchingLines.map(readId)
  const chosenInSight = countChosen(matchingIds, selected)
  const hiddenCount = selectedIds.length - chosenInSight
  const countLabel = words.selected(writeCount(selectedIds.length, table))
  let hiddenLabel = ''

  // An action also reaches the rows that a filter hides, so this says so.
  if (hiddenCount > 0 && table.isFiltered) {
    hiddenLabel = words.notShown(writeCount(hiddenCount, table))
  }

  // With a server the table knows one page only, and not why a row is missing.
  if (hiddenCount > 0 && table.isSortedElsewhere) {
    hiddenLabel = words.notOnThisPage(writeCount(hiddenCount, table))
  }

  const isWholePageChosen =
    countChosen(table.shownIds, selected) == table.shownIds.length
  const isMoreToChoose = isWholePageChosen && chosenInSight < matchingIds.length

  return (
    <View role="toolbar" style={styles.chosen}>
      <Announcement words={`${countLabel} ${hiddenLabel}`} />

      <ToolButton
        icon="close"
        isLabelShown={false}
        label={words.clearSelection}
        onPress={table.clearSelection}
      />

      <View style={styles.chosenWords}>
        <Text numberOfLines={1} style={styles.chosenCount}>
          {countLabel}
        </Text>
        {hiddenLabel != '' && (
          <Text numberOfLines={1} style={styles.hiddenCount}>
            {hiddenLabel}
          </Text>
        )}
      </View>

      {isMoreToChoose && (
        <Pressable
          accessibilityRole="button"
          onPress={table.selectMatching}
          style={styles.everyMatch}
        >
          <Text numberOfLines={1} style={styles.everyMatchLabel}>
            {words.selectMatching(writeCount(matchingIds.length, table))}
          </Text>
        </Pressable>
      )}

      <View style={styles.actions}>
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
    iconColor = 'destructiveInk'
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
  const { filters, isNarrow, words, preparedColumns } = useDataTable()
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
        label={words.filter}
        onPress={openMenu}
      />

      <TablePanel
        anchorRef={buttonRef}
        isOpen={isOpen}
        onClose={closeMenu}
        title={chosenColumn?.heading ?? words.filter}
      >
        {chosenColumn != null && (
          <>
            <ColumnFilter column={chosenColumn} />
            <PanelLine
              icon="chevron-left"
              label={words.back}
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
    </>
  )
}

function ColumnsMenu() {
  const styles = useStyles(createStyles)
  const table = useDataTable()
  const { hiddenColumnIds, isNarrow, words, preparedColumns } = table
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
        label={words.columns}
        onPress={openMenu}
      />

      <TablePanel
        anchorRef={buttonRef}
        isOpen={isOpen}
        onClose={closeMenu}
        title={words.columns}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          style={styles.columnList}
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
    </>
  )
}

// Every filter in plain words, each with its own way out.
export function DataTableFilterChips({ style }: TablePartProps) {
  const styles = useStyles(createStyles)
  const table = useDataTable()

  if (table.filters.length == 0) {
    return null
  }

  return (
    <View style={[styles.chips, style]}>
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

    return writeDayInWords(value, days)
  }

  function removeChip() {
    table.removeFilter(filter.columnId)
  }

  const heading = column?.heading ?? filter.columnId
  const { link, picked } = sayFilter(filter, table.words, writeValue)

  return (
    <FilterClause
      fieldLabel={heading}
      onRemove={removeChip}
      operatorLabel={link}
      pickedLabel={picked}
      removeLabel={table.words.removeFilter(heading)}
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
  const styles = useStyles(createStyles)

  function pickButtonLook({ pressed, hovered = false }: HoverFace) {
    return [
      styles.tool,
      isLabelShown == false && styles.toolWithoutLabel,
      (pressed || hovered || expanded == true) && styles.toolInUse,
      disabled && styles.disabled,
    ]
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      aria-disabled={disabled}
      aria-expanded={expanded}
      disabled={disabled}
      onPress={onPress}
      ref={buttonRef}
      style={pickButtonLook}
    >
      <Icon color={iconColor} height={16} name={icon} width={16} />
      {isLabelShown && (
        <Text numberOfLines={1} style={styles.toolLabel}>
          {label}
        </Text>
      )}
    </Pressable>
  )
}

const TOOLBAR_HEIGHT = 44

function createStyles(design: Design) {
  const styles = StyleSheet.create({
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
      borderRadius: design.radiusMedium,
      borderCurve: 'continuous',
    },
    toolWithoutLabel: {
      paddingHorizontal: 0,
    },
    toolInUse: {
      backgroundColor: design.accent,
    },
    toolLabel: {
      color: design.foreground,
      fontSize: design.labelSize - 1,
      fontWeight: '500',
    },
    disabled: {
      opacity: design.disabledOpacity,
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
      color: design.foreground,
      fontSize: design.labelSize,
      fontVariant: ['tabular-nums'],
      fontWeight: '600',
    },
    hiddenCount: {
      color: design.mutedForeground,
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
      color: design.primaryInk,
      fontSize: design.labelSize - 1,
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

  return styles
}

prepareStyles(createStyles)
