import type { Meta, StoryObj } from '@storybook/react-native'
import { useRef } from 'react'
import { Text, View, type ViewInstance } from 'react-native'
import { expect, screen, waitFor } from 'storybook/test'
import { FeatureTour } from 'touchmade/feature-tour'

import copy from '@/copy/feature-tour.json'
import { FeatureTourShowcase } from '@/examples/overlays/feature-tour-showcase'

const meta = {
  title: 'Feature tour',
  component: FeatureTourShowcase,
} satisfies Meta<typeof FeatureTourShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const { steps } = copy.showcase

async function startTour({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByText(copy.showcase.start))

  await waitFor(function seesFirstStep() {
    expect(screen.getByText(steps.create.title)).toBeVisible()
  })
}

function pressInTour({ userEvent }: PlayStep, name: string) {
  return userEvent.click(screen.getByRole('button', { name }))
}

async function walksThroughEveryStep(step: PlayStep) {
  await startTour(step)
  await expect(screen.getByText('1 of 4')).toBeVisible()
  await expect(screen.queryByRole('button', { name: 'Back' })).toBeNull()

  await pressInTour(step, 'Next')
  await expect(screen.getByText(steps.totals.title)).toBeVisible()

  await pressInTour(step, 'Next')
  await pressInTour(step, 'Back')
  await expect(screen.getByText('2 of 4')).toBeVisible()

  await pressInTour(step, 'Next')
  await pressInTour(step, 'Next')
  await expect(screen.getByText(steps.remind.title)).toBeVisible()

  await pressInTour(step, 'Done')
  await expect(screen.queryByRole('dialog')).toBeNull()
}

async function movesFocusToTheCard(step: PlayStep) {
  await startTour(step)

  await waitFor(function hasFocusOnTheWords() {
    expect(document.activeElement).toHaveTextContent(steps.create.title)
  })
}

async function escapeSkipsAndStartsOver(step: PlayStep) {
  await startTour(step)
  await pressInTour(step, 'Next')
  await step.userEvent.keyboard('{Escape}')
  await expect(screen.queryByRole('dialog')).toBeNull()

  await step.userEvent.click(step.canvas.getByText(copy.showcase.again))
  await expect(screen.getByText('1 of 4')).toBeInTheDocument()
}

const LONG_TEXT = `${steps.create.text} `.repeat(200)

function LongTour() {
  const target = useRef<ViewInstance>(null)

  return (
    <View collapsable={false} ref={target}>
      <Text>{copy.showcase.start}</Text>
      <FeatureTour
        defaultOpen
        steps={[{ target, title: steps.create.title, text: LONG_TEXT }]}
      />
    </View>
  )
}

function readScroller(words: HTMLElement): HTMLElement {
  let scroller = words.parentElement

  while (scroller != null && scroller.scrollHeight <= scroller.clientHeight) {
    scroller = scroller.parentElement
  }

  if (scroller == null) {
    throw new Error('Nothing around the words scrolls')
  }

  return scroller
}

async function keepsTheButtonsOnTheScreen(step: PlayStep) {
  const doneButton = await screen.findByRole('button', { name: 'Done' })

  await waitFor(function seesTheButton() {
    const buttonPlace = doneButton.getBoundingClientRect()

    expect(doneButton).toBeVisible()
    expect(buttonPlace.top).toBeGreaterThan(0)
    expect(buttonPlace.bottom).toBeLessThanOrEqual(window.innerHeight)
  })

  const scroller = readScroller(screen.getByText(steps.create.title))

  scroller.scrollTop = scroller.scrollHeight
  await expect(scroller.scrollTop).toBeGreaterThan(0)

  await pressInTour(step, 'Done')
  await expect(screen.queryByRole('dialog')).toBeNull()
}

export const LongText: Story = {
  render: LongTour,
  play: keepsTheButtonsOnTheScreen,
}

export const EveryStep: Story = {
  play: walksThroughEveryStep,
}

export const Focus: Story = {
  play: movesFocusToTheCard,
}

export const Escape: Story = {
  play: escapeSkipsAndStartsOver,
}
