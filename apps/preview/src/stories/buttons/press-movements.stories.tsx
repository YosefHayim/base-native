import type { Meta, StoryObj } from '@storybook/react-native'
import { StyleSheet, View } from 'react-native'
import { expect, fn, waitFor } from 'storybook/test'
import { Button, type ButtonVariant } from 'touchmade/button'
import { createDesign } from 'touchmade/design'
import { DesignProvider } from 'touchmade/design-provider'
import { DirectionProvider } from 'touchmade/direction'
import en from '@/en.json'
import { Ink } from '../../../../../packages/ui/src/buttons/press-movements/ink'
import { Jelly } from '../../../../../packages/ui/src/buttons/press-movements/jelly'
import { Key } from '../../../../../packages/ui/src/buttons/press-movements/key'
import { Magnet } from '../../../../../packages/ui/src/buttons/press-movements/magnet'

const recordPress = fn()

const MOVEMENTS = [
  { name: 'Jelly', movement: Jelly },
  { name: 'Key', movement: Key },
  { name: 'Ink', movement: Ink },
  { name: 'Magnet', movement: Magnet },
]

const VARIANTS: ButtonVariant[] = ['primary', 'destructive', 'outline', 'ghost']

const design = createDesign()

const styles = StyleSheet.create({
  page: {
    gap: 16,
    padding: 16,
    width: 320,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 12,
  },
})

function AllMovements() {
  return (
    <View style={styles.page}>
      {MOVEMENTS.map(function showMovement({ name, movement }) {
        return (
          <View key={name} style={styles.row}>
            {VARIANTS.map(function showVariant(variant) {
              return (
                <Button
                  entrance="none"
                  key={variant}
                  label={name}
                  movement={movement}
                  onPress={recordPress}
                  size="sm"
                  variant={variant}
                />
              )
            })}
            <Button
              disabled
              entrance="none"
              label={`${name} off`}
              movement={movement}
              size="sm"
            />
          </View>
        )
      })}
    </View>
  )
}

const meta = {
  title: 'Button movements',
  component: AllMovements,
} satisfies Meta<typeof AllMovements>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function pressesEveryMovement({ canvas, userEvent }: PlayStep) {
  recordPress.mockClear()

  for (const { name } of MOVEMENTS) {
    const [first] = canvas.getAllByRole('button', { name })

    await userEvent.click(first as HTMLElement)
  }

  await waitFor(function everyPressRan() {
    expect(recordPress).toHaveBeenCalledTimes(MOVEMENTS.length)
  })
}

export const Light: Story = { play: pressesEveryMovement }

export const Dark: Story = {
  render: function showDark() {
    return (
      <DesignProvider colorMode="dark" design={design}>
        <View style={{ backgroundColor: design.dark.background }}>
          <AllMovements />
        </View>
      </DesignProvider>
    )
  },
}

export const RightToLeft: Story = {
  render: function showRightToLeft() {
    return (
      <DirectionProvider direction="rtl">
        <View dir="rtl">
          <AllMovements />
        </View>
      </DirectionProvider>
    )
  },
}

export const KeySinks: Story = {
  render: function showKey() {
    return (
      <Button
        entrance="none"
        label={en.buttonPrimary}
        movement={Key}
        onPress={recordPress}
      />
    )
  },
  play: async function holdsTheKey({ canvas, userEvent }) {
    const button = canvas.getByRole('button', { name: en.buttonPrimary })
    const label = canvas.getByText(en.buttonPrimary)
    const restingTop = label.getBoundingClientRect().top
    const restingHeight = button.getBoundingClientRect().height
    const buttonBottom = button.getBoundingClientRect().bottom
    const partsHangingBelow = [...button.querySelectorAll('*')].filter(
      function hangsBelowTheButton(part) {
        return part.getBoundingClientRect().bottom > buttonBottom + 1
      },
    )

    // The edge it sinks onto.
    await expect(partsHangingBelow.length).toBeGreaterThan(0)

    await userEvent.pointer({ keys: '[MouseLeft>]', target: button })

    await waitFor(function hasSunk() {
      expect(label.getBoundingClientRect().top - restingTop).toBeCloseTo(4, 0)
    })

    expect(button.getBoundingClientRect().height).toBe(restingHeight)
    await userEvent.pointer({ keys: '[/MouseLeft]', target: button })
  },
}

// The whole button is see-through, so an edge would show through its plate.
export const DisabledIconKeyHasNoEdge: Story = {
  render: function showDisabledIconKey() {
    return (
      <Button
        disabled
        entrance="none"
        icon={<View />}
        label={en.buttonPrimary}
        movement={Key}
        size="icon"
      />
    )
  },
  play: async function looksUnderTheButton({ canvas }) {
    const button = canvas.getByRole('button', { name: en.buttonPrimary })
    const buttonBottom = button.getBoundingClientRect().bottom
    const partsHangingBelow = [...button.querySelectorAll('*')].filter(
      function hangsBelowTheButton(part) {
        return part.getBoundingClientRect().bottom > buttonBottom + 1
      },
    )

    await expect(partsHangingBelow).toHaveLength(0)
  },
}
