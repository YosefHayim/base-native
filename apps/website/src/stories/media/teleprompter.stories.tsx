import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { Text, View } from 'react-native'
import { expect, waitFor } from 'storybook/test'
import { Button } from 'touchmade/button'
import { DirectionProvider } from 'touchmade/direction'
import { Teleprompter } from 'touchmade/teleprompter'

import copy from '@/copy/teleprompter.json'
import { TeleprompterExamples } from '@/examples/media/teleprompter-examples'
import { TeleprompterShowcase } from '@/examples/media/teleprompter-showcase'
import { waitForTwoFrames } from '@/stories/steps/wait'

const meta = {
  title: 'Teleprompter',
  component: TeleprompterShowcase,
} satisfies Meta<typeof TeleprompterShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const place = { name: 'Place in the text' }
const pace = { name: 'Pace' }

async function setThePace({ canvas, userEvent }: PlayStep) {
  const wheel = canvas.getByRole('slider', pace)

  wheel.focus()
  await userEvent.keyboard('{ArrowUp}{ArrowUp}')
  await expect(wheel).toHaveAttribute('aria-valuetext', '140 words per minute')

  await userEvent.keyboard('{End}{ArrowUp}')
  await expect(wheel).toHaveAttribute('aria-valuetext', '240 words per minute')
}

async function readAloud({ canvas, userEvent }: PlayStep) {
  const line = canvas.getByRole('slider', place)

  await userEvent.click(canvas.getByRole('button', { name: 'Play' }))
  await waitFor(function checkFirstWord() {
    expect(Number(line.getAttribute('aria-valuenow'))).toBeGreaterThan(0)
  })

  await userEvent.click(canvas.getByRole('button', { name: 'Pause' }))
  await expect(canvas.getByRole('button', { name: 'Play' })).toBeVisible()
}

function ShortSpeech() {
  const [endCount, setEndCount] = useState(0)

  function countEnd() {
    setEndCount(endCount + 1)
  }

  return (
    <View>
      <Teleprompter
        defaultWordsPerMinute={600}
        max={600}
        onFinish={countEnd}
        text="One two three four"
      />
      <Text>{`Ended ${endCount} times`}</Text>
    </View>
  )
}

async function stopAtTheEnd({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Play' }))

  const startAgain = await canvas.findByRole('button', { name: 'Start again' })

  await expect(await canvas.findByText('Ended 1 times')).toBeVisible()
  await expect(canvas.getByRole('slider', place)).toHaveAttribute(
    'aria-valuetext',
    '0:00 left',
  )

  await userEvent.click(startAgain)
  await expect(canvas.getByRole('button', { name: 'Pause' })).toBeVisible()
}

// The end is only the end once the finger lets go.
async function pullToTheEnd({ canvas, userEvent }: PlayStep) {
  const line = canvas.getByRole('slider', place)
  const { left, right, top } = line.getBoundingClientRect()

  function pointAt(x: number) {
    return { clientX: x, pageX: x, clientY: top + 22, pageY: top + 22 }
  }

  await userEvent.click(canvas.getByRole('button', { name: 'Play' }))
  await userEvent.pointer({
    keys: '[MouseLeft>]',
    target: line,
    coords: pointAt(left + 1),
  })
  // React Native ignores a move within the same millisecond as the press.
  await waitForTwoFrames()
  await userEvent.pointer({ target: line, coords: pointAt(right) })
  await waitForTwoFrames()
  await expect(line).toHaveAttribute('aria-valuenow', '4')
  await expect(canvas.getByText('Ended 0 times')).toBeVisible()

  await userEvent.pointer({
    keys: '[/MouseLeft]',
    target: line,
    coords: pointAt(right),
  })
  await expect(await canvas.findByText('Ended 1 times')).toBeVisible()
}

async function goOnWithTheLeftArrow({ canvas, userEvent }: PlayStep) {
  const line = canvas.getByRole('slider', place)

  line.focus()
  await userEvent.keyboard('{ArrowLeft}')
  await expect(line).toHaveAttribute('aria-valuenow', '5')

  await userEvent.keyboard('{ArrowRight}')
  await expect(line).toHaveAttribute('aria-valuenow', '0')
}

function writeLongSpeech() {
  const line = `${'word '.repeat(60)}\n`

  return line.repeat(150)
}

const longSpeech = writeLongSpeech()

async function goToTheLastWord({ canvas, userEvent }: PlayStep) {
  const line = canvas.getByRole('slider', place)

  line.focus()
  await userEvent.keyboard('{End}')
  await expect(line).toHaveAttribute('aria-valuenow', '9000')
  await expect(
    canvas.getByRole('button', { name: 'Start again' }),
  ).toBeVisible()
}

async function waitForText({ canvasElement }: PlayStep) {
  const emptyPrompter = canvasElement.querySelector(
    'button[aria-label="Play"][aria-disabled="true"]',
  )

  await expect(emptyPrompter).not.toBeNull()
}

function TwoSpeeches() {
  const [text, setText] = useState(copy.speech)

  function showShortText() {
    setText(copy.shortSpeech)
  }

  return (
    <View>
      <Teleprompter text={text} />
      <Button label="Next speech" onPress={showShortText} />
    </View>
  )
}

async function changeTheText({ canvas, userEvent }: PlayStep) {
  const line = canvas.getByRole('slider', place)

  line.focus()
  await userEvent.keyboard('{PageUp}')
  await expect(line).toHaveAttribute('aria-valuenow', '50')

  await userEvent.click(canvas.getByRole('button', { name: 'Next speech' }))
  await expect(line).toHaveAttribute('aria-valuenow', '0')
  await expect(canvas.getByRole('button', { name: 'Play' })).toBeVisible()
}

function showTwoSpeeches() {
  return <TwoSpeeches />
}

function showExamples() {
  return <TeleprompterExamples />
}

function showShortSpeech() {
  return <ShortSpeech />
}

function showLongSpeech() {
  return <Teleprompter text={longSpeech} />
}

function showRightToLeft() {
  return (
    <DirectionProvider direction="rtl">
      <Teleprompter text={copy.hebrew} />
    </DirectionProvider>
  )
}

export const ThumbWheel: Story = { play: setThePace }

export const ReadAloud: Story = { play: readAloud }

export const StopsAtTheEnd: Story = {
  render: showShortSpeech,
  play: stopAtTheEnd,
}

export const PulledToTheEnd: Story = {
  render: showShortSpeech,
  play: pullToTheEnd,
}

export const AnotherText: Story = {
  render: showTwoSpeeches,
  play: changeTheText,
}

export const RightToLeft: Story = {
  render: showRightToLeft,
  play: goOnWithTheLeftArrow,
}

export const VeryLong: Story = { render: showLongSpeech, play: goToTheLastWord }

export const Examples: Story = { render: showExamples, play: waitForText }
