import type { Meta, StoryObj } from '@storybook/react-native'
import { type ReactNode, useState } from 'react'
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { expect, waitFor } from 'storybook/test'
import { Calendar } from 'touchmade/calendar'
import { createDesign } from 'touchmade/design'
import { DesignProvider } from 'touchmade/design-provider'
import { DirectionProvider } from 'touchmade/direction'
import { HeaderNavigation } from 'touchmade/header-navigation'
import {
  Pagination,
  PaginationButtonGroup,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
} from 'touchmade/pagination'
import {
  RadioGroup,
  RadioGroupItem,
  type RadioGroupOrientation,
} from 'touchmade/radio-group'
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarProvider,
} from 'touchmade/sidebar'

import { AppWithMotion } from './app-with-motion'

const DELIVERIES = [
  { name: 'Standard', detail: 'Three to five days.' },
  {
    name: 'Express',
    detail: 'Tomorrow before noon. Somebody has to be at home to take it in.',
  },
  { name: 'Collect', detail: 'Ready on Monday.' },
]

const LAST_PAGE = 20
const stillDesign = createDesign({ motion: { speed: 'off' } })

const looks = StyleSheet.create({
  narrow: {
    width: 260,
  },
  narrowHeader: {
    width: 230,
  },
  side: {
    height: 260,
    width: 256,
  },
  list: {
    flex: 1,
  },
  folded: {
    flexDirection: 'row',
    gap: 24,
  },
  together: {
    gap: 24,
    width: 340,
  },
})

interface DeliveryProps {
  orientation?: RadioGroupOrientation
}

interface FramedProps {
  children: ReactNode
}

function Delivery({ orientation = 'vertical' }: DeliveryProps) {
  return (
    <RadioGroup
      defaultValue="Standard"
      entrance="none"
      label="Delivery"
      orientation={orientation}
    >
      {DELIVERIES.map(function showDelivery({ name, detail }) {
        if (orientation == 'horizontal') {
          return (
            <RadioGroupItem key={name} value={name}>
              {name}
            </RadioGroupItem>
          )
        }

        return (
          <RadioGroupItem key={name} value={name}>
            <View style={looks.narrow}>
              <Text>{name}</Text>
              <Text>{detail}</Text>
            </View>
          </RadioGroupItem>
        )
      })}
    </RadioGroup>
  )
}

function DeliverySideBySide() {
  return <Delivery orientation="horizontal" />
}

function ClassicDelivery() {
  return (
    <AppWithMotion selection="classic">
      <Delivery />
    </AppWithMotion>
  )
}

function StillDelivery() {
  return (
    <DesignProvider design={stillDesign}>
      <Delivery />
    </DesignProvider>
  )
}

function RightToLeft({ children }: FramedProps) {
  return (
    <DirectionProvider direction="rtl" entrance="none">
      {children}
    </DirectionProvider>
  )
}

function RightToLeftDelivery() {
  return (
    <RightToLeft>
      <DeliverySideBySide />
    </RightToLeft>
  )
}

// "1 … 4 5 6 … 20": the row always shows the page and the two beside it.
function LongPagination() {
  const [currentPage, setCurrentPage] = useState(5)
  const firstShown = Math.min(Math.max(currentPage - 1, 2), LAST_PAGE - 3)
  const pagesInTheMiddle = [firstShown, firstShown + 1, firstShown + 2]

  function showPage(page: number) {
    return (
      <PaginationItem key={page}>
        <PaginationLink
          active={page == currentPage}
          onPress={function openPage() {
            setCurrentPage(page)
          }}
        >
          {String(page)}
        </PaginationLink>
      </PaginationItem>
    )
  }

  return (
    <Pagination entrance="none">
      <PaginationContent>
        {showPage(1)}
        <PaginationEllipsis />
        {pagesInTheMiddle.map(showPage)}
        <PaginationEllipsis />
        {showPage(LAST_PAGE)}
      </PaginationContent>
    </Pagination>
  )
}

function OneDay() {
  const [day, setDay] = useState(new Date(2027, 4, 5))

  return <Calendar entrance="none" value={day} onValueChange={setDay} />
}

function OneRange() {
  const [span, setSpan] = useState<{ from: Date | null; to: Date | null }>({
    from: new Date(2027, 4, 5),
    to: null,
  })

  return (
    <Calendar
      entrance="none"
      mode="range"
      value={span}
      onValueChange={setSpan}
    />
  )
}

