import type { Meta, StoryObj } from '@storybook/react-native'
import { Badge } from 'base-native/badge'
import { Button } from 'base-native/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from 'base-native/dropdown-menu'
import { FilterBar } from 'base-native/filter-bar'
import { Tabs, TabsList, TabsTrigger } from 'base-native/tabs'
import { theme } from 'base-native/theme'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { expect, waitFor } from 'storybook/test'

import copy from '@/copy/filter-bar.json'
import {
  FilterBarPreview,
  FilterSearchField,
} from '@/pages/filter-bar-preview'

interface FilterClause {
  key: string
  fieldLabel: string
  operatorLabel: string
  pickedLabel: string
}

interface PeriodChoice {
  key: string
  label: string
}

interface TabChoice {
  key: string
  label: string
}

interface FilterMenuCopy {
  key: string
  label: string
  choices: readonly string[]
}

const statusClause: FilterClause = {
  key: 'status',
  fieldLabel: copy.fieldStatus,
  operatorLabel: copy.operatorIs,
  pickedLabel: copy.pickedOpen,
}

const ownerClause: FilterClause = {
  key: 'owner',
  fieldLabel: copy.fieldOwner,
  operatorLabel: copy.operatorIs,
  pickedLabel: copy.pickedAda,
}

const emptyClauses: readonly FilterClause[] = []

const activeClauses: readonly FilterClause[] = [statusClause, ownerClause]

const periodChoices: readonly PeriodChoice[] = [
  { key: 'seven', label: copy.sevenDays },
  { key: 'thirty', label: copy.thirtyDays },
  { key: 'twelve', label: copy.twelveMonths },
]

const tabChoices: readonly TabChoice[] = [
  { key: 'all', label: copy.tabAll },
  { key: 'open', label: copy.tabOpen },
  { key: 'done', label: copy.tabDone },
]

const filterMenus: readonly FilterMenuCopy[] = [
  {
    key: 'status',
    label: copy.statusMenu,
    choices: [copy.statusOpen, copy.statusDone],
  },
  {
    key: 'owner',
    label: copy.ownerMenu,
    choices: [copy.ownerAda, copy.ownerGrace],
  },
]

const meta = {
  title: 'Filter bar',
  component: FilterBarPreview,
} satisfies Meta<typeof FilterBarPreview>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function leavePress() {}

function isStatusClause(clause: FilterClause) {
  return clause.key == 'status'
}

function showTab(tab: TabChoice) {
  return (
    <TabsTrigger key={tab.key} value={tab.label}>
      {tab.label}
    </TabsTrigger>
  )
}

function showMenuChoice(choiceLabel: string) {
  return <DropdownMenuItem key={choiceLabel}>{choiceLabel}</DropdownMenuItem>
}

interface ShownClauseProps {
  clause: FilterClause
  onRemove: (clauseKey: string) => void
}

function ShownClause({ clause, onRemove }: ShownClauseProps) {
  function handleRemove() {
    onRemove(clause.key)
  }

  return (
    <FilterBar.Clause
      fieldLabel={clause.fieldLabel}
      onRemove={handleRemove}
      operatorLabel={clause.operatorLabel}
      pickedLabel={clause.pickedLabel}
      removeLabel={copy.removeFilter}
      removeMark={copy.removeMark}
    />
  )
}

interface ClauseAddProps {
  showsAdd: boolean
  onPress: () => void
}

function ClauseAdd({ showsAdd, onPress }: ClauseAddProps) {
  const isAddHidden = showsAdd == false

  if (isAddHidden) {
    return null
  }

  return <Button label={copy.addFilter} onPress={onPress} variant="outline" />
}

interface ClauseBoardProps {
  startingClauses: readonly FilterClause[]
  showsAdd: boolean
}

function ClauseBoard({ startingClauses, showsAdd }: ClauseBoardProps) {
  const [clauses, setClauses] = useState(startingClauses)

  function appendClause() {
    const hasStatus = clauses.some(isStatusClause)

    if (hasStatus) {
      return
    }

    const nextClauses = [...clauses, statusClause]

    setClauses(nextClauses)
  }

  function dropClause(clauseKey: string) {
    function keepOtherClause(clause: FilterClause) {
      return clause.key != clauseKey
    }

    const remainingClauses = clauses.filter(keepOtherClause)

    setClauses(remainingClauses)
  }

  function showClause(clause: FilterClause) {
    return (
      <ShownClause key={clause.key} clause={clause} onRemove={dropClause} />
    )
  }

  return (
    <View style={looks.stack}>
      {clauses.map(showClause)}
      <ClauseAdd onPress={appendClause} showsAdd={showsAdd} />
    </View>
  )
}

function FilterTabs() {
  return (
    <Tabs defaultValue={copy.tabAll} style={looks.tabs}>
      <TabsList>{tabChoices.map(showTab)}</TabsList>
    </Tabs>
  )
}

interface FilterMenuProps {
  menu: FilterMenuCopy
}

