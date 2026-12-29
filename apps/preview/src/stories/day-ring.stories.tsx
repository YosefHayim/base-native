import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { Text, View } from 'react-native'
import { expect, fn } from 'storybook/test'
import { Button } from 'touchmade/button'
import { DayRing } from 'touchmade/day-ring'

import copy from '@/copy/day-ring.json'
import { DayRingShowcase } from '@/pages/day-ring-showcase'

const meta = {
  title: 'Day ring',
  component: DayRingShowcase,
} satisfies Meta<typeof DayRingShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

interface RingSpot {
  ring: HTMLElement
  hour: number
}

// A place on the middle of the band, with midnight on top.
function readSpot({ ring, hour }: RingSpot) {
  const place = ring.getBoundingClientRect()
  const radians = (hour / 24) * Math.PI * 2
  const radius = place.width / 2 - 24
  const across = place.left + place.width / 2 + Math.sin(radians) * radius
  const down = place.top + place.height / 2 - Math.cos(radians) * radius

  return { clientX: across, pageX: across, clientY: down, pageY: down }
}

function waitForTwoFrames() {
  return new Promise(function waitForFrames(resolve) {
    requestAnimationFrame(function waitOnceMore() {
      requestAnimationFrame(resolve)
    })
  })
}

// The ring is the box that both ends stand in.
function readRing(handle: HTMLElement): HTMLElement {
  const ring = handle.parentElement?.parentElement

  if (ring == null) {
    throw new Error('The ring is missing')
  }

  return ring
}

async function dragsAnEndWithTheMouse({ canvas, userEvent }: PlayStep) {
  const wake = canvas.getByRole('slider', { name: copy.wakeLabel })
  const ring = readRing(wake)

  await waitForTwoFrames()
  await userEvent.pointer([
    {
      keys: '[MouseLeft>]',
      target: ring,
      coords: readSpot({ ring, hour: 7 }),
    },
    { target: ring, coords: readSpot({ ring, hour: 7.5 }) },
    {
      keys: '[/MouseLeft]',
      target: ring,
      coords: readSpot({ ring, hour: 7.5 }),
    },
  ])

  await expect(wake).toHaveAttribute('aria-valuetext', '07:30, 8 h 15')
  await expect(canvas.getByText('15 min more than your goal')).toBeVisible()
}

async function movesBothEndsByTheBand({ canvas, userEvent }: PlayStep) {
  const bed = canvas.getByRole('slider', { name: copy.bedtimeLabel })
  const ring = readRing(bed)

  await waitForTwoFrames()
  await userEvent.pointer([
    {
      keys: '[MouseLeft>]',
      target: ring,
      coords: readSpot({ ring, hour: 3 }),
    },
    { target: ring, coords: readSpot({ ring, hour: 4 }) },
    {
      keys: '[/MouseLeft]',
      target: ring,
      coords: readSpot({ ring, hour: 4 }),
    },
  ])

  await expect(bed).toHaveAttribute('aria-valuetext', '00:15, 8 h 15')
}

async function movesAnEndWithTheKeyboard({ canvas, userEvent }: PlayStep) {
  const bed = canvas.getByRole('slider', { name: copy.bedtimeLabel })

  await userEvent.tab()
  await expect(bed).toHaveFocus()

  await userEvent.keyboard('{ArrowDown}')
  await expect(bed).toHaveAttribute('aria-valuetext', '00:00, 8 h 30')
}

const NIGHT = { start: 1380, end: 420 }
const NAP = { start: 780, end: 840 }

// An app that changes its own limit and times while a finger is on the ring.
function ChangingApp() {
  const [sleep, setSleep] = useState(NIGHT)
  const [shortest, setShortest] = useState(30)

  function raiseShortest() {
    setShortest(600)
  }

  function showNap() {
    setSleep(NAP)
  }

  return (
    <View>
      <DayRing
        words={{ to: copy.wakeLabel }}
        onValueChange={setSleep}
        shortest={shortest}
        step={15}
        value={sleep}
      />
      <Button label="Raise" onPress={raiseShortest} />
      <Button label="Nap" onPress={showNap} />
      <Text>{`app ${sleep.start} ${sleep.end}`}</Text>
    </View>
  )
}

export const ChangedMidDrag: Story = {
  render() {
    return <ChangingApp />
  },
  async play({ canvas, userEvent }) {
    const wake = canvas.getByRole('slider', { name: copy.wakeLabel })
    const ring = readRing(wake)

    await waitForTwoFrames()
    await userEvent.pointer([
      {
        keys: '[MouseLeft>]',
        target: ring,
        coords: readSpot({ ring, hour: 7 }),
      },
      { target: ring, coords: readSpot({ ring, hour: 8 }) },
    ])

    // A click from code leaves the finger on the ring.
    canvas.getByRole('button', { name: 'Raise' }).click()

    await waitForTwoFrames()
    await expect(wake).toHaveAttribute('aria-valuetext', '09:00, 10 h')
    await expect(canvas.getByText('app 1380 540')).toBeVisible()

    canvas.getByRole('button', { name: 'Nap' }).click()
    await waitForTwoFrames()
    await userEvent.pointer([
      { target: ring, coords: readSpot({ ring, hour: 12 }) },
      {
        keys: '[/MouseLeft]',
        target: ring,
        coords: readSpot({ ring, hour: 12 }),
      },
    ])

    await expect(wake).toHaveAttribute('aria-valuetext', '23:00, 10 h')
    await expect(canvas.getByText('app 780 840')).toBeVisible()
  },
}

const heardTimes = fn()

export const LockedRingStaysPut: Story = {
  render() {
    return (
      <DayRing
        defaultValue={NIGHT}
        disabled
        words={{ to: copy.wakeLabel }}
        onValueChange={heardTimes}
      />
    )
  },
  async play({ canvas, userEvent }) {
    const wake = canvas.getByRole('slider', { name: copy.wakeLabel })
    const ring = readRing(wake)

    await waitForTwoFrames()
    await userEvent.pointer([
      {
        keys: '[MouseLeft>]',
        target: ring,
        coords: readSpot({ ring, hour: 7 }),
      },
      { target: ring, coords: readSpot({ ring, hour: 9 }) },
      {
        keys: '[/MouseLeft]',
        target: ring,
        coords: readSpot({ ring, hour: 9 }),
      },
    ])
    wake.focus()
    await userEvent.keyboard('{ArrowUp}')

    await expect(wake).toHaveAttribute('aria-valuetext', '07:00, 8 h')
    await expect(heardTimes).not.toHaveBeenCalled()
  },
}

export const Default: Story = {
  async play(step) {
    const wake = step.canvas.getByRole('slider', { name: copy.wakeLabel })

    await expect(wake).toHaveAttribute('aria-valuetext', '07:00, 7 h 45')
    await expect(
      step.canvas.getByText('15 min less than your goal'),
    ).toBeVisible()

    await dragsAnEndWithTheMouse(step)
    await movesBothEndsByTheBand(step)
    await movesAnEndWithTheKeyboard(step)
  },
}
