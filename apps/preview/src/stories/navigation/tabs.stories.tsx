import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { Pressable, Text, View } from 'react-native'
import { expect, waitFor } from 'storybook/test'
import { DirectionProvider } from 'touchmade/direction'
import { ArrowUpIcon } from 'touchmade/icons/arrow-up'
import { Tabs, TabsList, TabsTrigger } from 'touchmade/tabs'

import copy from '@/copy/tabs.json'
import {
  SwipedMailboxes,
  TabsExample,
} from '@/examples/navigation/tabs-examples'
import { waitForFirstLayout } from '@/stories/steps/wait'

const meta = {
  title: 'Tabs',
  component: TabsExample,
  args: {
    caption: copy.defaultLook,
    orientation: 'horizontal',
    variant: 'default',
  },
} satisfies Meta<typeof TabsExample>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function showThePasswordPanel({ canvas, userEvent }: PlayStep) {
  const passwordTab = canvas.getByRole('tab', { name: copy.password })

  await userEvent.click(passwordTab)

  await expect(canvas.getByText(copy.passwordPanel)).toBeVisible()
}

function showMailboxes() {
  return <SwipedMailboxes />
}

function scrollSideways(words: HTMLElement, pages: number) {
  let scrollingPages = words.parentElement

  while (scrollingPages != null) {
    if (getComputedStyle(scrollingPages).overflowX == 'auto') {
      const isWiderInside =
        scrollingPages.scrollWidth > scrollingPages.clientWidth

      if (isWiderInside) {
        scrollingPages.scrollLeft = scrollingPages.clientWidth * pages
        return
      }
    }

    scrollingPages = scrollingPages.parentElement
  }

  throw new Error('The pages do not scroll sideways')
}

async function swipeToTheNews({ canvas, userEvent }: PlayStep) {
  await canvas.findByText('Radio: Your week in music')

  await waitForFirstLayout()
  scrollSideways(canvas.getByText('Dentist: Thursday at 9:20'), 1)

  await waitFor(async function selectsTheNews() {
    await expect(
      canvas.getByRole('tab', { name: 'News, new' }),
    ).toHaveAttribute('aria-selected', 'true')
  })

  await userEvent.click(canvas.getByRole('tab', { name: 'Archive' }))

  await expect(canvas.getByRole('tab', { name: 'Archive' })).toHaveAttribute(
    'aria-selected',
    'true',
  )
}

function showRightToLeft() {
  return (
    <DirectionProvider direction="rtl" entrance="none">
      <SwipedMailboxes />
    </DirectionProvider>
  )
}

async function swipeToTheLeftPage({ canvas }: PlayStep) {
  await canvas.findByText('Radio: Your week in music')

  const inbox = canvas.getByText('Dentist: Thursday at 9:20')
  const news = canvas.getByText('Radio: Your week in music')

  await expect(inbox.getBoundingClientRect().left).toBeGreaterThan(
    news.getBoundingClientRect().left,
  )

  await waitForFirstLayout()
  scrollSideways(inbox, 1)

  await waitFor(async function selectsTheNews() {
    await expect(
      canvas.getByRole('tab', { name: 'News, new' }),
    ).toHaveAttribute('aria-selected', 'true')
  })
}

const WORDS_AND_A_NUMBER = ['Step ', 2]

function IconTabs() {
  return (
    <Tabs defaultValue="photos" entrance="none">
      <TabsList>
        <TabsTrigger label="Photos" value="photos">
          <ArrowUpIcon />
        </TabsTrigger>
        <TabsTrigger count={3} label="Letters" value="letters">
          <ArrowUpIcon />
        </TabsTrigger>
        <TabsTrigger value="step">{WORDS_AND_A_NUMBER}</TabsTrigger>
      </TabsList>
    </Tabs>
  )
}

