import type { Meta, StoryObj } from '@storybook/react-native'
import { expect } from 'storybook/test'

import copy from '@/copy/list-footer.json'
import { ListFooterExamples } from '@/examples/lists-and-tables/list-footer-examples'
import { ListFooterShowcase } from '@/examples/lists-and-tables/list-footer-showcase'

const meta = {
  title: 'List footer',
  component: ListFooterExamples,
} satisfies Meta<typeof ListFooterExamples>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const PAGE_WAIT = { timeout: 4000 }

function showOrders() {
  return <ListFooterShowcase />
}

function scrollToTheEnd(anyOrder: HTMLElement) {
  let scrollingList = anyOrder.parentElement

  while (scrollingList != null) {
    if (getComputedStyle(scrollingList).overflowY == 'auto') {
      scrollingList.scrollTop = scrollingList.scrollHeight
      return
    }

    scrollingList = scrollingList.parentElement
  }

  throw new Error('The orders do not scroll')
}

async function readTheWholeList({ canvas, userEvent }: PlayStep) {
  const firstOrder = canvas.getByText('Linen apron')

  scrollToTheEnd(firstOrder)
  await canvas.findByText('Rolling pin', {}, PAGE_WAIT)

  scrollToTheEnd(firstOrder)

  const retryButton = await canvas.findByRole(
    'button',
    { name: 'Try again' },
    PAGE_WAIT,
  )

  await expect(canvas.queryByText('Oven gloves')).toBeNull()

  await userEvent.click(retryButton)
  await canvas.findByText('Oven gloves', {}, PAGE_WAIT)

  await expect(canvas.queryByRole('button', { name: 'Load more' })).toBeNull()
  await expect(canvas.queryByRole('button', { name: 'Try again' })).toBeNull()
  await expect(canvas.queryAllByText(copy.showcaseEnd).length).toBeGreaterThan(
    0,
  )
}

async function loadWithTheButton({ canvas, userEvent }: PlayStep) {
  const footersBefore = canvas.getAllByLabelText(copy.loadingWords)

  await userEvent.click(canvas.getByRole('button', { name: copy.idleMore }))

  const footersAfter = canvas.getAllByLabelText(copy.loadingWords)

  await expect(footersAfter.length).toBe(footersBefore.length + 1)
}

export const Examples: Story = {
  play: loadWithTheButton,
}

export const EndlessOrders: Story = {
  render: showOrders,
  play: readTheWholeList,
}
