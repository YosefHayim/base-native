import type { Meta, StoryObj } from '@storybook/react-native'
import { Button } from 'base-native/button'
import { SavedCards } from 'base-native/saved-cards'
import { type ComponentProps, useState } from 'react'
import { View } from 'react-native'
import { expect, fn, waitFor } from 'storybook/test'

import copy from '@/copy/saved-cards.json'
import {
  dailyCard,
  oldCard,
  walletDay,
  workCard,
} from '@/pages/saved-cards-wallet'

const meta = {
  title: 'Saved cards',
  component: SavedCards,
  args: {
    cards: [dailyCard, workCard, oldCard],
    defaultValue: dailyCard.id,
    label: copy.sampleLabel,
    today: walletDay,
    onAddPress: fn(),
    onRemove: fn(),
    onRenewPress: fn(),
    onValueChange: fn(),
  },
} satisfies Meta<typeof SavedCards>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const DAILY_NAME = 'Visa, ending in 4242, Expires 08/29'
const WORK_NAME = 'Mastercard, ending in 8210, Expires soon, 04/27'
const OLD_NAME = 'Visa, ending in 0037, Expired 01/27'
const REMOVE_DAILY = 'Remove: Visa, ending in 4242'
const WAITING_TIME = { timeout: 5000 }

async function chooseWithTheKeyboard({ canvas, userEvent, args }: PlayStep) {
  await userEvent.click(canvas.getByRole('radio', { name: WORK_NAME }))
  await expect(args.onValueChange).toHaveBeenLastCalledWith(workCard.id)

  // The expired card is skipped, so the next one is the first again.
  await userEvent.keyboard('{ArrowDown}')
  await expect(args.onValueChange).toHaveBeenLastCalledWith(dailyCard.id)
  await expect(canvas.getByRole('radio', { name: DAILY_NAME })).toHaveFocus()
}

async function renewTheExpiredCard({ canvas, userEvent, args }: PlayStep) {
  const expiredCard = canvas.getByRole('radio', { name: OLD_NAME })

  await expect(expiredCard).toHaveAttribute('aria-disabled', 'true')

  await userEvent.click(canvas.getByRole('button', { name: 'Update' }))
  await expect(args.onRenewPress).toHaveBeenCalledExactlyOnceWith(oldCard.id)
}

async function removeAndUndo({ canvas, userEvent, args }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Edit' }))
  await userEvent.click(canvas.getByRole('button', { name: REMOVE_DAILY }))
  await expect(args.onValueChange).toHaveBeenLastCalledWith(null)

  await userEvent.click(await canvas.findByRole('button', { name: 'Undo' }))
  await expect(args.onValueChange).toHaveBeenLastCalledWith(dailyCard.id)
  await expect(
    await canvas.findByRole('radio', { name: DAILY_NAME }),
  ).toBeChecked()
  await expect(args.onRemove).not.toHaveBeenCalled()
}

async function removeForGood({ canvas, userEvent, args }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Edit' }))
  await userEvent.click(canvas.getByRole('button', { name: REMOVE_DAILY }))

  await waitFor(async function findRemovedCard() {
    await expect(args.onRemove).toHaveBeenCalledExactlyOnceWith(dailyCard.id)
  }, WAITING_TIME)
}

async function failToRemove({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Edit' }))
  await userEvent.click(canvas.getByRole('button', { name: REMOVE_DAILY }))

  const problems = await canvas.findAllByText(
    'This card could not be removed. Try again.',
    {},
    WAITING_TIME,
  )

  await expect(problems.length).toBeGreaterThan(0)
  await expect(
    await canvas.findByRole('button', { name: REMOVE_DAILY }),
  ).toBeVisible()
}

async function findNoExpiredChoice({ canvas, args }: PlayStep) {
  await waitFor(async function hearThatNothingIsChosen() {
    await expect(args.onValueChange).toHaveBeenCalledExactlyOnceWith(null)
  })
  await expect(canvas.queryByRole('radio', { checked: true })).toBeNull()
}

// The app loads its cards again, and one is not among them any more.
async function loseTheChosenCard({ canvas, userEvent, args }: PlayStep) {
  await expect(args.onValueChange).not.toHaveBeenCalled()

  await userEvent.click(canvas.getByRole('button', { name: DROP_DAILY }))
  await expect(args.onValueChange).toHaveBeenCalledExactlyOnceWith(null)
}

async function loseTheRowWhileUndoing({ canvas, userEvent, args }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Edit' }))
  await userEvent.click(canvas.getByRole('button', { name: REMOVE_DAILY }))
  await userEvent.click(canvas.getByRole('button', { name: DROP_DAILY }))

  await waitFor(async function findRemovedCard() {
    await expect(args.onRemove).toHaveBeenCalledExactlyOnceWith(dailyCard.id)
  }, WAITING_TIME)

  await userEvent.click(canvas.getByRole('button', { name: BRING_ALL }))
  await expect(canvas.queryByRole('radio', { name: DAILY_NAME })).toBeNull()
}

const DROP_DAILY = 'Load cards without the first'
const BRING_ALL = 'Load all cards'

type SavedCardsProps = ComponentProps<typeof SavedCards>

function CardsThatChange(cardsProps: SavedCardsProps) {
  const [cards, setCards] = useState(cardsProps.cards)

  return (
    <View>
      <SavedCards {...cardsProps} cards={cards} />
      <Button
        label={DROP_DAILY}
        onPress={function dropDaily() {
          setCards(cardsProps.cards.slice(1))
        }}
      />
      <Button
        label={BRING_ALL}
        onPress={function bringAll() {
          setCards(cardsProps.cards)
        }}
      />
    </View>
  )
}

function showCardsThatChange(cardsProps: SavedCardsProps) {
  return <CardsThatChange {...cardsProps} />
}

export const ExpiredChoice: Story = {
  args: {
    defaultValue: oldCard.id,
  },
  play: findNoExpiredChoice,
}

export const ChoiceIsGone: Story = {
  render: showCardsThatChange,
  play: loseTheChosenCard,
}

export const RowGoneWhileUndoing: Story = {
  args: {
    undoSeconds: 1,
  },
  render: showCardsThatChange,
  play: loseTheRowWhileUndoing,
}

export const ChosenWithTheKeyboard: Story = {
  play: chooseWithTheKeyboard,
}

export const ExpiredCard: Story = {
  play: renewTheExpiredCard,
}

export const RemovedAndBroughtBack: Story = {
  play: removeAndUndo,
}

export const RemovedForGood: Story = {
  args: {
    undoSeconds: 1,
  },
  play: removeForGood,
}

export const NotRemoved: Story = {
  args: {
    undoSeconds: 1,
    onRemove: fn(async function failToAnswer() {
      throw new Error('No connection')
    }),
  },
  play: failToRemove,
}
