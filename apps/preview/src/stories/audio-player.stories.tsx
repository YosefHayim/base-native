import type { Meta, StoryObj } from '@storybook/react-native'
import { AudioPlayer } from 'base-native/audio-player'
import { DirectionProvider } from 'base-native/direction'
import { StyleSheet, View } from 'react-native'
import { expect, fn, waitFor } from 'storybook/test'

import copy from '@/copy/audio-player.json'
import { AudioPlayerShowcase } from '@/pages/audio-player-showcase'

const meta = {
  title: 'Audio player',
  component: AudioPlayerShowcase,
} satisfies Meta<typeof AudioPlayerShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const heardSeek = fn()

function findWave({ canvas }: PlayStep) {
  return canvas.getByRole('slider', { name: copy.sampleLabel })
}

async function listenAndSkip(step: PlayStep) {
  const { canvas, userEvent } = step

  await userEvent.click(canvas.getByRole('button', { name: 'Forward, 15 s' }))
  await expect(findWave(step)).toHaveAttribute('aria-valuenow', '763')

  await userEvent.click(canvas.getByRole('button', { name: 'Play' }))
  await expect(canvas.getByRole('button', { name: 'Pause' })).toBeVisible()
  await waitFor(async function timeMovesOn() {
    await expect(canvas.getByText('12:44')).toBeVisible()
  }, SLOW)
}

async function jumpToChapter(step: PlayStep) {
  const { canvas, userEvent } = step
  const chapters = canvas.getByRole('button', { name: 'Chapters' })

  await userEvent.click(chapters)
  await expect(chapters).toHaveAttribute('aria-expanded', 'true')

  await userEvent.click(canvas.getByRole('button', { name: /winter storm/ }))

  await expect(findWave(step)).toHaveAttribute('aria-valuenow', '1105')
  await expect(
    canvas.getByRole('button', { name: /winter storm/ }),
  ).toHaveAttribute('aria-current', 'true')
}

async function listenFaster({ canvas, userEvent }: PlayStep) {
  await expect(canvas.getByText('-30:08')).toBeVisible()

  await userEvent.click(canvas.getByRole('button', { name: 'Speed, 1×' }))
  await userEvent.click(canvas.getByRole('button', { name: 'Speed, 1.25×' }))
  await userEvent.click(canvas.getByRole('button', { name: 'Speed, 1.5×' }))

  await expect(canvas.getByText('-15:04')).toBeVisible()
}

async function moveByKeyboard(step: PlayStep) {
  const wave = findWave(step)

  wave.focus()
  await step.userEvent.keyboard('{ArrowRight}')
  await expect(wave).toHaveAttribute('aria-valuenow', '753')

  await step.userEvent.keyboard('{End}')
  await expect(wave).toHaveAttribute('aria-valuenow', '2556')

  await step.userEvent.keyboard('{Home}')
  await expect(wave).toHaveAttribute('aria-valuenow', '0')
}

function showWideWave() {
  return (
    <View style={looks.wide}>
      <AudioPlayer
        levels={[0.2, 0.8, 0.4]}
        onSeek={heardSeek}
        positionLabel={copy.sampleLabel}
        seconds={3000}
      />
    </View>
  )
}

function showNarrowPlayer() {
  return (
    <DirectionProvider direction="rtl" entrance="none" style={looks.narrow}>
      <AudioPlayer
        chapters={copy.showcaseChapters}
        levels={[0.2, 0.8, 0.4]}
        positionLabel={copy.sampleLabel}
        seconds={3000}
        speed={1.25}
      />
    </DirectionProvider>
  )
}