function RightToLeftRange() {
  return (
    <RightToLeft>
      <OneRange />
    </RightToLeft>
  )
}

const SIDE_WORDS = { group: 'Projects', project: 'Harbor' }
const FOLDERS = ['Plans', 'Bills', 'Letters', 'Photos', 'Notes', 'Trash']

function DeepSidebar() {
  const [page, setPage] = useState('Inbox')
  const [isGroupOpen, setIsGroupOpen] = useState(true)

  function showPage(name: string) {
    return (
      <SidebarMenuItem key={name}>
        <SidebarMenuButton
          active={page == name}
          onPress={function openPage() {
            setPage(name)
          }}
        >
          {name}
        </SidebarMenuButton>
      </SidebarMenuItem>
    )
  }

  return (
    <View>
      <SidebarProvider style={looks.side}>
        <Sidebar collapsible="icon" entrance="none">
          <SidebarContent>
            <ScrollView style={looks.list} testID="sidebar-list">
              <SidebarGroup>
                <SidebarMenu>
                  {showPage('Inbox')}
                  {showPage('Sent')}
                  <SidebarMenuItem>
                    <SidebarMenuButton
                      onPress={function toggleGroup() {
                        setIsGroupOpen(isGroupOpen == false)
                      }}
                    >
                      {SIDE_WORDS.group}
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  {isGroupOpen && (
                    <SidebarMenuSub>
                      <SidebarMenuSubButton
                        active={page == 'Harbor'}
                        onPress={function openHarbor() {
                          setPage('Harbor')
                        }}
                      >
                        {SIDE_WORDS.project}
                      </SidebarMenuSubButton>
                    </SidebarMenuSub>
                  )}
                  {FOLDERS.map(showPage)}
                </SidebarMenu>
              </SidebarGroup>
            </ScrollView>
          </SidebarContent>
        </Sidebar>
      </SidebarProvider>

      <Pressable
        accessibilityRole="button"
        onPress={function openHarborFromElsewhere() {
          setPage('Harbor')
        }}
      >
        <Text>Open Harbor from the page</Text>
      </Pressable>
    </View>
  )
}

function NarrowHeader() {
  return (
    <View style={looks.narrowHeader}>
      <HeaderNavigation
        closeMenuLabel="Close"
        currentCaption="Current page"
        entrance="none"
        layout="simple"
        links={['Desk', 'Calendar', 'Tasks', 'Archive'].map(
          function createLink(name) {
            return { name, sublinks: [] }
          },
        )}
        menuLabel="Menu"
        primaryAction="New"
        productName="Harbor"
      />
    </View>
  )
}

const PAGES = ['1', '2', '3', '4', '5', '6']

function JoinedPages() {
  const [currentPage, setCurrentPage] = useState('1')

  return (
    <PaginationButtonGroup
      align="center"
      currentLabel={currentPage}
      nextLabel="Next"
      pageLabels={PAGES}
      previousLabel="Back"
      onPageChange={setCurrentPage}
    />
  )
}

// Folded, a sidebar is as narrow as its signs.
const SIGNS = [
  { name: 'Inbox', mark: '✉' },
  { name: 'Letters', mark: '✎' },
  { name: 'Plans', mark: '✓' },
  { name: 'Trash', mark: '✕' },
]

function FoldedSidebar() {
  const [page, setPage] = useState('Inbox')

  return (
    <View style={looks.folded}>
      <SidebarProvider defaultOpen={false} style={looks.side}>
        <Sidebar collapsible="icon" entrance="none">
          <SidebarContent>
            <SidebarGroup>
              <SidebarMenu>
                {SIGNS.map(function showSign({ name, mark }) {
                  return (
                    <SidebarMenuItem key={name}>
                      <SidebarMenuButton
                        active={page == name}
                        tooltip={name}
                        onPress={function openPage() {
                          setPage(name)
                        }}
                      >
                        {mark}
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  )
                })}
              </SidebarMenu>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>
      </SidebarProvider>

      <SidebarProvider style={looks.side}>
        <Sidebar
          entrance="none"
          layout="slim"
          railMarks={SIGNS}
          selectedRailName={page}
          onRailPress={setPage}
        />
      </SidebarProvider>
    </View>
  )
}

