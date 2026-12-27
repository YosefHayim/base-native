import { type ReactNode, useState } from 'react'
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'
import { Button, type ButtonVariant } from './button'
import type { Design } from './design'
import { prepareLooks, useLooks } from './design-provider'
import { Entrance, type EntrancePreset } from './entrance'
import { Tabs, TabsList, TabsTrigger } from './tabs'
import { Text } from './text'
import { TextField } from './text-field'

export type SectionHeaderLayout =
  | 'buttons'
  | 'search'
  | 'buttonGroup'
  | 'buttonsTabs'
  | 'searchTabs'
  | 'buttonGroupTabs'
  | 'label'

export interface SectionHeaderAction {
  id: string
  label: string
  onPress?: () => void
  variant: ButtonVariant
}

export interface SectionHeaderSearch {
  label: string
  placeholder: string
}

export interface SectionHeaderTab {
  id: string
  label: string
}

interface SectionHeaderProps {
  actions: readonly SectionHeaderAction[]
  layout: SectionHeaderLayout
  requiredMark: string | null
  search: SectionHeaderSearch | null
  style?: StyleProp<ViewStyle>
  description: string
  tabs: readonly SectionHeaderTab[] | null
  title: string
  entrance?: EntrancePreset
}

interface HeaderActions {
  actions: readonly SectionHeaderAction[]
  layout: SectionHeaderLayout
  rememberTypedSearch: (typedText: string) => void
  search: SectionHeaderSearch | null
  typedSearch: string
}

function showActionButton(action: SectionHeaderAction) {
  const onPress = action.onPress

  const isMissingPress = onPress == null

  if (isMissingPress) {
    return (
      <Button
        key={action.id}
        label={action.label}
        size="sm"
        variant={action.variant}
      />
    )
  }

  return (
    <Button
      key={action.id}
      label={action.label}
      onPress={onPress}
      size="sm"
      variant={action.variant}
    />
  )
}

function showSearchField(headerActions: HeaderActions, looks: Looks) {
  const search = headerActions.search
  const isSearchMissing = search == null

  if (isSearchMissing) {
    throw new Error('A search section header needs a search field')
  }

  return (
    <View style={looks.search}>
      <TextField
        label={search.label}
        onChangeText={headerActions.rememberTypedSearch}
        placeholder={search.placeholder}
        value={headerActions.typedSearch}
      />
    </View>
  )
}

function showTab(tab: SectionHeaderTab) {
  return (
    <TabsTrigger key={tab.id} value={tab.id}>
      {tab.label}
    </TabsTrigger>
  )
}

function showTabRow(tabs: readonly SectionHeaderTab[]) {
  const firstTab = tabs[0]

  const isFirstTabMissing = firstTab == null

  if (isFirstTabMissing) {
    throw new Error('A tabbed section header needs a tab')
  }

  return (
    <Tabs defaultValue={firstTab.id}>
      <TabsList variant="line">{tabs.map(showTab)}</TabsList>
    </Tabs>
  )
}

function showRequiredMark(
  layout: SectionHeaderLayout,
  requiredMark: string | null,
  looks: Looks,
) {
  const isLabel = isLabelLayout(layout)

  const isNotLabel = isLabel == false

  if (isNotLabel) {
    return null
  }

  const isMarkMissing = requiredMark == null

  if (isMarkMissing) {
    throw new Error('A label section header needs a required mark')
  }

  return <Text style={looks.requiredMark}>{requiredMark}</Text>
}

