import type { Meta, StoryObj } from '@storybook/react-native'
import { Text, View } from 'react-native'
import { expect, waitFor } from 'storybook/test'
import { Entrance, entrancePresets } from 'touchmade/entrance'

import copy from '@/copy/entrance.json'
import { entrancePlayground } from '@/docs/playgrounds/motion/entrance'
import { EntranceExamples } from '@/examples/motion/entrance-examples'
import { EntranceShowcase } from '@/examples/motion/entrance-showcase'

import {
  StageWithSettings,
  showWithoutPhones,
} from '@/stories/steps/stage-with-settings'

const LONGEST_WAIT = { timeout: 4000 }

const meta = {
  title: 'Entrance',
  component: EntranceShowcase,
} satisfies Meta<typeof EntranceShowcase>

export default meta

type Story = StoryObj<typeof meta>
type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function readMovement(landingElement: HTMLElement) {
  const { opacity, transform } = getComputedStyle(landingElement)

  return { opacity, transform }
}

async function expectAtRest(landingElement: HTMLElement) {
  await waitFor(async function land() {
    await expect(readMovement(landingElement)).toEqual({
      opacity: '1',
      transform: 'none',
    })
  }, LONGEST_WAIT)
}

function findMovingBox(words: HTMLElement) {
  const movingBox = words.parentElement

  if (movingBox == null) {
    throw new Error('The words are not inside an entrance.')
  }

  return movingBox
}

function showEveryPreset() {
  return (
    <View>
      {entrancePresets.map(function showPreset(preset) {
        return (
          <Entrance key={preset} preset={preset}>
            <Text>{preset}</Text>
          </Entrance>
        )
      })}
    </View>
  )
}

async function waitUntilAllLanded({ canvas }: PlayStep) {
  for (const preset of entrancePresets) {
    await expectAtRest(findMovingBox(canvas.getByText(preset)))
  }
}

export const EveryPresetEndsAtRest: Story = {
  render: showEveryPreset,
  play: waitUntilAllLanded,
}

async function bookTheTable({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('radio', { name: 'bounce' }))

  const confirm = canvas.getByRole('button', { name: copy.cardConfirm })

  await expectAtRest(findMovingBox(confirm))
  await userEvent.click(confirm)

  await expect(canvas.getByText(copy.bookedTitle)).toBeInTheDocument()
}

export const PressedAfterLanding: Story = {
  play: bookTheTable,
}

function findStagedCard(canvas: PlayStep['canvas']) {
  return canvas.getByText(copy.cardTitle)
}

async function playTilesInThePlayground({ canvas, userEvent }: PlayStep) {
  await showWithoutPhones()

  const bounce = canvas.getByRole('radio', { name: 'bounce' })
  const firstCard = findStagedCard(canvas)

  await userEvent.click(bounce)
  await expect(bounce).toBeChecked()

  const cardAfterOnePress = findStagedCard(canvas)

  await expect(cardAfterOnePress).not.toBe(firstCard)

  await userEvent.click(bounce)
  await expect(bounce).toBeChecked()
  await expect(findStagedCard(canvas)).not.toBe(cardAfterOnePress)
  await expect(canvas.getAllByRole('radio', { checked: true })).toHaveLength(1)
}

function showPlayground() {
  return <StageWithSettings playground={entrancePlayground} />
}

export const TilePlaysAgain: Story = {
  render: showPlayground,
  play: playTilesInThePlayground,
}

async function walkTheTiles({ canvas, userEvent }: PlayStep) {
  const pop = canvas.getByRole('radio', { name: 'pop' })

  await expect(
    canvas.getByRole('radiogroup', { name: copy.tilesLabel }),
  ).toBeVisible()

  // The first stop is the button on the card, the second the chosen tile.
  await userEvent.tab()
  await userEvent.tab()
  await expect(pop).toHaveFocus()

  await userEvent.keyboard('{ArrowRight}')

  const stamp = canvas.getByRole('radio', { name: 'stamp' })

  await expect(stamp).toHaveFocus()
  await expect(stamp).toBeChecked()

  await userEvent.keyboard('{ArrowUp}{ArrowUp}')
  await expect(canvas.getByRole('radio', { name: 'settle' })).toBeChecked()

  const cardBefore = findStagedCard(canvas)

  await userEvent.keyboard(' ')
  await expect(findStagedCard(canvas)).not.toBe(cardBefore)
}

export const TilesByKeyboard: Story = {
  play: walkTheTiles,
}

function showPreview() {
  return <EntranceExamples />
}

export const Examples: Story = {
  render: showPreview,
}
