import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { Pressable, type StyleProp, View, type ViewStyle } from 'react-native'
import { expect, waitFor } from 'storybook/test'
import { DirectionProvider } from 'touchmade/direction'
import { Tabs, TabsContent, TabsList, TabsTrigger } from 'touchmade/tabs'
import { Text } from 'touchmade/text'
import { wait } from '@/stories/steps/wait'

const PLACES = ['Home', 'Search', 'Profile'] as const
const CHANGE = 'Change'

const PLACE_WIDTH = 320
const NARROWER_WIDTH = 280
const markerHasLandedAfter = 700

interface AppTabsProps {
  defaultValue?: string
  direction?: 'ltr' | 'rtl'
  disabledPlace?: string
  // What the button above the tabs changes.
  change?: 'longer words' | 'narrower place'
  listStyle?: StyleProp<ViewStyle>
  orientation?: 'horizontal' | 'vertical'
  swipeable?: boolean
  variant?: 'default' | 'brand' | 'underline'
}

function AppTabs({
  defaultValue,
  direction = 'ltr',
  disabledPlace,
  change,
  listStyle,
  orientation = 'horizontal',
  swipeable = false,
  variant = 'default',
}: AppTabsProps) {
  const [isChanged, setIsChanged] = useState(false)
  let width = PLACE_WIDTH
  let addedWords = ''

  if (isChanged && change == 'narrower place') {
    width = NARROWER_WIDTH
  }

  if (isChanged && change == 'longer words') {
    addedWords = ' too'
  }

  function changeOnce() {
    setIsChanged(true)
  }

  return (
    <View style={{ width }} testID="place">
      <Pressable accessibilityRole="button" onPress={changeOnce}>
        <Text>{CHANGE}</Text>
      </Pressable>

      <DirectionProvider direction={direction} entrance="none">
        <Tabs
          {...(defaultValue != null && { defaultValue })}
          orientation={orientation}
          swipeable={swipeable}
        >
          <TabsList style={listStyle} variant={variant}>
            {PLACES.map(function showTrigger(place) {
              const words = `${place}${addedWords}`

              return (
                <TabsTrigger
                  key={place}
                  disabled={place == disabledPlace}
                  value={place}
                >
                  {words}
                </TabsTrigger>
              )
            })}
          </TabsList>

          {PLACES.map(function showPage(place) {
            return (
              <TabsContent key={place} value={place}>
                <Text>{`Page of ${place}`}</Text>
              </TabsContent>
            )
          })}
        </Tabs>
      </DirectionProvider>
    </View>
  )
}

const meta = {
  title: 'Tabs in an app',
  component: AppTabs,
} satisfies Meta<typeof AppTabs>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

type Canvas = PlayStep['canvas']

function readTab(canvas: Canvas, name: string) {
  return canvas.getByRole('tab', { name }).getBoundingClientRect()
}

function readMarker(canvas: Canvas) {
  let marker = canvas.getByRole('tablist').firstElementChild

  while (marker?.firstElementChild != null) {
    marker = marker.firstElementChild
  }

  if (marker == null) {
    throw new Error('There is no marker.')
  }

  return marker.getBoundingClientRect()
}

function readInk(canvas: Canvas, words: string) {
  return getComputedStyle(canvas.getByText(words)).color
}

async function giveThePageTheRest({ canvas }: PlayStep) {
  await waitFor(function pageFillsTheRest() {
    const page = canvas.getByRole('tabpanel').getBoundingClientRect()
    const list = canvas.getByRole('tablist').getBoundingClientRect()

    expect(page.width).toBeGreaterThan(PLACE_WIDTH - list.width - 40)
    expect(canvas.getByText('Page of Home')).toBeVisible()
  })
}

export const SwipedPagesBesideAColumn: Story = {
  args: { defaultValue: 'Home', orientation: 'vertical', swipeable: true },
  play: giveThePageTheRest,
}

async function openTheFirstPage({ canvas }: PlayStep) {
  await expect(await canvas.findByText('Page of Home')).toBeVisible()

  await expect(canvas.getByRole('tab', { name: 'Home' })).toHaveAttribute(
    'aria-selected',
    'true',
  )
}

export const SwipedPagesOpenTheFirst: Story = {
  args: { swipeable: true },
  play: openTheFirstPage,
}

async function keepTheAskedSpace({ canvas }: PlayStep) {
  await waitFor(function tabsStandApart() {
    const home = readTab(canvas, 'Home')
    const search = readTab(canvas, 'Search')
    const profile = readTab(canvas, 'Profile')
    const place = canvas.getByTestId('place').getBoundingClientRect()

    expect(search.left - home.right).toBeCloseTo(30, 0)
    expect(home.left - place.left).toBeCloseTo(place.right - profile.right, 0)
    expect(home.left - place.left).toBeGreaterThanOrEqual(12)
  })
}

export const ListKeepsItsLayout: Story = {
  args: {
    defaultValue: 'Home',
    listStyle: {
      alignItems: 'center',
      alignSelf: 'stretch',
      gap: 30,
      justifyContent: 'center',
      paddingHorizontal: 12,
    },
    variant: 'underline',
  },
  play: keepTheAskedSpace,
}

// The words of a neighbour would be white on white.
async function keepTheNeighboursQuiet({ canvas }: PlayStep) {
  await wait(markerHasLandedAfter)

  await expect(readInk(canvas, 'Search')).toBe(readInk(canvas, 'Profile'))
  await expect(readInk(canvas, 'Home')).not.toBe(readInk(canvas, 'Search'))
}

export const OpenTabIsDisabled: Story = {
  args: { defaultValue: 'Home', disabledPlace: 'Home', variant: 'brand' },
  play: keepTheNeighboursQuiet,
}

async function followTheTabs({ canvas }: PlayStep) {
  await wait(markerHasLandedAfter)
  canvas.getByRole('button', { name: CHANGE }).click()
  await wait(markerHasLandedAfter)

  const marker = readMarker(canvas)
  const openTab = canvas
    .getByRole('tab', { selected: true })
    .getBoundingClientRect()

  await expect(Math.abs(marker.left - openTab.left)).toBeLessThan(1)
  await expect(Math.abs(marker.right - openTab.right)).toBeLessThan(1)
}

export const LateFontRightToLeft: Story = {
  args: {
    change: 'longer words',
    defaultValue: 'Home',
    direction: 'rtl',
    variant: 'brand',
  },
  play: followTheTabs,
}

export const NarrowerPlaceRightToLeft: Story = {
  args: {
    change: 'narrower place',
    defaultValue: 'Home',
    direction: 'rtl',
    listStyle: { alignSelf: 'stretch' },
    variant: 'underline',
  },
  play: followTheTabs,
}
