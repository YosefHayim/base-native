import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, waitFor, within } from 'storybook/test'

import copy from '@/copy/mini-player.json'
import { MiniPlayerShowcase } from '@/pages/mini-player-showcase'

const meta = {
  title: 'Mini player',
  component: MiniPlayerShowcase,
} satisfies Meta<typeof MiniPlayerShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const openName = 'Open player, Eleven Small Windows, Juniper Static'
const playerName = 'Eleven Small Windows'

async function openAndCloseByKeyboard({ canvas, userEvent }: PlayStep) {
  canvas.getByRole('button', { name: openName }).focus()
  await userEvent.keyboard('{Enter}')

  const player = await canvas.findByRole('dialog', { name: playerName })

  await waitFor(async function handleHasFocus() {
    await expect(
      within(player).getByRole('button', { name: 'Close player' }),
    ).toHaveFocus()
  })

  await userEvent.keyboard('{Escape}')

  await waitFor(async function barHasFocus() {
    await expect(canvas.getByRole('button', { name: openName })).toHaveFocus()
  })
  await expect(canvas.queryByRole('dialog')).toBeNull()
}

async function singAlong({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: openName }))

  const player = await canvas.findByRole('dialog', { name: playerName })
  const lyrics = within(player).getByRole('button', { name: 'Lyrics' })

  await userEvent.click(lyrics)
  await expect(lyrics).toHaveAttribute('aria-expanded', 'true')

  await userEvent.click(
    within(player).getByRole('button', { name: /learning violin/ }),
  )

  await expect(
    within(player).getByRole('slider', { name: 'Place in the recording' }),
  ).toHaveAttribute('aria-valuenow', '17')
}

async function pullUp({ canvas, userEvent }: PlayStep, distance: number) {
  const bar = canvas.getByRole('button', { name: openName })
  const box = bar.getBoundingClientRect()
  const across = Math.round(box.left + 120)
  const start = Math.round(box.top + 20)

  function readFinger(down: number) {
    return { clientX: across, clientY: down, pageX: across, pageY: down }
  }

  await waitForTwoFrames()
  await userEvent.pointer({
    keys: '[MouseLeft>]',
    target: bar,
    coords: readFinger(start),
  })
  await userEvent.pointer({ target: bar, coords: readFinger(start - 10) })
  await userEvent.pointer({
    target: bar,
    coords: readFinger(start - 10 - distance),
  })
  // A finger that rests is not a flick, so only the distance decides.
  await new Promise(function rest(resolve) {
    setTimeout(resolve, 120)
  })
  await userEvent.pointer({ keys: '[/MouseLeft]', target: bar })
}

async function pullUpFarEnough(step: PlayStep) {
  await pullUp(step, 240)
  await expect(
    await step.canvas.findByRole('dialog', { name: playerName }),
  ).toBeVisible()
}

async function pullUpTooLittle(step: PlayStep) {
  await pullUp(step, 40)
  await expect(step.canvas.queryByRole('dialog')).toBeNull()
  await expect(
    step.canvas.getByRole('button', { name: openName }),
  ).toBeVisible()
}

async function playAnotherSong({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Next' }))

  await expect(
    canvas.getByRole('button', {
      name: 'Open player, Ferry Without a Name, Juniper Static',
    }),
  ).toBeInTheDocument()
  await waitFor(async function songPlays() {
    await expect(canvas.getByRole('button', { name: 'Pause' })).toBeVisible()
  })
  await expect(
    canvas.getByRole('group', { name: copy.sampleLabel }),
  ).toBeVisible()
}

function waitForTwoFrames() {
  return new Promise<void>(function resolveLater(resolve) {
    requestAnimationFrame(function waitOnce() {
      requestAnimationFrame(function finish() {
        resolve()
      })
    })
  })
}

export const OpeningAndClosingByKeyboard: Story = {
  play: openAndCloseByKeyboard,
}

export const SingingAlongInTheGrownPlayer: Story = {
  play: singAlong,
}

export const PullingItUp: Story = {
  play: pullUpFarEnough,
}

export const ASmallPullGoesBack: Story = {
  play: pullUpTooLittle,
}

export const PlayingTheNextSong: Story = {
  play: playAnotherSong,
}
