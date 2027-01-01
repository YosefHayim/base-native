import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, fireEvent, waitFor } from 'storybook/test'

import copy from '@/copy/tilt-card.json'
import { TiltCardExamples } from '@/examples/motion/tilt-card-examples'
import { TiltCardShowcase } from '@/examples/motion/tilt-card-showcase'

const meta = {
  title: 'Tilt card',
  component: TiltCardShowcase,
} satisfies Meta<typeof TiltCardShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function showTheCode({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: copy.showcaseShow }))
  await expect(canvas.getByText(copy.showcaseCode)).toBeVisible()

  await userEvent.click(canvas.getByRole('button', { name: copy.showcaseHide }))
  await expect(canvas.getByText(copy.showcasePerson)).toBeVisible()
}

async function leanUnderTheMouse({ canvas }: PlayStep) {
  const card = canvas.getByRole('button', { name: copy.showcaseShow })
  const { right, top } = card.getBoundingClientRect()

  await fireEvent.pointerMove(card, { clientX: right - 2, clientY: top + 2 })
  await waitFor(async function waitForLean() {
    await expect(readTurn(card)).toBeGreaterThan(5)
  })

  // React hears "leave" when the pointer goes over to something outside.
  await fireEvent.pointerOut(card, { relatedTarget: document.body })
  await waitFor(
    async function waitForFlat() {
      await expect(Math.abs(readTurn(card))).toBeLessThan(0.3)
    },
    { timeout: 3000 },
  )
}

async function leanWithThePhone({ canvas, userEvent }: PlayStep) {
  const card = canvas.getByText(copy.phoneCardTitle)
  const slider = canvas.getByRole('slider', { name: copy.phoneSlider })

  slider.focus()
  await userEvent.keyboard('{End}')

  await waitFor(async function waitForLean() {
    await expect(readTurn(card)).toBeGreaterThan(5)
  })
}

// How far the card around this has turned to the side, in degrees.
function readTurn(insideCard: HTMLElement): number {
  const card = insideCard.closest('[style*="rotateY"]')
  const written = card?.getAttribute('style') ?? ''
  const [, afterName = ''] = written.split('rotateY(')

  return Number.parseFloat(afterName)
}

function showPreview() {
  return <TiltCardExamples />
}

export const Pressed: Story = {
  play: showTheCode,
}

export const UnderTheMouse: Story = {
  play: leanUnderTheMouse,
}

export const WithThePhone: Story = {
  render: showPreview,
  play: leanWithThePhone,
}
