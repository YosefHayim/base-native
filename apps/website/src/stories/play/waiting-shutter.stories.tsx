import type { Meta, StoryObj } from '@storybook/react-native'
import { Animated } from 'react-native'
import { expect, fireEvent, fn, spyOn, waitFor } from 'storybook/test'
import { WaitingShutter } from 'touchmade/waiting-shutter'

import copy from '@/copy/waiting-shutter.json'
import { LoopsFeed } from '@/examples/media/loops-feed'
import { wait } from '@/stories/steps/wait'

const FIRST_VIDEO = 'Fox on the night bus'

const meta = {
  title: 'Waiting shutter',
  component: WaitingShutter,
  args: {
    name: copy.showcase.name,
    seconds: 60,
    onStatusChange: fn(),
    children: <LoopsFeed />,
  },
} satisfies Meta<typeof WaitingShutter>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function dragShutter(words: HTMLElement, distance: number) {
  const edges = words.getBoundingClientRect()
  const clientX = edges.left + edges.width / 2
  const startY = edges.top + edges.height / 2

  fireEvent.mouseDown(words, { buttons: 1, clientX, clientY: startY })

  for (const share of [0.5, 1]) {
    // React Native ignores a second move within the same millisecond.
    await wait(12)
    fireEvent.mouseMove(words, {
      buttons: 1,
      clientX,
      clientY: startY + distance * share,
    })
  }

  fireEvent.mouseUp(words, { clientX, clientY: startY + distance })
}

function isBehindClosedShutter(video: HTMLElement) {
  return video.closest('[inert]') != null
}

async function waitUntilItOpens({ args, canvas }: PlayStep) {
  const video = canvas.getByText(FIRST_VIDEO)

  await expect(isBehindClosedShutter(video)).toBe(true)
  await waitFor(
    function isOpen() {
      expect(args.onStatusChange).toHaveBeenCalledWith('open')
    },
    { timeout: 4000 },
  )
  await waitFor(function canBeUsed() {
    expect(isBehindClosedShutter(video)).toBe(false)
  })
  await expect(canvas.getByText('Loops is open')).toBeInTheDocument()
}

async function sayNotNowWithTheKeyboard({ args, canvas, userEvent }: PlayStep) {
  await userEvent.tab()
  await expect(canvas.getByRole('button', { name: 'Not now' })).toHaveFocus()
  await userEvent.keyboard('{Enter}')

  await expect(args.onStatusChange).toHaveBeenLastCalledWith('shut')
  await expect(
    canvas.getByRole('button', { name: 'Open after a wait' }),
  ).toHaveFocus()

  await userEvent.keyboard('{Enter}')
  await expect(args.onStatusChange).toHaveBeenLastCalledWith('waiting')
}

async function pullItDown({ args, canvas }: PlayStep) {
  const question = canvas.getByText('Do you still want Loops?')

  // Pushing it up can't skip the wait, and a small pull falls back.
  await dragShutter(question, -200)
  await dragShutter(question, 12)
  await expect(args.onStatusChange).not.toHaveBeenCalled()

  await wait(50)
  await dragShutter(question, 90)
  await expect(args.onStatusChange).toHaveBeenLastCalledWith('shut')
}

async function stayShut({ args, canvas }: PlayStep) {
  await wait(1300)
  await expect(args.onStatusChange).not.toHaveBeenCalled()
  await expect(isBehindClosedShutter(canvas.getByText(FIRST_VIDEO))).toBe(true)
}

// Holds the shutter on its way back, as on a phone: in a test every movement
// would be over at once.
function holdFallingShutter() {
  spyOn(Animated, 'spring').mockImplementation(function holdSpring() {
    function doNothing() {}

    return { start: doNothing, stop: doNothing, reset: doNothing }
  })
}

async function pressWhileItFallsBack({ args, canvas, userEvent }: PlayStep) {
  holdFallingShutter()
  await dragShutter(canvas.getByText('Do you still want Loops?'), 30)

  await userEvent.click(canvas.getByRole('button', { name: 'Not now' }))
  await userEvent.click(
    canvas.getByRole('button', { name: 'Open after a wait' }),
  )

  await waitFor(
    function opensAfterTheNewWait() {
      expect(args.onStatusChange).toHaveBeenLastCalledWith('open')
    },
    { timeout: 6000 },
  )
}

async function askOnlyOnce({ args }: PlayStep) {
  await waitFor(
    function asksToOpen() {
      expect(args.onStatusChange).toHaveBeenCalledWith('open')
    },
    { timeout: 4000 },
  )
  await wait(300)
  await expect(args.onStatusChange).toHaveBeenCalledTimes(1)
}

export const NotNowWhileItFallsBack: Story = {
  args: { seconds: 2 },
  play: pressWhileItFallsBack,
}

export const KeptShutByTheApp: Story = {
  args: { seconds: 1, status: 'waiting' },
  play: askOnlyOnce,
}

export const OpensAfterTheWait: Story = {
  args: { seconds: 1 },
  play: waitUntilItOpens,
}

export const NotNowWithTheKeyboard: Story = { play: sayNotNowWithTheKeyboard }

export const PulledDown: Story = { play: pullItDown }

export const Shut: Story = {
  args: { defaultStatus: 'shut', seconds: 1 },
  play: stayShut,
}
