import type { Meta, StoryObj } from '@storybook/react-native'
import { type ComponentProps, useState } from 'react'
import { expect, fn, waitFor } from 'storybook/test'
import { type ReturnableItem, ReturnItems } from 'touchmade/return-items'

import copy from '@/copy/return-items.json'
import { ReturnItemsExamples } from '@/examples/shop/return-items-examples'
import {
  answerForOne,
  bowl,
  card,
  changedMind,
  credit,
  damaged,
  glaze,
  mug,
  print,
  reasons,
  returnDay,
  somethingElse,
  vase,
} from '@/examples/shop/return-items-order'
import { ReturnItemsShowcase } from '@/examples/shop/return-items-showcase'

const meta = {
  title: 'Return items',
  component: ReturnItems,
  args: {
    currency: 'USD',
    entrance: 'none',
    items: [mug, bowl, vase, print],
    locale: copy.locale,
    reasons,
    refunds: [card, credit],
    today: returnDay,
    onAddPhoto: fn(),
    onSend: fn(async function takeRequest() {}),
  },
} satisfies Meta<typeof ReturnItems>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const SEND = { name: 'Send request' }
const MUG = { name: /^Speckled mug/ }
const BOWL = { name: /^Breakfast bowl/ }

async function returnTwoOfFour({ canvas, userEvent, args }: PlayStep) {
  await userEvent.click(canvas.getByRole('checkbox', MUG))
  await userEvent.click(canvas.getByRole('button', { name: 'Increase' }))
  await userEvent.click(
    canvas.getByRole('radio', { name: copy.reasons.changed }),
  )
  await userEvent.click(canvas.getByRole('radio', { name: /^Store credit/ }))
  await expect(canvas.getByText('Extra from the shop')).toBeVisible()

  await userEvent.dblClick(canvas.getByRole('button', SEND))
  await waitFor(async function hearThatItIsSent() {
    await expect(canvas.queryByRole('button', SEND)).toBeNull()
  })
  await expect(canvas.getAllByText('Request sent')[0]).toBeInTheDocument()
  await expect(canvas.getByRole('checkbox', MUG)).toHaveAttribute(
    'aria-disabled',
    'true',
  )
  await expect(args.onSend).toHaveBeenCalledExactlyOnceWith({
    lines: [{ itemId: 'mug', quantity: 2, reasonId: changedMind.id, note: '' }],
    refundId: credit.id,
  })
}

async function readWhatIsMissing({ canvas, userEvent, args }: PlayStep) {
  await userEvent.click(canvas.getByRole('checkbox', BOWL))
  await userEvent.click(canvas.getByRole('button', SEND))
  await expect(canvas.getAllByText('2 answers are missing')[0]).toBeVisible()
  await expect(canvas.getByText('Choose a reason')).toBeVisible()

  await userEvent.click(
    canvas.getByRole('radio', { name: copy.reasons.damaged }),
  )
  await expect(canvas.getByText('Add at least one photo')).toBeVisible()
  await userEvent.click(canvas.getByRole('button', { name: 'Add a photo' }))
  await expect(args.onAddPhoto).toHaveBeenCalledExactlyOnceWith(bowl.id)
  await expect(args.onSend).not.toHaveBeenCalled()
}

async function readWhyItStays({ canvas }: PlayStep) {
  await expect(canvas.getByText('The last day was Feb 28, 2027')).toBeVisible()
  await expect(canvas.getByText(copy.madeForYou)).toBeVisible()
  await expect(canvas.getByText('Already returned')).toBeVisible()
  await expect(canvas.getAllByRole('checkbox')).toHaveLength(2)
}

async function letGoByMistake({ canvas, userEvent }: PlayStep) {
  const chosenReason = { name: copy.reasons.damaged, checked: true }

  await userEvent.click(canvas.getByRole('checkbox', BOWL))
  await waitFor(async function hideQuestions() {
    await expect(canvas.queryByRole('radio', chosenReason)).toBeNull()
  })
  await userEvent.click(canvas.getByRole('checkbox', BOWL))
  await waitFor(async function findOldAnswer() {
    await expect(canvas.getByRole('radio', chosenReason)).toBeVisible()
  })
}