function EveryOtherChoice() {
  return (
    <View style={looks.together}>
      <OneDay />
      <LongPagination />
      <JoinedPages />
      <NarrowHeader />
      <DeepSidebar />
    </View>
  )
}

function ClassicChoices() {
  return (
    <AppWithMotion selection="classic">
      <EveryOtherChoice />
    </AppWithMotion>
  )
}

function StillChoices() {
  return (
    <DesignProvider design={stillDesign}>
      <EveryOtherChoice />
    </DesignProvider>
  )
}

const meta = {
  title: 'Gliding choices',
  component: Delivery,
} satisfies Meta<typeof Delivery>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function waitForPicture() {
  return new Promise(function waitForFrame(resolve) {
    requestAnimationFrame(resolve)
  })
}

function readMiddle(node: Element) {
  const place = node.getBoundingClientRect()

  return {
    across: place.left + place.width / 2,
    down: place.top + place.height / 2,
  }
}

function findColored(root: Element, color: string): Element | null {
  for (const node of root.querySelectorAll('*')) {
    if (getComputedStyle(node).backgroundColor == color) {
      return node
    }
  }

  return null
}

function readBackground(node: Element) {
  return getComputedStyle(node).backgroundColor
}

const NO_COLOR = 'rgba(0, 0, 0, 0)'

// Every picture from the press until the mark rests, seen by a person.
async function filmDot(group: Element, dotColor: string) {
  const places: ReturnType<typeof readMiddle>[] = []

  while (places.length < 60) {
    const dot = findColored(group, dotColor)

    if (dot != null) {
      places.push(readMiddle(dot))
    }

    await waitForPicture()
  }

  return places
}

function readDotColor(radio: HTMLElement) {
  const dot = radio.firstElementChild?.firstElementChild

  if (dot == null) {
    throw new Error('The choice has no dot.')
  }

  return readBackground(dot)
}

async function movesOneDotDown({ canvas }: PlayStep) {
  const group = canvas.getByRole('radiogroup')
  const [standard, , collect] = canvas.getAllByRole('radio')

  if (standard == null || collect == null) {
    throw new Error('The choices are missing.')
  }

  const dotColor = readDotColor(standard)
  const circle = collect.firstElementChild ?? collect

  collect.click()

  const places = await filmDot(group, dotColor)
  const first = places[0]
  const last = places.at(-1)
  const onTheWay = places.filter(function isBetween(place) {
    return (
      place.down > readMiddle(standard).down + 20 &&
      place.down < readMiddle(collect).down - 20
    )
  })

  await expect(onTheWay.length).toBeGreaterThan(0)

  for (const place of places) {
    await expect(
      Math.abs(place.across - readMiddle(circle).across),
    ).toBeLessThan(2)
  }

  await expect(first?.down).toBeLessThan(readMiddle(collect).down - 20)
  await expect(last?.down).toBeCloseTo(readMiddle(circle).down, 0)
  await expect(collect).toBeChecked()
}

async function jumpsOverTheWords({ canvas }: PlayStep) {
  const group = canvas.getByRole('radiogroup')
  const [standard, express] = canvas.getAllByRole('radio')

  if (standard == null || express == null) {
    throw new Error('The choices are missing.')
  }

  const dotColor = readDotColor(standard)
  const startLevel = readMiddle(standard).down

  express.click()

  const places = await filmDot(group, dotColor)
  const highest = Math.min(
    ...places.map(function readLevel(place) {
      return place.down
    }),
  )

  await expect(highest).toBeLessThan(startLevel - 8)
  await expect(places.at(-1)?.down).toBeCloseTo(startLevel, 0)
}

async function jumpsAtOnce({ canvas }: PlayStep) {
  const group = canvas.getByRole('radiogroup')
  const [standard, , collect] = canvas.getAllByRole('radio')

  if (standard == null || collect == null) {
    throw new Error('The choices are missing.')
  }

  const dotColor = readDotColor(standard)
  const circle = collect.firstElementChild ?? collect

  collect.click()
  await waitForPicture()
  await waitForPicture()

  for (const place of await filmDot(group, dotColor)) {
    await expect(place.down).toBeCloseTo(readMiddle(circle).down, 0)
  }
}

