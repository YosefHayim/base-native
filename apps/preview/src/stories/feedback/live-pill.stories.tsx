import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, waitFor } from 'storybook/test'
import { DirectionProvider } from 'touchmade/direction'

import copy from '@/copy/live-pill.json'
import { LivePillExamples } from '@/examples/feedback/live-pill-examples'
import { LivePillShowcase } from '@/examples/feedback/live-pill-showcase'

const words = copy.showcase

const meta = {
  title: 'Live pill',
  component: LivePillShowcase,
} satisfies Meta<typeof LivePillShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function readHeight(element: HTMLElement) {
  return element.getBoundingClientRect().height
}

function readFilledShare(ring: HTMLElement) {
  const arc = ring.querySelector('[stroke-dasharray]')
  const fullLength = Number(arc?.getAttribute('stroke-dasharray'))
  const missingLength = Number(arc?.getAttribute('stroke-dashoffset'))

  return 1 - missingLength / fullLength
}

async function followTheDelivery({ canvas, userEvent }: PlayStep) {
  const pill = canvas.getByRole('button', { name: words.details })

  await expect(pill).toHaveAttribute('aria-expanded', 'false')
  await expect(canvas.queryByRole('button', { name: words.call })).toBeNull()

  await userEvent.click(pill)
  await expect(pill).toHaveAttribute('aria-expanded', 'true')
  await waitFor(function growsToACard() {
    expect(readHeight(pill)).toBeGreaterThan(200)
  })

  await userEvent.click(canvas.getByRole('button', { name: words.call }))
  await expect(canvas.getByText(words.calling)).toBeInTheDocument()
  await userEvent.click(canvas.getByRole('button', { name: words.endCall }))

  await userEvent.click(canvas.getByRole('button', { name: 'Skip to 19:19' }))
  await expect(await canvas.findByText('On its way')).toBeVisible()
  await expect(canvas.getByText('2.1 km away')).toBeVisible()

  const ring = canvas.getByRole('progressbar', { name: words.progress })

  await expect(ring).toHaveAttribute('aria-valuenow', '60')
  await waitFor(function drawsTheProgress() {
    expect(readFilledShare(ring)).toBeCloseTo(0.6, 1)
  })

  await userEvent.click(pill)
  await waitFor(function shrinksToAPill() {
    expect(readHeight(pill)).toBeLessThan(45)
  })
  await expect(canvas.queryByRole('button', { name: words.call })).toBeNull()
}

async function arriveAndRest({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Skip to 19:19' }))
  await userEvent.click(canvas.getByRole('button', { name: 'Skip to 19:28' }))
  await userEvent.click(canvas.getByRole('button', { name: 'Skip to 19:30' }))

  await expect(await canvas.findByText('At the door')).toBeVisible()
  await expect(canvas.queryByRole('progressbar')).toBeNull()

  await userEvent.click(canvas.getByRole('button', { name: 'Order again' }))
  await expect(await canvas.findByText('Cooking')).toBeVisible()
  await expect(canvas.getByRole('progressbar')).toBeInTheDocument()
}

async function openAndCloseByKeyboard({ canvas, userEvent }: PlayStep) {
  const pill = canvas.getByRole('button', { name: words.details })

  pill.focus()
  await userEvent.keyboard('{Enter}')
  await expect(pill).toHaveAttribute('aria-expanded', 'true')

  await userEvent.tab()
  await expect(canvas.getByRole('button', { name: words.call })).toHaveFocus()

  await userEvent.keyboard('{Escape}')
  await expect(pill).toHaveAttribute('aria-expanded', 'false')
  await expect(pill).toHaveFocus()
}

async function stayAPlainStatus({ canvas }: PlayStep) {
  const details = canvas.getAllByRole('button', { name: 'Details' })

  await expect(canvas.getByText(copy.restingTitle)).toBeVisible()
  await expect(details).toHaveLength(1)
}

async function startOpenAndClose({ canvas, userEvent }: PlayStep) {
  const pill = canvas.getByRole('button', { name: 'Details' })

  await expect(pill).toHaveAttribute('aria-expanded', 'true')
  await expect(canvas.getByText(copy.openLine)).toBeVisible()

  await userEvent.click(canvas.getByRole('button', { name: copy.openEnd }))
  await expect(pill).toHaveAttribute('aria-expanded', 'false')
}

async function readFromTheRight({ canvas, userEvent }: PlayStep) {
  const title = canvas.getByText('Cooking')
  const description = canvas.getByText('18 min')

  await waitFor(function putsDescriptionLeftOfTitle() {
    const titleLeft = title.getBoundingClientRect().left
    const descriptionRight = description.getBoundingClientRect().right

    expect(descriptionRight).toBeLessThan(titleLeft)
  })

  const pill = canvas.getByRole('button', { name: words.details })

  // The first opening can come before the pill has measured itself.
  await userEvent.click(pill)
  await userEvent.click(pill)
  await waitFor(function isClosedAgain() {
    expect(readHeight(pill)).toBeLessThan(45)
  })
  await userEvent.click(pill)

  await waitFor(function putsDescriptionUnderTitle() {
    const titlePlace = title.getBoundingClientRect()
    const descriptionPlace = description.getBoundingClientRect()
    const rightEdgesApart = descriptionPlace.right - titlePlace.right

    expect(Math.abs(rightEdgesApart)).toBeLessThan(1)
    expect(descriptionPlace.top).toBeGreaterThan(titlePlace.top + 15)
  })
}

function showPreview() {
  return <LivePillExamples />
}

function showRightToLeft() {
  return (
    <DirectionProvider direction="rtl" entrance="none">
      <LivePillShowcase />
    </DirectionProvider>
  )
}

export const FollowingADelivery: Story = {
  play: followTheDelivery,
}

export const ArrivedAndOrderedAgain: Story = {
  play: arriveAndRest,
}

export const OpenedByKeyboard: Story = {
  play: openAndCloseByKeyboard,
}

export const StatusWithoutDetailsHasNoButton: Story = {
  render: showPreview,
  play: stayAPlainStatus,
}

export const OpenAtTheStart: Story = {
  render: showPreview,
  play: startOpenAndClose,
}

export const RightToLeft: Story = {
  render: showRightToLeft,
  play: readFromTheRight,
}
