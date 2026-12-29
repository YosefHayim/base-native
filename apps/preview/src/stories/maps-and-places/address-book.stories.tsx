import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, fn, waitFor } from 'storybook/test'
import { AddressBook } from 'touchmade/address-book'

import copy from '@/copy/address-book.json'
import { AddressBookExamples } from '@/examples/maps-and-places/address-book-examples'
import {
  cabin,
  home,
  office,
  parents,
} from '@/examples/maps-and-places/address-book-places'
import { wait, waitForFrame } from '@/stories/steps/wait'

const meta = {
  title: 'Address book',
  component: AddressBook,
  args: {
    addresses: [home, office, cabin, parents],
    defaultValue: home.id,
    entrance: 'none',
    label: copy.sampleLabel,
    onAddPress: fn(),
    onDefaultAddressChange: fn(),
    onEditPress: fn(),
    onRemove: fn(),
    onValueChange: fn(),
  },
} satisfies Meta<typeof AddressBook>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const WAITING_TIME = { timeout: 5000 }
const ROWS_ARE_STILL = 800
const HOME = 'Home, Noa Lindqvist, Lindenstraße 14, 10969 Berlin, Germany'
const OFFICE =
  'Office, Hanabi Studio, 4F, 1-9-1 Marunouchi, Chiyoda-ku, Tokyo 100-0005, Japan'
const PARENTS = 'Mum and Dad, 12 Orchard Lane, Galway, H91 E2K3, Ireland'

async function chooseWithTheKeyboard({ canvas, userEvent, args }: PlayStep) {
  await userEvent.click(canvas.getByRole('radio', { name: OFFICE }))
  await expect(args.onValueChange).toHaveBeenLastCalledWith(office.id)

  // Nothing can be sent to the cabin, so it is passed over.
  await userEvent.keyboard('{ArrowDown}')
  await expect(args.onValueChange).toHaveBeenLastCalledWith(parents.id)
  await expect(canvas.getByRole('radio', { name: PARENTS })).toHaveFocus()
}

async function removeHome({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'More for Home' }))
  await userEvent.click(canvas.getByRole('button', { name: 'Remove: Home' }))
}

async function removeAndUndo(step: PlayStep) {
  const { canvas, userEvent, args } = step

  await removeHome(step)
  await expect(args.onValueChange).toHaveBeenLastCalledWith(null)
  await expect(
    canvas.getByRole('radio', { name: `${OFFICE}, Default` }),
  ).toBeInTheDocument()

  await userEvent.click(await canvas.findByRole('button', { name: 'Undo' }))
  await expect(args.onValueChange).toHaveBeenLastCalledWith(home.id)
  await expect(
    await canvas.findByRole('radio', { name: `${HOME}, Default` }),
  ).toBeChecked()
  await expect(args.onRemove).not.toHaveBeenCalled()
  await expect(args.onDefaultAddressChange).not.toHaveBeenCalled()
}

async function removeTheDefault(step: PlayStep) {
  const { canvas, userEvent, args } = step

  await removeHome(step)
  // Presses somewhere else, so neither the mouse nor the focus is on the row.
  await userEvent.click(canvas.getByText(copy.sampleLabel))

  await waitFor(async function hearTheNewDefault() {
    await expect(args.onRemove).toHaveBeenCalledExactlyOnceWith(home.id)
    await expect(args.onDefaultAddressChange).toHaveBeenCalledExactlyOnceWith(
      office.id,
    )
  }, WAITING_TIME)
}

async function removeTheLast(step: PlayStep) {
  const { canvas, userEvent, args } = step

  await removeHome(step)
  await userEvent.click(canvas.getByText(copy.sampleLabel))

  await expect(
    await canvas.findByText('No saved addresses yet', {}, WAITING_TIME),
  ).toBeInTheDocument()
  await waitFor(async function hearThatThereIsNone() {
    await expect(args.onDefaultAddressChange).toHaveBeenCalledExactlyOnceWith(
      null,
    )
  })
}

