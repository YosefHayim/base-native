import type { Meta, StoryObj } from '@storybook/react-native'
import { AddressSearch } from 'base-native/address-search'
import { DirectionProvider } from 'base-native/direction'
import { expect, fn } from 'storybook/test'

import copy from '@/copy/address-search.json'
import {
  failToSearch,
  searchExampleAddresses,
} from '@/pages/address-search-service'

const meta = {
  title: 'Address search',
  component: AddressSearch,
  args: {
    label: copy.sampleLabel,
    onSearch: searchExampleAddresses,
    onValueChange: fn(),
  },
} satisfies Meta<typeof AddressSearch>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const ANSWER_TIME = { timeout: 5000 }
const FOUND_NAME = '12 Carter Street, Portland, OR 97204'
const NO_MATCH = 'No address found. Check the spelling, or enter it by hand.'

async function pickWithTheKeyboard({ canvas, userEvent }: PlayStep) {
  const search = canvas.getByLabelText(copy.sampleLabel)

  await userEvent.type(search, '12 carter apt 4b')

  const found = await canvas.findByRole(
    'button',
    { name: FOUND_NAME },
    ANSWER_TIME,
  )

  await userEvent.keyboard('{ArrowDown}')
  await expect(found).toHaveFocus()
  await userEvent.keyboard('{Enter}')

  const street = await canvas.findByLabelText('Street and number')

  await expect(street).toHaveValue('12 Carter Street')
  await expect(
    canvas.getByLabelText('Apartment or floor (optional)'),
  ).toHaveValue('apt 4b')
  await expect(canvas.getByLabelText('ZIP code')).toHaveValue('97204')
}

async function writeByHand({ canvas, userEvent, args }: PlayStep) {
  await userEvent.type(canvas.getByLabelText(copy.sampleLabel), 'zzzz road')
  await canvas.findAllByText(NO_MATCH, {}, ANSWER_TIME)

  await userEvent.click(
    canvas.getByRole('button', { name: 'Enter it by hand' }),
  )

  const street = await canvas.findByLabelText('Street and number')

  await expect(street).toHaveValue('zzzz road')
  await userEvent.type(canvas.getByLabelText('City'), 'Bend')
  await expect(args.onValueChange).toHaveBeenLastCalledWith(
    expect.objectContaining({ street: 'zzzz road', city: 'Bend' }),
  )
}

async function writeWhenTheSearchFails({ canvas, userEvent }: PlayStep) {
  await userEvent.type(canvas.getByLabelText(copy.sampleLabel), '12 carter')
  await expect(
    await canvas.findByRole('button', { name: 'Try again' }, ANSWER_TIME),
  ).toBeVisible()

  await userEvent.click(
    canvas.getByRole('button', { name: 'Enter it by hand' }),
  )
  await expect(await canvas.findByLabelText('City')).toBeVisible()
}

async function answerWithTheWords(search: string) {
  return [
    { id: search, title: `${search} Street`, address: { street: search } },
  ]
}

async function pressEnterTooEarly({ canvas, userEvent, args }: PlayStep) {
  const search = canvas.getByLabelText(copy.sampleLabel)

  await userEvent.type(search, '12 car')
  await canvas.findByRole('button', { name: '12 car Street' }, ANSWER_TIME)

  // The results still belong to "12 car".
  await userEvent.type(search, 'ter{Enter}')
  await expect(args.onValueChange).not.toHaveBeenCalled()

  await canvas.findByRole('button', { name: '12 carter Street' }, ANSWER_TIME)
  await userEvent.type(search, '{Enter}')
  await expect(args.onValueChange).toHaveBeenLastCalledWith(
    expect.objectContaining({ street: '12 carter' }),
  )
}

const HALF_A_SECOND = 500

async function pickSlowly() {
  await wait(HALF_A_SECOND)

  return { street: '12 Carter Street', city: 'Portland' }
}

function wait(milliseconds: number) {
  return new Promise(function startWaiting(resolve) {
    setTimeout(resolve, milliseconds)
  })
}

async function answerWithoutAddress() {
  return [{ id: 'carter', title: '12 Carter Street' }]
}

async function writeWhileTheAnswerIsLate({ canvas, userEvent }: PlayStep) {
  await userEvent.type(canvas.getByLabelText(copy.sampleLabel), '12 carter')
  await userEvent.click(
    await canvas.findByRole('button', { name: '12 Carter Street' }),
  )
  await userEvent.click(
    canvas.getByRole('button', { name: 'Enter it by hand' }),
  )

  const city = await canvas.findByLabelText('City')

  await userEvent.type(city, 'Bend')
  await wait(HALF_A_SECOND * 2)

  await expect(canvas.getByLabelText('City')).toHaveValue('Bend')
}

export const EnterTooEarly: Story = {
  args: {
    onSearch: answerWithTheWords,
  },
  play: pressEnterTooEarly,
}

export const LateAnswer: Story = {
  args: {
    onSearch: answerWithoutAddress,
    onPick: pickSlowly,
  },
  play: writeWhileTheAnswerIsLate,
}

// Where the middle of each thing stands, from the left edge.
function readPlaces(canvas: PlayStep['canvas']) {
  const search = canvas.getByLabelText(copy.sampleLabel)
  const byHand = canvas.getByRole('button', { name: 'Enter it by hand' })
  const byHandWords = canvas.getByText('Enter it by hand')

  return {
    search: readMiddle(search),
    searchSign: readMiddle(search.nextElementSibling),
    pencil: readMiddle(byHand.querySelector('svg')),
    byHandWords: readMiddle(byHandWords),
  }
}

function readMiddle(element: Element | null): number {
  if (element == null) {
    throw new Error('Nothing to measure')
  }

  const { left, width } = element.getBoundingClientRect()

  return left + width / 2
}

async function readFromTheLeft({ canvas }: PlayStep) {
  const places = readPlaces(canvas)

  await expect(places.searchSign).toBeGreaterThan(places.search)
  await expect(places.pencil).toBeLessThan(places.byHandWords)
}

async function readFromTheRight({ canvas }: PlayStep) {
  const places = readPlaces(canvas)

  await expect(places.searchSign).toBeLessThan(places.search)
  await expect(places.pencil).toBeGreaterThan(places.byHandWords)
}

export const LeftToRight: Story = {
  play: readFromTheLeft,
}

export const RightToLeft: Story = {
  render: function showRightToLeft(searchProps) {
    return (
      <DirectionProvider direction="rtl">
        <AddressSearch {...searchProps} />
      </DirectionProvider>
    )
  },
  play: readFromTheRight,
}

export const PickedWithTheKeyboard: Story = {
  play: pickWithTheKeyboard,
}

export const WrittenByHand: Story = {
  play: writeByHand,
}

export const FailedSearch: Story = {
  args: {
    onSearch: failToSearch,
  },
  play: writeWhenTheSearchFails,
}
