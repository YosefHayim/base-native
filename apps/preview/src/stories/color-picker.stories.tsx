import type { Meta, StoryObj } from '@storybook/react-native'
import {
  ColorPicker,
  ColorPickerAlphaSlider,
  ColorPickerHueSlider,
  ColorPickerReadout,
  ColorPickerSwatches,
  type ColorSwatch,
} from 'base-native/color-picker'
import { expect } from 'storybook/test'

import copy from '@/copy/color-picker.json'
import { ColorPickerPreview } from '@/pages/color-picker-preview'

type SwatchFlow = 'grid' | 'strip'

type SwatchSize = 'small' | 'medium'

interface SwatchStory {
  caption: string | null
  flow: SwatchFlow
  size: SwatchSize
  swatches: readonly ColorSwatch[]
}

function readFirstSwatch(swatches: readonly ColorSwatch[]): ColorSwatch {
  const firstSwatch = swatches[0]

  const isMissing = firstSwatch == null

  if (isMissing) {
    throw new Error('color list is empty')
  }

  return firstSwatch
}

function isPlaySwatch(swatch: ColorSwatch) {
  return swatch.name == copy.playSwatchName
}

function readPlaySwatch(swatches: readonly ColorSwatch[]): ColorSwatch {
  const playSwatch = swatches.find(isPlaySwatch)

  const isMissing = playSwatch == null

  if (isMissing) {
    throw new Error('play swatch missing')
  }

  return playSwatch
}

function showSwatchPicker(story: SwatchStory) {
  const firstSwatch = readFirstSwatch(story.swatches)

  return (
    <ColorPicker startingName={firstSwatch.name} swatches={story.swatches}>
      <ColorPickerSwatches
        caption={story.caption}
        flow={story.flow}
        size={story.size}
      />
      <ColorPickerReadout label={copy.colorLabel} />
    </ColorPicker>
  )
}

function showSwatches() {
  return showSwatchPicker({
    caption: null,
    flow: 'grid',
    size: 'medium',
    swatches: copy.swatchGrid,
  })
}

function showSavedSmall() {
  return showSwatchPicker({
    caption: copy.savedLabel,
    flow: 'strip',
    size: 'small',
    swatches: copy.savedSwatches,
  })
}

function showSavedMedium() {
  return showSwatchPicker({
    caption: copy.savedLabel,
    flow: 'strip',
    size: 'medium',
    swatches: copy.savedSwatches,
  })
}

function showBrand() {
  return showSwatchPicker({
    caption: null,
    flow: 'strip',
    size: 'medium',
    swatches: copy.brandSwatches,
  })
}

function showGray() {
  return showSwatchPicker({
    caption: null,
    flow: 'strip',
    size: 'medium',
    swatches: copy.graySwatches,
  })
}

function showPalette() {
  return showSwatchPicker({
    caption: null,
    flow: 'grid',
    size: 'medium',
    swatches: copy.paletteSwatches,
  })
}

function showMinimal() {
  return (
    <ColorPicker
      startingName={copy.fieldSwatch.name}
      swatches={[copy.fieldSwatch]}
    >
      <ColorPickerHueSlider label={copy.hueLabel} />
      <ColorPickerAlphaSlider label={copy.alphaLabel} />
      <ColorPickerReadout label={copy.colorLabel} />
    </ColorPicker>
  )
}

function showHue() {
  return (
    <ColorPicker
      startingName={copy.fieldSwatch.name}
      swatches={[copy.fieldSwatch]}
    >
      <ColorPickerHueSlider label={copy.hueLabel} />
    </ColorPicker>
  )
}

function showAlpha() {
  return (
    <ColorPicker
      startingName={copy.fieldSwatch.name}
      swatches={[copy.fieldSwatch]}
    >
      <ColorPickerAlphaSlider label={copy.alphaLabel} />
    </ColorPicker>
  )
}

const meta = {
  title: 'Color picker',
  component: ColorPickerPreview,
} satisfies Meta<typeof ColorPickerPreview>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function pressTheYellowSwatch({ canvas, userEvent }: PlayStep) {
  const firstSwatch = readFirstSwatch(copy.swatchGrid)
  const playSwatch = readPlaySwatch(copy.swatchGrid)
  const swatchButton = canvas.getByRole('button', { name: playSwatch.name })

  await expect(canvas.getByText(firstSwatch.hex)).toBeVisible()

  await userEvent.click(swatchButton)

  await expect(canvas.getByText(playSwatch.hex)).toBeVisible()
}

export const Solid: Story = {}

export const Swatches: Story = {
  render: showSwatches,
  play: pressTheYellowSwatch,
}

export const SavedSmall: Story = {
  render: showSavedSmall,
}

export const SavedMedium: Story = {
  render: showSavedMedium,
}

export const Brand: Story = {
  render: showBrand,
}

export const Gray: Story = {
  render: showGray,
}

export const Minimal: Story = {
  render: showMinimal,
}

export const Hue: Story = {
  render: showHue,
}

export const Alpha: Story = {
  render: showAlpha,
}

export const Palette: Story = {
  render: showPalette,
}
