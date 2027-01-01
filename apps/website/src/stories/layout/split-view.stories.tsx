import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { Button, StyleSheet, View } from 'react-native'
import { expect, waitFor } from 'storybook/test'
import { DirectionProvider } from 'touchmade/direction'
import { SplitView } from 'touchmade/split-view'
import { SplitViewExamples } from '@/examples/layout/split-view-examples'
import { Plants } from '@/examples/layout/split-view-plants'

const meta = {
  title: 'Split view',
  component: SplitViewExamples,
} satisfies Meta<typeof SplitViewExamples>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const DIVIDER = { name: 'Width of the list' }

function TurnedDevice() {
  const [isNarrow, setIsNarrow] = useState(false)

  return (
    <View>
      <Button
        title="Fold"
        onPress={function fold() {
          setIsNarrow(isNarrow == false)
        }}
      />
      <View style={[styles.tablet, isNarrow && styles.phone]}>
        <Plants />
      </View>
    </View>
  )
}

function showTurnedDevice() {
  return <TurnedDevice />
}

// The name of a row goes on with the room and the day.
function beginningWith(words: string) {
  return function beginsWithThem(name: string) {
    return name.startsWith(words)
  }
}

async function keepsTheChoice({ canvas, userEvent }: PlayStep) {
  await canvas.findByRole('slider', DIVIDER)
  await expect(canvas.getByText('Choose something from the list')).toBeVisible()

  await userEvent.click(
    canvas.getByRole('button', { name: beginningWith('Aloe') }),
  )
  await userEvent.click(canvas.getByRole('button', { name: 'Water it' }))
  await userEvent.click(canvas.getByRole('button', { name: 'Fold' }))

  const back = await canvas.findByRole('button', { name: 'Back to Plants' })

  await expect(canvas.getByRole('heading', { name: 'Aloe' })).toBeVisible()
  // The list lies behind the detail, where nobody can reach it.
  await expect(
    canvas.queryByRole('button', { name: beginningWith('Ivy') }),
  ).toBeNull()

  await userEvent.click(canvas.getByRole('button', { name: 'Fold' }))
  await expect(canvas.getByRole('button', { name: 'Watered' })).toBeVisible()
  await waitFor(async function isBesideTheListAgain() {
    await expect(back).not.toBeInTheDocument()
  })
}

function showPhone() {
  return (
    <View style={[styles.tablet, styles.phone]}>
      <Plants />
    </View>
  )
}

async function goesThereAndBack({ canvas, userEvent }: PlayStep) {
  await waitFor(async function showsOnlyTheList() {
    await expect(
      canvas.queryByText('Choose something from the list'),
    ).toBeNull()
  })
  await expect(canvas.queryByRole('slider', DIVIDER)).toBeNull()

  const orchid = canvas.getByRole('button', {
    name: beginningWith('Moth orchid'),
  })

  await userEvent.click(orchid)

  const back = await canvas.findByRole('button', { name: 'Back to Plants' })

  await waitFor(async function isAtTheBackButton() {
    await expect(back).toHaveFocus()
  })
  await userEvent.click(back)

  await waitFor(async function isAtTheSameRow() {
    await expect(orchid).toHaveFocus()
  })
  await expect(
    canvas.queryByRole('heading', { name: 'Moth orchid' }),
  ).toBeNull()
}

function showTablet() {
  return (
    <View style={styles.tablet}>
      <Plants defaultPlantId="fig" />
    </View>
  )
}

function readListWidth(divider: HTMLElement) {
  const { left, width } = divider.getBoundingClientRect()
  const viewLeft = divider.parentElement?.getBoundingClientRect().left ?? 0

  return Math.round(left + width / 2 - viewLeft)
}

async function movesTheDivider({ canvas, userEvent }: PlayStep) {
  const divider = await canvas.findByRole('slider', DIVIDER)

  await expect(readListWidth(divider)).toBe(280)

  divider.focus()
  await userEvent.keyboard('{ArrowRight>2/}')
  await expect(readListWidth(divider)).toBe(312)
  await userEvent.keyboard('{Home}')
  await expect(readListWidth(divider)).toBe(240)
  await userEvent.keyboard('{End}')
  await expect(readListWidth(divider)).toBe(400)
  await expect(divider).toHaveAttribute('aria-valuenow', '100')
  await userEvent.keyboard('{Enter}')
  await expect(readListWidth(divider)).toBe(280)
}

async function settlesInTheMiddle({ canvas, userEvent }: PlayStep) {
  const divider = await canvas.findByRole('slider', DIVIDER)
  const grip = divider.lastElementChild

  if (grip == null) {
    throw new Error('The divider has no grip')
  }

  const place = grip.getBoundingClientRect()
  const down = place.top + place.height / 2

  function readSpot(movedRight: number) {
    const across = place.left + place.width / 2 + movedRight

    return { clientX: across, pageX: across, clientY: down, pageY: down }
  }

  // The middle is 80 further. Ten too few are near enough.
  await userEvent.pointer([
    { keys: '[MouseLeft>]', target: grip, coords: readSpot(0) },
    { target: grip, coords: readSpot(30) },
    { target: grip, coords: readSpot(70) },
    { keys: '[/MouseLeft]', target: grip, coords: readSpot(70) },
  ])
  await expect(readListWidth(divider)).toBe(360)
}

function showRightToLeft() {
  return (
    <DirectionProvider direction="rtl">
      <View style={styles.tablet}>
        <Plants defaultPlantId="fig" />
      </View>
    </DirectionProvider>
  )
}

async function mirrorsTheDivider({ canvas, userEvent }: PlayStep) {
  const divider = await canvas.findByRole('slider', DIVIDER)

  await expect(readListWidth(divider)).toBe(720 - 280)

  divider.focus()
  await userEvent.keyboard('{ArrowLeft}')
  await expect(readListWidth(divider)).toBe(720 - 296)
}

const styles = StyleSheet.create({
  tablet: { width: 720, height: 480 },
  phone: { width: 360 },
  lowWindow: { height: 260 },
})

export const FoldedWhileReading: Story = {
  render: showTurnedDevice,
  play: keepsTheChoice,
}

export const OnAPhone: Story = { render: showPhone, play: goesThereAndBack }

export const DividerByKeyboard: Story = {
  render: showTablet,
  play: movesTheDivider,
}

export const DividerFindsTheMiddle: Story = {
  render: showTablet,
  play: settlesInTheMiddle,
}

export const KeepsItsHeight: Story = {
  render: function showInPage() {
    return (
      <View testID="page">
        <SplitView
          detail={null}
          entrance="none"
          list={null}
          style={styles.lowWindow}
        />
      </View>
    )
  },
  play: async function isAsHighAsItSays({ canvas }: PlayStep) {
    await expect(canvas.getByTestId('page').offsetHeight).toBe(260)
  },
}

export const RightToLeft: Story = {
  render: showRightToLeft,
  play: mirrorsTheDivider,
}
