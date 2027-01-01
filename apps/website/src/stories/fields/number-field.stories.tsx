import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, fireEvent, waitFor } from 'storybook/test'

import copy from '@/copy/number-field.json'
import { NumberFieldExamples } from '@/examples/fields/number-field-examples'
import { NumberFieldShowcase } from '@/examples/fields/number-field-showcase'

const meta = {
  title: 'Number field',
  component: NumberFieldShowcase,
} satisfies Meta<typeof NumberFieldShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function typePastTheLimit({ canvas, userEvent }: PlayStep) {
  const guests = canvas.getByRole('spinbutton', { name: copy.showcaseGuests })

  await userEvent.clear(guests)
  await userEvent.type(guests, '30')
  await expect(canvas.getByText('Highest: 8')).toBeVisible()

  await userEvent.tab()
  await expect(guests).toHaveValue('8')

  const [increase] = canvas.getAllByRole('button', { name: 'Increase' })
  const [decrease] = canvas.getAllByRole('button', { name: 'Decrease' })

  await expect(increase).toHaveAttribute('aria-disabled', 'true')
  await expect(decrease).not.toHaveAttribute('aria-disabled', 'true')
}

async function stepWithButtonsAndKeys({ canvas, userEvent }: PlayStep) {
  const guests = canvas.getByRole('spinbutton', { name: copy.showcaseGuests })
  const [decrease] = canvas.getAllByRole('button', { name: 'Decrease' })

  if (decrease == null) {
    throw new Error('The minus is missing.')
  }

  await userEvent.click(decrease)
  await expect(guests).toHaveValue('3')

  await userEvent.click(guests)
  await userEvent.keyboard('{ArrowUp}{ArrowUp}')
  await expect(guests).toHaveValue('5')

  await userEvent.keyboard('{PageDown}')
  await expect(guests).toHaveValue('1')
}

async function pasteFromAnotherCountry({ canvas, userEvent }: PlayStep) {
  const area = canvas.getByRole('spinbutton', { name: copy.germanLabel })

  await userEvent.clear(area)
  await userEvent.click(area)
  await userEvent.paste('12,345.6')
  await expect(area).toHaveValue('12.345,6')
}

async function holdThePlus({ canvas }: PlayStep) {
  const nights = canvas.getByRole('spinbutton', { name: copy.showcaseNights })
  const increase = canvas.getAllByRole('button', { name: 'Increase' }).at(-1)

  if (increase == null) {
    throw new Error('The plus is missing.')
  }

  await fireEvent.mouseDown(increase)
  await waitFor(
    async function reachesTheEnd() {
      await expect(nights).toHaveValue('28')
    },
    { timeout: 5000 },
  )
  await fireEvent.mouseUp(increase)
}

function showPreview() {
  return <NumberFieldExamples />
}

export const PastTheLimit: Story = {
  play: typePastTheLimit,
}

export const StepByStep: Story = {
  play: stepWithButtonsAndKeys,
}

export const HeldPlus: Story = {
  play: holdThePlus,
}

export const PastedNumber: Story = {
  render: showPreview,
  play: pasteFromAnotherCountry,
}
