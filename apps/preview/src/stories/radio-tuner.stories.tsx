import type { Meta, StoryObj } from '@storybook/react-native'
import { Button } from 'base-native/button'
import { RadioTuner } from 'base-native/radio-tuner'
import { useState } from 'react'
import { Text, View } from 'react-native'
import { expect, fireEvent, fn, waitFor } from 'storybook/test'

import copy from '@/copy/radio-tuner.json'
import { RadioTunerShowcase } from '@/pages/radio-tuner-showcase'

const meta = {
  title: 'Radio tuner',
  component: RadioTunerShowcase,
} satisfies Meta<typeof RadioTunerShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function waitForFrame() {
  return new Promise(function waitForPaint(resolve) {
    requestAnimationFrame(resolve)
  })
}

// A finger that rested throws nothing.
function letFingerRest() {
  return new Promise(function waitForRest(resolve) {
    setTimeout(resolve, 120)
  })
}

async function pressBesideTheNeedle({ canvas }: PlayStep) {
  const tuner = canvas.getByRole('slider', { name: copy.showcaseLabel })

  await waitForFrame()
  await waitForFrame()

  const place = tuner.getBoundingClientRect()
  const clientY = place.top + place.height / 2
  const nearTheEnd = { clientX: place.right - 30, clientY }

  await fireEvent.mouseDown(tuner, { ...nearTheEnd, buttons: 1 })
  await fireEvent.mouseUp(tuner, nearTheEnd)

  await waitFor(function checkNextStation() {
    expect(tuner).toHaveAttribute('aria-valuetext', 'Estrela, 101.7 MHz')
  })
}

interface StripPull {
  tuner: HTMLElement
  pixelsRight: number
}

async function holdStrip({ tuner, pixelsRight }: StripPull) {
  await waitForFrame()
  await waitForFrame()

  const place = tuner.getBoundingClientRect()
  const startX = place.left + place.width / 2
  const clientY = place.top + place.height / 2
  const clientX = startX + pixelsRight

  await fireEvent.mouseDown(tuner, { clientX: startX, clientY, buttons: 1 })
  await fireEvent.mouseMove(tuner, { clientX, clientY, buttons: 1 })

  return { clientX, clientY }
}

async function walkByKeys({ canvas, userEvent }: PlayStep) {
  const tuner = canvas.getByRole('slider', { name: copy.showcaseLabel })

  await expect(tuner).toHaveAttribute('aria-valuetext', 'Lumen, 98.4 MHz')

  tuner.focus()
  await userEvent.keyboard('{ArrowRight}')
  await expect(tuner).toHaveAttribute('aria-valuetext', 'Estrela, 101.7 MHz')
  await expect(canvas.getByText('Helena Moura')).toBeVisible()

  await userEvent.keyboard('{PageDown}')
  await expect(tuner).toHaveAttribute(
    'aria-valuetext',
    'Café Meridian, 91.3 MHz',
  )

  await userEvent.keyboard('{Home}{ArrowLeft}')
  await expect(tuner).toHaveAttribute(
    'aria-valuetext',
    'Night Harbour, 87.6 MHz',
  )
  await expect(canvas.getByText('Saltwater')).toBeVisible()
}

async function pullToTheNextStation({ canvas }: PlayStep) {
  const tuner = canvas.getByRole('slider', { name: copy.showcaseLabel })
  const finger = await holdStrip({ tuner, pixelsRight: -115 })

  await waitFor(function checkNoise() {
    expect(tuner).toHaveAttribute('aria-valuetext', 'Between stations')
  })
  await expect(canvas.getByText('Window, Rain, Window')).toBeVisible()

  await fireEvent.mouseMove(tuner, {
    clientX: finger.clientX - 85,
    clientY: finger.clientY,
    buttons: 1,
  })
  await letFingerRest()
  await fireEvent.mouseUp(tuner, {
    clientX: finger.clientX - 85,
    clientY: finger.clientY,
  })

  await waitFor(function checkTunedIn() {
    expect(tuner).toHaveAttribute('aria-valuetext', 'Estrela, 101.7 MHz')
    expect(canvas.getByText('A última carta')).toBeVisible()
  })
}

const harbour = { id: 'harbour', label: 'Night Harbour', position: 87.6 }
const tundra = { id: 'tundra', label: 'Radio Tundra', position: 94.8 }
const lumen = { id: 'lumen', label: 'Lumen', position: 98.4 }

function ChangingStations() {
  const [stationId, setStationId] = useState('tundra')
  const [stations, setStations] = useState([harbour, tundra, lumen])

  function moveTundra() {
    setStations([lumen, { ...tundra, position: 95.5 }, harbour])
  }

  function closeTundra() {
    setStations([lumen, harbour])
  }

  return (
    <View>
      <RadioTuner
        label={copy.showcaseLabel}
        max={106}
        min={86}
        onValueChange={setStationId}
        options={stations}
        step={0.1}
        value={stationId}
      />
      <Text>{`Saved ${stationId}`}</Text>
      <Button label="Move Tundra" onPress={moveTundra} />
      <Button label="Close Tundra" onPress={closeTundra} />
    </View>
  )
}

function showChangingStations() {
  return <ChangingStations />
}