async function failToRemove(step: PlayStep) {
  const { canvas, userEvent, args } = step

  await removeHome(step)
  await userEvent.click(canvas.getByText(copy.sampleLabel))

  const problems = await canvas.findAllByText(
    'This address could not be removed. Try again.',
    {},
    WAITING_TIME,
  )

  await expect(problems.length).toBeGreaterThan(0)
  await expect(args.onDefaultAddressChange).not.toHaveBeenCalled()
}

async function makeOfficeTheDefault({ canvas, userEvent, args }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'More for Office' }))
  await userEvent.click(
    canvas.getByRole('button', { name: 'Make default: Office' }),
  )
  await expect(args.onDefaultAddressChange).toHaveBeenCalledExactlyOnceWith(
    office.id,
  )
  await expect(
    canvas.getByRole('radio', { name: `${OFFICE}, Default` }),
  ).toBeInTheDocument()
}

let answerFromTheServer: (() => void) | undefined

// The story decides when the server answers.
function waitForAnswer() {
  return new Promise<void>(function keepAnswer(answer) {
    answerFromTheServer = answer
  })
}

async function chooseAnotherDefaultMeanwhile(step: PlayStep) {
  const { canvas, userEvent, args } = step

  await removeHome(step)
  await userEvent.click(canvas.getByText(copy.sampleLabel))
  await waitFor(async function waitForTheServer() {
    await expect(args.onRemove).toHaveBeenCalledExactlyOnceWith(home.id)
  }, WAITING_TIME)

  await userEvent.click(
    canvas.getByRole('button', { name: 'More for Mum and Dad' }),
  )
  await userEvent.click(
    canvas.getByRole('button', { name: 'Make default: Mum and Dad' }),
  )

  answerFromTheServer?.()
  // Everything that follows the answer runs first.
  await waitForFrame()
  await expect(args.onDefaultAddressChange).toHaveBeenCalledExactlyOnceWith(
    parents.id,
  )
}

async function removeTheNextOneMeanwhile(step: PlayStep) {
  const { canvas, userEvent, args } = step

  await removeHome(step)
  await userEvent.click(canvas.getByText(copy.sampleLabel))
  await waitFor(async function waitForTheServer() {
    await expect(args.onRemove).toHaveBeenCalledExactlyOnceWith(home.id)
  }, WAITING_TIME)

  const answerAboutHome = answerFromTheServer

  // The rows moved up, and for a moment they ignore every press.
  await wait(ROWS_ARE_STILL)
  await userEvent.click(canvas.getByRole('button', { name: 'More for Office' }))
  await userEvent.click(canvas.getByRole('button', { name: 'Remove: Office' }))
  await expect(canvas.getByRole('button', { name: 'Undo' })).toBeVisible()

  answerAboutHome?.()
  await waitFor(async function hearTheNewDefault() {
    await expect(args.onDefaultAddressChange).toHaveBeenCalledExactlyOnceWith(
      cabin.id,
    )
  })
}

export const Keyboard: Story = { play: chooseWithTheKeyboard }

export const Undo: Story = { play: removeAndUndo }

export const RemovedDefault: Story = {
  args: { undoSeconds: 1 },
  play: removeTheDefault,
}

export const RemovedLast: Story = {
  args: { addresses: [home], undoSeconds: 1 },
  play: removeTheLast,
}

export const FailedRemoval: Story = {
  args: {
    undoSeconds: 1,
    onRemove: fn(async function loseConnection() {
      throw new Error('Network request failed')
    }),
  },
  play: failToRemove,
}

export const DefaultChosenWhileTheServerAnswers: Story = {
  args: {
    undoSeconds: 1,
    onRemove: fn(waitForAnswer),
  },
  play: chooseAnotherDefaultMeanwhile,
}

export const NextOneRemovedWhileTheServerAnswers: Story = {
  args: {
    undoSeconds: 1,
    onRemove: fn(waitForAnswer),
  },
  play: removeTheNextOneMeanwhile,
}

export const MakeDefault: Story = { play: makeOfficeTheDefault }

export const EveryState: Story = {
  render: function showEveryState() {
    return <AddressBookExamples />
  },
}
