import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, waitFor } from 'storybook/test'

import copy from '@/copy/nav-bar.json'
import {
  LargeTitlePage,
  NavBarExamples,
} from '@/examples/navigation/nav-bar-examples'

const meta = {
  title: 'Nav bar',
  component: NavBarExamples,
} satisfies Meta<typeof NavBarExamples>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function showLargeTitle() {
  return <LargeTitlePage />
}

function scrollDown(words: HTMLElement, distance: number) {
  let scrollingPage = words.parentElement

  while (scrollingPage != null) {
    if (getComputedStyle(scrollingPage).overflowY == 'auto') {
      scrollingPage.scrollTop = distance
      return
    }

    scrollingPage = scrollingPage.parentElement
  }

  throw new Error('The page does not scroll')
}

async function moveTheTitleIntoTheBar({ canvas }: PlayStep) {
  const titleAtFirst = canvas.getByRole('heading', { name: copy.walksTitle })

  scrollDown(canvas.getByText('Two lakes'), 120)

  await waitFor(async function readsTheOtherTitle() {
    const titleInTheBar = canvas.getByRole('heading', { name: copy.walksTitle })

    await expect(titleInTheBar).not.toBe(titleAtFirst)
  })
}

export const Default: Story = {}

export const LargeTitle: Story = {
  render: showLargeTitle,
  play: moveTheTitleIntoTheBar,
}
