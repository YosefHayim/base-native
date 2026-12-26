import type { Meta, StoryObj } from '@storybook/react-native'
import { type PillDose, PillPack } from 'base-native/pill-pack'
import { useEffect, useState } from 'react'
import { expect, fn, waitFor } from 'storybook/test'

import copy from '@/copy/pill-pack.json'
import { PillPackShowcase } from '@/pages/pill-pack-showcase'

const meta = {
  title: 'Pill pack',
  component: PillPackShowcase,
} satisfies Meta<typeof PillPackShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const DUE = 'Thursday 14 January, due now, not taken'
const TAKEN = 'Thursday 14 January, taken'
const LONGER_THAN_A_HOLD = 700

async function wait(milliseconds: number) {
  await new Promise(function startWaiting(resolve) {
    setTimeout(resolve, milliseconds)
  })
}

async function holdAndPutBack({ canvas, userEvent }: PlayStep) {
  const today = await canvas.findByRole('button', { name: DUE })

  await userEvent.pointer({ target: today, keys: '[MouseLeft]' })
  await wait(LONGER_THAN_A_HOLD)
  await expect(today).toHaveAccessibleName(DUE)

  await userEvent.pointer({ target: today, keys: '[MouseLeft>]' })
  await waitFor(function expectTaken() {
    expect(today).toHaveAccessibleName(TAKEN)
  })
  await userEvent.pointer({ target: today, keys: '[/MouseLeft]' })
  await expect(canvas.getByText('10 of 14 taken')).toBeVisible()

  await userEvent.click(canvas.getByRole('button', { name: 'Put back' }))
  await expect(canvas.getByText('9 of 14 taken')).toBeVisible()
  await expect(today).toHaveAccessibleName(DUE)
  await expect(today).toHaveFocus()
}

async function walkAndTakeWithKeys({ canvas, userEvent }: PlayStep) {
  const today = await canvas.findByRole('button', { name: DUE })

  today.focus()
  await userEvent.keyboard('{ArrowRight} ')

  const tomorrow = canvas.getByRole('button', {
    name: 'Friday 15 January, not yet due',
  })

  await expect(tomorrow).toHaveFocus()
  await expect(canvas.getByText('9 of 14 taken')).toBeVisible()

  await userEvent.keyboard('{ArrowLeft} ')
  await expect(today).toHaveAccessibleName(TAKEN)
  await expect(canvas.getByText('10 of 14 taken')).toBeVisible()
}

async function goOnToTheNextDay({ canvas, userEvent }: PlayStep) {
  await canvas.findByRole('button', { name: DUE })
  await userEvent.click(
    canvas.getByRole('button', { name: copy.showcaseNextDay }),
  )

  await expect(
    canvas.getByRole('button', {
      name: 'Thursday 14 January, missed, not taken',
    }),
  ).toBeVisible()
  await expect(
    canvas.getByRole('button', {
      name: 'Friday 15 January, due now, not taken',
    }),
  ).toBeVisible()
}

const heardTaken = fn()

// The app moves on to another dose while the finger is still down.
function PackThatChanges() {
  const [spokenLabel, setSpokenLabel] = useState('Morning')
  const doses: PillDose[] = [
    { id: 'now', label: 'Now', spokenLabel, state: 'due' },
  ]

  useEffect(function changeSoon() {
    const timer = setTimeout(function showEvening() {
      setSpokenLabel('Evening')
    }, 900)

    return function stopChange() {
      clearTimeout(timer)
    }
  }, [])

  return (
    <PillPack
      columns={2}
      doses={doses}
      label="Two a day"
      onValueChange={heardTaken}
    />
  )
}

function showPackThatChanges() {
  return <PackThatChanges />
}

async function holdWhileItChanges({ canvas, userEvent }: PlayStep) {
  heardTaken.mockClear()

  const dose = await canvas.findByRole('button', {
    name: 'Morning, due now, not taken',
  })

  await wait(600)
  await userEvent.pointer({ target: dose, keys: '[MouseLeft>]' })
  await waitFor(function expectEvening() {
    expect(dose).toHaveAccessibleName('Evening, due now, not taken')
  })
  await wait(LONGER_THAN_A_HOLD)
  await userEvent.pointer({ target: dose, keys: '[/MouseLeft]' })

  await expect(heardTaken).not.toHaveBeenCalled()
}

function showNoDoses() {
  return <PillPack doses={[]} label="Empty pack" />
}

async function findEmptyPack({ canvas }: PlayStep) {
  await expect(canvas.getByText('Empty pack')).toBeVisible()
  await expect(canvas.queryByRole('button')).toBeNull()
}

export const HeldThenPutBack: Story = { play: holdAndPutBack }

export const TakenWithKeys: Story = { play: walkAndTakeWithKeys }

export const NextDay: Story = { play: goOnToTheNextDay }

export const ChangedUnderTheFinger: Story = {
  render: showPackThatChanges,
  play: holdWhileItChanges,
}

export const NoDoses: Story = { render: showNoDoses, play: findEmptyPack }
