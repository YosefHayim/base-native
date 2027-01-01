import type { Meta, StoryObj } from '@storybook/react-native'
import { expect } from 'storybook/test'

import { NumberKeypadExamples } from '@/examples/fields/number-keypad-examples'
import { NumberKeypadShowcase } from '@/examples/fields/number-keypad-showcase'

const meta = {
  title: 'Number keypad',
  component: NumberKeypadShowcase,
} satisfies Meta<typeof NumberKeypadShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function sendMoney({ canvas, userEvent }: PlayStep) {
  const deleteKey = canvas.getByRole('button', { name: 'Delete' })

  await userEvent.click(canvas.getByRole('button', { name: '1' }))
  await userEvent.click(canvas.getByRole('button', { name: '2' }))
  await expect(canvas.getByText('$12')).toBeVisible()

  await userEvent.keyboard('00')
  await expect(canvas.getByText('$1,200')).toBeVisible()

  await userEvent.keyboard('0')
  await expect(canvas.getByRole('alert')).toHaveTextContent(
    'That is $10,750.00 more than you have',
  )
  await expect(
    canvas.getByRole('button', { name: 'Send $12,000.00' }),
  ).toHaveAttribute('aria-disabled', 'true')

  await userEvent.click(deleteKey)
  await userEvent.keyboard('{Backspace}')
  await expect(canvas.getByText('$120')).toBeVisible()

  await userEvent.click(canvas.getByRole('button', { name: 'Send $120.00' }))
  await expect(canvas.getByText('$1,130.00 left in your account')).toBeVisible()
}

async function emptyAmount({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: '7' }))
  await userEvent.keyboard('50')
  await expect(canvas.getByText('$750')).toBeVisible()

  const deleteKey = canvas.getByRole('button', { name: 'Delete' })

  await userEvent.pointer({ target: deleteKey, keys: '[MouseLeft>]' })
  await expect(await canvas.findByText('$0')).toBeVisible()
  await userEvent.pointer({ target: deleteKey, keys: '[/MouseLeft]' })

  await expect(canvas.getByText('$0')).toBeVisible()
}

function showExamples() {
  return <NumberKeypadExamples />
}

async function unlock({ canvas, userEvent }: PlayStep) {
  const firstKey = canvas.getAllByRole('button', { name: '1' })[0]

  if (firstKey == null) {
    throw new Error('The keypad has no key 1')
  }

  await userEvent.click(firstKey)
  await userEvent.keyboard('111')
  await expect(canvas.getByText('Wrong code. It is 2580.')).toBeVisible()

  await userEvent.keyboard('2580')
  await expect(canvas.getByText('Unlocked')).toBeVisible()
}

export const SendMoney: Story = { play: sendMoney }

export const HoldDeleteToEmpty: Story = { play: emptyAmount }

export const UnlockWithCode: Story = { render: showExamples, play: unlock }
