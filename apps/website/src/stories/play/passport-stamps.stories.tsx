import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { View } from 'react-native'
import { expect, waitFor } from 'storybook/test'
import { Button } from 'touchmade/button'
import { type PassportStamp, PassportStamps } from 'touchmade/passport-stamps'

import copy from '@/copy/passport-stamps.json'
import { PassportStampsExamples } from '@/examples/play/passport-stamps-examples'
import { PassportStampsShowcase } from '@/examples/play/passport-stamps-showcase'

const meta = {
  title: 'Passport stamps',
  component: PassportStampsShowcase,
} satisfies Meta<typeof PassportStampsShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function readsAStampAndGetsANewOne({ canvas, userEvent }: PlayStep) {
  const lisbon = canvas.getByRole('button', {
    name: 'Lisbon, Portugal, 12 Jun 2026',
  })

  await userEvent.click(lisbon)
  await expect(lisbon).toHaveAttribute('aria-expanded', 'true')
  await expect(canvas.getAllByText('Tram 28 to the last stop')[0]).toBeVisible()

  await userEvent.click(lisbon)
  await expect(canvas.getByText('4 stamps')).toBeVisible()

  await userEvent.click(canvas.getByRole('button', { name: copy.showcaseAdd }))
  await expect(canvas.getByText('5 stamps')).toBeVisible()
  await expect(
    canvas.getByRole('button', { name: 'Zürich, Schweiz, 26 Jun 2026' }),
  ).toBeVisible()
}

async function turnsToANewPage({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: copy.turnAdd }))

  await expect(canvas.getAllByText('Page 2 of 2')[0]).toBeVisible()
  await expect(
    canvas.getByRole('button', { name: 'Dramático, 1 May' }),
  ).toBeVisible()

  const previousPage = canvas.getByRole('button', { name: 'Previous page' })

  previousPage.focus()
  await userEvent.keyboard('{Enter}')

  await expect(canvas.getAllByText('Page 1 of 2')[0]).toBeVisible()
  await expect(
    await canvas.findByRole('button', { name: 'Fábrica, 3 Mar' }),
  ).toBeVisible()
}

const islandStamps: readonly PassportStamp[] = [
  { id: 'corvo', place: 'Corvo', date: '1 May' },
  { id: 'pico', place: 'Pico', date: '4 May' },
  { id: 'faial', place: 'Faial', date: '9 May' },
  { id: 'flores', place: 'Flores', date: '12 May' },
]

function ChangingBook() {
  const [stamps, setStamps] = useState(islandStamps.slice(0, 2))

  function addNextIsland() {
    setStamps(function addOne(current) {
      return [...current, ...islandStamps.slice(current.length).slice(0, 1)]
    })
  }

  function takeFirstAway() {
    setStamps(function dropFirst(current) {
      return current.slice(1)
    })
  }

  return (
    <View>
      <PassportStamps stamps={stamps} title="Azores" />
      <Button label="Add an island" onPress={addNextIsland} />
      <Button label="Take the first away" onPress={takeFirstAway} />
    </View>
  )
}

async function keepsTheOthersInTheirPlace({ canvas, userEvent }: PlayStep) {
  const pico = canvas.getByRole('button', { name: 'Pico, 4 May' })
  const placeBefore = pico.getBoundingClientRect()

  await userEvent.click(canvas.getByRole('button', { name: 'Corvo, 1 May' }))
  await userEvent.click(canvas.getByRole('button', { name: 'Add an island' }))
  await userEvent.click(canvas.getByRole('button', { name: 'Corvo, 1 May' }))
  await userEvent.click(
    canvas.getByRole('button', { name: 'Take the first away' }),
  )

  const faial = canvas.getByRole('button', { name: 'Faial, 9 May' })

  await waitFor(async function bothAreInFullInk() {
    await expect(readWholeOpacity(faial)).toBe(1)
    await expect(readWholeOpacity(pico)).toBe(1)
  }, LANDING_TIME)

  const placeAfter = pico.getBoundingClientRect()

  await expect(placeAfter.left).toBeCloseTo(placeBefore.left, 0)
  await expect(placeAfter.top).toBeCloseTo(placeBefore.top, 0)
}

// A stamp can be faint itself, or lie in a part that is faint.
function readWholeOpacity(element: Element): number {
  let opacity = 1
  let part: Element | null = element

  while (part != null) {
    opacity *= Number(getComputedStyle(part).opacity)
    part = part.parentElement
  }

  return opacity
}

const LANDING_TIME = { timeout: 4000 }

function showChangingBook() {
  return <ChangingBook />
}

function showPreview() {
  return <PassportStampsExamples />
}

export const ReadsAStampAndGetsANewOne: Story = {
  play: readsAStampAndGetsANewOne,
}

export const KeepsTheOthersInTheirPlace: Story = {
  render: showChangingBook,
  play: keepsTheOthersInTheirPlace,
}

export const TurnsToANewPage: Story = {
  render: showPreview,
  play: turnsToANewPage,
}
