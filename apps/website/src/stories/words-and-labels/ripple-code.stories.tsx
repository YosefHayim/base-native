import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, waitFor } from 'storybook/test'
import { createDesign } from 'touchmade/design'
import { DesignProvider } from 'touchmade/design-provider'

import copy from '@/copy/ripple-code.json'
import { RippleCodeExamples } from '@/examples/words-and-labels/ripple-code-examples'
import { RippleCodeShowcase } from '@/examples/words-and-labels/ripple-code-showcase'

const meta = {
  title: 'Ripple code',
  component: RippleCodeShowcase,
} satisfies Meta<typeof RippleCodeShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const SETTLES_WITHIN = { timeout: 5000 }

const stillDesign = createDesign({ motion: { speed: 'off' } })

function readSquares(code: HTMLElement) {
  return code.querySelector('path')?.getAttribute('d')
}

async function rippleThenSettle({ canvas, userEvent }: PlayStep) {
  const code = canvas.getByRole('button', { name: copy.showcase.label })
  const readableSquares = readSquares(code)

  await userEvent.click(code)
  await waitFor(function expectRipple() {
    expect(readSquares(code)).not.toBe(readableSquares)
  })

  await waitFor(function expectReadableCode() {
    expect(readSquares(code)).toBe(readableSquares)
  }, SETTLES_WITHIN)
}

async function openWithTheKeyboard({ canvas, userEvent }: PlayStep) {
  const code = canvas.getByRole('button', { name: copy.pressLabel })
  const readableSquares = readSquares(code)

  code.focus()
  await userEvent.keyboard('{Enter}')
  await expect(await canvas.findByText(copy.pressOpen)).toBeVisible()

  await waitFor(function expectReadableCode() {
    expect(readSquares(code)).toBe(readableSquares)
  }, SETTLES_WITHIN)
}

async function openWithAScreenReader({ canvas }: PlayStep) {
  // A screen reader presses like this, without a mouse or a finger.
  canvas.getByRole('button', { name: copy.pressLabel }).click()

  await expect(await canvas.findByText(copy.pressOpen)).toBeVisible()
}

async function stayReadable({ canvas, userEvent }: PlayStep) {
  const code = canvas.getByRole('button', { name: copy.pressLabel })
  const readableSquares = readSquares(code)

  await userEvent.click(code)
  await expect(await canvas.findByText(copy.pressOpen)).toBeVisible()
  await expect(readSquares(code)).toBe(readableSquares)
}

function showExamples() {
  return <RippleCodeExamples />
}

function showWithoutMovement() {
  return (
    <DesignProvider design={stillDesign}>
      <RippleCodeExamples />
    </DesignProvider>
  )
}

export const RipplesThenSettles: Story = { play: rippleThenSettle }

export const OpenedWithTheKeyboard: Story = {
  render: showExamples,
  play: openWithTheKeyboard,
}

export const OpenedWithAScreenReader: Story = {
  render: showExamples,
  play: openWithAScreenReader,
}

export const StillWithLessMotion: Story = {
  render: showWithoutMovement,
  play: stayReadable,
}
