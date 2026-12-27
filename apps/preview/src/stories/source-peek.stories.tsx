import type { Meta, StoryObj } from '@storybook/react-native'
import { Button } from 'base-native/button'
import { SourcePeek } from 'base-native/source-peek'
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native'
import { expect, screen, waitFor } from 'storybook/test'

import copy from '@/copy/source-peek.json'
import { SourcePeekShowcase } from '@/pages/source-peek-showcase'

const meta = {
  title: 'Source peek',
  component: SourcePeekShowcase,
} satisfies Meta<typeof SourcePeekShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const PLAIN_LINE = 'Line without a number'
const NUMBERED_LINE = 'Line with a number'
const LONG_PAGE = 'Long page'
const QUESTION_FIELD = 'Your next question'
const SHARE = 'Share'
const FIRST_SOURCE = { name: 'Open, The six-hour cup' }

async function cardIsGone() {
  await waitFor(async function isGone() {
    await expect(screen.queryByRole('dialog')).toBeNull()
    await expect(screen.queryByRole('link', FIRST_SOURCE)).toBeNull()
  })
}

async function readTheSource({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Source 1' }))

  const openLink = await screen.findByRole('link', {
    name: 'Open, The six-hour cup',
  })

  await waitFor(async function isMarked() {
    await expect(screen.getByText('slept 41 minutes less')).toBeVisible()
  })

  await userEvent.click(openLink)
  await userEvent.keyboard('{Escape}')
  await cardIsGone()

  await expect(
    canvas.getByText('Your app now opens “The six-hour cup”'),
  ).toBeVisible()
}

async function turnThePages({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Source 1–3' }))

  const next = await screen.findByRole('button', { name: 'Next source' })
  const previous = screen.getByRole('button', { name: 'Previous source' })

  await expect(previous).toBeDisabled()

  await userEvent.click(next)
  await userEvent.click(next)

  await waitFor(async function hasTurned() {
    await expect(screen.getByText('3 / 3')).toBeVisible()
  })

  await expect(next).toBeDisabled()
  await expect(
    screen.getByRole('link', { name: 'Open, Advice for light sleepers' }),
  ).toBeVisible()
  await expect(
    screen.queryByRole('link', { name: 'Open, The six-hour cup' }),
  ).toBeNull()
}

async function useTheKeyboard({ canvas, userEvent }: PlayStep) {
  const number = canvas.getByRole('button', { name: 'Source 1' })

  number.focus()
  await userEvent.keyboard('{Enter}')
  await screen.findByRole('dialog', { name: 'Source 1' })

  await userEvent.keyboard('{Escape}')
  await cardIsGone()

  await expect(number).toHaveFocus()
}

function LongPage() {
  return (
    <ScrollView accessibilityLabel={LONG_PAGE} style={looks.page}>
      <TextInput accessibilityLabel={QUESTION_FIELD} style={looks.field} />
      <Button entrance="none" label={SHARE} />
      <Text style={looks.words}>
        {copy.oneSentence}
        <SourcePeek label="1" sources={copy.sources.slice(0, 1)} />
      </Text>
      <View style={looks.longText} />
    </ScrollView>
  )
}

async function restTheMouse({ canvas, userEvent }: PlayStep) {
  await userEvent.hover(canvas.getByRole('button', { name: 'Source 1' }))
  await screen.findByRole('link', FIRST_SOURCE)
}

async function readOnUnderTheMouse(step: PlayStep) {
  const { canvas } = step
  const page = canvas.getByLabelText(LONG_PAGE)
  const field = canvas.getByLabelText(QUESTION_FIELD)

  field.focus()
  await restTheMouse(step)

  await expect(field).toHaveFocus()
  await expect(isUnderTheFinger(canvas.getByText(SHARE))).toBe(true)

  page.scrollTop = 30
  await cardIsGone()

  await expect(field).toHaveFocus()
}

async function moveOntoTheCardAndAway(step: PlayStep) {
  const { canvas, userEvent } = step

  await restTheMouse(step)
  await userEvent.hover(screen.getByRole('link', FIRST_SOURCE))
  await waitLongerThanTheCardWould()

  await expect(screen.getByRole('link', FIRST_SOURCE)).toBeVisible()

  await userEvent.hover(canvas.getByText(SHARE))
  await cardIsGone()
}

async function pinTheRestingCard(step: PlayStep) {
  const { canvas, userEvent } = step
  const number = canvas.getByRole('button', { name: 'Source 1' })

  await restTheMouse(step)
  await userEvent.click(number)

  const card = await screen.findByRole('dialog', { name: 'Source 1' })

  await waitFor(async function focusMovedIn() {
    await expect(card.contains(document.activeElement)).toBe(true)
  })

  await userEvent.hover(canvas.getByLabelText(QUESTION_FIELD))
  await waitLongerThanTheCardWould()
  await expect(card).toBeVisible()

  await userEvent.click(canvas.getByLabelText(LONG_PAGE))
  await cardIsGone()
  await expect(number).toHaveFocus()
}

async function pressTheNumberTwice({ canvas, userEvent }: PlayStep) {
  const number = canvas.getByRole('button', { name: 'Source 1' })

  await userEvent.click(number)
  await screen.findByRole('dialog', { name: 'Source 1' })

  await userEvent.click(number)
  await cardIsGone()
}

function isUnderTheFinger(element: HTMLElement): boolean {
  const { left, top, width, height } = element.getBoundingClientRect()
  const touched = document.elementFromPoint(left + width / 2, top + height / 2)

  return element.contains(touched)
}

function waitLongerThanTheCardWould() {
  return new Promise(function wait(finish) {
    setTimeout(finish, 600)
  })
}

function TwoLines() {
  return (
    <View style={looks.lines}>
      <View accessibilityLabel={PLAIN_LINE}>
        <Text style={looks.words}>{copy.oneSentence}</Text>
      </View>
      <View accessibilityLabel={NUMBERED_LINE}>
        <Text style={looks.words}>
          {copy.oneSentence}
          <SourcePeek label="1" sources={copy.sources} />
        </Text>
      </View>
    </View>
  )
}

async function measureLines({ canvas }: PlayStep) {
  const plain = canvas.getByLabelText(PLAIN_LINE).getBoundingClientRect()
  const numbered = canvas.getByLabelText(NUMBERED_LINE).getBoundingClientRect()

  await expect(numbered.height).toBe(plain.height)
}

const looks = StyleSheet.create({
  page: {
    height: 400,
  },
  field: {
    height: 40,
  },
  longText: {
    height: 1500,
  },
  lines: {
    width: 600,
  },
  words: {
    fontSize: 14,
    lineHeight: 20,
  },
})

export const ReadingTheSource: Story = {
  play: readTheSource,
}

export const TurningThePages: Story = {
  play: turnThePages,
}

export const ByKeyboard: Story = {
  play: useTheKeyboard,
}

export const RestingMouseTakesNothingOver: Story = {
  render: LongPage,
  play: readOnUnderTheMouse,
}

export const RestingMouseMovesOntoTheCard: Story = {
  render: LongPage,
  play: moveOntoTheCardAndAway,
}

export const PressPinsTheCard: Story = {
  render: LongPage,
  play: pinTheRestingCard,
}

export const SecondPressCloses: Story = {
  play: pressTheNumberTwice,
}

export const LineKeepsItsHeight: Story = {
  render: TwoLines,
  play: measureLines,
}
