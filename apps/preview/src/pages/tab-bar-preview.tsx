import { TabBar, type TabBarTab } from 'base-native/tab-bar'
import { theme } from 'base-native/theme'
import { useEffect, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import copy from '@/copy/tab-bar.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'
import { installThemeColors } from '@/docs/theme-document'

installThemeColors()

const ALERT_COUNT = Number(copy.alertCount)

const TAB_BAR_TABS: readonly TabBarTab[] = [
  {
    count: null,
    hasDot: false,
    icon: 'menu',
    label: copy.homeLabel,
    name: copy.homeName,
  },
  {
    count: null,
    hasDot: false,
    icon: 'search',
    label: copy.searchLabel,
    name: copy.searchName,
  },
  {
    count: ALERT_COUNT,
    hasDot: false,
    icon: 'warning',
    label: copy.alertsLabel,
    name: copy.alertsName,
  },
  {
    count: null,
    hasDot: true,
    icon: 'ellipsis',
    label: copy.moreLabel,
    name: copy.moreName,
  },
]

function readPageLabel(activeName: string): string {
  switch (activeName) {
    case copy.homeName:
      return copy.homeLabel

    case copy.searchName:
      return copy.searchLabel

    case copy.alertsName:
      return copy.alertsLabel

    case copy.moreName:
      return copy.moreLabel

    default:
      return copy.homeLabel
  }
}

function TabBarSample() {
  const [activeName, setActiveName] = useState(copy.homeName)

  useEffect(installThemeColors, [])

  function handleChooseTab(nextName: string) {
    setActiveName(nextName)
  }

  const pageLabel = readPageLabel(activeName)

  return (
    <View style={looks.phone}>
      <Text style={looks.pageLabel}>{pageLabel}</Text>
      <TabBar
        activeName={activeName}
        entrance="none"
        onActiveNameChange={handleChooseTab}
        tabs={TAB_BAR_TABS}
      />
    </View>
  )
}

export function TabBarPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.boardNote} title={copy.boardTitle}>
        <SampleCase api={copy.boardApi} name={copy.boardName} span="full">
          <TabBarSample />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

const PHONE_MIN_HEIGHT = 220

const looks = StyleSheet.create({
  phone: {
    alignSelf: 'stretch',
    backgroundColor: theme.secondary,
    borderColor: theme.border,
    borderRadius: theme.radiusLarge,
    borderWidth: 1,
    justifyContent: 'space-between',
    minHeight: PHONE_MIN_HEIGHT,
    overflow: 'hidden',
    width: '100%',
  },
  pageLabel: {
    color: theme.foreground,
    fontSize: theme.titleSize,
    fontWeight: '600',
    padding: theme.dialogPadding,
  },
})
