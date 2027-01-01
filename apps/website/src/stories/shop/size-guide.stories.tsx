import type { Meta, StoryObj } from '@storybook/react-native'
import { StyleSheet, View } from 'react-native'
import { expect, waitFor } from 'storybook/test'
import { DirectionProvider } from 'touchmade/direction'

import copy from '@/copy/size-guide.json'
import { SizeGuideExamples } from '@/examples/shop/size-guide-examples'
import { SizeGuideShowcase } from '@/examples/shop/size-guide-showcase'

const meta = {
  title: 'Size guide',
  component: SizeGuideShowcase,
} satisfies Meta<typeof SizeGuideShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const mediumRow = 'M, EU 48, Chest 95 to 102 cm, Waist 81 to 88 cm, suggested'

async function takeTheSuggestion({ canvas, userEvent }: PlayStep) {
  await expect(canvas.getByText('M is the closest match')).toBeVisible()
  await userEvent.click(canvas.getByRole('button', { name: 'Choose M' }))

  await expect(
    await canvas.findByRole('button', { name: 'M chosen' }),
  ).toBeVisible()
  await expect(canvas.getByRole('radio', { name: mediumRow })).toBeChecked()
}

async function keepTheMeasure({ canvas, userEvent }: PlayStep) {
  const chest = canvas.getByRole('spinbutton', { name: 'Chest' })

  await userEvent.click(canvas.getByRole('tab', { name: 'in' }))
  await expect(chest).toHaveValue('39.4')

  await userEvent.click(canvas.getByRole('tab', { name: 'cm' }))
  await userEvent.click(canvas.getByRole('tab', { name: 'in' }))
  await userEvent.click(canvas.getByRole('tab', { name: 'cm' }))
  await expect(chest).toHaveValue('100')
}

async function noticeTheOtherUnit({ canvas, userEvent }: PlayStep) {
  const chest = canvas.getByRole('spinbutton', { name: 'Chest' })

  await userEvent.clear(chest)
  await userEvent.type(chest, '40')
  await expect(await canvas.findByText('Did you mean inches?')).toBeVisible()

  await userEvent.click(
    canvas.getByRole('button', { name: 'Change to inches' }),
  )
  await expect(chest).toHaveValue('40')
  await expect(canvas.getByRole('tab', { name: 'in' })).toHaveAttribute(
    'aria-selected',
    'true',
  )
  await expect(await canvas.findByText('M is the closest match')).toBeVisible()
}

async function startInTheMiddle({ canvas, userEvent }: PlayStep) {
  const waist = canvas.getByRole('spinbutton', { name: 'Waist' })
  const [, increaseWaist] = canvas.getAllByRole('button', { name: 'Increase' })

  if (increaseWaist == null) {
    throw new Error('The waist has no button')
  }

  await userEvent.click(increaseWaist)
  await expect(waist).toHaveValue('85')
}

async function chooseWithArrowKeys({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('radio', { name: mediumRow }))
  await userEvent.keyboard('{ArrowDown}')

  const largeRow = canvas.getByRole('radio', { name: /^L, EU 52/ })

  await expect(largeRow).toHaveFocus()
  await expect(largeRow).toBeChecked()
}

async function fitsWithoutScrolling({ canvas }: PlayStep) {
  await waitFor(async function isMeasured() {
    for (const row of canvas.getAllByRole('radio')) {
      const { height, right } = row.getBoundingClientRect()

      await expect(height).toBeGreaterThanOrEqual(44)
      await expect(right).toBeLessThanOrEqual(320)
    }
  })
}

async function startsAtTheRight({ canvas }: PlayStep) {
  const row = canvas.getByRole('radio', { name: mediumRow })
  const sizeName = canvas.getByText('M').getBoundingClientRect()
  const range = canvas.getByText('95–102').getBoundingClientRect()

  await expect(row).toBeVisible()
  await expect(sizeName.left).toBeGreaterThan(range.right)

  // The range is still read from left to right, and so is the mark under it.
  const track = canvas.getByText('95–102').nextElementSibling
  const mark = track?.firstElementChild?.getBoundingClientRect()

  await expect(mark?.left).toBeGreaterThan((range.left + range.right) / 2)
}

async function skipWhatIsSoldOut({ canvas }: PlayStep) {
  await expect(
    canvas.getByRole('button', { name: 'M not available' }),
  ).toBeDisabled()
  await expect(canvas.getByText(copy.outsideName)).toBeVisible()
  await expect(
    canvas.getByText('Chest ends at 120 cm here. Yours is 128.'),
  ).toBeVisible()
}

function showPreview() {
  return <SizeGuideExamples />
}

function showOnANarrowPhone() {
  return (
    <View style={styles.narrowPhone}>
      <SizeGuideShowcase />
    </View>
  )
}

function showFromTheRight() {
  return (
    <DirectionProvider direction="rtl">
      <SizeGuideShowcase />
    </DirectionProvider>
  )
}

export const TakeTheSuggestion: Story = { play: takeTheSuggestion }

export const UnitsDoNotDrift: Story = { play: keepTheMeasure }

export const TypedInTheOtherUnit: Story = { play: noticeTheOtherUnit }

export const EmptyFieldStartsInTheMiddle: Story = { play: startInTheMiddle }

export const Keyboard: Story = { play: chooseWithArrowKeys }

export const NarrowPhone: Story = {
  render: showOnANarrowPhone,
  play: fitsWithoutScrolling,
}

export const RightToLeft: Story = {
  render: showFromTheRight,
  play: startsAtTheRight,
}

export const EveryState: Story = {
  render: showPreview,
  play: skipWhatIsSoldOut,
}

const styles = StyleSheet.create({
  narrowPhone: {
    width: 320,
  },
})
