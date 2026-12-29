import type { Meta, StoryObj } from '@storybook/react-native'
import { expect } from 'storybook/test'

import copy from '@/copy/money-field.json'
import { MoneyFieldExamples } from '@/examples/fields/money-field-examples'
import { MoneyFieldShowcase } from '@/examples/fields/money-field-showcase'

const meta = {
  title: 'Money field',
  component: MoneyFieldShowcase,
} satisfies Meta<typeof MoneyFieldShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function typeAnAmount({ canvas, userEvent }: PlayStep) {
  const bill = canvas.getByRole('textbox', {
    name: `${copy.showcaseBill}, USD`,
  })

  await userEvent.clear(bill)
  await userEvent.type(bill, '12345.6')
  await expect(bill).toHaveValue('12,345.6')

  await userEvent.tab()
  await expect(bill).toHaveValue('12,345.60')
  await expect(canvas.getByText('$3,093.40')).toBeVisible()
}

async function typeInTheMiddle({ canvas, userEvent }: PlayStep) {
  const bill = canvas.getByRole<HTMLInputElement>('textbox', {
    name: `${copy.showcaseBill}, USD`,
  })

  await userEvent.clear(bill)
  await userEvent.type(bill, '1234')

  // The caret goes behind the 1, and two more digits belong right there.
  await userEvent.type(bill, '56', {
    initialSelectionStart: 1,
    initialSelectionEnd: 1,
  })

  await expect(bill).toHaveValue('156,234')
  await expect(bill.selectionStart).toBe(3)
}

async function typeInGerman({ canvas, userEvent }: PlayStep) {
  const rent = canvas.getByRole('textbox', { name: `${copy.euroLabel}, EUR` })

  await userEvent.clear(rent)
  await userEvent.type(rent, '1450,5')
  await userEvent.tab()

  await expect(rent).toHaveValue('1.450,50')
}

function showPreview() {
  return <MoneyFieldExamples />
}

export const TypedAmount: Story = {
  play: typeAnAmount,
}

export const TypedInTheMiddle: Story = {
  play: typeInTheMiddle,
}

export const TypedInGermany: Story = {
  render: showPreview,
  play: typeInGerman,
}
