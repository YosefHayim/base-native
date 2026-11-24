import { createContext, type ReactNode, useContext, useState } from 'react'
import {
  Pressable,
  type StyleProp,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native'

import { theme } from './theme'

export function isTriggerSelected(
  selectedTab: string,
  triggerTab: string,
): boolean {
  const isSameTab = selectedTab == triggerTab

  return isSameTab
}

const LINE_BAR_THICKNESS = 2
const listInset = 3
const lineListGap = 4

type TabsOrientation = 'horizontal' | 'vertical'
type TabsListVariant = 'default' | 'line'

interface TabsShared {
  selectedTab: string | null
  selectTab: (nextTab: string) => void
  orientation: TabsOrientation
}

interface TabsListFields {
  variant: TabsListVariant
}

const TabsSelection = createContext<TabsShared | null>(null)
const TabsListSelection = createContext<TabsListFields | null>(null)

const looks = StyleSheet.create({
  tabsColumn: {
    flexDirection: 'column',
    gap: theme.actionGap,
  },
  tabsRow: {
    flexDirection: 'row',
    gap: theme.actionGap,
  },
  list: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    padding: listInset,
  },
  listRow: {
    flexDirection: 'row',
  },
  listColumn: {
    alignItems: 'stretch',
    flexDirection: 'column',
  },
  listDefault: {
    backgroundColor: theme.secondary,
    borderRadius: theme.radiusLarge,
  },
  listLine: {
    backgroundColor: theme.transparent,
    gap: lineListGap,
  },
  trigger: {
    alignItems: 'center',
    borderRadius: theme.radiusMedium,
    paddingHorizontal: theme.buttonPaddingExtraSmall,
    paddingVertical: theme.captionGap,
    position: 'relative',
  },
  triggerHorizontal: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  triggerVertical: {
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  triggerSelected: {
    backgroundColor: theme.background,
  },
  triggerClear: {
    backgroundColor: theme.transparent,
  },
  disabled: {
    opacity: theme.disabledOpacity,
  },
  label: {
    fontSize: theme.labelSize,
    fontWeight: '500',
  },
  labelSelected: {
    color: theme.foreground,
  },
  labelIdle: {
    color: theme.mutedForeground,
  },
  barBottom: {
    backgroundColor: theme.foreground,
    bottom: 0,
    end: 0,
    height: LINE_BAR_THICKNESS,
    position: 'absolute',
    start: 0,
  },
  barEnd: {
    backgroundColor: theme.foreground,
    bottom: 0,
    end: 0,
    position: 'absolute',
    top: 0,
    width: LINE_BAR_THICKNESS,
  },
  panel: {
    flexGrow: 1,
  },
})

function readStartingTab(defaultValue: string | undefined): string | null {
  const isDefaultMissing = defaultValue == null

  if (isDefaultMissing) {
    return null
  }

  return defaultValue
}

function readSelectedTab(
  passedTab: string | undefined,
  keptTab: string | null,
): string | null {
  const isControlled = passedTab != null

  if (isControlled) {
    return passedTab
  }

  return keptTab
}

function readIsTriggerSelected(
  selectedTab: string | null,
  triggerTab: string,
): boolean {
  const isThereNoSelectedTab = selectedTab == null

  if (isThereNoSelectedTab) {
    return false
  }

  return isTriggerSelected(selectedTab, triggerTab)
}

function pickTabsDirection(orientation: TabsOrientation): ViewStyle {
  switch (orientation) {
    case 'horizontal':
      return looks.tabsColumn

    case 'vertical':
      return looks.tabsRow
  }
}

function pickListDirection(orientation: TabsOrientation): ViewStyle {
  switch (orientation) {
    case 'horizontal':
      return looks.listRow

    case 'vertical':
      return looks.listColumn
  }
}

function pickListChrome(variant: TabsListVariant): ViewStyle {
  switch (variant) {
    case 'default':
      return looks.listDefault

    case 'line':
      return looks.listLine
  }
}

function pickTriggerAxis(orientation: TabsOrientation): ViewStyle {
  switch (orientation) {
    case 'horizontal':
      return looks.triggerHorizontal

    case 'vertical':
      return looks.triggerVertical
  }
}

function pickDefaultTriggerPlate(isSelected: boolean): ViewStyle {
  const isChosen = isSelected

  if (isChosen) {
    return looks.triggerSelected
  }

  return looks.triggerClear
}

function pickTriggerPlate(
  variant: TabsListVariant,
  isSelected: boolean,
): ViewStyle {
  switch (variant) {
    case 'line':
      return looks.triggerClear

    case 'default':
      return pickDefaultTriggerPlate(isSelected)
  }
}

function pickTriggerLabel(isSelected: boolean) {
  const isChosen = isSelected

  if (isChosen) {
    return [looks.label, looks.labelSelected]
  }

  return [looks.label, looks.labelIdle]
}

function pickLineBar(orientation: TabsOrientation): ViewStyle {
  switch (orientation) {
    case 'horizontal':
      return looks.barBottom

    case 'vertical':
      return looks.barEnd
  }
}

function useTabsShared(): TabsShared {
  const shared = useContext(TabsSelection)

  const isMissingShared = shared == null

  if (isMissingShared) {
    throw new Error('Tabs parts must sit inside Tabs')
  }

  return shared
}

function useTabsListVariant(): TabsListVariant {
  const listFields = useContext(TabsListSelection)

  const isMissingList = listFields == null

  if (isMissingList) {
    throw new Error('TabsTrigger must sit inside TabsList')
  }

  return listFields.variant
}

interface LineBarProps {
  variant: TabsListVariant
  orientation: TabsOrientation
  isSelected: boolean
}

function LineBar({ variant, orientation, isSelected }: LineBarProps) {
  const isLine = variant == 'line'

  if (isLine == false) {
    return null
  }

  const isBarShown = isSelected

  if (isBarShown == false) {
    return null
  }

  const barLook = pickLineBar(orientation)

  return <View style={barLook} />
}

interface TriggerLabelProps {
  children: ReactNode
  isSelected: boolean
}

function TriggerLabel({ children, isSelected }: TriggerLabelProps): ReactNode {
  const isStringLabel = typeof children == 'string'

  if (isStringLabel == false) {
    return children
  }

  const labelLook = pickTriggerLabel(isSelected)

  return <Text style={labelLook}>{children}</Text>
}

interface TabsProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
  value?: string
  defaultValue?: string
  onValueChange?: (selected: string) => void
  orientation?: TabsOrientation
}

