import { Tabs, TabsContent, TabsList, TabsTrigger } from 'base-native/tabs'
import { theme } from 'base-native/theme'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import copy from '@/copy/tabs.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

const CAPTION_OFF = false

interface TabCopy {
  tab: string
  label: string
  panel: string
}

type TabsSampleVariant =
  | 'default'
  | 'line'
  | 'brand'
  | 'gray'
  | 'border'
  | 'minimal'
  | 'underline'

type TabsSampleOrientation = 'horizontal' | 'vertical'

const HORIZONTAL_TABS: TabsSampleOrientation = 'horizontal'

interface TabsSampleProps {
  caption: string
  orientation: TabsSampleOrientation
  variant: TabsSampleVariant
  isCaptionShown?: boolean
}

interface TabsGallerySample {
  api: string
  caption: string
  orientation: TabsSampleOrientation
  variant: TabsSampleVariant
}

interface SampleCaptionProps {
  caption: string
  isCaptionShown: boolean
}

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
      <Text style={looks.panelWords}>{tabCopy.panel}</Text>
    </TabsContent>
  )
}

function SampleCaption({ caption, isCaptionShown }: SampleCaptionProps) {
  const isCaptionHidden = isCaptionShown == CAPTION_OFF

  if (isCaptionHidden) {
    return null
  }

  return <Text style={looks.caption}>{caption}</Text>
}

export function TabsSample({
  caption,
  orientation,
  variant,
  isCaptionShown = true,
}: TabsSampleProps) {
  const [selectedTab, setSelectedTab] = useState(copy.accountTab)

  function handleTabChange(nextTab: string) {
    setSelectedTab(nextTab)
  }

  return (
    <View style={looks.sample}>
      <SampleCaption caption={caption} isCaptionShown={isCaptionShown} />

      <Tabs
        entrance="none"
        orientation={orientation}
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

function showTabsSample(sample: TabsGallerySample) {
  return (
    <SampleCase
      key={sample.variant}
      api={sample.api}
      name={sample.caption}
      span="half"
    >
      <TabsSample
        caption={sample.caption}
        isCaptionShown={CAPTION_OFF}
        orientation={sample.orientation}
        variant={sample.variant}
      />
    </SampleCase>
  )
}

export function TabsPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.looksNote} title={copy.looksTitle}>
        {GALLERY_SAMPLES.map(showTabsSample)}
      </SampleGroup>
    </SampleBoard>
  )
}

const tabsWidth = 320

const looks = StyleSheet.create({
  sample: {
    width: '100%',
    alignItems: 'flex-start',
    gap: theme.captionGap,
  },
  caption: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  tabs: {
    width: tabsWidth,
  },
  panelWords: {
    color: theme.foreground,
    fontSize: theme.bodySize,
  },
})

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

const GALLERY_SAMPLES: readonly TabsGallerySample[] = [
  {
    api: copy.brandApi,
    caption: copy.brandHorizontal,
    orientation: HORIZONTAL_TABS,
    variant: 'brand',
  },
  {
    api: copy.underlineApi,
    caption: copy.underlineLook,
    orientation: HORIZONTAL_TABS,
    variant: 'underline',
  },
]
