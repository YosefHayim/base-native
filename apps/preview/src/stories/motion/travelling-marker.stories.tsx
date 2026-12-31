import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { expect, fn, waitFor } from 'storybook/test'
import { DirectionProvider } from 'touchmade/direction'
import { Slider } from 'touchmade/slider'
import { Switch } from 'touchmade/switch'
import { ToggleGroup, ToggleGroupItem } from 'touchmade/toggle-group'
import { AppWithMotion } from '@/stories/steps/app-with-motion'
import { wait } from '@/stories/steps/wait'

const PERIODS = { day: 'Day', week: 'Week', month: 'Month' }

const measuredWithin = 100

const turnSwitch = fn()
const chooseAmount = fn()
const choosePeriod = fn()

const styles = StyleSheet.create({
  slider: {
    width: 200,
  },
})

function RightToLeftSlider() {
  return (
    <DirectionProvider direction="rtl" entrance="none">
      <View style={styles.slider}>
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
    turnSwitch.mockClear()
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

async function pressAQuarterFromTheRight({ canvas, userEvent }: PlayStep) {
  await wait(measuredWithin)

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
  await wait(measuredWithin)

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
    <AppWithMotion selection="classic">
      <View style={styles.slider}>
        <Slider defaultValue={[50]} />
        <PeriodWithoutMonth />
      </View>
    </AppWithMotion>
  )
}

// The thumb is under the finger at once, and no fill travels between choices.
async function changeAsBefore({ canvas, canvasElement, userEvent }: PlayStep) {
  await wait(measuredWithin)

  const track = findParent(canvas.getByRole('slider'))
  const { right, width } = track.getBoundingClientRect()
  const quarterFromRight = right - width / 4

  await userEvent.pointer({
    keys: '[MouseLeft>]',
    target: track,
    coords: readSpot(track, quarterFromRight),
  })

  await userEvent.pointer({
    keys: '[/MouseLeft]',
    target: track,
    coords: readSpot(track, quarterFromRight),
  })

  const thumb = canvas.getByRole('slider')

  await expect(readMiddle(thumb)).toBeCloseTo(quarterFromRight, 0)

  canvas.getByText(PERIODS.week).click()
  await expect(choosePeriod).toHaveBeenLastCalledWith(PERIODS.week)
  await wait(measuredWithin)
  await expect(canvasElement.querySelector('[aria-hidden=true]')).toBeNull()
}

function dragAcross(node: Element, from: number, to: number) {
  return [
    { keys: '[MouseLeft>]', target: node, coords: readSpot(node, from) },
    { target: node, coords: readSpot(node, from + (to - from) / 2) },
    { target: node, coords: readSpot(node, to) },
    { keys: '[/MouseLeft]', target: node, coords: readSpot(node, to) },
  ]
}

function VolumeAndSwitch() {
  const [isOn, setIsOn] = useState(false)

  function rememberSwitch(nextIsOn: boolean) {
    turnSwitch(nextIsOn)
    setIsOn(nextIsOn)
  }

  return (
    <View style={styles.slider}>
      <Switch checked={isOn} onCheckedChange={rememberSwitch} />
      <Slider defaultValue={[20]} onValueChange={chooseAmount} />
    </View>
  )
}

async function dragSwitch({ canvas, userEvent }: PlayStep) {
  await wait(measuredWithin)

  const track = canvas.getByRole('switch')
  const { left, right } = track.getBoundingClientRect()

  await userEvent.pointer(dragAcross(track, left + 10, right - 8))
  await expect(turnSwitch.mock.calls).toEqual([[true]])
  await expect(track).toBeChecked()

  // Let go before the middle, it stays on.
  await userEvent.pointer(dragAcross(track, right - 8, right - 13))
  await expect(turnSwitch).toHaveBeenCalledOnce()

  await userEvent.pointer(dragAcross(track, right - 8, left + 10))
  await expect(turnSwitch).toHaveBeenLastCalledWith(false)
}

async function dragSlider({ canvas, userEvent }: PlayStep) {
  await wait(measuredWithin)

  const track = findParent(canvas.getByRole('slider'))
  const { left, width } = track.getBoundingClientRect()
  const start = left + width * 0.2
  const end = left + width * 0.8

  await userEvent.pointer(dragAcross(track, start, end))

  // Nothing changes until the finger moves sideways, so a scroll can pass.
  await expect(chooseAmount.mock.calls).toEqual([[[50]], [[80]]])
  await waitFor(function expectThumbUnderFinger() {
    const missed = readMiddle(canvas.getByRole('slider')) - end

    expect(Math.abs(missed)).toBeLessThan(1)
  })
}

function PeriodThatTurns() {
  const [direction, setDirection] = useState<'ltr' | 'rtl'>('ltr')

  function turnAround() {
    setDirection('rtl')
  }

  return (
    <View>
      <Pressable accessibilityRole="button" onPress={turnAround}>
        <Text>Turn around</Text>
      </Pressable>

      <DirectionProvider direction={direction} entrance="none">
        <PeriodWithoutMonth />
      </DirectionProvider>
    </View>
  )
}

async function turnAroundWithChoice(step: PlayStep) {
  const { canvas, canvasElement, userEvent } = step

  await wait(measuredWithin)
  await userEvent.click(canvas.getByText(PERIODS.week))
  await userEvent.click(canvas.getByText('Turn around'))
  await wait(measuredWithin)

  const day = canvas.getByText(PERIODS.day)
  const week = canvas.getByRole('button', { name: PERIODS.week })

  await expect(readMiddle(day)).toBeGreaterThan(readMiddle(week))
  await expect(week).toHaveAttribute('aria-pressed', 'true')

  // Held down, the travelling fill shows, and it is under the kept choice.
  await userEvent.pointer({ keys: '[MouseLeft>]', target: week })
  await waitFor(function expectFillUnderWeek() {
    const lane = canvasElement.querySelector('[aria-hidden=true]')
    const fill = lane?.firstElementChild

    if (fill == null) {
      throw new Error('No fill is shown.')
    }

    expect(Math.abs(readMiddle(fill) - readMiddle(week))).toBeLessThan(1)
  })
  await userEvent.pointer({ keys: '[/MouseLeft]', target: week })
}

export const SwitchFollowsTheFinger: Story = {
  render: VolumeAndSwitch,
  play: dragSwitch,
}

export const SliderFollowsTheFinger: Story = {
  render: VolumeAndSwitch,
  play: dragSlider,
}

export const ChoiceStaysWhenTurned: Story = {
  render: PeriodThatTurns,
  play: turnAroundWithChoice,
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
