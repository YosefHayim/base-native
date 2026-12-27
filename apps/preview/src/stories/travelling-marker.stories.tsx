import type { Meta, StoryObj } from '@storybook/react-native'
import { DirectionProvider } from 'base-native/direction'
import { Slider } from 'base-native/slider'
import { Switch } from 'base-native/switch'
import { ToggleGroup, ToggleGroupItem } from 'base-native/toggle-group'
import { selectionMotionOfApp } from 'base-native/use-selection-motion'
import { StyleSheet, View } from 'react-native'
import { expect, fn, waitFor } from 'storybook/test'

const PERIODS = { day: 'Day', week: 'Week', month: 'Month' }

const measuredWithin = 100

const turnSwitch = fn()
const chooseAmount = fn()
const choosePeriod = fn()

const looks = StyleSheet.create({
  slider: {
    width: 200,
  },
})

function RightToLeftSlider() {
  return (
    <DirectionProvider direction="rtl" entrance="none">
      <View style={looks.slider}>
        <Slider defaultValue={[50]} onValueChange={chooseAmount} />
      </View>
    </DirectionProvider>
  )
}

function RightToLeftSwitch() {
  return (
    <DirectionProvider direction="rtl" entrance="none">
      <Switch checked={true} onCheckedChange={turnSwitch} />
    </DirectionProvider>
  )
}

function PeriodWithoutMonth() {
  return (
    <ToggleGroup
      defaultValue={PERIODS.day}
      onValueChange={choosePeriod}
      type="single"
      variant="outline"
    >
      <ToggleGroupItem value={PERIODS.day}>{PERIODS.day}</ToggleGroupItem>
      <ToggleGroupItem value={PERIODS.week}>{PERIODS.week}</ToggleGroupItem>
      <ToggleGroupItem disabled={true} value={PERIODS.month}>
        {PERIODS.month}
      </ToggleGroupItem>
    </ToggleGroup>
  )
}

const meta = {
  title: 'Travelling marker',
  component: PeriodWithoutMonth,
  beforeEach() {
    chooseAmount.mockClear()
    choosePeriod.mockClear()
  },
} satisfies Meta<typeof PeriodWithoutMonth>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function readMiddle(node: Element): number {
  const place = node.getBoundingClientRect()

  return place.left + place.width / 2
}

function readSpot(node: Element, across: number) {
  const place = node.getBoundingClientRect()
  const down = place.top + place.height / 2

  return { clientX: across, pageX: across, clientY: down, pageY: down }
}

function findParent(node: Element): Element {
  if (node.parentElement == null) {
    throw new Error('The control has no track.')
  }

  return node.parentElement
}

function waitUntilMeasured() {
  return new Promise(function waitForLayout(resolve) {
    setTimeout(resolve, measuredWithin)
  })
}

async function pressAQuarterFromTheRight({ canvas, userEvent }: PlayStep) {
  await waitUntilMeasured()

  const thumb = canvas.getByRole('slider')
  const track = findParent(thumb)
  const { right, width } = track.getBoundingClientRect()
  const quarterFromRight = right - width / 4

  await userEvent.pointer([
    {
      keys: '[MouseLeft>]',
      target: track,
      coords: readSpot(track, quarterFromRight),
    },
    { keys: '[/MouseLeft]', target: track },
  ])

  await expect(chooseAmount).toHaveBeenLastCalledWith([25])
  await waitFor(function expectThumbUnderFinger() {
    const thumbNow = canvas.getByRole('slider')
    const distance = Math.abs(readMiddle(thumbNow) - quarterFromRight)

    expect(distance).toBeLessThan(2)
  })
}

async function findThumbAtTheLeft({ canvas }: PlayStep) {
  const track = canvas.getByRole('switch')
  const thumb = track.querySelector('[aria-hidden=true] > *')

  if (thumb == null) {
    throw new Error('The switch has no thumb.')
  }

  const trackPlace = track.getBoundingClientRect()
  const thumbPlace = thumb.getBoundingClientRect()

  await expect(thumbPlace.left).toBeGreaterThanOrEqual(trackPlace.left)
  await expect(readMiddle(thumb)).toBeLessThan(readMiddle(track))
}

async function dropOnMonth({ canvas, userEvent }: PlayStep) {
  await waitUntilMeasured()

  const day = canvas.getByText(PERIODS.day)
  const month = canvas.getByText(PERIODS.month)
  const dayMiddle = readMiddle(day)
  const monthMiddle = readMiddle(month)

  await userEvent.pointer([
    { keys: '[MouseLeft>]', target: day, coords: readSpot(day, dayMiddle) },
    { target: day, coords: readSpot(day, dayMiddle + 10) },
    { target: day, coords: readSpot(day, monthMiddle) },
    { keys: '[/MouseLeft]', target: day, coords: readSpot(day, monthMiddle) },
  ])

  await expect(choosePeriod.mock.calls).toEqual([[PERIODS.week]])
}

function ClassicControls() {
  return (
    <selectionMotionOfApp.Provider value="classic">
      <View style={looks.slider}>
        <Slider defaultValue={[50]} />
        <PeriodWithoutMonth />
      </View>
    </selectionMotionOfApp.Provider>
  )
}

// The thumb is under the finger at once, and no fill travels between choices.
async function changeAsBefore({ canvas, canvasElement, userEvent }: PlayStep) {
  await waitUntilMeasured()

  const track = findParent(canvas.getByRole('slider'))
  const { right, width } = track.getBoundingClientRect()
  const quarterFromRight = right - width / 4

  await userEvent.pointer({
    keys: '[MouseLeft>]',
    target: track,
    coords: readSpot(track, quarterFromRight),
  })

  const thumb = canvas.getByRole('slider')

  await expect(readMiddle(thumb)).toBeCloseTo(quarterFromRight, 0)
  await userEvent.pointer({ keys: '[/MouseLeft]', target: track })

  canvas.getByText(PERIODS.week).click()
  await expect(choosePeriod).toHaveBeenLastCalledWith(PERIODS.week)
  await waitUntilMeasured()
  await expect(canvasElement.querySelector('[aria-hidden=true]')).toBeNull()
}

export const ClassicStaysAsItWas: Story = {
  render: ClassicControls,
  play: changeAsBefore,
}

export const SliderCountsFromTheRight: Story = {
  render: RightToLeftSlider,
  play: pressAQuarterFromTheRight,
}

export const SwitchIsOnAtTheLeft: Story = {
  render: RightToLeftSwitch,
  play: findThumbAtTheLeft,
}

export const DropLandsOnAnEnabledChoice: Story = { play: dropOnMonth }
