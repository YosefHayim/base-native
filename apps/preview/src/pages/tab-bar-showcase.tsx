import { Button } from 'base-native/button'
import { CrossFade } from 'base-native/cross-fade'
import { design } from 'base-native/design'
import { TabBar, type TabBarTab } from 'base-native/tab-bar'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/tab-bar.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

interface PlantScreenProps {
  isWatered: boolean
  onToggleWatered: () => void
}

interface ListScreenProps {
  lines: readonly string[]
}

export function TabBarShowcase() {
  const [activeName, setActiveName] = useState('today')
  const [isWatered, setIsWatered] = useState(false)

  function toggleWatered() {
    setIsWatered(isWatered == false)
  }

  function showScreen() {
    if (activeName == 'today') {
      return (
        <TodayScreen isWatered={isWatered} onToggleWatered={toggleWatered} />
      )
    }

    if (activeName == 'plants') {
      return <ListScreen lines={copy.showcasePlants} />
    }

    if (activeName == 'find') {
      return <ListScreen lines={copy.showcaseFinds} />
    }

    return <ListScreen lines={copy.showcaseMore} />
  }

  const tabs: readonly TabBarTab[] = [
    {
      count: countTasksLeft(isWatered),
      hasDot: false,
      icon: 'check',
      label: copy.showcaseTodayTab,
      name: 'today',
    },
    {
      count: null,
      hasDot: false,
      icon: 'grip',
      label: copy.showcasePlantsTab,
      name: 'plants',
    },
    {
      count: null,
      hasDot: false,
      icon: 'search',
      label: copy.showcaseFindTab,
      name: 'find',
    },
    {
      count: null,
      hasDot: true,
      icon: 'ellipsis',
      label: copy.showcaseMoreTab,
      name: 'more',
    },
  ]

  return (
    <ShowcaseSheet>
      <CrossFade name={activeName}>
        <View style={looks.screen}>{showScreen()}</View>
      </CrossFade>

      <View style={looks.barClip}>
        <View style={looks.bar}>
          <TabBar
            value={activeName}
            entrance="none"
            onValueChange={setActiveName}
            tabs={tabs}
          />
        </View>
      </View>
    </ShowcaseSheet>
  )
}

function countTasksLeft(isWatered: boolean) {
  if (isWatered) {
    return 0
  }

  return 1
}

function TodayScreen({ isWatered, onToggleWatered }: PlantScreenProps) {
  let label = copy.showcaseWater
  let line = copy.showcaseDue

  if (isWatered) {
    label = copy.showcaseUndo
    line = copy.showcaseDone
  }

  return (
    <>
      <Text style={looks.title}>{copy.showcasePlant}</Text>
      <CrossFade name={line}>
        <Text style={looks.line}>{line}</Text>
      </CrossFade>
      <Button
        entrance="none"
        label={label}
        onPress={onToggleWatered}
        variant="outline"
      />
    </>
  )
}

function ListScreen({ lines }: ListScreenProps) {
  return lines.map(showRow)
}

function showRow(row: string) {
  return (
    <Text key={row} style={looks.row}>
      {row}
    </Text>
  )
}

const looks = StyleSheet.create({
  screen: {
    minHeight: 132,
    gap: 8,
  },
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 14,
    marginBottom: 8,
  },
  row: {
    color: design.foreground,
    fontSize: 15,
    paddingVertical: 6,
  },
  // Reaches the sheet's edges and keeps the bar inside its rounded corners.
  barClip: {
    marginBottom: -24,
    marginHorizontal: -24,
    overflow: 'hidden',
    borderBottomLeftRadius: 23,
    borderBottomRightRadius: 23,
    borderTopWidth: 1,
    borderTopColor: design.border,
  },
  // Slides the bar's own line out of view; the clip draws it full width.
  // 12 px of side room puts the first tab's pill on the sheet's 24 px line.
  bar: {
    marginTop: -1,
    paddingHorizontal: 12,
  },
})