async function restsAfterQuickPresses({ canvas }: PlayStep) {
  const day = canvas.getByRole('button', { name: 'May 5, 2027' })
  const chosenColor = readBackground(day)
  const days = ['May 31, 2027', 'May 1, 2027', 'May 20, 2027', 'May 12, 2027']

  for (const round of Array.from({ length: 40 }).keys()) {
    const name = days[round % days.length] ?? ''

    canvas.getByRole('button', { name }).click()

    if (round % 3 == 0) {
      await waitForPicture()
    }
  }

  const lastDay = canvas.getByRole('button', { name: 'May 12, 2027' })

  await waitFor(function expectOwnMark() {
    expect(readBackground(lastDay)).toBe(chosenColor)
  })
  await expect(readBackground(day)).toBe(NO_COLOR)
  await expect(lastDay).toHaveAttribute('aria-selected', 'true')
}

// Thirty days in three seconds, as fast as a hand can press.
async function endsOnTheLastPress({ canvas, userEvent }: PlayStep) {
  const firstDay = canvas.getByRole('button', { name: 'May 5, 2027' })
  const chosenColor = readBackground(firstDay)

  for (const press of Array.from({ length: 30 }).keys()) {
    const name = `May ${((press * 11) % 31) + 1}, 2027`

    await userEvent.click(canvas.getByRole('button', { name }))
    await new Promise(function waitForNextPress(goOn) {
      setTimeout(goOn, 60)
    })
  }

  const lastDay = canvas.getByRole('button', { name: 'May 10, 2027' })

  await waitFor(function expectOwnMark() {
    expect(readBackground(lastDay)).toBe(chosenColor)
  })
  await expect(lastDay).toHaveFocus()

  const markedDays = canvas
    .getAllByRole('button')
    .filter(function hasMark(day) {
      return readBackground(day) == chosenColor
    })
  const chosenDays = canvas
    .getAllByRole('button')
    .filter(function isChosen(day) {
      return day.getAttribute('aria-selected') == 'true'
    })

  await expect(markedDays).toEqual([lastDay])
  await expect(chosenDays).toEqual([lastDay])
}

function isSameSpot(one: DOMRect, other: DOMRect) {
  return (
    Math.abs(one.left - other.left) < 0.6 && Math.abs(one.top - other.top) < 0.6
  )
}

function findWords(root: Element) {
  return Array.from(root.querySelectorAll('[dir=auto]'))
}

// Every word the mark touches shows on it in light, exactly over the real one.
async function showsWordsOnTheMark(stops: HTMLElement[], markColor: string) {
  let pictures = 0
  let picturesWithWords = 0

  while (pictures < 40) {
    pictures += 1
    await waitForPicture()

    const mark = findTravellingMark(markColor)

    if (mark == null) {
      continue
    }

    const markPlace = mark.getBoundingClientRect()
    const wordsOnMark = findWords(mark)

    for (const word of stops.flatMap(findWords)) {
      const place = word.getBoundingClientRect()
      const isUnderMark =
        place.left < markPlace.right &&
        place.right > markPlace.left &&
        place.top < markPlace.bottom &&
        place.bottom > markPlace.top

      if (isUnderMark) {
        const copyOfWord = wordsOnMark.find(function liesOverIt(copy) {
          return isSameSpot(copy.getBoundingClientRect(), place)
        })

        expect(copyOfWord?.textContent).toBe(word.textContent)
        picturesWithWords += 1
      }
    }
  }

  await expect(picturesWithWords).toBeGreaterThan(0)
}

function findTravellingMark(color: string) {
  const lanes = document.querySelectorAll('[aria-hidden=true][dir=ltr]')

  for (const lane of lanes) {
    const mark = findColored(lane, color)

    if (mark != null) {
      return mark
    }
  }

  return null
}

async function showsDaysOnTheMark({ canvas }: PlayStep) {
  const day = canvas.getByRole('button', { name: 'May 5, 2027' })
  const days = canvas.getAllByRole('button')
  const markColor = readBackground(day)

  canvas.getByRole('button', { name: 'May 31, 2027' }).click()
  await showsWordsOnTheMark(days, markColor)
}

