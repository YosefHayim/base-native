import type { Meta, StoryObj } from '@storybook/react-native'
import { StyleSheet, View } from 'react-native'
import { expect, waitFor, within } from 'storybook/test'
import { DirectionProvider } from 'touchmade/direction'

import copy from '@/copy/product-options.json'
import { ProductOptionsExamples } from '@/examples/shop/product-options-examples'
import { ProductOptionsShowcase } from '@/examples/shop/product-options-showcase'

const meta = {
  title: 'Product options',
  component: ProductOptionsShowcase,
} satisfies Meta<typeof ProductOptionsShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const sandIsNotMade = "Sand, isn't made like this"

async function takeTheNearestOne({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('radio', { name: 'Clay' }))
  await userEvent.click(canvas.getByText(copy.waxed))
  await expect(await canvas.findByText('$88.00')).toBeVisible()

  await userEvent.click(canvas.getByRole('radio', { name: sandIsNotMade }))
  await expect(
    await canvas.findByText("Sand, M, Waxed cotton isn't made"),
  ).toBeVisible()
  await expect(
    canvas.getByRole('button', { name: copy.showcaseAdd }),
  ).toBeDisabled()

  // Sand was pressed last, so the material gives way and not the color.
  await userEvent.click(
    canvas.getByRole('button', { name: 'Take Sand, M, Washed linen' }),
  )
  await expect(canvas.getByRole('radio', { name: 'Sand' })).toBeChecked()
  await expect(await canvas.findByText('$64.00')).toBeVisible()
  await expect(
    canvas.getByRole('button', { name: copy.showcaseAdd }),
  ).toBeEnabled()
}

async function askToBeTold({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('radio', { name: 'L, sold out' }))
  await expect(await canvas.findByText(copy.backInMarch)).toBeVisible()

  await userEvent.click(
    canvas.getByRole('button', { name: "Tell me when it's back" }),
  )
  await expect(
    await canvas.findByText("We'll tell you when it's back"),
  ).toBeVisible()
}

async function chooseWithArrowKeys({ canvas, userEvent }: PlayStep) {
  const medium = canvas.getByRole('radio', { name: 'M' })

  await userEvent.click(medium)
  await userEvent.keyboard('{ArrowLeft}')
  await expect(canvas.getByRole('radio', { name: 'S' })).toHaveFocus()
  await expect(canvas.getByRole('radio', { name: 'S' })).toBeChecked()

  await userEvent.keyboard('{ArrowLeft}')
  await expect(canvas.getByRole('radio', { name: 'XL' })).toBeChecked()
}

async function chooseInTheSizeTable({ canvas, userEvent }: PlayStep) {
  const page = within(document.body)

  await userEvent.click(canvas.getByRole('button', { name: 'Size help' }))
  await userEvent.click(
    await page.findByRole('radio', {
      name: 'Size S, Your height 150 to 163, Waist 60 to 78',
    }),
  )

  await waitFor(async function isClosed() {
    await expect(page.queryByText(copy.guideTitle)).toBeNull()
  })
  await expect(canvas.getByRole('radio', { name: 'S' })).toBeChecked()
}

async function fitsWithoutScrolling({ canvas }: PlayStep) {
  const sizes = ['S', 'M', 'L, sold out', 'XL'].map(function findSize(name) {
    return canvas.getByRole('radio', { name })
  })

  for (const size of sizes) {
    const { width, height, right } = size.getBoundingClientRect()

    await expect(width).toBeGreaterThanOrEqual(44)
    await expect(height).toBeGreaterThanOrEqual(44)
    await expect(right).toBeLessThanOrEqual(320)
  }
}

async function goesTheOtherWay({ canvas, userEvent }: PlayStep) {
  // The first color starts at the right, where its title starts.
  const title = canvas.getByText('Color').getBoundingClientRect()
  const firstColor = canvas
    .getByRole('radio', { name: 'Moss' })
    .getBoundingClientRect()

  await expect(firstColor.right).toBeGreaterThan(title.right)

  await userEvent.click(canvas.getByRole('radio', { name: 'M' }))
  await userEvent.keyboard('{ArrowLeft}')
  await expect(canvas.getByRole('radio', { name: 'L, sold out' })).toBeChecked()
}

function showPreview() {
  return <ProductOptionsExamples />
}

function showOnANarrowPhone() {
  return (
    <View style={styles.narrowPhone}>
      <ProductOptionsShowcase />
    </View>
  )
}

function showFromTheRight() {
  return (
    <DirectionProvider direction="rtl">
      <ProductOptionsShowcase />
    </DirectionProvider>
  )
}

async function saysWhatIsMissing({ canvas }: PlayStep) {
  await expect(await canvas.findByText('Color not chosen yet')).toBeVisible()
  await expect(canvas.getByText('From $64.00')).toBeVisible()
  await expect(canvas.getByText('Only 2 left')).toBeVisible()
}

export const NotMade: Story = { play: takeTheNearestOne }

export const SoldOut: Story = { play: askToBeTold }

export const Keyboard: Story = { play: chooseWithArrowKeys }

export const SizeHelp: Story = { play: chooseInTheSizeTable }

export const NarrowPhone: Story = {
  render: showOnANarrowPhone,
  play: fitsWithoutScrolling,
}

export const RightToLeft: Story = {
  render: showFromTheRight,
  play: goesTheOtherWay,
}

export const EveryState: Story = {
  render: showPreview,
  play: saysWhatIsMissing,
}

const styles = StyleSheet.create({
  narrowPhone: {
    width: 320,
    paddingHorizontal: 12,
  },
})
