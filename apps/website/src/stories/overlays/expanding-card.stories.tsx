import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { View } from 'react-native'
import { expect, screen, waitFor, within } from 'storybook/test'
import { Button } from 'touchmade/button'
import { ExpandingCard } from 'touchmade/expanding-card'

import copy from '@/copy/expanding-card.json'
import { ExpandingCardExamples } from '@/examples/overlays/expanding-card-examples'
import { ExpandingCardShowcase } from '@/examples/overlays/expanding-card-showcase'

const meta = {
  title: 'Expanding card',
  component: ExpandingCardShowcase,
} satisfies Meta<typeof ExpandingCardShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const { peaks, waterfall } = copy.walks
const peaksName = `${peaks.title}, ${peaks.description}`
const plannedPeaksName = `${peaks.title}, ${copy.planned}`

async function expectClosed() {
  await waitFor(function expectNoPage() {
    expect(screen.queryByRole('dialog')).toBeNull()
  })
}

async function planWalkAndReturn({ canvas, userEvent }: PlayStep) {
  await expect(screen.queryByText(peaks.lead)).toBeNull()

  await userEvent.click(canvas.getByRole('button', { name: peaksName }))

  const page = within(await screen.findByRole('dialog'))

  await expect(await page.findByText(peaks.lead)).toBeInTheDocument()

  await userEvent.click(page.getByRole('button', { name: copy.plan }))
  await userEvent.click(page.getByRole('button', { name: copy.close }))
  await expectClosed()

  await expect(
    canvas.getByRole('button', { name: plannedPeaksName }),
  ).toBeVisible()
}

async function openAndCloseByKeyboard({ canvas, userEvent }: PlayStep) {
  const card = canvas.getByRole('button', { name: peaksName })

  card.focus()
  await userEvent.keyboard('{Enter}')

  const closeButton = await screen.findByRole('button', { name: copy.close })

  await waitFor(function expectFocusInside() {
    expect(closeButton).toHaveFocus()
  })

  await userEvent.keyboard('{Escape}')
  await expectClosed()

  await waitFor(function expectFocusBack() {
    expect(card).toHaveFocus()
  })
}

async function openFromTheApp({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: copy.appButton }))
  await expect(await screen.findByText(waterfall.lead)).toBeInTheDocument()

  await userEvent.click(screen.getByRole('button', { name: copy.close }))
  await expectClosed()
  await expect(
    canvas.getByRole('button', { name: waterfall.title }),
  ).toBeVisible()
}

const LONG_LINE =
  'Seven kilometres over stairs, tunnels and bridges on the ridge between the two highest peaks of the island'

function CardWithNewWords() {
  const [description, setDescription] = useState('7 km')

  function tellMore() {
    setDescription(LONG_LINE)
  }

  return (
    <ExpandingCard
      defaultOpen
      description={description}
      picture={<View />}
      title={peaks.title}
    >
      <Button entrance="none" label="Tell more" onPress={tellMore} />
    </ExpandingCard>
  )
}

function showNewWords() {
  return <CardWithNewWords />
}

async function changeWordsWhileOpen({ userEvent }: PlayStep) {
  const page = within(await screen.findByRole('dialog'))
  const button = await page.findByRole('button', { name: 'Tell more' })

  await userEvent.click(button)

  await waitFor(function expectRoomForNewWords() {
    const words = page.getByText(LONG_LINE).getBoundingClientRect()

    expect(words.bottom).toBeLessThanOrEqual(button.getBoundingClientRect().top)
  })
}

function showPreview() {
  return <ExpandingCardExamples />
}

export const PlannedWalkShowsOnItsCard: Story = {
  play: planWalkAndReturn,
}

export const KeyboardGoesInAndComesBack: Story = {
  play: openAndCloseByKeyboard,
}

export const NewWordsGetTheirRoom: Story = {
  render: showNewWords,
  play: changeWordsWhileOpen,
}

export const OpenedByTheApp: Story = {
  render: showPreview,
  play: openFromTheApp,
}
