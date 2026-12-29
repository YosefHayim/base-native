import { useState } from 'react'
import { ScrollView, StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { Tabs, TabsContent, TabsList, TabsTrigger } from 'touchmade/tabs'
import copy from '@/copy/tabs.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

const CAPTION_OFF = false

interface TabCopy {
  tab: string
  label: string
  panel: string
}

type TabsSampleVariant =
  'default' | 'line' | 'brand' | 'gray' | 'border' | 'minimal' | 'underline'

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

interface RecipePart {
  name: string
  label: string
  lines: readonly string[]
}

interface Mailbox extends RecipePart {
  count: number | null
  hasDot: boolean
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

      <SampleGroup note={copy.swipeNote} title={copy.swipeTitle}>
        <SampleCase api={copy.listsApi} name={copy.listsName} span="half">
          <SwipedMailboxes />
        </SampleCase>

        <SampleCase api={copy.heightApi} name={copy.heightName} span="half">
          <SwipedRecipe />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

export function SwipedMailboxes() {
  return (
    <Tabs
      defaultValue="inbox"
      entrance="none"
      style={looks.mailboxes}
      swipeable={true}
    >
      <TabsList style={looks.wideList}>
        {copy.mailboxes.map(showMailboxTrigger)}
      </TabsList>

      {copy.mailboxes.map(showMailbox)}
    </Tabs>
  )
}

function showMailboxTrigger(mailbox: Mailbox) {
  return (
    <TabsTrigger
      key={mailbox.name}
      count={mailbox.count}
      hasDot={mailbox.hasDot}
      value={mailbox.name}
    >
      {mailbox.label}
    </TabsTrigger>
  )
}

function showMailbox(mailbox: Mailbox) {
  return (
    <TabsContent key={mailbox.name} value={mailbox.name}>
      <ScrollView nestedScrollEnabled={true} style={looks.letters}>
        {mailbox.lines.map(showLine)}
      </ScrollView>
    </TabsContent>
  )
}

function SwipedRecipe() {
  return (
    <View style={looks.sample}>
      <Tabs
        defaultValue="method"
        entrance="none"
        style={looks.recipe}
        swipeable={true}
      >
        <TabsList variant="underline">
          {copy.showcaseParts.map(showPartTrigger)}
        </TabsList>

        {copy.showcaseParts.map(showPart)}
      </Tabs>

      <Text style={looks.caption}>{copy.showcaseSummary}</Text>
    </View>
  )
}

function showPartTrigger(part: RecipePart) {
  return (
    <TabsTrigger key={part.name} value={part.name}>
      {part.label}
    </TabsTrigger>
  )
}

function showPart(part: RecipePart) {
  return (
    <TabsContent key={part.name} value={part.name}>
      {part.lines.map(showLine)}
    </TabsContent>
  )
}

function showLine(line: string) {
  return (
    <Text key={line} numberOfLines={1} style={looks.line}>
      {line}
    </Text>
  )
}

const tabsWidth = 320

const looks = StyleSheet.create({
  sample: {
    width: '100%',
    alignItems: 'flex-start',
    gap: design.captionGap,
  },
  caption: {
    color: design.mutedForeground,
    fontSize: design.labelSize,
  },
  tabs: {
    width: tabsWidth,
  },
  panelWords: {
    color: design.foreground,
    fontSize: design.bodySize,
  },
  mailboxes: {
    width: '100%',
    height: 260,
  },
  wideList: {
    alignSelf: 'stretch',
  },
  letters: {
    flex: 1,
  },
  recipe: {
    width: '100%',
  },
  line: {
    color: design.foreground,
    fontSize: 15,
    lineHeight: 22,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: design.border,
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
    api: copy.borderApi,
    caption: copy.borderHorizontal,
    orientation: HORIZONTAL_TABS,
    variant: 'border',
  },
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
  {
    api: copy.columnApi,
    caption: copy.columnName,
    orientation: 'vertical',
    variant: 'default',
  },
]
