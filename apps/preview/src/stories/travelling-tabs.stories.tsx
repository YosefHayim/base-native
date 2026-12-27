import type { Meta, StoryObj } from '@storybook/react-native'
import { DirectionProvider } from 'base-native/direction'
import { TabBar } from 'base-native/tab-bar'
import { Tabs, TabsList, TabsTrigger } from 'base-native/tabs'
import { useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { expect, fn, waitFor } from 'storybook/test'

const PLACES = ['Home', 'Search', 'Profile'] as const
const TURN = 'Turn around'

const measuredWithin = 100

const chooseTab = fn()

const looks = StyleSheet.create({
  phone: {
    width: 320,
  },
})

const barTabs = [
  { count: null, hasDot: false, icon: 'home', label: 'Home', name: 'Home' },
  { count: 4, hasDot: false, icon: 'search', label: 'Search', name: 'Search' },
  {
    count: null,
    hasDot: true,
    icon: 'person',
    label: 'Profile',
    name: 'Profile',
  },
] as const

function BothTabs() {
  const [direction, setDirection] = useState<'ltr' | 'rtl'>('ltr')

  function turnAround() {
    setDirection('rtl')
  }

  return (
    <View style={looks.phone}>
      <Pressable accessibilityRole="button" onPress={turnAround}>
        <Text>{TURN}</Text>
      </Pressable>

      <DirectionProvider direction={direction} entrance="none">
        <Tabs defaultValue="Home">
          <TabsList variant="brand">
            {PLACES.map(function showTrigger(place) {
              return (
                <TabsTrigger key={place} value={place}>
                  <Text>{`${place} tab`}</Text>
                </TabsTrigger>
              )
            })}
          </TabsList>
        </Tabs>

        <TabBar defaultValue="Home" onValueChange={chooseTab} tabs={barTabs} />
      </DirectionProvider>
    </View>
  )
}

const meta = {
  title: 'Travelling tabs',
  component: BothTabs,
  beforeEach() {
    chooseTab.mockClear()
  },
} satisfies Meta<typeof BothTabs>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function waitUntilMeasured() {
  return new Promise(function waitForLayout(resolve) {
    setTimeout(resolve, measuredWithin)
  })
}

function readMiddle(node: Element): number {
  const place = node.getBoundingClientRect()

  return place.left + place.width / 2
}

// The marker is the first thing drawn in each list, before the tabs.
function findMarker(list: HTMLElement): Element {
  let marker = list.firstElementChild

  while (marker?.firstElementChild != null) {
    marker = marker.firstElementChild
  }

  if (marker == null) {
    throw new Error('There is no marker.')
  }

  return marker
}

function expectMarkersUnder(canvas: PlayStep['canvas'], name: string) {
  const [tabs, bar] = canvas.getAllByRole('tablist')
  const tab = canvas.getByRole('tab', { name: `${name} tab` })
  const barTab = canvas.getByText(name)

  if (tabs == null || bar == null) {
    throw new Error('A row of tabs is missing.')
  }

  const missedInTabs = readMiddle(findMarker(tabs)) - readMiddle(tab)
  const missedInBar = readMiddle(findMarker(bar)) - readMiddle(barTab)

  expect(Math.abs(missedInTabs)).toBeLessThan(1)
  expect(Math.abs(missedInBar)).toBeLessThan(1)
}

async function turnAroundWhileOpen({ canvas }: PlayStep) {
  await waitUntilMeasured()
  expectMarkersUnder(canvas, 'Home')

  canvas.getByRole('button', { name: TURN }).click()

  await waitFor(function expectOtherSide() {
    const home = canvas.getByText('Home')
    const profile = canvas.getByText('Profile')

    expect(readMiddle(home)).toBeGreaterThan(readMiddle(profile))
    expectMarkersUnder(canvas, 'Home')
  })
}

async function stretchOnTheWay({ canvas }: PlayStep) {
  await waitUntilMeasured()

  const [tabs] = canvas.getAllByRole('tablist')
  const lastTab = canvas.getByRole('tab', { name: 'Profile tab' })

  if (tabs == null) {
    throw new Error('A row of tabs is missing.')
  }

  const widthAtRest = findMarker(tabs).getBoundingClientRect().width
  const widths: number[] = []

  lastTab.click()

  while (widths.length < 30) {
    await new Promise(requestAnimationFrame)
    widths.push(findMarker(tabs).getBoundingClientRect().width)
  }

  await expect(Math.max(...widths)).toBeGreaterThan(widthAtRest * 1.15)
  await waitFor(function expectArrival() {
    const missed = readMiddle(findMarker(tabs)) - readMiddle(lastTab)

    expect(Math.abs(missed)).toBeLessThan(1)
  })
}

async function carryToTheLastTab({ canvas, userEvent }: PlayStep) {
  await waitUntilMeasured()

  const home = canvas.getByText('Home')
  const profile = canvas.getByText('Profile')
  const { top } = home.getBoundingClientRect()

  function readSpot(across: number) {
    return { clientX: across, pageX: across, clientY: top, pageY: top }
  }

  await userEvent.pointer([
    { keys: '[MouseLeft>]', target: home, coords: readSpot(readMiddle(home)) },
    { target: home, coords: readSpot(readMiddle(home) + 10) },
    { target: home, coords: readSpot(readMiddle(profile)) },
    {
      keys: '[/MouseLeft]',
      target: home,
      coords: readSpot(readMiddle(profile)),
    },
  ])

  await expect(chooseTab.mock.calls).toEqual([['Profile']])
}

export const StaysUnderItsTabWhenTurned: Story = { play: turnAroundWhileOpen }

export const StretchesOnTheWay: Story = { play: stretchOnTheWay }

export const CarriedInTheTabBar: Story = { play: carryToTheLastTab }
