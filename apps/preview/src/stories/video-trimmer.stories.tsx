import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { expect, fn, waitFor } from 'storybook/test'
import { DirectionProvider } from 'touchmade/direction'
import { VideoTrimmer } from 'touchmade/video-trimmer'

import { VideoTrimmerShowcase } from '@/pages/video-trimmer-showcase'

const meta = {
  title: 'Video trimmer',
  component: VideoTrimmerShowcase,
} satisfies Meta<typeof VideoTrimmerShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

// 332 less a handle of 16 at each side: 10 pixels of the film are one second.
const FILM_WIDTH = 332

function ThirtySeconds() {
  const [range, setRange] = useState({ start: 10, end: 20 })
  const [position, setPosition] = useState(10)
  const [isPlaying, setIsPlaying] = useState(false)

  function writeSeconds(seconds: number) {
    return seconds.toFixed(2)
  }

  function playPastTheEnd() {
    setPosition(range.end + 0.02)
  }

  return (
    <View style={looks.column}>
      <VideoTrimmer
        duration={30}
        entrance="none"
        frameRate={25}
        label="Clip"
        maxLength={12}
        minLength={2}
        onPlayingChange={setIsPlaying}
        onPositionChange={setPosition}
        onValueChange={setRange}
        playing={isPlaying}
        position={position}
        value={range}
      />
      <Text testID="range">
        {`${writeSeconds(range.start)} to ${writeSeconds(range.end)}`}
      </Text>
      <Text testID="position">{writeSeconds(position)}</Text>
      <Text onPress={playPastTheEnd}>Play past the end</Text>
    </View>
  )
}

function showThirtySeconds() {
  return <ThirtySeconds />
}

function showRightToLeft() {
  return (
    <DirectionProvider direction="rtl">
      <ThirtySeconds />
    </DirectionProvider>
  )
}

async function waitForFirstLayout() {
  function waitForFrame(finish: (time: number) => void) {
    requestAnimationFrame(finish)
  }

  await new Promise(waitForFrame)
  await new Promise(waitForFrame)
}

interface HandleDrag {
  handle: HTMLElement
  distance: number
}

async function dragHandle(
  userEvent: PlayStep['userEvent'],
  { handle, distance }: HandleDrag,
) {
  const { left, top, width, height } = handle.getBoundingClientRect()
  const clientX = left + width / 2
  const clientY = top + height / 2
  const start = { clientX, clientY, pageX: clientX, pageY: clientY }
  // The film takes every touch and picks the nearest handle.
  const target = document.elementFromPoint(clientX, clientY) ?? handle

  const halfway = {
    ...start,
    clientX: clientX + distance / 2,
    pageX: clientX + distance / 2,
  }
  const finish = {
    ...start,
    clientX: clientX + distance,
    pageX: clientX + distance,
  }

  await userEvent.pointer([
    { keys: '[MouseLeft>]', target, coords: start },
    { target, coords: halfway },
    { target, coords: finish },
    { keys: '[/MouseLeft]', target, coords: finish },
  ])
}

async function dragBothHandles({ canvas, userEvent }: PlayStep) {
  await waitForFirstLayout()

  const range = canvas.getByTestId('range')
  const start = canvas.getByRole('slider', { name: 'Start' })

  await dragHandle(userEvent, { handle: start, distance: 30 })
  await expect(range).toHaveTextContent('13.00 to 20.00')
  await expect(canvas.getByTestId('position')).toHaveTextContent('13.00')

  // Two seconds are the shortest, so it stops before the other handle.
  await dragHandle(userEvent, { handle: start, distance: 100 })
  await expect(range).toHaveTextContent('18.00 to 20.00')

  // Twelve seconds are the longest, so the other handle comes along.
  await dragHandle(userEvent, { handle: start, distance: -150 })
  await expect(range).toHaveTextContent('3.00 to 15.00')
}

async function trimWithTheKeyboard({ canvas, userEvent }: PlayStep) {
  await waitForFirstLayout()

  const end = canvas.getByRole('slider', { name: 'End' })

  end.focus()
  await userEvent.keyboard('{ArrowLeft}{ArrowLeft}')
  await expect(canvas.getByTestId('range')).toHaveTextContent('10.00 to 19.92')
}

async function playOnlyThePart({ canvas, userEvent }: PlayStep) {
  await waitForFirstLayout()

  await userEvent.click(canvas.getByRole('button', { name: 'Play' }))
  await userEvent.click(canvas.getByText('Play past the end'))

  await waitFor(async function isBackAtStart() {
    await expect(canvas.getByTestId('position')).toHaveTextContent('10.00')
  })
  await expect(canvas.getByRole('button', { name: 'Pause' })).toBeVisible()
}

const keepRange = fn()

function showUntouched() {
  return (
    <VideoTrimmer
      duration={30}
      entrance="none"
      frameRate={25}
      label="Clip"
      maxLength={12}
      onValueChange={keepRange}
    />
  )
}

// An app that saves without a touch has to save what the screen shows.
async function hearAboutTheCut() {
  await waitFor(function isTold() {
    return expect(keepRange).toHaveBeenCalledExactlyOnceWith({
      start: 0,
      end: 12,
    })
  })
}

export const TooLongIsCutAndTold: Story = {
  render: showUntouched,
  play: hearAboutTheCut,
}

export const Showcase: Story = {}

export const DragBothHandles: Story = {
  render: showThirtySeconds,
  play: dragBothHandles,
}

// The time of a film runs to the right in every language.
export const RightToLeft: Story = {
  render: showRightToLeft,
  play: dragBothHandles,
}

export const ByKeyboard: Story = {
  render: showThirtySeconds,
  play: trimWithTheKeyboard,
}

export const PlaysOnlyThePart: Story = {
  render: showThirtySeconds,
  play: playOnlyThePart,
}

const looks = StyleSheet.create({
  column: {
    width: FILM_WIDTH,
    gap: 12,
  },
})
