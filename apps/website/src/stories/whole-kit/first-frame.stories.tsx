import type { Meta, StoryObj } from '@storybook/react-native'
import type { ReactElement } from 'react'
import { hydrateRoot } from 'react-dom/client'
import { renderToStaticMarkup } from 'react-dom/server'
import { StyleSheet, View } from 'react-native'
import { expect } from 'storybook/test'
import { ChipGroup } from 'touchmade/chip-group'
import { LiveChart } from 'touchmade/live-chart'
import { ScreenChoices } from 'touchmade/parts/screen-choices'
import { Picture } from 'touchmade/picture'
import { Tabs, TabsList, TabsTrigger } from 'touchmade/tabs'
import { TimeSlots } from 'touchmade/time-slots'
import { FloatingToolbarShowcase } from '@/components/buttons/floating-toolbar/showcase'
import { ScatterChartShowcase } from '@/components/charts/scatter-chart/showcase'
import { TreemapShowcase } from '@/components/charts/treemap/showcase'
import chipCopy from '@/components/choices/chip-group/words.json'
import { FilterBarShowcase } from '@/components/choices/filter-bar/showcase'
import { lessonSlots } from '@/components/dates-and-times/time-slots/example'
import { InlineCtaShowcase } from '@/components/layout/inline-cta/showcase'
import { ProfileHeaderShowcase } from '@/components/layout/profile-header/showcase'
import { SectionHeaderShowcase } from '@/components/layout/section-header/showcase'
import { Plants } from '@/components/layout/split-view/plants'
import { ActivityFeedShowcase } from '@/components/lists-and-tables/activity-feed/showcase'
import { BreadcrumbShowcase } from '@/components/navigation/breadcrumb/showcase'
import { PageHeaderShowcase } from '@/components/navigation/page-header/showcase'
import { ScrollProgressShowcase } from '@/components/navigation/scroll-progress/showcase'
import { ReviewSummaryShowcase } from '@/components/shop/review-summary/showcase'
import { ScreenPhone } from '@/docs/stages/screen-phone'
import { waitForFrame } from '@/stories/steps/wait'

const meta = {
  title: 'First frame',
  component: View,
} satisfies Meta<typeof View>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

// Long enough for everything to be measured and drawn again.
const WATCHED_MILLISECONDS = 400
const PAGE_WIDTH = 290
const PHONE_CARD_WIDTH = 352
const TABLET_WIDTH = 720

interface FirstFrame {
  example: ReactElement
  width: number
  // Words or spoken names that may neither move nor come later.
  steady: readonly string[]
}

// The page as it was built, before any of its code has run.
function openBuiltPage(
  canvasElement: HTMLElement,
  example: ReactElement,
  width: number,
) {
  const page = document.createElement('div')

  page.style.width = `${width}px`
  page.style.position = 'relative'
  // As on the website, the ids of useId are others than on the living page.
  page.innerHTML = renderToStaticMarkup(example, { identifierPrefix: 'built' })
  canvasElement.append(page)

  return page
}

function findSteadyPart(page: Element, name: string) {
  return [...page.querySelectorAll('*')].find(function isNamed(part) {
    const isSpoken = part.getAttribute('aria-label') == name
    const isWritten = part.childElementCount == 0 && part.textContent == name
    const isDrawn = part.getClientRects().length > 0

    return isDrawn && (isSpoken || isWritten)
  })
}

function readPlace(page: Element, name: string) {
  const part = findSteadyPart(page, name)

  if (part == null) {
    return `${name} is missing`
  }

  const { left, top, width } = part.getBoundingClientRect()

  return `${name} ${Math.round(left)} ${Math.round(top)} ${Math.round(width)}`
}

// Every part stands where the built page drew it, in every frame.
function staysInPlace({ example, width, steady }: FirstFrame) {
  return async function watchPlaces({ canvasElement }: PlayStep) {
    const page = openBuiltPage(canvasElement, example, width)
    const problems: unknown[] = []

    function readPlaces() {
      return steady.map(function readOne(name) {
        return readPlace(page, name)
      })
    }

    const builtPlaces = readPlaces()

    for (const place of builtPlaces) {
      expect(place).not.toContain('is missing')
    }

    const root = hydrateRoot(page, example, {
      onRecoverableError: function rememberProblem(problem) {
        problems.push(problem)
      },
    })

    const lastMoment = performance.now() + WATCHED_MILLISECONDS

    while (performance.now() < lastMoment) {
      await waitForFrame()
      expect(readPlaces()).toEqual(builtPlaces)
    }

    expect(problems.map(String)).toEqual([])

    root.unmount()
    page.remove()
  }
}

function readFill(part: Element | null | undefined) {
  if (part == null) {
    return 'missing'
  }

  return getComputedStyle(part).backgroundColor
}

