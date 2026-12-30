import { useEffect, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { TabBar, type TabBarTab } from 'touchmade/tab-bar'
import copy from '@/copy/tab-bar.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'
import { installThemeColors } from '@/docs/theme/page-style-sheet'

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

function TabBarExample() {
  const [activeName, setActiveName] = useState(copy.homeName)

  useEffect(installThemeColors, [])

  function handleChooseTab(nextName: string) {
    setActiveName(nextName)
  }

  const pageLabel = readPageLabel(activeName)

  return (
    <View style={styles.phone}>
      <Text style={styles.pageLabel}>{pageLabel}</Text>
      <TabBar
        value={activeName}
        entrance="none"
        onValueChange={handleChooseTab}
        tabs={TAB_BAR_TABS}
      />
    </View>
  )
}

function MovingCountExample() {
  const [unreadCount, setUnreadCount] = useState(8)

  function receiveOne() {
    setUnreadCount(unreadCount + 1)
  }

  function receiveMany() {
    setUnreadCount(unreadCount + 90)
  }

  function readAll() {
    setUnreadCount(0)
  }

  const tabs: readonly TabBarTab[] = [
    {
      count: unreadCount,
      hasDot: false,
      icon: 'mail',
      label: copy.inboxLabel,
      name: 'inbox',
    },
    {
      count: null,
      hasDot: false,
      icon: 'search',
      label: copy.searchLabel,
      name: copy.searchName,
    },
    {
      count: null,
      hasDot: true,
      icon: 'ellipsis',
      label: copy.moreLabel,
      name: copy.moreName,
    },
  ]

  return (
    <View style={styles.phone}>
      <View style={styles.buttons}>
        <Button
          entrance="none"
          label={copy.receiveLabel}
          onPress={receiveOne}
          size="sm"
          variant="outline"
        />
        <Button
          entrance="none"
          label={copy.receiveManyLabel}
          onPress={receiveMany}
          size="sm"
          variant="outline"
        />
        <Button
          entrance="none"
          label={copy.readLabel}
          onPress={readAll}
          size="sm"
          variant="outline"
        />
      </View>
      <TabBar entrance="none" tabs={tabs} />
    </View>
  )
}

export function TabBarExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.boardNote} title={copy.boardTitle}>
        <ExampleCase api={copy.boardApi} name={copy.boardName} span="full">
          <TabBarExample />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.movingNote} title={copy.movingTitle}>
        <ExampleCase api={copy.movingApi} name={copy.movingName} span="full">
          <MovingCountExample />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

const PHONE_MIN_HEIGHT = 220

const styles = StyleSheet.create({
  phone: {
    alignSelf: 'stretch',
    backgroundColor: design.secondary,
    borderColor: design.border,
    borderRadius: design.radiusLarge,
    borderWidth: 1,
    justifyContent: 'space-between',
    minHeight: PHONE_MIN_HEIGHT,
    overflow: 'hidden',
    width: '100%',
  },
  buttons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: design.actionGap,
    padding: design.dialogPadding,
  },
  pageLabel: {
    color: design.foreground,
    fontSize: design.titleSize,
    fontWeight: '600',
    padding: design.dialogPadding,
  },
})
