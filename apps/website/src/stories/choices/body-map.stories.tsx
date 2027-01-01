import type { Meta, StoryObj } from '@storybook/react-native'
import { expect } from 'storybook/test'

import { BodyMapExamples } from '@/examples/choices/body-map-examples'
import { BodyMapShowcase } from '@/examples/choices/body-map-showcase'

const meta = {
  title: 'Body map',
  component: BodyMapShowcase,
} satisfies Meta<typeof BodyMapShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function markByKeyboard({ canvas, userEvent }: PlayStep) {
  const neck = canvas.getByRole('button', { name: 'Neck, Not marked' })

  neck.focus()
  await userEvent.keyboard('{Enter}{Enter}')

  await expect(
    canvas.getByRole('button', { name: 'Neck, Medium' }),
  ).toHaveFocus()
  await expect(
    canvas.getByText(
      'Right knee strongly, neck quite a lot, lower back a little.',
    ),
  ).toBeVisible()
}

async function clearStrongest({ canvas, userEvent }: PlayStep) {
  canvas.getByRole('button', { name: 'Right knee, Strong' }).focus()
  await userEvent.keyboard('{Enter}')

  await expect(canvas.getByText('Lower back a little.')).toBeVisible()
}

async function pressTheDrawing({ canvas, userEvent }: PlayStep) {
  const button = canvas.getByRole('button', { name: 'Left hand, Not marked' })
  const place = button.getBoundingClientRect()
  const coords = {
    clientX: place.left + place.width / 2,
    clientY: place.top + place.height / 2,
  }
  const drawing = document.elementFromPoint(coords.clientX, coords.clientY)

  if (drawing == null) {
    throw new Error('Nothing can be touched where the left hand is')
  }

  await userEvent.pointer([
    { keys: '[MouseLeft>]', target: drawing, coords },
    { keys: '[/MouseLeft]', target: drawing, coords },
  ])

  await expect(
    canvas.getByRole('button', { name: 'Left hand, Light' }),
  ).toBeInTheDocument()
}

async function turnToTheBack({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Show the back' }))

  await expect(
    canvas.getByRole('button', { name: 'Lower back, Light' }),
  ).toBeInTheDocument()
  await expect(canvas.queryByRole('button', { name: /^Chest/ })).toBeNull()

  await userEvent.click(canvas.getByRole('button', { name: 'Show the front' }))
  await expect(
    canvas.getByRole('button', { name: 'Chest, Not marked' }),
  ).toBeInTheDocument()
}

async function readOnly({ canvas }: PlayStep) {
  await expect(
    await canvas.findByRole('button', { name: 'Left shoulder, Strong' }),
  ).toBeDisabled()
  await expect(
    await canvas.findByRole('button', { name: 'Joelho esquerdo, Médio' }),
  ).toBeEnabled()
}

function showPreview() {
  return <BodyMapExamples />
}

export const MarkedByKeyboard: Story = {
  play: markByKeyboard,
}

export const ClearedAfterTheStrongest: Story = {
  play: clearStrongest,
}

export const PressedOnTheDrawing: Story = {
  play: pressTheDrawing,
}

export const TurnedToTheBack: Story = {
  play: turnToTheBack,
}

export const ReadOnlyAndOwnWords: Story = {
  render: showPreview,
  play: readOnly,
}