const NO_FILL = 'rgba(0, 0, 0, 0)'

function countFilledParts(control: Element | null | undefined) {
  const parts = [control, ...(control?.querySelectorAll('*') ?? [])]
  const filledParts = parts.filter(function isFilled(part) {
    const fill = readFill(part)

    return fill != NO_FILL && fill != 'missing'
  })

  return filledParts.length
}

// Its words are white, so without a fill nobody could read them.
function fillsTheChosenOne(example: ReactElement) {
  return function seeItsFill({ canvasElement }: PlayStep) {
    const page = openBuiltPage(canvasElement, example, PAGE_WIDTH)
    const chosen = page.querySelector('[role="radio"][aria-checked="true"]')

    expect(countFilledParts(chosen)).toBeGreaterThan(0)

    page.remove()
  }
}

function chooseNothing() {}

function fillsTheChosenTool({ canvasElement }: PlayStep) {
  const page = openBuiltPage(
    canvasElement,
    <FloatingToolbarShowcase />,
    PAGE_WIDTH,
  )
  const chosenTool = page.querySelector('button[aria-pressed="true"]')

  expect(readFill(chosenTool)).not.toBe('missing')
  expect(readFill(chosenTool)).not.toBe(NO_FILL)

  page.remove()
}

function drawNothing() {
  return null
}

function drawsAPlateForThePicture({ canvasElement }: PlayStep) {
  const page = openBuiltPage(
    canvasElement,
    <Picture
      entrance="none"
      label="A lake"
      renderImage={drawNothing}
      source={{ uri: 'lake.jpg' }}
    />,
    PAGE_WIDTH,
  )
  const plates = [...page.querySelectorAll('*')].filter(function isGray(part) {
    const { width, height } = part.getBoundingClientRect()

    return readFill(part) != NO_FILL && width >= PAGE_WIDTH - 2 && height > 0
  })

  expect(plates.length).toBeGreaterThan(0)

  page.remove()
}

const lakePoints = [
  { time: 0, value: 10 },
  { time: 1000, value: 14 },
  { time: 2000, value: 12 },
  { time: 3000, value: 16 },
]

function drawsTheLiveLine({ canvasElement }: PlayStep) {
  const page = openBuiltPage(
    canvasElement,
    <LiveChart entrance="none" label="Lake" points={lakePoints} seconds={3} />,
    PAGE_WIDTH,
  )
  const lines = [...page.querySelectorAll('path')].map(
    function measureLine(line) {
      return line.getBoundingClientRect().width
    },
  )

  // Over nearly the whole width, beside the numbers.
  expect(Math.max(0, ...lines)).toBeGreaterThan(PAGE_WIDTH / 2)

  page.remove()
}

// The arrow would turn into a number as soon as the text is measured.
function keepsTheRingQuiet({ canvasElement }: PlayStep) {
  const page = openBuiltPage(
    canvasElement,
    <ScrollProgressShowcase />,
    PAGE_WIDTH,
  )

  expect(page.querySelectorAll('button')).not.toHaveLength(0)
  expect(page.querySelectorAll('button path')).toHaveLength(0)

  page.remove()
}

// A server has no window, so the size has to come from the browser.
function sizesThePhoneByRule() {
  const builtPhone = renderToStaticMarkup(
    <ScreenPhone>
      <View />
    </ScreenPhone>,
  )

  expect(builtPhone).toContain('100vw')
}

const slots = (
  <TimeSlots
    clock={24}
    entrance="none"
    slots={lessonSlots}
    timeZone="Europe/Berlin"
  />
)

const styles = StyleSheet.create({
  screen: {
    height: 500,
  },
})

const plants = (
  <View style={styles.screen}>
    <Plants defaultPlantId="fig" />
  </View>
)

export const TreemapStays: Story = {
  play: staysInPlace({
    example: <TreemapShowcase />,
    width: PHONE_CARD_WIDTH,
    steady: ['Home', 'Food', 'Bank fees'],
  }),
}

export const ScatterChartStays: Story = {
  play: staysInPlace({
    example: <ScatterChartShowcase />,
    width: PAGE_WIDTH,
    steady: ['40', '60', '80'],
  }),
}

export const HelpfulReviewsStay: Story = {
  play: staysInPlace({
    example: <ReviewSummaryShowcase />,
    width: PHONE_CARD_WIDTH,
    steady: ['Most helpful praise', 'Most helpful criticism'],
  }),
}

export const SectionHeaderStays: Story = {
  play: staysInPlace({
    example: <SectionHeaderShowcase />,
    width: PHONE_CARD_WIDTH,
    steady: ['Breads', 'Add bread'],
  }),
}

export const ProfileHeaderStays: Story = {
  play: staysInPlace({
    example: <ProfileHeaderShowcase />,
    width: PHONE_CARD_WIDTH,
    steady: ['Maya Stein', 'Pickup 14:20'],
  }),
}

