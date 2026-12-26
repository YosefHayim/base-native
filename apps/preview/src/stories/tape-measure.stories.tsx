import type { Meta, StoryObj } from '@storybook/react-native'
import { Button } from 'base-native/button'
import { TapeMeasure } from 'base-native/tape-measure'
import { useState } from 'react'
import { Text, View } from 'react-native'
import { expect, fireEvent, fn, waitFor } from 'storybook/test'

import copy from '@/copy/tape-measure.json'
import { TapeMeasureShowcase } from '@/pages/tape-measure-showcase'

const meta = {
  title: 'Tape measure',
  component: TapeMeasureShowcase,
} satisfies Meta<typeof TapeMeasureShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function waitForFrame() {
  return new Promise(function waitForPaint(resolve) {
    requestAnimationFrame(resolve)
  })
}

async function setHeightByKeyAndSwitchUnit({ canvas, userEvent }: PlayStep) {
  const tape = canvas.getByRole('slider', { name: copy.showcaseLabel })

  tape.focus()
  await userEvent.keyboard('{ArrowRight}{PageUp}')
  await expect(tape).toHaveAttribute('aria-valuetext', '183 cm')

  await userEvent.click(canvas.getByText(copy.feet))

  await expect(
    canvas.getByRole('slider', { name: copy.showcaseLabel }),
  ).toHaveAttribute('aria-valuetext', '6′ 0″')

  await userEvent.click(canvas.getByText(copy.centimetres))

  await expect(
    canvas.getByRole('slider', { name: copy.showcaseLabel }),
  ).toHaveAttribute('aria-valuetext', '183 cm')
}

async function pullTheTape({ canvas }: PlayStep) {
  const tape = canvas.getByRole('slider', { name: copy.showcaseLabel })

  await waitForFrame()
  await waitForFrame()

  const place = tape.getBoundingClientRect()
  const startX = place.left + place.width / 2
  const clientY = place.top + place.height / 2

  await fireEvent.mouseDown(tape, { clientX: startX, clientY, buttons: 1 })
  await fireEvent.mouseMove(tape, {
    clientX: startX + 45,
    clientY,
    buttons: 1,
  })
  await fireEvent.mouseUp(tape, { clientX: startX + 45, clientY })

  await waitFor(function checkPulledFurther() {
    const shown = Number(tape.getAttribute('aria-valuenow'))

    expect(shown).toBeGreaterThanOrEqual(177)
  })
}

function NarrowedTape() {
  const [height, setHeight] = useState(172)
  const [max, setMax] = useState(230)

  function lowerTheCeiling() {
    setMax(150)
  }

  return (
    <View>
      <TapeMeasure
        label={copy.showcaseLabel}
        max={max}
        min={100}
        onValueChange={setHeight}
        value={height}
      />
      <Text>{`Saved ${height}`}</Text>
      <Button label="Lower the ceiling" onPress={lowerTheCeiling} />
    </View>
  )
}

function showNarrowedTape() {
  return <NarrowedTape />
}

async function narrowTheLimits({ canvas, userEvent }: PlayStep) {
  await userEvent.click(
    canvas.getByRole('button', { name: 'Lower the ceiling' }),
  )

  const tape = canvas.getByRole('slider', { name: copy.showcaseLabel })

  await waitFor(function checkAllAgree() {
    expect(canvas.getByText('Saved 150')).toBeVisible()
    expect(tape).toHaveAttribute('aria-valuenow', '150')
    expect(tape).toHaveAttribute('aria-valuetext', '150')
  })
}

const heardMeasure = fn()

function showLockedTape() {
  return (
    <TapeMeasure
      defaultValue={80}
      disabled
      label={copy.offLabel}
      onValueChange={heardMeasure}
    />
  )
}

async function pressKeysOnLockedTape({ canvas, userEvent }: PlayStep) {
  const tape = canvas.getByRole('slider', { name: copy.offLabel })

  tape.focus()
  await userEvent.keyboard('{ArrowRight}{End}')

  await expect(tape).toHaveAttribute('aria-valuenow', '80')
  await expect(heardMeasure).not.toHaveBeenCalled()
}

export const LockedTapeStaysPut: Story = {
  render: showLockedTape,
  play: pressKeysOnLockedTape,
}

export const NewLimitsAreTold: Story = {
  render: showNarrowedTape,
  play: narrowTheLimits,
}

export const HeightByKeys: Story = {
  play: setHeightByKeyAndSwitchUnit,
}

export const HeightByPulling: Story = {
  play: pullTheTape,
}
