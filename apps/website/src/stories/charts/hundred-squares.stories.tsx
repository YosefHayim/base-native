import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { Button, View } from 'react-native'
import { expect, fn } from 'storybook/test'
import { HundredSquares } from 'touchmade/hundred-squares'

import { HundredSquaresExamples } from '@/examples/charts/hundred-squares-examples'
import { HundredSquaresShowcase } from '@/examples/charts/hundred-squares-showcase'

const meta = {
  title: 'Hundred squares',
  component: HundredSquaresShowcase,
} satisfies Meta<typeof HundredSquaresShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function ExamplesStory() {
  return <HundredSquaresExamples />
}

const NIGHTS = [
  { name: 'Italy', amount: 60 },
  { name: 'Germany', amount: 40 },
]
const hearChange = fn()

function SquaresOfTheApp({ firstName }: { firstName: string | null }) {
  const [name, setName] = useState<string | null | undefined>(firstName)

  function letGo() {
    setName(undefined)
  }

  return (
    <View>
      <HundredSquares
        entrance="none"
        label="Nights"
        onValueChange={hearChange}
        parts={NIGHTS}
        {...(name !== undefined && { value: name })}
      />
      <Button onPress={letGo} title="Let the control decide" />
    </View>
  )
}

function NothingChosenByTheApp() {
  return <SquaresOfTheApp firstName={null} />
}

function ItalyChosenByTheApp() {
  return <SquaresOfTheApp firstName="Italy" />
}

function forgetChanges() {
  hearChange.mockClear()
}

function findPart({ canvas }: PlayStep, name: string) {
  return canvas.getByRole('button', {
    name: function startsWithName(spokenPart) {
      return spokenPart.startsWith(name)
    },
  })
}

async function askInVain(step: PlayStep) {
  const germany = findPart(step, 'Germany')

  await step.userEvent.click(germany)
  await expect(germany).toHaveAttribute('aria-pressed', 'false')
  await expect(hearChange).toHaveBeenCalledTimes(1)
  await expect(hearChange).toHaveBeenLastCalledWith('Germany')
}

async function keepWhatTheAppSays(step: PlayStep) {
  await askInVain(step)
  await expect(findPart(step, 'Italy')).toHaveAttribute('aria-pressed', 'true')
}

async function decideAfterTheApp(step: PlayStep) {
  await askInVain(step)

  // What the app refused was never kept in secret.
  await step.userEvent.click(
    step.canvas.getByRole('button', { name: 'Let the control decide' }),
  )

  const germany = findPart(step, 'Germany')

  await expect(germany).toHaveAttribute('aria-pressed', 'false')

  await step.userEvent.click(germany)
  await expect(germany).toHaveAttribute('aria-pressed', 'true')
  await expect(hearChange).toHaveBeenCalledTimes(2)
}

async function hearTheTinyShare({ canvas }: PlayStep) {
  await expect(
    canvas.getByRole('img', {
      name: 'Nights by country: Italy 48 squares, Germany 27 squares, France 16 squares, Spain 9 squares, Iceland 0 squares',
    }),
  ).toBeInTheDocument()

  await expect(
    canvas.getByRole('button', {
      name: 'Iceland, 14, 0.3%, 0 squares, Too small for a square',
    }),
  ).toBeInTheDocument()
}

async function standOut({ canvas, userEvent }: PlayStep) {
  const germany = canvas.getByRole('button', {
    name: 'Germany, 1,302, 27%, 27 squares',
  })

  await userEvent.click(germany)
  await expect(germany).toHaveAttribute('aria-pressed', 'true')

  await userEvent.click(germany)
  await expect(germany).toHaveAttribute('aria-pressed', 'false')
}

export const NothingVanishes: Story = {
  play: hearTheTinyShare,
}

export const PressAPart: Story = {
  play: standOut,
}

export const TheAppKeepsTheValue: Story = {
  beforeEach: forgetChanges,
  play: keepWhatTheAppSays,
  render: ItalyChosenByTheApp,
}

export const NothingChosenIsAValueToo: Story = {
  beforeEach: forgetChanges,
  play: decideAfterTheApp,
  render: NothingChosenByTheApp,
}

export const Examples: Story = {
  render: ExamplesStory,
}