function FilterMenu({ menu }: FilterMenuProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger style={looks.trigger}>
        <Text style={looks.triggerLabel}>{menu.label}</Text>
      </DropdownMenuTrigger>

      <DropdownMenuContent>
        {menu.choices.map(showMenuChoice)}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function showFilterMenu(menu: FilterMenuCopy) {
  return <FilterMenu key={menu.key} menu={menu} />
}

function TabsAndSearchBar() {
  return (
    <FilterBar.Root>
      <FilterBar.Content>
        <FilterTabs />
      </FilterBar.Content>

      <FilterBar.Actions>
        <FilterSearchField />
      </FilterBar.Actions>
    </FilterBar.Root>
  )
}

function TabsAndDateBar() {
  return (
    <FilterBar.Root>
      <FilterBar.Content>
        <FilterTabs />
      </FilterBar.Content>

      <FilterBar.Actions>
        <FilterBar.Date label={copy.dateRange} onPress={leavePress} />
      </FilterBar.Actions>
    </FilterBar.Root>
  )
}

interface PeriodPressProps {
  period: PeriodChoice
  chosenLabel: string
  onChoose: (nextLabel: string) => void
}

function PeriodPress({ period, chosenLabel, onChoose }: PeriodPressProps) {
  const isChosen = chosenLabel == period.label

  function handlePress() {
    onChoose(period.label)
  }

  return (
    <FilterBar.Period
      isChosen={isChosen}
      label={period.label}
      onPress={handlePress}
    />
  )
}

function DateFiltersBar() {
  const [chosenLabel, setChosenLabel] = useState(copy.thirtyDays)

  function choosePeriod(nextLabel: string) {
    setChosenLabel(nextLabel)
  }

  function showPeriod(period: PeriodChoice) {
    return (
      <PeriodPress
        key={period.key}
        chosenLabel={chosenLabel}
        onChoose={choosePeriod}
        period={period}
      />
    )
  }

  return (
    <FilterBar.Root>
      <FilterBar.Content>{periodChoices.map(showPeriod)}</FilterBar.Content>

      <FilterBar.Actions>
        <FilterBar.Date label={copy.dateRange} onPress={leavePress} />
      </FilterBar.Actions>
    </FilterBar.Root>
  )
}

function DropdownsBar() {
  return (
    <FilterBar.Root>
      <FilterBar.Content>{filterMenus.map(showFilterMenu)}</FilterBar.Content>
    </FilterBar.Root>
  )
}

function DropdownsAndDateBar() {
  return (
    <FilterBar.Root>
      <FilterBar.Content>{filterMenus.map(showFilterMenu)}</FilterBar.Content>

      <FilterBar.Actions>
        <FilterBar.Date label={copy.dateRange} onPress={leavePress} />
      </FilterBar.Actions>
    </FilterBar.Root>
  )
}

function showStaticClause(clause: FilterClause) {
  return (
    <ShownClause key={clause.key} clause={clause} onRemove={leavePress} />
  )
}

function DropdownEmptyBar() {
  return (
    <FilterBar.Menu>
      <Text style={looks.note}>{copy.emptyLine}</Text>
    </FilterBar.Menu>
  )
}

function DropdownInactiveBar() {
  return (
    <FilterBar.Menu>
      <ShownClause clause={statusClause} onRemove={leavePress} />
    </FilterBar.Menu>
  )
}

function DropdownActiveBar() {
  return (
    <View style={looks.stack}>
      <View style={looks.trigger}>
        <Text style={looks.triggerLabel}>{copy.filters}</Text>
        <Badge variant="secondary">{copy.appliedCount}</Badge>
      </View>

      <FilterBar.Menu>{activeClauses.map(showStaticClause)}</FilterBar.Menu>
    </View>
  )
}

function showTabsAndSearch() {
  return <TabsAndSearchBar />
}

function showTabsAndDate() {
  return <TabsAndDateBar />
}

function showDateFilters() {
  return <DateFiltersBar />
}

function showDropdowns() {
  return <DropdownsBar />
}

function showDropdownsAndDate() {
  return <DropdownsAndDateBar />
}

function showAdvancedInactive() {
  return <ClauseBoard showsAdd startingClauses={emptyClauses} />
}

function showAdvancedActive() {
  return <ClauseBoard showsAdd={false} startingClauses={activeClauses} />
}

function showDropdownEmpty() {
  return <DropdownEmptyBar />
}

function showDropdownInactive() {
  return <DropdownInactiveBar />
}

function showDropdownActive() {
  return <DropdownActiveBar />
}

async function addTheFirstClause({ canvas, userEvent }: PlayStep) {
  const addPress = canvas.getByRole('button', { name: copy.addFilter })

  await userEvent.click(addPress)

  await waitFor(async function showTheFieldLabel() {
    const fieldLabel = canvas.getByText(copy.fieldStatus)

    await expect(fieldLabel).toBeVisible()
  })
}

export const Simple: Story = {}

export const TabsAndSearch: Story = {
  render: showTabsAndSearch,
}

export const TabsAndDate: Story = {
  render: showTabsAndDate,
}

export const DateFilters: Story = {
  render: showDateFilters,
}

export const Dropdowns: Story = {
  render: showDropdowns,
}

export const DropdownsAndDate: Story = {
  render: showDropdownsAndDate,
}

export const AdvancedInactive: Story = {
  render: showAdvancedInactive,
  play: addTheFirstClause,
}

export const AdvancedActive: Story = {
  render: showAdvancedActive,
}

export const DropdownEmpty: Story = {
  render: showDropdownEmpty,
}

export const DropdownInactive: Story = {
  render: showDropdownInactive,
}

export const DropdownActive: Story = {
  render: showDropdownActive,
}

const tabsWidth = 280
const triggerBorderWidth = 1

const looks = StyleSheet.create({
  stack: {
    alignItems: 'flex-start',
    gap: theme.dialogGap,
    width: '100%',
  },
  tabs: {
    width: tabsWidth,
  },
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.actionGap,
    minHeight: theme.controlHeight,
    paddingHorizontal: theme.buttonPaddingSmall,
    backgroundColor: theme.background,
    borderColor: theme.border,
    borderRadius: theme.radiusMedium,
    borderWidth: triggerBorderWidth,
  },
  triggerLabel: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '500',
  },
  note: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
})
