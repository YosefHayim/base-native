import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { expect, fireEvent, waitFor } from 'storybook/test'
import { Button } from 'touchmade/button'
import { createDesign } from 'touchmade/design'
import { DesignProvider } from 'touchmade/design-provider'
import { Shredder } from 'touchmade/shredder'

import { ShredderPreview } from '@/pages/shredder-preview'
import { ShredderShowcase } from '@/pages/shredder-showcase'
import { wait } from '@/stories/wait'

const meta = {
  title: 'Shredder',
  component: ShredderShowcase,
} satisfies Meta<typeof ShredderShowcase>

export default meta

type Story = StoryObj<typeof meta>
type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const calmDesign = createDesign({ motion: { speed: 'off' } })

function showContract() {
  return (
    <View style={looks.place}>
      <Shredder label="Contract">
        <View style={looks.paper}>
          <Text>Signed in 2019</Text>
        </View>
      </Shredder>
    </View>
  )
}

// The app counts, but keeps the document. It can also switch the shredder off.
function KeptContract() {
  const [shredCount, setShredCount] = useState(0)
  const [isOff, setIsOff] = useState(false)

  function countShred() {
    setShredCount(shredCount + 1)
  }

  function switchOff() {
    setIsOff(true)
  }

  return (
    <View style={looks.place} testID="place">
      <Shredder
        disabled={isOff}
        label="Contract"
        onShreddedChange={countShred}
        shredded={false}
      >
        <View style={looks.paper}>
          <Text>Signed in 2019</Text>
        </View>
      </Shredder>
      <Button entrance="none" label="Switch off" onPress={switchOff} />
      <Text>{`Shredded ${shredCount} times`}</Text>
    </View>
  )
}

function showKeptContract() {
  return <KeptContract />
}

function showCalmContract() {
  return <DesignProvider design={calmDesign}>{showContract()}</DesignProvider>
}

function showExamples() {
  return <ShredderPreview />
}

async function waitForSize(paper: HTMLElement) {
  await waitFor(function isMeasured() {
    expect(paper.getBoundingClientRect().height).toBe(PAPER_HEIGHT)
  })

  // The control hears of the size one frame after the browser.
  await new Promise(function waitForFrame(continueStory) {
    requestAnimationFrame(function drawSize() {
      requestAnimationFrame(continueStory)
    })
  })
}

interface Pull {
  canvas: PlayStep['canvas']
  distances: readonly number[]
  pointerType?: 'mouse' | 'touch'
}

async function pullPaper(pull: Pull) {
  const release = await holdPaper(pull)

  release()
}

// Gives back how to let go.
async function holdPaper({ canvas, distances, pointerType = 'mouse' }: Pull) {
  const paper = canvas.getByRole('button', { name: 'Shred, Contract' })

  await waitForSize(paper)

  const frame = paper.getBoundingClientRect()
  const clientX = frame.left + 20
  const startY = frame.top + 20
  let clientY = startY

  fireEvent.pointerDown(paper, { pointerType, clientX, clientY })
  fireEvent.mouseDown(paper, { buttons: 1, clientX, clientY })

  for (const distance of distances) {
    clientY = startY + distance
    // React Native ignores a second move within the same millisecond.
    await wait(16)
    fireEvent.mouseMove(paper, { buttons: 1, clientX, clientY })
  }

  return function letGo() {
    fireEvent.mouseUp(paper, { clientX, clientY })
  }
}

async function swipeOverIt({ canvas }: PlayStep) {
  const release = await holdPaper({
    canvas,
    distances: [40, 90, 140],
    pointerType: 'touch',
  })

  const paper = canvas.getByRole('button', { name: 'Shred, Contract' })

  await expect(canvas.queryByText('Let go to shred it')).toBeNull()
  release()
  await expect(canvas.getByText(RESTING_WORDS)).toBeVisible()
  await expect(paper).toBeVisible()
}