async function showsLinksOnTheMark({ canvas }: PlayStep) {
  const desk = canvas.getByRole('link', { name: 'Desk' })
  const archive = canvas.getByRole('link', { name: 'Archive' })
  const markColor = readBackground(desk)

  await waitFor(function expectTwoRows() {
    expect(readMiddle(archive).down).toBeGreaterThan(readMiddle(desk).down)
  })
  archive.click()
  await showsWordsOnTheMark(canvas.getAllByRole('link'), markColor)
}

async function showsPagesOnTheMark({ canvas }: PlayStep) {
  const firstPage = canvas.getByRole('button', { name: '1' })
  const markColor = readBackground(firstPage)

  canvas.getByRole('button', { name: '6' }).click()
  await showsWordsOnTheMark(canvas.getAllByRole('button'), markColor)
}

const PRESSES = [
  { role: 'button', from: 'May 5, 2027', to: 'May 27, 2027' },
  { role: 'link', from: '5', to: '4' },
  { role: 'button', from: '1', to: '6' },
  { role: 'link', from: 'Desk', to: 'Archive' },
  { role: 'button', from: 'Inbox', to: 'Harbor' },
]

async function standsAtOnce({ canvas }: PlayStep) {
  for (const { role, from, to } of PRESSES) {
    const lastChoice = canvas.getByRole(role, { name: from })
    const nextChoice = canvas.getByRole(role, { name: to })
    const plate = readBackground(lastChoice)

    await expect(plate).not.toBe(NO_COLOR)
    nextChoice.click()
    await waitForPicture()
    await waitForPicture()

    await expect(readBackground(canvas.getByRole(role, { name: to }))).toBe(
      plate,
    )
    await expect(readBackground(lastChoice)).toBe(NO_COLOR)
  }
}

async function glidesBetweenSigns({ canvas }: PlayStep) {
  const [folded, rail] = canvas.getAllByRole('button', { name: 'Trash' })
  const [inbox] = canvas.getAllByRole('button', { name: 'Inbox' })

  if (folded == null || rail == null || inbox == null) {
    throw new Error('The signs are missing.')
  }

  const plate = readBackground(inbox)

  // Both show the same page, one with folded links and one with signs only.
  folded.click()
  await waitForPicture()
  await waitForPicture()
  await expect(readBackground(folded)).toBe(NO_COLOR)
  await expect(readBackground(rail)).toBe(NO_COLOR)
  await waitFor(function expectTrash() {
    expect(readBackground(folded)).toBe(plate)
    expect(readBackground(rail)).not.toBe(NO_COLOR)
  })
}

async function comesWithItsMonth({ canvas }: PlayStep) {
  const day = canvas.getByRole('button', { name: 'May 5, 2027' })
  const chosenColor = readBackground(day)

  canvas.getByRole('button', { name: 'June 2, 2027' }).click()
  await waitForPicture()

  // Nothing glides over the days of June: the day has its mark from the start.
  const newDay = canvas.getByRole('button', { name: 'June 2, 2027' })

  await expect(readBackground(newDay)).toBe(chosenColor)
}

async function growsFromItsEnd({ canvas }: PlayStep) {
  const from = canvas.getByRole('button', { name: 'May 5, 2027' })
  const to = canvas.getByRole('button', { name: 'May 27, 2027' })
  const between = canvas.getByRole('button', { name: 'May 14, 2027' })
  const endColor = readBackground(from)

  to.click()
  await waitForPicture()
  await waitForPicture()
  await expect(readBackground(to)).toBe(NO_COLOR)

  await waitFor(function expectWholeRange() {
    expect(readBackground(to)).toBe(endColor)
  })
  await expect(readBackground(from)).toBe(endColor)
  await expect(readBackground(between)).not.toBe(NO_COLOR)
}

async function staysOutOfTheDots({ canvas }: PlayStep) {
  const row = canvas.getByRole('navigation')
  const five = canvas.getByRole('link', { name: '5' })
  const plate = readBackground(five)

  canvas.getByRole('link', { name: '6' }).click()
  await waitFor(function expectSix() {
    const six = canvas.getByRole('link', { name: '6' })

    expect(readBackground(six)).toBe(plate)
  })

  const secondDots = canvas.getAllByLabelText('More pages')[1]

  if (secondDots == null) {
    throw new Error('The dots are missing.')
  }

  canvas.getByRole('link', { name: '20' }).click()

  await waitForPicture()

  const lastPage = readMiddle(canvas.getByRole('link', { name: '20' }))

  for (const place of await filmDot(row, plate)) {
    await expect(Math.abs(place.across - lastPage.across)).toBeLessThan(3)
  }
}

