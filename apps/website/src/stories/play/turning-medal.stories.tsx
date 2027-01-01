import type { Meta, StoryObj } from '@storybook/react-native'
import { expect } from 'storybook/test'
import { createDesign } from 'touchmade/design'
import { DesignProvider } from 'touchmade/design-provider'
import { TurningMedal } from 'touchmade/turning-medal'

import { TurningMedalExamples } from '@/examples/play/turning-medal-examples'
import { TurningMedalShowcase } from '@/examples/play/turning-medal-showcase'
import { dragSlowly } from '@/stories/steps/drag'

const meta = {
  title: 'Turning medal',
  component: TurningMedalShowcase,
} satisfies Meta<typeof TurningMedalShowcase>

export default meta

type Story = StoryObj<typeof meta>
type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const calmDesign = createDesign({ motion: { speed: 'off' } })

function showMedal() {
  return (
    <TurningMedal
      date="2 June"
      icon="trophy"
      label="Swim"
      record="1:12.4"
      size={200}
    />
  )
}

function showCalmMedal() {
  return <DesignProvider design={calmDesign}>{showMedal()}</DesignProvider>
}

function showExamples() {
  return <TurningMedalExamples />
}

async function findBack(canvas: PlayStep['canvas']) {
  await canvas.findByRole('button', { name: 'Swim, 1:12.4, 2 June' })
  await expect(await canvas.findByText('1:12.4')).toBeVisible()
}

async function turnWithTheKeyboard({ canvas, userEvent }: PlayStep) {
  canvas.getByRole('button', { name: 'Swim' }).focus()
  await userEvent.keyboard('{Enter}')
  await findBack(canvas)

  await userEvent.keyboard('{ArrowLeft}')
  await expect(
    await canvas.findByRole('button', { name: 'Swim' }),
  ).toBeVisible()
}

async function turnWithAPress({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Swim' }))
  await findBack(canvas)
}

async function turnMoreThanHalfWay({ canvas }: PlayStep) {
  await dragSlowly(canvas.getByRole('button', { name: 'Swim' }), 130)
  await findBack(canvas)
}

export const Showcase: Story = {}

export const Examples: Story = { render: showExamples }

export const WithTheKeyboard: Story = {
  render: showMedal,
  play: turnWithTheKeyboard,
}

export const WithAPress: Story = { render: showMedal, play: turnWithAPress }

export const TurnedByHand: Story = {
  render: showMedal,
  play: turnMoreThanHalfWay,
}

export const WithoutMotion: Story = {
  render: showCalmMedal,
  play: turnWithTheKeyboard,
}

export const ByHandWithoutMotion: Story = {
  render: showCalmMedal,
  play: turnMoreThanHalfWay,
}