export function Tabs({
  children,
  style,
  value: passedTab,
  defaultValue,
  onValueChange,
  orientation = 'horizontal',
}: TabsProps) {
  const startingTab = readStartingTab(defaultValue)
  const [keptTab, setKeptTab] = useState(startingTab)

  function selectTab(nextTab: string) {
    const isKeptHere = passedTab == null

    if (isKeptHere) {
      setKeptTab(nextTab)
    }

    const isMissingChange = onValueChange == null

    if (isMissingChange) {
      return
    }

    onValueChange(nextTab)
  }

  const selectedTab = readSelectedTab(passedTab, keptTab)
  const direction = pickTabsDirection(orientation)
  const extraLook = style ?? null
  const tabsLook = [direction, extraLook]

  const shared: TabsShared = {
    orientation,
    selectTab,
    selectedTab,
  }

  return (
    <TabsSelection.Provider value={shared}>
      <View style={tabsLook}>{children}</View>
    </TabsSelection.Provider>
  )
}

interface TabsListProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
  variant?: TabsListVariant
}

export function TabsList({
  children,
  style,
  variant = 'default',
}: TabsListProps) {
  const shared = useTabsShared()
  const direction = pickListDirection(shared.orientation)
  const chrome = pickListChrome(variant)
  const extraLook = style ?? null
  const listLook = [looks.list, direction, chrome, extraLook]

  const listFields: TabsListFields = {
    variant,
  }

  return (
    <TabsListSelection.Provider value={listFields}>
      <View accessibilityRole="tablist" style={listLook}>
        {children}
      </View>
    </TabsListSelection.Provider>
  )
}

interface TabsTriggerProps {
  value: string
  children: ReactNode
  style?: StyleProp<ViewStyle>
  disabled?: boolean
}

export function TabsTrigger({
  value: triggerTab,
  children,
  style,
  disabled,
}: TabsTriggerProps) {
  const shared = useTabsShared()
  const variant = useTabsListVariant()
  const isDisabled = disabled == true

  const isSelected = readIsTriggerSelected(shared.selectedTab, triggerTab)
  const plate = pickTriggerPlate(variant, isSelected)
  const axis = pickTriggerAxis(shared.orientation)
  const extraLook = style ?? null

  function handleTriggerPress() {
    const isPressBlocked = isDisabled

    if (isPressBlocked) {
      return
    }

    shared.selectTab(triggerTab)
  }

  function pickPressableLook(): StyleProp<ViewStyle> {
    const isPressBlocked = isDisabled

    if (isPressBlocked) {
      return [looks.trigger, plate, axis, looks.disabled, extraLook]
    }

    return [looks.trigger, plate, axis, extraLook]
  }

  const triggerLook = pickPressableLook()

  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityState={{ disabled: isDisabled, selected: isSelected }}
      disabled={isDisabled}
      style={triggerLook}
      onPress={handleTriggerPress}
    >
      <TriggerLabel isSelected={isSelected}>{children}</TriggerLabel>

      <LineBar
        isSelected={isSelected}
        orientation={shared.orientation}
        variant={variant}
      />
    </Pressable>
  )
}

interface TabsContentProps {
  value: string
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function TabsContent({
  value: panelTab,
  children,
  style,
}: TabsContentProps) {
  const shared = useTabsShared()
  const isPanelSelected = readIsTriggerSelected(shared.selectedTab, panelTab)

  if (isPanelSelected == false) {
    return null
  }

  const extraLook = style ?? null
  const panelLook = [looks.panel, extraLook]

  return <View style={panelLook}>{children}</View>
}
