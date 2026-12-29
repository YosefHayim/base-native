import type { Meta, StoryObj } from '@storybook/react-native'
import { StyleSheet, Text, View } from 'react-native'
import { expect, fireEvent, waitFor } from 'storybook/test'
import { createDesign } from 'touchmade/design'
import { DesignProvider } from 'touchmade/design-provider'
import { Shredder } from 'touchmade/shredder'

import { ShredderPreview } from '@/pages/shredder-preview'
import { ShredderShowcase } from '@/pages/shredder-showcase'
import { waitMilliseconds } from '@/stories/drag'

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

async function pullPaper(
  canvas: PlayStep['canvas'],
  distances: readonly number[],
) {
  const paper = canvas.getByRole('button', { name: 'Shred, Contract' })

  await waitForSize(paper)

  const frame = paper.getBoundingClientRect()
  const clientX = frame.left + 20
  const startY = frame.top + 20
  let clientY = startY

  fireEvent.mouseDown(paper, { buttons: 1, clientX, clientY })

  for (const distance of distances) {
    clientY = startY + distance
    // React Native ignores a second move within the same millisecond.
    await waitMilliseconds(16)
    fireEvent.mouseMove(paper, { buttons: 1, clientX, clientY })
  }

  fireEvent.mouseUp(paper, { clientX, clientY })
}

async function pullItThrough({ canvas }: PlayStep) {
  await pullPaper(canvas, [40, 90, 130])
  await expect(await findWords(canvas, 'Shredded')).toBeVisible()
  await expect(
    canvas.queryByRole('button', { name: 'Shred, Contract' }),
  ).toBeNull()
}

async function changeMindOnTheWay({ canvas }: PlayStep) {
  await pullPaper(canvas, [90, 130, 30])
  await expect(await canvas.findByText('Pull it into the slot')).toBeVisible()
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
  await expect(await canvas.findByText('Pull it into the slot')).toBeVisible()
}

function findWords(canvas: PlayStep['canvas'], words: string) {
  return canvas.findByText(words, undefined, { timeout: 4000 })
}

const PAPER_HEIGHT = 160

const looks = StyleSheet.create({
  place: { width: 300, padding: 20 },
  paper: { height: PAPER_HEIGHT, padding: 20, backgroundColor: 'white' },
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
