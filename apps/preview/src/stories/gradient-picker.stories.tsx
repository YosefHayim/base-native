import type { Meta, StoryObj } from '@storybook/react-native'
import { StyleSheet, View } from 'react-native'
import { expect } from 'storybook/test'
import { type Gradient, GradientPicker } from 'touchmade/gradient-picker'

import copy from '@/copy/gradient-picker.json'
import { GradientPickerShowcase } from '@/pages/gradient-picker-showcase'

const meta = {
  title: 'Gradient picker',
  component: GradientPickerShowcase,
} satisfies Meta<typeof GradientPickerShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const water: Gradient = { shape: 'straight', ...copy.water }

function showWater() {
  return (
    <View style={looks.picker}>
      <GradientPicker
        colors={copy.colors}
        defaultValue={water}
        entrance="none"
      />
    </View>
  )
}

async function waitForFirstLayout() {
  function waitForFrame(finish: (time: number) => void) {
    requestAnimationFrame(finish)
  }

  await new Promise(waitForFrame)
  await new Promise(waitForFrame)
}

async function pullABeadOff({ canvas, userEvent }: PlayStep) {
  await waitForFirstLayout()

  const bead = canvas.getByRole('slider', { name: 'Bead 2, Mulberry' })
  const start = { clientX: 150, clientY: 80, pageX: 150, pageY: 80 }
  const farAway = { ...start, clientX: 210, pageX: 210, clientY: 0, pageY: 0 }

  await userEvent.pointer([
    { keys: '[MouseLeft>]', target: bead, coords: start },
    { target: bead, coords: farAway },
  ])
  await expect(canvas.getByText('Let go to remove it')).toBeVisible()
  await expect(canvas.getAllByRole('slider')).toHaveLength(3)

  await userEvent.pointer([
    { keys: '[/MouseLeft]', target: bead, coords: farAway },
  ])
  await expect(canvas.getAllByRole('slider')).toHaveLength(2)
  await expect(canvas.getByText('Press the thread to add')).toBeVisible()
}

async function addAndPaintWithTheKeyboard({ canvas, userEvent }: PlayStep) {
  canvas.getByRole('button', { name: 'Add a bead' }).focus()
  await userEvent.keyboard('{Enter}')

  const sand = canvas.getByRole('radio', { name: 'Sand' })

  await expect(sand).not.toBeChecked()
  await userEvent.click(sand)
  await expect(sand).toBeChecked()

  const bead = canvas.getByRole('slider', { name: 'Bead 3, Sand' })

  bead.focus()
  await userEvent.keyboard('{Home}{ArrowRight}')
  await expect(bead).toHaveAttribute('aria-valuenow', '1')

  await userEvent.keyboard('{Delete}')
  await expect(bead).not.toBeInTheDocument()
}

export const CoverOfAPlaylist: Story = {
  play: pullABeadOff,
}

export const TwoBeads: Story = {
  render: showWater,
  play: addAndPaintWithTheKeyboard,
}

const looks = StyleSheet.create({
  picker: {
    width: 320,
  },
})
