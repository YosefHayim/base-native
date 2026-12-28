import type { Meta, StoryObj } from '@storybook/react-native'
import { StyleSheet, View } from 'react-native'
import { expect, spyOn, waitFor } from 'storybook/test'
import { DirectionProvider } from 'touchmade/direction'

import copy from '@/copy/theme-toggle.json'
import { storeThemeMode } from '@/docs/theme-document'
import { ThemeToggleShowcase } from '@/pages/theme-toggle-showcase'

const longerThanOneRound = 4000
const aFewFrames = 200

const meta = {
  title: 'Theme effects',
  component: ThemeToggleShowcase,
} satisfies Meta<typeof ThemeToggleShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function ShowcaseBelowTheScreen() {
  return (
    <View style={looks.farDown}>
      <ThemeToggleShowcase />
    </View>
  )
}

function RightToLeftShowcase() {
  return (
    <DirectionProvider direction="rtl" entrance="none">
      <ThemeToggleShowcase />
    </DirectionProvider>
  )
}

async function wait(milliseconds: number) {
  await new Promise(function endWaiting(resolve) {
    setTimeout(resolve, milliseconds)
  })
}

async function findBox(canvas: PlayStep['canvas'], spread: string) {
  return canvas.findByRole('button', {
    name: `${copy.showcaseWay} ${spread}`,
  })
}

// The scenes come first, so the plain effects start below the screen.
async function scrollToBox(canvas: PlayStep['canvas'], spread: string) {
  const box = await findBox(canvas, spread)

  box.scrollIntoView()

  return box
}

function readDrawing(box: HTMLElement): string {
  const pages = [...box.querySelectorAll('[data-theme-scope]')]

  return pages
    .map(function readStyle(page) {
      return page.parentElement?.getAttribute('style')
    })
    .join()
}

async function watchWithoutPressing({ canvas }: PlayStep) {
  const box = await scrollToBox(canvas, 'circle')
  const drawings = new Set<string>()

  const watching = setInterval(function rememberDrawing() {
    drawings.add(readDrawing(box))
  }, aFewFrames)

  await wait(longerThanOneRound)
  clearInterval(watching)

  await expect(drawings.size).toBeGreaterThan(5)
}

async function pauseAndPlay({ canvas, userEvent }: PlayStep) {
  const box = await scrollToBox(canvas, 'none')

  await userEvent.click(
    canvas.getByRole('button', { name: copy.showcasePause }),
  )

  // The press moved the page up to its button.
  box.scrollIntoView()
  await wait(aFewFrames)

  const pausedDrawing = readDrawing(box)

  await wait(longerThanOneRound / 2)
  await expect(readDrawing(box)).toBe(pausedDrawing)

  await userEvent.click(canvas.getByRole('button', { name: copy.showcasePlay }))
  box.scrollIntoView()
  await waitFor(
    function moveAgain() {
      return expect(readDrawing(box)).not.toBe(pausedDrawing)
    },
    { timeout: longerThanOneRound },
  )
}

async function stayStillBelowTheScreen({ canvas }: PlayStep) {
  const box = await findBox(canvas, 'circle')
  const firstDrawing = readDrawing(box)

  await wait(longerThanOneRound / 2)
  await expect(readDrawing(box)).toBe(firstDrawing)

  box.scrollIntoView()
  await waitFor(
    function moveInView() {
      return expect(readDrawing(box)).not.toBe(firstDrawing)
    },
    { timeout: longerThanOneRound },
  )
}

async function startAtTheRight({ canvas }: PlayStep) {
  const box = await scrollToBox(canvas, 'soft-circle')

  await waitFor(
    function lightFromTheToggle() {
      return expect(readDrawing(box)).toContain('circle at 68px 68px')
    },
    { timeout: longerThanOneRound },
  )
}

async function copyName({ canvas, userEvent }: PlayStep) {
  const clipboard = spyOn(navigator.clipboard, 'writeText').mockResolvedValue()

  await userEvent.click(canvas.getByRole('button', { name: 'Copy wave' }))

  await expect(clipboard).toHaveBeenCalledWith('wave')
  await expect(
    await canvas.findByRole('button', { name: 'Copied wave' }),
  ).toBeVisible()
}

async function restBehindThePageEffect({ canvas }: PlayStep) {
  const firstMovingBox = await findBox(canvas, 'circle')
  const wall = canvas.getByRole('group', { name: copy.showcaseGrid })

  storeThemeMode('light')
  firstMovingBox.scrollIntoView()
  await wait(aFewFrames)
  firstMovingBox.click()
  await wait(aFewFrames)

  const drawingInTheMiddle = readDrawing(wall)

  await wait(aFewFrames)
  await expect(readDrawing(wall)).toBe(drawingInTheMiddle)

  await wait(longerThanOneRound / 2)
  await expect(readDrawing(wall)).not.toBe(drawingInTheMiddle)
  storeThemeMode('light')
}

function showBelowTheScreen() {
  return <ShowcaseBelowTheScreen />
}

function showRightToLeft() {
  return <RightToLeftShowcase />
}

export const EveryBoxPlaysByItself: Story = { play: watchWithoutPressing }

export const OneButtonPausesAll: Story = { play: pauseAndPlay }

export const PressOnANameCopiesIt: Story = { play: copyName }

export const BoxesRestBehindThePageEffect: Story = {
  play: restBehindThePageEffect,
}

export const BoxesOutOfViewRest: Story = {
  render: showBelowTheScreen,
  play: stayStillBelowTheScreen,
}

export const RightToLeftStartsAtTheToggle: Story = {
  render: showRightToLeft,
  play: startAtTheRight,
}

const looks = StyleSheet.create({
  farDown: {
    paddingTop: 3000,
  },
})