export function SectionHeader({
  actions,
  layout,
  requiredMark,
  search,
  style,
  description,
  tabs,
  title,
  entrance,
}: SectionHeaderProps) {
  const looks = useLooks(describeLooks)
  const [typedSearch, setTypedSearch] = useState('')

  function rememberTypedSearch(typedText: string) {
    setTypedSearch(typedText)
  }

  const titleLook = pickTitleLook(layout, looks)
  const shownMark = showRequiredMark(layout, requiredMark, looks)
  const shownActions = showActions(
    {
      actions,
      layout,
      rememberTypedSearch,
      search,
      typedSearch,
    },
    looks,
  )
  const tabRow = readTabRow(layout, tabs)

  return (
    <Entrance preset={entrance} style={looks.fill}>
      <View style={[looks.header, style]}>
        <View style={looks.group}>
          <View style={looks.copyBlock}>
            <View style={looks.titleRow}>
              <Text accessibilityRole="header" style={titleLook}>
                {title}
              </Text>
              {shownMark}
            </View>

            <Text style={looks.supporting}>{description}</Text>
          </View>

          <View style={looks.actions}>{shownActions}</View>
        </View>

        {tabRow}
      </View>
    </Entrance>
  )
}

const copyFlex = 1
// With less room than this, the actions wrap below instead of squeezing text.
const copyComfortWidth = 240
const headerRuleWidth = 1
const searchFieldWidth = 220

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    fill: {
      width: '100%',
    },
    header: {
      alignSelf: 'stretch',
      width: '100%',
      gap: design.dialogGap,
      paddingBottom: design.dialogGap,
      borderBottomWidth: headerRuleWidth,
      borderBottomColor: design.border,
    },
    group: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: design.dialogGap,
    },
    copyBlock: {
      flexGrow: copyFlex,
      flexShrink: copyFlex,
      flexBasis: copyComfortWidth,
      gap: design.captionGap,
    },
    titleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.captionGap,
    },
    title: {
      color: design.foreground,
      fontSize: design.titleSize,
      fontWeight: '600',
    },
    titleCompact: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '600',
    },
    requiredMark: {
      color: design.destructive,
      fontSize: design.labelSize,
      fontWeight: '600',
    },
    supporting: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
    // On a phone a row wraps only when a second child may shrink as well.
    actions: {
      flexShrink: copyFlex,
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: design.actionGap,
    },
    search: {
      width: searchFieldWidth,
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

function isSearchLayout(layout: SectionHeaderLayout): boolean {
  switch (layout) {
    case 'search':
    case 'searchTabs':
      return true

    case 'buttons':
    case 'buttonGroup':
    case 'buttonsTabs':
    case 'buttonGroupTabs':
    case 'label':
      return false
  }
}

function isTabbedLayout(layout: SectionHeaderLayout): boolean {
  switch (layout) {
    case 'buttonsTabs':
    case 'searchTabs':
    case 'buttonGroupTabs':
      return true

    case 'buttons':
    case 'search':
    case 'buttonGroup':
    case 'label':
      return false
  }
}

function isLabelLayout(layout: SectionHeaderLayout): boolean {
  switch (layout) {
    case 'label':
      return true

    case 'buttons':
    case 'search':
    case 'buttonGroup':
    case 'buttonsTabs':
    case 'searchTabs':
    case 'buttonGroupTabs':
      return false
  }
}

function pickTitleLook(layout: SectionHeaderLayout, looks: Looks) {
  switch (layout) {
    case 'label':
      return looks.titleCompact

    case 'buttons':
    case 'search':
    case 'buttonGroup':
    case 'buttonsTabs':
    case 'searchTabs':
    case 'buttonGroupTabs':
      return looks.title
  }
}

function showActions(headerActions: HeaderActions, looks: Looks): ReactNode {
  const isSearch = isSearchLayout(headerActions.layout)

  if (isSearch) {
    return showSearchField(headerActions, looks)
  }

  return headerActions.actions.map(showActionButton)
}

function readTabRow(
  layout: SectionHeaderLayout,
  tabs: readonly SectionHeaderTab[] | null,
) {
  const hasTabRow = isTabbedLayout(layout)

  const isThereNoTabRow = hasTabRow == false

  if (isThereNoTabRow) {
    return null
  }

  const isTabRowMissing = tabs == null

  if (isTabRowMissing) {
    throw new Error('A tabbed section header needs a tab row')
  }

  return showTabRow(tabs)
}

prepareLooks(describeLooks)
