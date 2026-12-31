import type { Meta, StoryObj } from '@storybook/react-native'
import { type ReactNode, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { expect, fn } from 'storybook/test'
import { Button } from 'touchmade/button'
import type { PressMovement } from 'touchmade/parts/press-movement'

const drawPlate = fn()
const save = fn()

const PLATE = 'plate'
const ICON = 'icon'

// A movement draws the plate, so it knows how often the plate was drawn.
const CountedPlate: PressMovement = function CountedPlate({ children, plate }) {
  drawPlate()

  return (
    <View style={plate.look} testID={PLATE}>
      {children}
    </View>
  )
}

const looks = StyleSheet.create({
  icon: {
    width: 12,
    height: 12,
    borderWidth: 1,
  },
})

interface PageProps {
  icon: ReactNode
}

// As most apps write it: onPress and style are new ones in every drawing.
function PageWithACounter({ icon }: PageProps) {
  const [count, setCount] = useState(1)

  function addOne() {
    setCount(count + 1)
  }

  return (
    <View>
      <Button entrance="none" label="Add one" onPress={addOne} />
      <Button
        entrance="none"
        icon={icon}
        label={`Save ${count}`}
        movement={CountedPlate}
        onPress={function saveCount() {
          save(count)
        }}
        style={{ marginTop: count }}
      />
    </View>
  )
}

const meta = {
  title: 'A page with many buttons',
  component: PageWithACounter,
  args: {
    icon: null,
  },
  beforeEach: function startCounting() {
    drawPlate.mockClear()
    save.mockClear()
  },
} satisfies Meta<typeof PageWithACounter>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function keepsThePlate({ canvas, userEvent }: PlayStep) {
  const drawnBefore = drawPlate.mock.calls.length
  const plate = canvas.getByTestId(PLATE)

  await userEvent.click(canvas.getByRole('button', { name: 'Add one' }))

  const button = await canvas.findByRole('button', { name: 'Save 2' })

  await expect(button).toContainElement(plate)
  await expect(button.parentElement).toHaveStyle({ marginTop: '2px' })
  await expect(drawPlate).toHaveBeenCalledTimes(drawnBefore)
}

export const NewLabelLeavesThePlateAlone: Story = {
  play: keepsThePlate,
}

export const NewLabelBesideAnIconLeavesThePlateAlone: Story = {
  args: {
    icon: <View style={looks.icon} testID={ICON} />,
  },
  play: async function keepsThePlateAndTheIcon(step) {
    await keepsThePlate(step)
    await expect(step.canvas.getByTestId(ICON)).toBeVisible()
  },
}

async function pressesAfterANewLabel({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Add one' }))
  await userEvent.click(await canvas.findByRole('button', { name: 'Save 2' }))

  await expect(save).toHaveBeenCalledTimes(1)
  await expect(save).toHaveBeenCalledWith(2)
}

export const PressDoesWhatTheNewestOnPressSays: Story = {
  play: pressesAfterANewLabel,
}