async function keepAnswersAfterNoNetwork({ canvas, userEvent }: PlayStep) {
  await userEvent.type(
    canvas.getByRole('textbox', { name: 'What is wrong with it?' }),
    'Wrong color',
  )
  await userEvent.click(canvas.getByRole('button', SEND))
  await waitFor(async function hearThatItFailed() {
    await expect(canvas.getAllByText(/It was not sent/)[0]).toBeInTheDocument()
  })
  await expect(
    canvas.getByRole('radio', { name: copy.reasons.other, checked: true }),
  ).toBeVisible()
  await expect(canvas.getByRole('spinbutton')).toHaveValue('2')
  await expect(canvas.getByDisplayValue('Wrong color')).toBeVisible()
  await expect(
    canvas.getByRole('radio', { name: /^Store credit/, checked: true }),
  ).toBeVisible()
}

async function keepWhatWasSent({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', SEND))
  await waitFor(async function hearThatItIsSent() {
    await expect(canvas.queryByRole('button', SEND)).toBeNull()
  })
  await expect(canvas.getByRole('checkbox', MUG)).toBeVisible()
  await expect(canvas.queryByText(/missing/)).toBeNull()
}

async function emptyTheNumber({ canvas, userEvent, args }: PlayStep) {
  await userEvent.clear(canvas.getByRole('spinbutton'))
  await userEvent.click(canvas.getByRole('button', SEND))
  await expect(canvas.getByText('Write how many')).toBeVisible()
  await expect(args.onSend).not.toHaveBeenCalled()

  await userEvent.type(canvas.getByRole('spinbutton'), '3')
  await userEvent.click(canvas.getByRole('button', SEND))
  await waitFor(async function sendThree() {
    await expect(args.onSend).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({
        lines: [expect.objectContaining({ quantity: 3 })],
      }),
    )
  })
}

// Its app takes the item off the list before it says that it was sent.
function ReturnThatRefreshesFirst(
  returnProps: ComponentProps<typeof ReturnItems>,
) {
  const [items, setItems] = useState<readonly ReturnableItem[]>([mug])

  async function sendAndRefresh() {
    setItems([])
    await new Promise(function waitForShop(resolve) {
      setTimeout(resolve, 100)
    })
  }

  return <ReturnItems {...returnProps} items={items} onSend={sendAndRefresh} />
}

const oneMug = answerForOne({ itemId: mug.id, reasonId: changedMind.id })

export const PartOfAQuantity: Story = { play: returnTwoOfFour }

export const MissingAnswers: Story = { play: readWhatIsMissing }

export const ItemsThatStay: Story = {
  args: { items: [mug, bowl, vase, print, glaze] },
  play: readWhyItStays,
}

export const SlipOfTheFinger: Story = {
  args: {
    defaultValue: answerForOne({ itemId: bowl.id, reasonId: damaged.id }),
  },
  play: letGoByMistake,
}

export const NoNetwork: Story = {
  args: {
    defaultValue: answerForOne({
      itemId: mug.id,
      quantity: 2,
      reasonId: somethingElse.id,
      refundId: credit.id,
    }),
    onSend: fn(async function failOnTheWay() {
      throw new Error('No network')
    }),
  },
  play: keepAnswersAfterNoNetwork,
}

export const RefreshedWhileSending: Story = {
  args: { defaultValue: oneMug },
  render: function showRefreshingOrder(returnProps) {
    return <ReturnThatRefreshesFirst {...returnProps} />
  },
  play: keepWhatWasSent,
}

export const EmptyNumber: Story = {
  args: { defaultValue: oneMug },
  play: emptyTheNumber,
}

export const Showcase: Story = {
  render: function showShowcase() {
    return <ReturnItemsShowcase />
  },
}

export const EveryState: Story = {
  render: function showEveryState() {
    return <ReturnItemsExamples />
  },
}
