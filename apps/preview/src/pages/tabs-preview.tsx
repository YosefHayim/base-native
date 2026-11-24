import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from 'base-native/tabs'
import { theme } from 'base-native/theme'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/tabs.json'

const sampleWidth = 320

const looks = StyleSheet.create({
  stack: {
    alignItems: 'flex-start',
    gap: theme.dialogGap,
  },
  sample: {
    alignItems: 'flex-start',
    gap: theme.captionGap,
  },
  caption: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  tabs: {
    width: sampleWidth,
  },
  panelText: {
    color: theme.foreground,
    fontSize: theme.bodySize,
  },
})

interface TabCopy {
  tab: string
  label: string
  panel: string
}

const TAB_PANELS: readonly TabCopy[] = [
  {
    tab: copy.accountTab,
    label: copy.account,
    panel: copy.accountPanel,
  },
  {
    tab: copy.passwordTab,
    label: copy.password,
    panel: copy.passwordPanel,
  },
]

type TabsSampleVariant = 'default' | 'line'

interface TabsSampleProps {
  caption: string
  variant: TabsSampleVariant
}

const TABS_SAMPLES: readonly TabsSampleProps[] = [
  { caption: copy.defaultLook, variant: 'default' },
  { caption: copy.lineLook, variant: 'line' },
]

function showTrigger(tabCopy: TabCopy) {
  return (
    <TabsTrigger key={tabCopy.tab} value={tabCopy.tab}>
      {tabCopy.label}
    </TabsTrigger>
  )
}

function showPanel(tabCopy: TabCopy) {
  return (
    <TabsContent key={tabCopy.tab} value={tabCopy.tab}>
      <Text style={looks.panelText}>{tabCopy.panel}</Text>
    </TabsContent>
  )
}

export function TabsSample({ caption, variant }: TabsSampleProps) {
  const [selectedTab, setSelectedTab] = useState(copy.accountTab)

  function handleTabChange(nextTab: string) {
    setSelectedTab(nextTab)
  }

  return (
    <View style={looks.sample}>
      <Text style={looks.caption}>{caption}</Text>

      <Tabs
        style={looks.tabs}
        value={selectedTab}
        onValueChange={handleTabChange}
      >
        <TabsList variant={variant}>{TAB_PANELS.map(showTrigger)}</TabsList>

        {TAB_PANELS.map(showPanel)}
      </Tabs>
    </View>
  )
}

function showTabsSample(sample: TabsSampleProps) {
  return (
    <TabsSample
      key={sample.caption}
      caption={sample.caption}
      variant={sample.variant}
    />
  )
}

export function TabsPreview() {
  return <View style={looks.stack}>{TABS_SAMPLES.map(showTabsSample)}</View>
}