export const PageHeaderStays: Story = {
  play: staysInPlace({
    example: <PageHeaderShowcase />,
    width: PHONE_CARD_WIDTH,
    steady: ['Green gorge walk', 'Join'],
  }),
}

export const BreadcrumbStays: Story = {
  play: staysInPlace({
    example: <BreadcrumbShowcase />,
    width: PHONE_CARD_WIDTH,
    steady: ['Kitchen'],
  }),
}

export const FilterBarStays: Story = {
  play: staysInPlace({
    example: <FilterBarShowcase />,
    width: PHONE_CARD_WIDTH,
    steady: ['Team expenses', 'Hotel, two nights', 'Total'],
  }),
}

export const SectionHeaderOnATabletStays: Story = {
  play: staysInPlace({
    example: <SectionHeaderShowcase />,
    width: TABLET_WIDTH,
    steady: ['Breads', 'Add bread'],
  }),
}

export const PageHeaderOnATabletStays: Story = {
  play: staysInPlace({
    example: <PageHeaderShowcase />,
    width: TABLET_WIDTH,
    steady: ['Green gorge walk', 'Join'],
  }),
}

export const InlineCtaOnATabletStays: Story = {
  play: staysInPlace({
    example: <InlineCtaShowcase />,
    width: TABLET_WIDTH,
    steady: ['Tickets open on Monday', 'Remind me'],
  }),
}

export const ActivityFeedStays: Story = {
  play: staysInPlace({
    example: <ActivityFeedShowcase />,
    width: PHONE_CARD_WIDTH,
    steady: ['Living room paint', 'Kitchen tiles', 'Front door lock'],
  }),
}

export const InlineCtaStays: Story = {
  play: staysInPlace({
    example: <InlineCtaShowcase />,
    width: PHONE_CARD_WIDTH,
    steady: ['Tickets open on Monday', 'Remind me'],
  }),
}

export const PhoneSwitchIsThere: Story = {
  play: function seeTheSwitch() {
    const builtPhone = renderToStaticMarkup(
      <ScreenPhone>
        <View />
      </ScreenPhone>,
    )

    expect(builtPhone).not.toContain('opacity:0;')
  },
}

export const DaysOnAPhoneStay: Story = {
  play: staysInPlace({
    example: slots,
    width: PAGE_WIDTH,
    steady: ['15', '16', '17', 'Later days'],
  }),
}

export const DaysOnATabletStay: Story = {
  play: staysInPlace({
    example: slots,
    width: TABLET_WIDTH,
    steady: ['15', '16', '17'],
  }),
}

export const OpenPlantOnAPhoneStays: Story = {
  play: staysInPlace({
    example: plants,
    width: PAGE_WIDTH,
    steady: ['Back to Plants', 'Water'],
  }),
}

export const PlantBesideItsListStays: Story = {
  play: staysInPlace({
    example: plants,
    width: TABLET_WIDTH,
    steady: ['Aloe', 'Water'],
  }),
}

export const ChosenChipIsFilled: Story = {
  play: fillsTheChosenOne(
    <ChipGroup
      chips={chipCopy.openTimes}
      defaultValue="any"
      entrance="none"
      label={chipCopy.openLabel}
      layout="scroll"
      type="single"
    />,
  ),
}

export const ChosenFilterIsFilled: Story = {
  play: fillsTheChosenOne(
    <ScreenChoices
      choices={chipCopy.openTimes.map(function nameChoice({ value, label }) {
        return { id: value, label }
      })}
      chosenId="any"
      label={chipCopy.openLabel}
      onChoose={chooseNothing}
    />,
  ),
}

export const ChosenTabHasItsPlate: Story = {
  play: function seePlate({ canvasElement }: PlayStep) {
    const page = openBuiltPage(
      canvasElement,
      <Tabs defaultValue="week" entrance="none">
        <TabsList>
          <TabsTrigger value="week">{chipCopy.openLabel}</TabsTrigger>
          <TabsTrigger value="month">{chipCopy.needsLabel}</TabsTrigger>
        </TabsList>
      </Tabs>,
      PAGE_WIDTH,
    )
    const [week, month] = page.querySelectorAll('[role="tab"]')

    expect(countFilledParts(week)).toBe(1)
    expect(countFilledParts(month)).toBe(0)

    page.remove()
  },
}

export const ChosenToolIsFilled: Story = { play: fillsTheChosenTool }

export const PictureHasAPlate: Story = { play: drawsAPlateForThePicture }

export const LiveLineIsDrawn: Story = { play: drawsTheLiveLine }

export const RingWaitsForItsNumber: Story = { play: keepsTheRingQuiet }

export const PhoneIsSizedByRule: Story = { play: sizesThePhoneByRule }
