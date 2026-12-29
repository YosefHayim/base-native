import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, fn } from 'storybook/test'
import { Stepper } from 'touchmade/stepper'

import { StepperExamples } from '@/examples/navigation/stepper-examples'

const meta = {
  title: 'Stepper',
  component: StepperExamples,
} satisfies Meta<typeof StepperExamples>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const hearTypedAmount = fn()

function showTenToThirty() {
  return (
    <Stepper
      defaultValue={15}
      max={30}
      min={10}
      onValueChange={hearTypedAmount}
    />
  )
}

function showStepsThatStopShort() {
  return <Stepper defaultValue={9} max={10} step={3} />
}

async function typeTwentyFive({ canvas, userEvent }: PlayStep) {
  const field = canvas.getByRole('textbox', { name: 'Amount' })

  await userEvent.clear(field)
  await userEvent.type(field, '25')

  await expect(field).toHaveValue('25')
  await expect(hearTypedAmount).not.toHaveBeenCalled()

  await userEvent.tab()

  await expect(hearTypedAmount).toHaveBeenLastCalledWith(25)

  await userEvent.clear(field)
  await userEvent.type(field, '99{Enter}')

  await expect(field).toHaveValue('30')
  await expect(hearTypedAmount).toHaveBeenLastCalledWith(30)
}

async function pressPlusToTheEnd({ canvas, userEvent }: PlayStep) {
  const plus = canvas.getByRole('button', { name: 'Increase' })

  await userEvent.click(plus)

  await expect(canvas.getByRole('textbox', { name: 'Amount' })).toHaveValue(
    '10',
  )
  await expect(plus).toBeDisabled()
}

export const Default: Story = {}

export const AnyAllowedNumberCanBeTyped: Story = {
  render: showTenToThirty,
  play: typeTwentyFive,
}

export const StopsAtTheHighestNumber: Story = {
  render: showStepsThatStopShort,
  play: pressPlusToTheEnd,
}
