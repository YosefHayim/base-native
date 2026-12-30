import type { Meta, StoryObj } from '@storybook/react-native'
import { StyleSheet, View } from 'react-native'
import { expect, fireEvent, waitFor } from 'storybook/test'
import { Button } from 'touchmade/button'
import { createDesign } from 'touchmade/design'
import { DesignProvider } from 'touchmade/design-provider'
import { FrozenCard } from 'touchmade/frozen-card'

import { FrozenCardExamples } from '@/examples/play/frozen-card-examples'
import { FrozenCardShowcase } from '@/examples/play/frozen-card-showcase'
import { wait } from '@/stories/steps/wait'

const meta = {
  title: 'Frozen card',
  component: FrozenCardShowcase,
} satisfies Meta<typeof FrozenCardShowcase>

export default meta

type Story = StoryObj<typeof meta>
type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const calmDesign = createDesign({ motion: { speed: 'off' } })

function doNothing() {}

function showFrozenCard() {
  return (
    <View style={styles.place}>
      <FrozenCard defaultFrozen label="Travel card">
        <View style={styles.card}>
          <Button entrance="none" label="Pay" onPress={doNothing} />
        </View>
      </FrozenCard>
    </View>
  )
}

function showCalmCard() {
  return <DesignProvider design={calmDesign}>{showFrozenCard()}</DesignProvider>
}

function showExamples() {
  return <FrozenCardExamples />
}

async function rubRows(canvas: PlayStep['canvas'], shares: readonly number[]) {
  const ice = await canvas.findByRole('img', { name: 'Travel card, Frozen' })
  const frame = ice.getBoundingClientRect()
  const left = frame.left + 4
  const right = frame.right - 4

  fireEvent.mouseDown(ice, {
    buttons: 1,
    clientX: left,
    clientY: frame.top + 10,
  })

  for (const share of shares) {
    const clientY = frame.top + frame.height * share

    for (const clientX of [left, right]) {
      // React Native ignores a second move within the same millisecond.
      await wait(16)
      fireEvent.mouseMove(ice, { buttons: 1, clientX, clientY })
    }
  }

  fireEvent.mouseUp(ice, { clientX: right, clientY: frame.bottom - 4 })
}

async function rubUntilItThaws({ canvas }: PlayStep) {
  await expect(canvas.queryByRole('button', { name: 'Pay' })).toBeNull()
  await rubRows(canvas, [0.15, 0.4, 0.65, 0.9])

  await canvas.findByRole('button', { name: 'Freeze card' })
  await expect(canvas.getByRole('button', { name: 'Pay' })).toBeVisible()
}

async function rubOnlyOnce({ canvas }: PlayStep) {
  await rubRows(canvas, [0.15])
  await expect(
    canvas.getByRole('button', { name: 'Unfreeze card' }),
  ).toBeVisible()
}

// The traces of the first time may not help the second time.
async function freezeAgainAtOnce({ canvas, userEvent }: PlayStep) {
  await rubRows(canvas, [0.15, 0.4, 0.65, 0.9])
  await userEvent.click(
    await canvas.findByRole('button', { name: 'Freeze card' }),
  )

  await rubRows(canvas, [0.15])
  await expect(
    canvas.getByRole('button', { name: 'Unfreeze card' }),
  ).toBeVisible()

  await rubRows(canvas, [0.15, 0.4, 0.65, 0.9])
  await canvas.findByRole('button', { name: 'Freeze card' })
}

async function thawWithTheKeyboard({ canvas, userEvent }: PlayStep) {
  canvas.getByRole('button', { name: 'Unfreeze card' }).focus()
  await userEvent.keyboard('{Enter}')
  await expect(canvas.getByRole('button', { name: 'Pay' })).toBeVisible()

  await userEvent.keyboard('{Enter}')
  await waitFor(function isBlockedAgain() {
    expect(canvas.queryByRole('button', { name: 'Pay' })).toBeNull()
  })
}

const styles = StyleSheet.create({
  place: { width: 300, padding: 20 },
  card: { height: 160, padding: 20 },
})

export const Showcase: Story = {}

export const Examples: Story = { render: showExamples }

export const RubbedAway: Story = {
  render: showFrozenCard,
  play: rubUntilItThaws,
}

export const RubbedTooLittle: Story = {
  render: showFrozenCard,
  play: rubOnlyOnce,
}

export const FrozenAgainAtOnce: Story = {
  render: showFrozenCard,
  play: freezeAgainAtOnce,
}

export const WithTheKeyboard: Story = {
  render: showFrozenCard,
  play: thawWithTheKeyboard,
}

export const WithoutMotion: Story = {
  render: showCalmCard,
  play: rubUntilItThaws,
}
