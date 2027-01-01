import { useState } from 'react'
import { ScrollView, StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { Tabs, TabsContent, TabsList, TabsTrigger } from 'touchmade/tabs'
import copy from '@/copy/tabs.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

const CAPTION_OFF = false

interface TabCopy {
  tab: string
  label: string
  panel: string
}

type TabsExampleVariant =
  'default' | 'line' | 'brand' | 'gray' | 'border' | 'minimal' | 'underline'

type TabsExampleOrientation = 'horizontal' | 'vertical'

const HORIZONTAL_TABS: TabsExampleOrientation = 'horizontal'

interface TabsExampleProps {
  caption: string
  orientation: TabsExampleOrientation
  variant: TabsExampleVariant
  isCaptionShown?: boolean
}

interface TabsGalleryExample {
  api: string
  caption: string
  orientation: TabsExampleOrientation
  variant: TabsExampleVariant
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

interface ExampleCaptionProps {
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
      <Text style={styles.panelWords}>{tabCopy.panel}</Text>
    </TabsContent>
  )
}

function ExampleCaption({ caption, isCaptionShown }: ExampleCaptionProps) {
  const isCaptionHidden = isCaptionShown == CAPTION_OFF

  if (isCaptionHidden) {
    return null
  }

  return <Text style={styles.caption}>{caption}</Text>
}

export function TabsExample({
  caption,
  orientation,
  variant,
  isCaptionShown = true,
}: TabsExampleProps) {
  const [selectedTab, setSelectedTab] = useState(copy.accountTab)

  function handleTabChange(nextTab: string) {
    setSelectedTab(nextTab)
  }

  return (
    <View style={styles.sample}>
      <ExampleCaption caption={caption} isCaptionShown={isCaptionShown} />

      <Tabs
        entrance="none"
        orientation={orientation}
        style={styles.tabs}
        value={selectedTab}
        onValueChange={handleTabChange}
      >
        <TabsList variant={variant}>{TAB_PANELS.map(showTrigger)}</TabsList>

        {TAB_PANELS.map(showPanel)}
      </Tabs>
    </View>
  )
}

function showTabsExample(example: TabsGalleryExample) {
  return (
    <ExampleCase
      key={example.variant}
      api={example.api}
      name={example.caption}
      span="half"
    >
      <TabsExample
        caption={example.caption}
        isCaptionShown={CAPTION_OFF}
        orientation={example.orientation}
        variant={example.variant}
      />
    </ExampleCase>
  )
}

export function TabsExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.looksNote} title={copy.looksTitle}>
        {GALLERY_EXAMPLES.map(showTabsExample)}
      </ExampleGroup>

      <ExampleGroup note={copy.swipeNote} title={copy.swipeTitle}>
        <ExampleCase api={copy.listsApi} name={copy.listsName} span="half">
          <SwipedMailboxes />
        </ExampleCase>

        <ExampleCase api={copy.heightApi} name={copy.heightName} span="half">
          <SwipedRecipe />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

export function SwipedMailboxes() {
  return (
    <Tabs
      defaultValue="inbox"
      entrance="none"
      style={styles.mailboxes}
      swipeable={true}
    >
      <TabsList style={styles.wideList}>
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
      <ScrollView nestedScrollEnabled={true} style={styles.letters}>
        {mailbox.lines.map(showLine)}
      </ScrollView>
    </TabsContent>
  )
}

function SwipedRecipe() {
  return (
    <View style={styles.sample}>
      <Tabs
        defaultValue="method"
        entrance="none"
        style={styles.recipe}
        swipeable={true}
      >
        <TabsList variant="underline">
          {copy.showcaseParts.map(showPartTrigger)}
        </TabsList>

        {copy.showcaseParts.map(showPart)}
      </Tabs>

      <Text style={styles.caption}>{copy.showcaseSummary}</Text>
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
    <Text key={line} numberOfLines={1} style={styles.line}>
      {line}
    </Text>
  )
}

const tabsWidth = 320

const styles = StyleSheet.create({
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

const GALLERY_EXAMPLES: readonly TabsGalleryExample[] = [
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