async function hearTheNames({ canvas }: PlayStep) {
  const [photos, letters, step] = canvas.getAllByRole('tab')

  await expect(photos).toHaveAccessibleName('Photos')
  await expect(letters).toHaveAccessibleName('Letters, 3 unread')
  await expect(step).toHaveAccessibleName(expect.stringContaining('Step 2'))
  await expect(step).toHaveTextContent('Step 2')
}

export const ATabWithAnIconSaysItsName: Story = {
  play: hearTheNames,
  render: IconTabs,
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July']
const NARROW = { width: 320 }

function ManyMonths() {
  const [month, setMonth] = useState('January')

  function openJuly() {
    setMonth('July')
  }

  return (
    <View style={NARROW}>
      <Pressable accessibilityRole="button" onPress={openJuly}>
        <Text>Open July</Text>
      </Pressable>

      <Tabs entrance="none" value={month} onValueChange={setMonth}>
        <TabsList>
          {MONTHS.map(function showMonth(name) {
            return (
              <TabsTrigger key={name} value={name}>
                {name}
              </TabsTrigger>
            )
          })}
        </TabsList>
      </Tabs>
    </View>
  )
}

function showManyMonths() {
  return <ManyMonths />
}

function showManyMonthsFromTheRight() {
  return (
    <DirectionProvider direction="rtl" entrance="none">
      <ManyMonths />
    </DirectionProvider>
  )
}

// July is chosen from outside, so no focus brings its tab into view.
async function bringTheOpenTabIntoView({ canvas }: PlayStep) {
  const openJuly = canvas.getByRole('button', { name: 'Open July' })
  const july = canvas.getByRole('tab', { name: 'July' })
  const place = openJuly.getBoundingClientRect()

  function isJulyInView() {
    const { left, right } = july.getBoundingClientRect()

    return left >= place.left - 1 && right <= place.right + 1
  }

  await expect(isJulyInView()).toBe(false)
  openJuly.click()

  await waitFor(function expectJulyInView() {
    expect(isJulyInView()).toBe(true)
  })
}

export const OpenTabScrollsIntoView: Story = {
  render: showManyMonths,
  play: bringTheOpenTabIntoView,
}

export const OpenTabScrollsIntoViewRightToLeft: Story = {
  render: showManyMonthsFromTheRight,
  play: bringTheOpenTabIntoView,
}

export const SwipeableRightToLeft: Story = {
  render: showRightToLeft,
  play: swipeToTheLeftPage,
}

export const Swipeable: Story = {
  render: showMailboxes,
  play: swipeToTheNews,
}

export const Default: Story = {
  play: showThePasswordPanel,
}

export const Line: Story = {
  args: {
    caption: copy.lineLook,
    variant: 'line',
  },
}

export const BrandHorizontal: Story = {
  args: {
    caption: copy.brandHorizontal,
    orientation: 'horizontal',
    variant: 'brand',
  },
}

export const GrayHorizontal: Story = {
  args: {
    caption: copy.grayHorizontal,
    orientation: 'horizontal',
    variant: 'gray',
  },
}

export const BorderHorizontal: Story = {
  args: {
    caption: copy.borderHorizontal,
    orientation: 'horizontal',
    variant: 'border',
  },
}

export const MinimalHorizontal: Story = {
  args: {
    caption: copy.minimalHorizontal,
    orientation: 'horizontal',
    variant: 'minimal',
  },
}

export const Underline: Story = {
  args: {
    caption: copy.underlineLook,
    orientation: 'horizontal',
    variant: 'underline',
  },
}

export const BrandVertical: Story = {
  args: {
    caption: copy.brandVertical,
    orientation: 'vertical',
    variant: 'brand',
  },
  play: showThePasswordPanel,
}

export const GrayVertical: Story = {
  args: {
    caption: copy.grayVertical,
    orientation: 'vertical',
    variant: 'gray',
  },
}

export const BorderVertical: Story = {
  args: {
    caption: copy.borderVertical,
    orientation: 'vertical',
    variant: 'border',
  },
}

export const MinimalVertical: Story = {
  args: {
    caption: copy.minimalVertical,
    orientation: 'vertical',
    variant: 'minimal',
  },
}
