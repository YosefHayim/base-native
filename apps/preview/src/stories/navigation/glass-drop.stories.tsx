import type { Meta, StoryObj } from '@storybook/react-native'
import { StyleSheet, View } from 'react-native'
import { expect, waitFor } from 'storybook/test'
import { DesignProvider, useDesign } from 'touchmade/design-provider'
import { DirectionProvider } from 'touchmade/direction'
import { GlassDrop } from 'touchmade/glass-drop'
import { TabBar, type TabBarTab } from 'touchmade/tab-bar'
import { Tabs, TabsList, TabsTrigger } from 'touchmade/tabs'

const HOME: TabBarTab = {
  name: 'home',
  label: 'Home',
  icon: 'home',
  count: null,
  hasDot: false,
}
const SEARCH: TabBarTab = { ...HOME, name: 'search', label: 'Search' }
const INBOX: TabBarTab = { ...HOME, name: 'inbox', label: 'Inbox', count: 8 }
const TABS = [HOME, { ...SEARCH, icon: 'search' as const }, INBOX]

const WORDS = {
  list: 'List',
  map: 'Map',
  day: 'Day',
  week: 'Week',
  month: 'Month',
}

function DropPage() {
  const design = useDesign()

  return (
    <View style={[styles.page, { backgroundColor: design.background }]}>
      <TabBar tabs={TABS} drop={GlassDrop} />
      <Tabs defaultValue="list">
        <TabsList drop={GlassDrop} variant="brand">
          <TabsTrigger value="list">{WORDS.list}</TabsTrigger>
          <TabsTrigger value="map">{WORDS.map}</TabsTrigger>
        </TabsList>
      </Tabs>
      <Tabs defaultValue="day">
        <TabsList drop={GlassDrop}>
          <TabsTrigger value="day">{WORDS.day}</TabsTrigger>
          <TabsTrigger value="week">{WORDS.week}</TabsTrigger>
          <TabsTrigger value="month" disabled>
            {WORDS.month}
          </TabsTrigger>
        </TabsList>
      </Tabs>
    </View>
  )
}

const meta = {
  title: 'Glass drop',
  component: DropPage,
} satisfies Meta<typeof DropPage>

export default meta

type Story = StoryObj<typeof meta>
type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function chooseUnderTheDrop({ canvas, userEvent }: PlayStep) {
  // Three in the bar, two and three in the rows. The copies are not tabs.
  await expect(canvas.getAllByRole('tab')).toHaveLength(8)

  const search = canvas.getByRole('tab', { name: 'Search' })
  const week = canvas.getByRole('tab', { name: 'Week' })

  // Each word of the bar is drawn twice: once to press and once in the drop.
  await waitFor(async function dropIsDrawn() {
    await expect(canvas.getAllByText('Home')).toHaveLength(2)
  })

  await userEvent.click(search)
  await userEvent.click(week)

  await waitFor(async function bothAreChosen() {
    await expect(search).toHaveAttribute('aria-selected', 'true')
    await expect(week).toHaveAttribute('aria-selected', 'true')
  })
}

export const CopiesAreNeverRead: Story = {
  play: chooseUnderTheDrop,
}

function showRightToLeft() {
  return (
    <DirectionProvider direction="rtl">
      <DropPage />
    </DirectionProvider>
  )
}

export const RightToLeft: Story = {
  render: showRightToLeft,
}

function showInTheDark() {
  return (
    <DesignProvider colorMode="dark">
      <DropPage />
    </DesignProvider>
  )
}

export const Dark: Story = {
  render: showInTheDark,
}

const styles = StyleSheet.create({
  page: { gap: 24, paddingVertical: 24 },
})