async function pressEverythingInLittleRoom({ canvas }: PlayStep) {
  await waitFor(async function sidesMovedDown() {
    const speed = canvas.getByRole('button', { name: 'Speed, 1.25×' })
    const play = canvas.getByRole('button', { name: 'Play' })

    await expect(speed.getBoundingClientRect().top).toBeGreaterThan(
      play.getBoundingClientRect().bottom - 1,
    )
  })

  for (const button of canvas.getAllByRole('button')) {
    const box = button.getBoundingClientRect()

    await expect(box.width).toBeGreaterThanOrEqual(44)
    await expect(box.height).toBeGreaterThanOrEqual(44)
  }
}

async function timeRunsToTheRight(step: PlayStep) {
  const { canvas, userEvent } = step
  const back = canvas.getByRole('button', { name: 'Back, 15 s' })
  const forward = canvas.getByRole('button', { name: 'Forward, 15 s' })

  await expect(back.getBoundingClientRect().left).toBeLessThan(
    forward.getBoundingClientRect().left,
  )

  const wave = findWave(step)

  await waitForTwoFrames()
  await userEvent.pointer({
    keys: '[MouseLeft]',
    target: wave,
    coords: readPlaceOn(wave, { across: 47, down: 0 }),
  })
  await expect(wave).toHaveAttribute('aria-valuenow', '750')

  await userEvent.keyboard('{ArrowRight}')
  await expect(wave).toHaveAttribute('aria-valuenow', '755')
}

interface FingerPlace {
  across: number
  down: number
}

function readPlaceOn(wave: HTMLElement, { across, down }: FingerPlace) {
  const box = wave.getBoundingClientRect()
  const clientX = Math.round(box.left + across)
  const clientY = Math.round(box.top + box.height / 2 + down)

  return { clientX, clientY, pageX: clientX, pageY: clientY }
}

async function pullAwayForFinerSteps(step: PlayStep) {
  const { userEvent, canvas } = step
  const wave = findWave(step)

  await waitForTwoFrames()
  await userEvent.pointer({
    keys: '[MouseLeft>]',
    target: wave,
    coords: readPlaceOn(wave, { across: 100, down: 0 }),
  })
  await userEvent.pointer({
    target: wave,
    coords: readPlaceOn(wave, { across: 110, down: 0 }),
  })
  await expect(canvas.getByText('Pull away to refine')).toBeVisible()

  await userEvent.pointer({
    target: wave,
    coords: readPlaceOn(wave, { across: 120, down: 0 }),
  })
  const afterNearMove = Number(wave.getAttribute('aria-valuenow'))

  await userEvent.pointer({
    target: wave,
    coords: readPlaceOn(wave, { across: 130, down: 400 }),
  })
  const afterFarMove = Number(wave.getAttribute('aria-valuenow'))

  await expect(afterNearMove).toBe(1100)
  await expect(afterFarMove - afterNearMove).toBeLessThan(10)
  await expect(canvas.getByText(/× finer/)).toBeVisible()
  await expect(heardSeek).not.toHaveBeenCalled()

  await userEvent.pointer({ keys: '[/MouseLeft]', target: wave })
  await expect(heardSeek).toHaveBeenCalledTimes(1)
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

function forgetCalls() {
  heardSeek.mockClear()
}

const SLOW = { timeout: 4000 }

const looks = StyleSheet.create({
  wide: {
    width: 300,
  },
  narrow: {
    width: 188,
  },
})

export const EveryButtonStaysLargeInLittleRoom: Story = {
  render: showNarrowPlayer,
  play: pressEverythingInLittleRoom,
}

export const TimeRunsToTheRightInEveryLanguage: Story = {
  render: showNarrowPlayer,
  play: timeRunsToTheRight,
}

export const ListeningAndSkipping: Story = {
  play: listenAndSkip,
}

export const JumpingToAChapter: Story = {
  play: jumpToChapter,
}

export const TimeLeftFollowsTheSpeed: Story = {
  play: listenFaster,
}

export const MovingByKeyboard: Story = {
  play: moveByKeyboard,
}

export const PullingAwayMovesInFinerSteps: Story = {
  beforeEach: forgetCalls,
  render: showWideWave,
  play: pullAwayForFinerSteps,
}