async function glidesIntoTheGroup({ canvas }: PlayStep) {
  const inbox = canvas.getByRole('button', { name: 'Inbox' })
  const plate = readBackground(inbox)

  await expect(plate).not.toBe(NO_COLOR)
  canvas.getByRole('button', { name: 'Open Harbor from the page' }).click()
  await waitForPicture()
  await waitForPicture()

  await expect(
    readBackground(canvas.getByRole('button', { name: 'Harbor' })),
  ).toBe(NO_COLOR)
  await waitFor(function expectHarbor() {
    expect(readBackground(canvas.getByRole('button', { name: 'Harbor' }))).toBe(
      plate,
    )
  })

  // Closed and opened again, the group has its mark at once.
  canvas.getByRole('button', { name: 'Projects' }).click()
  await waitFor(function expectClosed() {
    expect(canvas.queryByRole('button', { name: 'Harbor' })).toBeNull()
  })
  canvas.getByRole('button', { name: 'Projects' }).click()

  const harbor = await canvas.findByRole('button', { name: 'Harbor' })

  await expect(readBackground(harbor)).toBe(plate)
}

async function glidesToAnotherRow({ canvas }: PlayStep) {
  const desk = canvas.getByRole('link', { name: 'Desk' })
  const archive = canvas.getByRole('link', { name: 'Archive' })
  const plate = readBackground(desk)
  const widthBefore = archive.getBoundingClientRect().width

  await waitFor(function expectTwoRows() {
    expect(readMiddle(archive).down).toBeGreaterThan(readMiddle(desk).down)
  })
  archive.click()
  await waitForPicture()
  await expect(readBackground(archive)).toBe(NO_COLOR)
  await expect(archive.getBoundingClientRect().width).toBe(widthBefore)
  await waitFor(function expectArchive() {
    expect(readBackground(archive)).toBe(plate)
  })
}

export const DotMovesDown: Story = { play: movesOneDotDown }

export const DotJumpsOverWords: Story = {
  render: DeliverySideBySide,
  play: jumpsOverTheWords,
}

export const DotJumpsFromTheRight: Story = {
  render: RightToLeftDelivery,
  play: jumpsOverTheWords,
}

export const ClassicStaysAsItWas: Story = {
  render: ClassicDelivery,
  play: jumpsAtOnce,
}

export const WithoutMotion: Story = {
  render: StillDelivery,
  play: jumpsAtOnce,
}

export const DayAfterQuickPresses: Story = {
  render: OneDay,
  play: restsAfterQuickPresses,
}

export const ThirtyDaysInThreeSeconds: Story = {
  render: OneDay,
  play: endsOnTheLastPress,
}

export const DaysShowOnTheMark: Story = {
  render: OneDay,
  play: showsDaysOnTheMark,
}

export const LinksShowOnTheMark: Story = {
  render: NarrowHeader,
  play: showsLinksOnTheMark,
}

export const PagesShowOnTheMark: Story = {
  render: JoinedPages,
  play: showsPagesOnTheMark,
}

export const EveryOtherChoiceInAClassicApp: Story = {
  render: ClassicChoices,
  play: standsAtOnce,
}

export const EveryOtherChoiceWithoutMotion: Story = {
  render: StillChoices,
  play: standsAtOnce,
}

export const SignsOfAFoldedSidebar: Story = {
  render: FoldedSidebar,
  play: glidesBetweenSigns,
}

export const DayOfAnotherMonth: Story = {
  render: OneDay,
  play: comesWithItsMonth,
}

export const RangeGrows: Story = { render: OneRange, play: growsFromItsEnd }

export const RangeGrowsFromTheRight: Story = {
  render: RightToLeftRange,
  play: growsFromItsEnd,
}

export const LongRowOfPages: Story = {
  render: LongPagination,
  play: staysOutOfTheDots,
}

export const PageInsideAGroup: Story = {
  render: DeepSidebar,
  play: glidesIntoTheGroup,
}

export const LinksInTwoRows: Story = {
  render: NarrowHeader,
  play: glidesToAnotherRow,
}
