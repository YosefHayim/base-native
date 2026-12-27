import type { Meta, StoryObj } from '@storybook/react-native'
import { DirectionProvider } from 'base-native/direction'
import { StyleSheet, View } from 'react-native'
import { expect, waitFor } from 'storybook/test'

import copy from '@/copy/theme-toggle.json'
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

function readDrawing(box: HTMLElement): string {
  const pages = [...box.querySelectorAll('[data-theme-scope]')]

  return pages
    .map(function readStyle(page) {
      return page.parentElement?.getAttribute('style')
    })
    .join()
}

async function watchWithoutPressing({ canvas }: PlayStep) {
  const box = await findBox(canvas, 'circle')
  const drawings = new Set<string>()

  const watching = setInterval(function rememberDrawing() {
    drawings.add(readDrawing(box))
  }, aFewFrames)

  await wait(longerThanOneRound)
  clearInterval(watching)

  await expect(drawings.size).toBeGreaterThan(5)
}

async function pauseAndPlay({ canvas, userEvent }: PlayStep) {
  const box = await findBox(canvas, 'none')

  await userEvent.click(
    canvas.getByRole('button', { name: copy.showcasePause }),
  )

  const pausedDrawing = readDrawing(box)

  await wait(longerThanOneRound / 2)
  await expect(readDrawing(box)).toBe(pausedDrawing)

  await userEvent.click(canvas.getByRole('button', { name: copy.showcasePlay }))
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
  const box = await findBox(canvas, 'soft-circle')

  await waitFor(
    function lightFromTheToggle() {
      return expect(readDrawing(box)).toContain('circle at 68px 68px')
    },
    { timeout: longerThanOneRound },
  )
}

function showBelowTheScreen() {
  return <ShowcaseBelowTheScreen />
}

function showRightToLeft() {
  return <RightToLeftShowcase />
}

export const EveryBoxPlaysByItself: Story = { play: watchWithoutPressing }

export const OneButtonPausesAll: Story = { play: pauseAndPlay }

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