async function changeTheList({ canvas, userEvent }: PlayStep) {
  const tuner = canvas.getByRole('slider', { name: copy.showcaseLabel })

  await userEvent.click(canvas.getByRole('button', { name: 'Move Tundra' }))
  await expect(tuner).toHaveAttribute('aria-valuetext', 'Radio Tundra, 95.5')

  await userEvent.click(canvas.getByRole('button', { name: 'Close Tundra' }))
  await expect(tuner).toHaveAttribute('aria-valuetext', 'Between stations')
  await expect(canvas.getByText('Saved tundra')).toBeVisible()

  tuner.focus()
  await userEvent.keyboard('{ArrowRight}')
  await expect(tuner).toHaveAttribute('aria-valuetext', 'Lumen, 98.4')
  await expect(canvas.getByText('Saved lumen')).toBeVisible()
}

const heardRent = fn()

function showPlainNumbers() {
  return (
    <RadioTuner
      defaultValue={1250}
      label={copy.rentLabel}
      max={2400}
      min={400}
      onValueChange={heardRent}
      step={10}
    />
  )
}

async function setPlainNumber({ canvas, userEvent }: PlayStep) {
  heardRent.mockClear()

  const tuner = canvas.getByRole('slider', { name: copy.rentLabel })

  tuner.focus()
  await userEvent.keyboard('{ArrowRight}{PageUp}')
  await expect(tuner).toHaveAttribute('aria-valuetext', '1360')

  const finger = await holdStrip({ tuner, pixelsRight: 70 })

  await fireEvent.mouseUp(tuner, finger)

  await waitFor(function checkLower() {
    expect(Number(tuner.getAttribute('aria-valuetext'))).toBeLessThan(1300)
  })
  await expect(heardRent).toHaveBeenLastCalledWith(
    Number(tuner.getAttribute('aria-valuetext')),
  )
}

function ChangingLines() {
  const [step, setStep] = useState(10)
  const [isLocked, setIsLocked] = useState(false)

  function drawFinerLines() {
    setStep(5)
  }

  function lock() {
    setIsLocked(true)
  }

  return (
    <View>
      <RadioTuner
        defaultValue={1250}
        disabled={isLocked}
        label={copy.rentLabel}
        max={2400}
        min={400}
        step={step}
      />
      <Button label="Finer lines" onPress={drawFinerLines} />
      <Button label="Lock" onPress={lock} />
    </View>
  )
}

function showChangingLines() {
  return <ChangingLines />
}

async function changeLinesWhileHeld({ canvas }: PlayStep) {
  const tuner = canvas.getByRole('slider', { name: copy.rentLabel })
  const finger = await holdStrip({ tuner, pixelsRight: -70 })

  await expect(tuner).toHaveAttribute('aria-valuetext', '1350')

  canvas.getByRole('button', { name: 'Finer lines' }).click()
  await waitForFrame()
  await fireEvent.mouseMove(tuner, { ...finger, buttons: 1 })
  await expect(tuner).toHaveAttribute('aria-valuetext', '1350')

  canvas.getByRole('button', { name: 'Lock' }).click()
  await waitForFrame()
  await fireEvent.mouseMove(tuner, {
    clientX: finger.clientX - 70,
    clientY: finger.clientY,
    buttons: 1,
  })
  await waitFor(function checkNothingMoved() {
    expect(tuner).toHaveAttribute('aria-valuetext', '1350')
  })
  await fireEvent.mouseUp(tuner, finger)
}

const heardStation = fn()

function showLockedTuner() {
  return (
    <View>
      <RadioTuner
        disabled
        label={copy.showcaseLabel}
        max={106}
        min={86}
        onValueChange={heardStation}
        options={copy.showcaseStations}
      />
      <RadioTuner
        label={copy.roastLabel}
        onValueChange={heardStation}
        options={[]}
      />
    </View>
  )
}

async function useLockedAndEmpty({ canvas, userEvent }: PlayStep) {
  const locked = canvas.getByRole('slider', { name: copy.showcaseLabel })
  const empty = canvas.getByRole('slider', { name: copy.roastLabel })

  locked.focus()
  await userEvent.keyboard('{ArrowRight}{End}')
  await expect(locked).toHaveAttribute('aria-valuetext', 'Night Harbour, 87.6')

  empty.focus()
  await userEvent.keyboard('{ArrowRight}{End}')
  await expect(empty).toHaveAttribute('aria-valuetext', 'Between stations')
  await expect(heardStation).not.toHaveBeenCalled()
}

export const StationsByKeys: Story = {
  play: walkByKeys,
}

export const StationsByPulling: Story = {
  play: pullToTheNextStation,
}

export const NextStationByPress: Story = {
  play: pressBesideTheNeedle,
}

export const ListChangesUnderIt: Story = {
  render: showChangingStations,
  play: changeTheList,
}

export const PlainNumbers: Story = {
  render: showPlainNumbers,
  play: setPlainNumber,
}

export const LinesChangeWhileHeld: Story = {
  render: showChangingLines,
  play: changeLinesWhileHeld,
}

export const LockedOrEmpty: Story = {
  render: showLockedTuner,
  play: useLockedAndEmpty,
}
