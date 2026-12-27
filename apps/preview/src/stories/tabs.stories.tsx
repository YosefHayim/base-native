import type { Meta, StoryObj } from '@storybook/react-native'
import { DirectionProvider } from 'base-native/direction'
import { expect, waitFor } from 'storybook/test'

import copy from '@/copy/tabs.json'
import { SwipedMailboxes, TabsSample } from '@/pages/tabs-preview'

const meta = {
  title: 'Tabs',
  component: TabsSample,
  args: {
    caption: copy.defaultLook,
    orientation: 'horizontal',
    variant: 'default',
  },
} satisfies Meta<typeof TabsSample>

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

  await waitTwoFrames()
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

// The pages are placed right after their first measuring.
async function waitTwoFrames() {
  await new Promise(requestAnimationFrame)
  await new Promise(requestAnimationFrame)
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

  await waitTwoFrames()
  scrollSideways(inbox, 1)

  await waitFor(async function selectsTheNews() {
    await expect(
      canvas.getByRole('tab', { name: 'News, new' }),
    ).toHaveAttribute('aria-selected', 'true')
  })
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
