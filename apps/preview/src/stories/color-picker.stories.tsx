import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { Text } from 'react-native'
import { expect } from 'storybook/test'
import {
  type ColorChannels,
  ColorPicker,
  ColorPickerAlphaSlider,
  ColorPickerHueSlider,
  ColorPickerSwatches,
  formatColor,
} from 'touchmade/color-picker'

import copy from '@/copy/color-picker.json'
import { ColorPickerShowcase } from '@/pages/color-picker-showcase'
import {
  CalendarColor,
  LampColor,
  MarkerColor,
} from '@/pages/color-picker-uses'

function showAccent() {
  return <ColorPickerShowcase />
}

function showCalendar() {
  return <CalendarColor />
}

function showMarker() {
  return <MarkerColor />
}

function showLamp() {
  return <LampColor />
}

function ReportedColor() {
  const [heardColor, setHeardColor] = useState('nothing yet')

  function hearColor(color: ColorChannels) {
    setHeardColor(String(formatColor(color, 'hsl')))
  }

  return (
    <ColorPicker
      defaultValue="Pine"
      entrance="none"
      onValueChange={hearColor}
      swatches={copy.showcaseSwatches}
    >
      <ColorPickerSwatches />
      <ColorPickerHueSlider label={copy.hueLabel} />
      <ColorPickerAlphaSlider label={copy.alphaLabel} />
      <Text>The app heard {heardColor}</Text>
    </ColorPicker>
  )
}

const [, harbour] = copy.showcaseSwatches

// The app keeps the color, and this one never changes its mind.
function ColorOfTheApp() {
  return (
    <ColorPicker
      entrance="none"
      {...(harbour != null && { value: harbour })}
      swatches={copy.showcaseSwatches}
    >
      <ColorPickerSwatches />
    </ColorPicker>
  )
}

const meta = {
  title: 'Color picker',
  component: LampColor,
} satisfies Meta<typeof LampColor>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function chooseAnotherCalendarColor({ canvas, userEvent }: PlayStep) {
  const pine = canvas.getByRole('button', { name: 'Pine' })
  const plum = canvas.getByRole('button', { name: 'Plum' })

  await expect(plum).toHaveAttribute('aria-selected', 'true')

  await userEvent.click(pine)

  await expect(pine).toHaveAttribute('aria-selected', 'true')
  await expect(plum).toHaveAttribute('aria-selected', 'false')
}

// The slider draws its thumb anew once it knows how long its track is.
async function waitForFirstLayout() {
  function waitForFrame(finish: (time: number) => void) {
    requestAnimationFrame(finish)
  }

  await new Promise(waitForFrame)
  await new Promise(waitForFrame)
}

async function makeTheMarkerStronger({ canvas, userEvent }: PlayStep) {
  await waitForFirstLayout()

  const strength = canvas.getByRole('slider', {
    name: copy.markerStrengthLabel,
  })

  await expect(strength).toHaveAttribute('aria-valuenow', '60')

  strength.focus()
  await userEvent.keyboard('{End}')

  await expect(strength).toHaveAttribute('aria-valuenow', '100')
}

async function readTheColorOfTheLamp({ canvas, userEvent }: PlayStep) {
  await waitForFirstLayout()
  await expect(canvas.getByText(copy.lampSwatch.hex)).toBeVisible()

  await userEvent.click(canvas.getByRole('button', { name: copy.rgbFormat }))
  await expect(canvas.getByText('rgb(255, 179, 71)')).toBeVisible()

  canvas.getByRole('slider', { name: copy.lampHueLabel }).focus()
  await userEvent.keyboard('{Home}')

  await expect(canvas.getByText('rgb(255, 71, 71)')).toBeVisible()
}

async function readThePressedSwatch({ canvas, userEvent }: PlayStep) {
  await expect(canvas.getByText('#1F6F5C')).toBeVisible()
  await userEvent.click(canvas.getByRole('button', { name: 'Harbour' }))
  await expect(canvas.getByText('#24527A')).toBeVisible()
}

async function hearEveryColor({ canvas, userEvent }: PlayStep) {
  await waitForFirstLayout()
  await userEvent.click(canvas.getByRole('button', { name: 'Plum' }))
  await expect(
    canvas.getByText('The app heard hsl(297, 31%, 33%)'),
  ).toBeVisible()

  canvas.getByRole('slider', { name: copy.hueLabel }).focus()
  await userEvent.keyboard('{Home}')
  await expect(canvas.getByText('The app heard hsl(0, 31%, 33%)')).toBeVisible()

  canvas.getByRole('slider', { name: copy.alphaLabel }).focus()
  await userEvent.keyboard('{Home}')
  await expect(
    canvas.getByText('The app heard hsla(0, 31%, 33%, 0)'),
  ).toBeVisible()
}

async function keepTheColorOfTheApp({ canvas, userEvent }: PlayStep) {
  const harbourSwatch = canvas.getByRole('button', { name: 'Harbour' })

  await expect(harbourSwatch).toHaveAttribute('aria-selected', 'true')
  await userEvent.click(canvas.getByRole('button', { name: 'Plum' }))
  await expect(harbourSwatch).toHaveAttribute('aria-selected', 'true')
}

export const TheAppHearsEveryColor: Story = {
  render: ReportedColor,
  play: hearEveryColor,
}

export const TheAppDecidesTheColor: Story = {
  render: ColorOfTheApp,
  play: keepTheColorOfTheApp,
}

export const PressedSwatchIsWritten: Story = {
  render: showAccent,
  play: readThePressedSwatch,
}

export const CalendarOfAChoir: Story = {
  render: showCalendar,
  play: chooseAnotherCalendarColor,
}

export const TextMarker: Story = {
  render: showMarker,
  play: makeTheMarkerStronger,
}

export const LampInTheHall: Story = {
  render: showLamp,
  play: readTheColorOfTheLamp,
}
