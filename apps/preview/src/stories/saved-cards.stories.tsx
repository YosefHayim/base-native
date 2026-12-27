import type { Meta, StoryObj } from '@storybook/react-native'
import { Button } from 'base-native/button'
import { SavedCards } from 'base-native/saved-cards'
import { type ComponentProps, useState } from 'react'
import { AccessibilityInfo, Platform, View } from 'react-native'
import { expect, fireEvent, fn, spyOn, waitFor } from 'storybook/test'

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

async function removeForGood(step: PlayStep) {
  await removeDailyCard(step)
  await waitUntilDailyIsRemoved(step)
}

async function failToRemove(step: PlayStep) {
  const { canvas } = step

  await removeDailyCard(step)

  const problems = await canvas.findAllByText(
    'This card could not be removed. Try again.',
    {},
    WAITING_TIME,
  )

  await expect(problems.length).toBeGreaterThan(0)
  // The card fades in again.
  await waitFor(async function findTheCardAgain() {
    await expect(
      canvas.getByRole('button', { name: REMOVE_DAILY }),
    ).toBeVisible()
  })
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

function wait(milliseconds: number) {
  return new Promise(function waitForIt(resolve) {
    setTimeout(resolve, milliseconds)
  })
}

async function removeDailyCard({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Edit' }))
  await userEvent.click(canvas.getByRole('button', { name: REMOVE_DAILY }))
  // Presses somewhere else, so neither the mouse nor the focus is on the row.
  await userEvent.click(canvas.getByText(copy.sampleLabel))
}

function waitUntilDailyIsRemoved({ args }: PlayStep) {
  return waitFor(async function findRemovedCard() {
    await expect(args.onRemove).toHaveBeenCalledExactlyOnceWith(dailyCard.id)
  }, WAITING_TIME)
}

async function pressAMomentTooLate(step: PlayStep) {
  const { canvas, userEvent } = step

  await removeDailyCard(step)
  await waitUntilDailyIsRemoved(step)

  const removeNext = canvas.getByRole('button', { name: REMOVE_WORK })

  await userEvent.click(removeNext)
  await expect(canvas.queryByRole('button', { name: 'Undo' })).toBeNull()

  await wait(ROWS_ARE_STILL)
  await userEvent.click(removeNext)
  await expect(
    await canvas.findByRole('button', { name: 'Undo' }),
  ).toBeVisible()
}

async function letGoAfterTheRowsMoved(step: PlayStep) {
  const { canvas } = step

  await removeDailyCard(step)

  const removeNext = canvas.getByRole('button', { name: REMOVE_WORK })

  await fireEvent.pointerDown(removeNext)
  await waitUntilDailyIsRemoved(step)
  await wait(ROWS_ARE_STILL)
  await fireEvent.pointerUp(removeNext)
  await fireEvent.click(removeNext)
  await expect(canvas.queryByRole('button', { name: 'Undo' })).toBeNull()
}

async function stayOnTheRow(step: PlayStep) {
  const { canvas, userEvent, args } = step

  await removeDailyCard(step)

  const undoButton = canvas.getByRole('button', { name: 'Undo' })

  await userEvent.hover(undoButton)
  await wait(TIME_IS_OVER)
  await expect(args.onRemove).not.toHaveBeenCalled()

  await fireEvent.touchStart(undoButton)
  await userEvent.hover(canvas.getByText(copy.sampleLabel))
  await wait(TIME_IS_OVER)
  await expect(args.onRemove).not.toHaveBeenCalled()

  undoButton.focus()
  await fireEvent.touchEnd(undoButton)
  await wait(TIME_IS_OVER)
  await expect(args.onRemove).not.toHaveBeenCalled()

  undoButton.blur()
  await waitUntilDailyIsRemoved(step)
}

async function takeTimeWithAScreenReader(step: PlayStep) {
  await removeDailyCard(step)
  await wait(TIME_IS_OVER)
  await expect(step.args.onRemove).not.toHaveBeenCalled()
  await waitUntilDailyIsRemoved(step)
}

function pretendScreenReaderOnIphone() {
  const usualPlatform = Platform.OS
  const reader = spyOn(AccessibilityInfo, 'isScreenReaderEnabled')

  reader.mockResolvedValue(true)
  Platform.OS = 'ios'

  return function stopPretending() {
    Platform.OS = usualPlatform
    reader.mockRestore()
  }
}

const REMOVE_WORK = 'Remove: Mastercard, ending in 8210'
const ROWS_ARE_STILL = 800
const TIME_IS_OVER = 1400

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

export const UndoPressedTooLate: Story = {
  args: {
    undoSeconds: 1,
  },
  play: pressAMomentTooLate,
}

export const PressFromBeforeTheMovement: Story = {
  args: {
    undoSeconds: 1,
  },
  play: letGoAfterTheRowsMoved,
}

export const TimeWaitsForSomebodyOnTheRow: Story = {
  args: {
    undoSeconds: 1,
  },
  play: stayOnTheRow,
}

export const MoreTimeWithAScreenReader: Story = {
  args: {
    undoSeconds: 0.3,
  },
  beforeEach: pretendScreenReaderOnIphone,
  play: takeTimeWithAScreenReader,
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
