import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { expect, fn, waitFor } from 'storybook/test'
import { AudioPlayer } from 'touchmade/audio-player'
import { Button } from 'touchmade/button'
import { DirectionProvider } from 'touchmade/direction'

import copy from '@/copy/audio-player.json'
import { AudioPlayerPreview } from '@/pages/audio-player-preview'
import { AudioPlayerShowcase } from '@/pages/audio-player-showcase'

// An hour of talk, without its sound.
function TalkPlayer() {
  return (
    <AudioPlayer
      chapters={talkChapters}
      defaultPosition={748}
      levels={[0.2, 0.8, 0.4]}
      words={{ positionInRecording: copy.sampleLabel }}
      seconds={2556}
    />
  )
}

const talkChapters = [
  { id: 'letter', title: 'A letter from the coast guard', start: 0 },
  { id: 'stairs', title: '212 stairs, twice a night', start: 412 },
  { id: 'storm', title: 'The winter storm of 1987', start: 1105 },
]

const meta = {
  title: 'Audio player',
  component: TalkPlayer,
} satisfies Meta<typeof TalkPlayer>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const heardSeek = fn()
const heardVolume = fn()

function showLoadingPlayer() {
  return (
    <AudioPlayer
      levels={[0.2, 0.8, 0.4]}
      loading
      playing
      position={10}
      words={{ positionInRecording: copy.sampleLabel }}
      seconds={60}
    />
  )
}

async function waitForTheSound(step: PlayStep) {
  const { canvas } = step
  const pause = canvas.getByRole('button', { name: 'Pause' })

  await expect(pause).toHaveAttribute('aria-busy', 'true')
  await new Promise(function listen(resolve) {
    setTimeout(resolve, 1200)
  })
  await expect(findWave(step)).toHaveAttribute('aria-valuenow', '10')
}

function showLoudPlayer() {
  return <LoudPlayer />
}

function LoudPlayer() {
  const [volume, setVolume] = useState(0.6)

  function changeVolume(nextVolume: number) {
    heardVolume(nextVolume)
    setVolume(nextVolume)
  }

  return (
    <AudioPlayer
      levels={[0.2, 0.8, 0.4]}
      onVolumeChange={changeVolume}
      seconds={60}
      volume={volume}
    />
  )
}

async function muteAndBack({ canvas, userEvent }: PlayStep) {
  function findLine() {
    return canvas.getByRole('slider', { name: 'Volume' })
  }

  await userEvent.click(canvas.getByRole('button', { name: 'Mute' }))
  await expect(heardVolume).toHaveBeenLastCalledWith(0)
  await waitFor(async function lineIsEmpty() {
    await expect(findLine()).toHaveAttribute('aria-valuenow', '0')
  })

  await userEvent.click(canvas.getByRole('button', { name: 'Unmute' }))
  await expect(heardVolume).toHaveBeenLastCalledWith(0.6)
  await waitFor(async function lineIsBack() {
    await expect(findLine()).toHaveAttribute('aria-valuenow', '60')
  })
}

// The sounds that were made on this page, playing or not.
const madeSounds: HTMLAudioElement[] = []

function rememberSounds() {
  const BrowserAudio = window.Audio

  madeSounds.length = 0
  window.Audio = class RememberedAudio extends BrowserAudio {
    constructor(address?: string) {
      super(address)
      this.muted = true
      madeSounds.push(this)
    }
  }

  return function forgetSounds() {
    window.Audio = BrowserAudio
  }
}

function findPlayingSounds() {
  return madeSounds.filter(function isPlaying(sound) {
    return sound.paused == false && sound.currentTime > 0
  })
}

async function pressFirstPlay({ canvas, userEvent }: PlayStep) {
  const [firstPlay] = canvas.getAllByRole('button', { name: 'Play' })

  if (firstPlay == null) {
    throw new Error('play button missing')
  }

  await userEvent.click(firstPlay)
}

async function playOnlyOne(step: PlayStep) {
  const { canvas } = step

  await expect(madeSounds).toHaveLength(0)

  await pressFirstPlay(step)
  await waitFor(async function firstPlays() {
    await expect(findPlayingSounds()).toHaveLength(1)
  }, SLOW)

  await pressFirstPlay(step)
  await waitFor(async function onlySecondPlays() {
    await expect(findPlayingSounds()).toEqual([madeSounds[1]])
  }, SLOW)
  await expect(canvas.getAllByRole('button', { name: 'Pause' })).toHaveLength(1)
}

function LeavingPage() {
  const [isOnPage, setIsOnPage] = useState(true)

  function leavePage() {
    setIsOnPage(false)
  }

  return (
    <View>
      {isOnPage && <AudioPlayerShowcase />}
      <Button label="Leave" onPress={leavePage} />
    </View>
  )
}

function showLeavingPage() {
  return <LeavingPage />
}

async function stopOnLeaving({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Play' }))
  await waitFor(async function songPlays() {
    await expect(findPlayingSounds()).toHaveLength(1)
  }, SLOW)

  await userEvent.click(canvas.getByRole('button', { name: 'Leave' }))
  await expect(madeSounds[0]?.paused).toBe(true)
}

async function moveInTheSong(step: PlayStep) {
  const { canvas, userEvent } = step

  await userEvent.click(canvas.getByRole('button', { name: 'Play' }))
  await waitFor(async function songPlays() {
    await expect(findPlayingSounds()).toHaveLength(1)
  }, SLOW)

  findWave(step).focus()
  await userEvent.keyboard('{Home}')
  await waitFor(async function soundIsAtTheStart() {
    await expect(madeSounds[0]?.currentTime).toBeLessThan(3)
  }, SLOW)

  await userEvent.click(canvas.getByRole('button', { name: 'Speed, 1×' }))
  await expect(madeSounds[0]?.playbackRate).toBe(1.25)
}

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
        words={{ positionInRecording: copy.sampleLabel }}
        seconds={3000}
      />
    </View>
  )
}

function showNarrowPlayer() {
  return (
    <DirectionProvider direction="rtl" entrance="none" style={looks.narrow}>
      <AudioPlayer
        chapters={talkChapters}
        levels={[0.2, 0.8, 0.4]}
        words={{ positionInRecording: copy.sampleLabel }}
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

export const TheClockWaitsForTheSound: Story = {
  render: showLoadingPlayer,
  play: waitForTheSound,
}

export const MutingRemembersTheVolume: Story = {
  render: showLoudPlayer,
  play: muteAndBack,
}

export const NothingLoadsBeforeAPressAndOnlyOnePlays: Story = {
  beforeEach: rememberSounds,
  render: function showExamples() {
    return <AudioPlayerPreview />
  },
  play: playOnlyOne,
}

export const LeavingThePageStopsTheSound: Story = {
  beforeEach: rememberSounds,
  render: showLeavingPage,
  play: stopOnLeaving,
}

export const TheSoundFollowsTheWaveAndTheSpeed: Story = {
  beforeEach: rememberSounds,
  render: function showSong() {
    return <AudioPlayerShowcase />
  },
  play: moveInTheSong,
}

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