async function switchItOffHalfWay({ canvas }: PlayStep) {
  const release = await holdPaper({ canvas, distances: [40, 90, 140] })

  await canvas.findByText('Let go to shred it')
  // Only a click. A whole press would also let go of the paper.
  fireEvent.click(canvas.getByRole('button', { name: 'Switch off' }))
  await canvas.findByText(RESTING_WORDS)
  release()

  await expect(canvas.getByText(RESTING_WORDS)).toBeVisible()
  await expect(canvas.getByText('Shredded 0 times')).toBeInTheDocument()
}

async function shredWhatTheAppKeeps({ canvas }: PlayStep) {
  await pullPaper({ canvas, distances: [40, 90, 140] })
  await findWords(canvas, 'Shredded 1 times')

  const paper = await canvas.findByRole('button', { name: 'Shred, Contract' })
  const top = canvas.getByTestId('place').getBoundingClientRect().top

  await waitFor(function isBack() {
    expect(paper.getBoundingClientRect().top - top).toBeLessThan(40)
  })
}

async function pullItThrough({ canvas }: PlayStep) {
  await pullPaper({ canvas, distances: [40, 90, 130] })
  await expect(await findWords(canvas, 'Shredded')).toBeVisible()
  await expect(
    canvas.queryByRole('button', { name: 'Shred, Contract' }),
  ).toBeNull()
}

async function changeMindOnTheWay({ canvas }: PlayStep) {
  await pullPaper({ canvas, distances: [90, 130, 30] })
  await expect(await canvas.findByText(RESTING_WORDS)).toBeVisible()
  await expect(
    canvas.getByRole('button', { name: 'Shred, Contract' }),
  ).toBeVisible()
}

async function shredWithTheKeyboard({ canvas, userEvent }: PlayStep) {
  const paper = canvas.getByRole('button', { name: 'Shred, Contract' })

  await waitForSize(paper)
  paper.focus()
  await userEvent.keyboard('{Enter}')
  await userEvent.click(await canvas.findByRole('button', { name: 'Shred' }))
  await expect(await findWords(canvas, 'Shredded')).toBeVisible()
}

async function takeItOutWithEscape({ canvas, userEvent }: PlayStep) {
  const paper = canvas.getByRole('button', { name: 'Shred, Contract' })

  await waitForSize(paper)
  paper.focus()
  await userEvent.keyboard('{Enter}')
  await canvas.findByRole('button', { name: 'Take it out' })
  await userEvent.keyboard('{Escape}')
  await expect(await canvas.findByText(RESTING_WORDS)).toBeVisible()

  await userEvent.keyboard('{Enter}')
  await userEvent.click(
    await canvas.findByRole('button', { name: 'Take it out' }),
  )
  await expect(paper).toHaveFocus()
}

function findWords(canvas: PlayStep['canvas'], words: string) {
  return canvas.findByText(words, undefined, { timeout: 4000 })
}

const PAPER_HEIGHT = 160
const RESTING_WORDS = 'Hold it, then pull it into the slot'

const looks = StyleSheet.create({
  place: { width: 300, padding: 20 },
  paper: { height: PAPER_HEIGHT, padding: 20 },
})

export const Showcase: Story = {}

export const Examples: Story = { render: showExamples }

export const PulledThrough: Story = {
  render: showContract,
  play: pullItThrough,
}

export const ChangedMind: Story = {
  render: showContract,
  play: changeMindOnTheWay,
}

export const SwipedOver: Story = { render: showContract, play: swipeOverIt }

export const SwitchedOffHalfWay: Story = {
  render: showKeptContract,
  play: switchItOffHalfWay,
}

export const KeptByTheApp: Story = {
  render: showKeptContract,
  play: shredWhatTheAppKeeps,
}

export const WithTheKeyboard: Story = {
  render: showContract,
  play: shredWithTheKeyboard,
}

export const TakenOut: Story = {
  render: showContract,
  play: takeItOutWithEscape,
}

export const WithoutMotion: Story = {
  render: showCalmContract,
  play: pullItThrough,
}
