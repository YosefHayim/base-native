import type { Meta, StoryObj } from '@storybook/react-native'
import { StyleSheet, View } from 'react-native'
import { expect, fn, waitFor, within } from 'storybook/test'
import { ModelSelector } from 'touchmade/model-selector'

import copy from '@/copy/model-selector.json'
import {
  albatross,
  birdModels,
  heron,
  wren,
} from '@/examples/ai/model-selector-models'
import { ModelSelectorShowcase } from '@/examples/ai/model-selector-showcase'

const meta = {
  title: 'Model selector',
  component: ModelSelectorShowcase,
} satisfies Meta<typeof ModelSelectorShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const wrenName = `${copy.wren}, ${copy.wrenGoodAt}, speed 4 of 4, cost 1 of 4`
const heronName = `${copy.heron}, ${copy.heronGoodAt}, speed 3 of 4, cost 2 of 4`

const page = within(document.body)
const rememberChoice = fn()

async function keepTheWishForDeepThinking({ canvas, userEvent }: PlayStep) {
  await userEvent.click(
    canvas.getByRole('button', { name: 'Model: Heron, Balanced' }),
  )
  await userEvent.click(
    await page.findByRole('radio', { name: `Deep, ${copy.heronDeep}` }),
  )

  await userEvent.click(page.getByRole('radio', { name: wrenName }))
  await expect(
    await page.findByText('Wren always answers at once.'),
  ).toBeVisible()

  await userEvent.click(page.getByRole('radio', { name: heronName }))
  await expect(
    await page.findByRole('radio', { name: `Deep, ${copy.heronDeep}` }),
  ).toBeChecked()

  await userEvent.keyboard('{Escape}')
  await expect(
    await canvas.findByRole('button', { name: 'Model: Heron, Deep' }),
  ).toBeVisible()
}

async function skipTheOneThatIsGone({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Model: Wren' }))
  await waitFor(async function startsAtTheChosenOne() {
    await expect(page.getByRole('radio', { name: wrenName })).toHaveFocus()
  })

  // Magpie is the last one, and it can't be chosen now.
  await userEvent.keyboard('{ArrowUp}')
  await expect(rememberChoice).toHaveBeenLastCalledWith({
    modelId: 'albatross',
    thinking: 'balanced',
  })
}

function showWithWren() {
  return (
    <View style={styles.room}>
      <ModelSelector
        defaultValue={{ modelId: 'wren', thinking: null }}
        models={birdModels}
        onValueChange={rememberChoice}
      />
    </View>
  )
}

async function takeTheMostSimilar({ canvas, userEvent }: PlayStep) {
  await userEvent.click(
    canvas.getByRole('button', {
      name: `Model: Albatross, ${copy.magpieGone}`,
    }),
  )
  await userEvent.click(await page.findByRole('button', { name: 'Use Heron' }))
  await expect(rememberChoice).toHaveBeenLastCalledWith({
    modelId: 'heron',
    thinking: 'deep',
  })
}

function showWithAlbatrossGone() {
  return (
    <View style={styles.room}>
      <ModelSelector
        defaultValue={{ modelId: 'albatross', thinking: 'deep' }}
        models={[wren, heron, { ...albatross, unavailable: copy.magpieGone }]}
        onValueChange={rememberChoice}
      />
    </View>
  )
}

function readMiddle(control: HTMLElement) {
  const { top, height } = control.getBoundingClientRect()

  return top + height / 2
}

async function standInLineWithSend({ canvas }: PlayStep) {
  const model = canvas.getByRole('button', { name: 'Model: Heron, Balanced' })
  const send = canvas.getByRole('button', { name: 'Send' })

  await waitFor(async function isInLine() {
    await expect(readMiddle(model)).toBeCloseTo(readMiddle(send), 0)
  })
}

export const InLineWithSend: Story = { play: standInLineWithSend }

export const KeepsTheWish: Story = { play: keepTheWishForDeepThinking }

export const Keyboard: Story = {
  render: showWithWren,
  play: skipTheOneThatIsGone,
}

export const WentAway: Story = {
  render: showWithAlbatrossGone,
  play: takeTheMostSimilar,
}

const styles = StyleSheet.create({
  room: {
    height: 520,
    justifyContent: 'flex-end',
  },
})
