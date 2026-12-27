import type { Meta, StoryObj } from '@storybook/react-native'
import { ButtonGroup, ButtonGroupText } from 'base-native/button-group'
import { Drawer, DrawerContent } from 'base-native/drawer'
import { ExpandingCard } from 'base-native/expanding-card'
import { FeatureTour } from 'base-native/feature-tour'
import { Sheet, SheetContent } from 'base-native/sheet'
import { SourcePeek } from 'base-native/source-peek'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from 'base-native/table'
import { type ThemeMode, ThemeToggle } from 'base-native/theme-toggle'
import { ThumbMenu } from 'base-native/thumb-menu'
import { useRef, useState } from 'react'
import {
  Animated,
  Dimensions,
  Keyboard,
  type KeyboardEvent,
  Platform,
  StatusBar,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  type ViewInstance,
} from 'react-native'
import { expect, fireEvent, screen, spyOn, waitFor } from 'storybook/test'

import { rememberBrowser, removeViewTransitions } from './old-browser'

const STATUS_BAR = 40
const BUTTON_BAR = 48
const KEYBOARD = 300

const looks = StyleSheet.create({
  // Without padding the first and last words show where the bars push them.
  card: {
    padding: 0,
  },
  lowSentence: {
    paddingTop: 60,
  },
  wholePage: {
    position: 'absolute',
    top: 0,
    justifyContent: 'flex-end',
  },
  narrowTable: {
    width: 240,
  },
})

const meta = {
  title: 'Bars of an Android phone',
  component: Words,
  // The browser plays an Android phone: its window is the screen without bars.
  beforeEach() {
    const windowSize = Dimensions.get('window')
    const screenSize = {
      ...windowSize,
      height: windowSize.height + STATUS_BAR + BUTTON_BAR,
    }
    const browser = Platform.OS

    Platform.OS = 'android'
    StatusBar.currentHeight = STATUS_BAR
    spyOn(Dimensions, 'get').mockImplementation(function readSize(place) {
      if (place == 'screen') {
        return screenSize
      }

      return windowSize
    })

    return function putBrowserBack() {
      Platform.OS = browser
      StatusBar.currentHeight = undefined
    }
  },
} satisfies Meta<typeof Words>

export default meta

type Story = StoryObj<typeof meta>

function Words() {
  return <Text testID="words">A few words</Text>
}

function DrawerAtBottom() {
  return (
    <Drawer defaultOpen>
      <DrawerContent style={looks.card}>
        <Words />
      </DrawerContent>
    </Drawer>
  )
}

async function standsAboveTheButtons() {
  const words = await screen.findByTestId('words')

  await waitFor(function isClear() {
    const roomBelow = innerHeight - words.getBoundingClientRect().bottom

    expect(roomBelow).toBe(BUTTON_BAR)
  })
}

export const DrawerStandsAboveTheButtons: Story = {
  render: DrawerAtBottom,
  play: standsAboveTheButtons,
}

function SheetAtSide() {
  return (
    <Sheet defaultOpen>
      <SheetContent style={looks.card}>
        <Words />
      </SheetContent>
    </Sheet>
  )
}

async function startsBelowTheClock() {
  const words = await screen.findByTestId('words')
  const close = await screen.findByRole('button', { name: 'Close' })
  const closePlace = close.getBoundingClientRect()

  expect(words.getBoundingClientRect().top).toBe(STATUS_BAR)
  expect(closePlace.top).toBeGreaterThan(STATUS_BAR)
}

export const SheetStartsBelowTheClock: Story = {
  render: SheetAtSide,
  play: startsBelowTheClock,
}

async function standsAboveTheKeyboard() {
  const words = await screen.findByTestId('words')

  await waitFor(function isClear() {
    const roomBelow = innerHeight - words.getBoundingClientRect().bottom

    expect(roomBelow).toBe(KEYBOARD)
  })
}

export const DrawerStandsAboveTheKeyboard: Story = {
  render: DrawerAtBottom,
  play: standsAboveTheKeyboard,
  beforeEach() {
    const screenHeight = Dimensions.get('screen').height
    const keyboardComes: KeyboardEvent = {
      duration: 0,
      easing: 'keyboard',
      endCoordinates: {
        screenX: 0,
        screenY: screenHeight - KEYBOARD,
        width: 0,
        height: KEYBOARD,
      },
    }

    spyOn(Keyboard, 'addListener').mockImplementation(
      function showKeyboardAtOnce(eventName, answer) {
        if (eventName == 'keyboardDidShow') {
          answer(keyboardComes)
        }

        return { remove() {} }
      },
    )
  },
}

function TourAtWords() {
  const target = useRef<ViewInstance>(null)

  return (
    <View collapsable={false} ref={target}>
      <Words />
      <FeatureTour
        defaultOpen
        steps={[{ target, title: 'Here', text: 'Your first step' }]}
      />
    </View>
  )
}

function MenuAtWords() {
  function ignoreAction() {}

  return (
    <ThumbMenu
      actions={[{ id: 'copy', label: 'Copy' }]}
      label="Message"
      onAction={ignoreAction}
    >
      <Words />
    </ThumbMenu>
  )
}

// The page stands below the status bar, and the cover starts above it. So the
// same place is one status bar lower on the cover.
async function lightsUpTheTarget() {
  const words = screen.getByTestId('words')
  const target = words.parentElement
  const progress = await screen.findByText('1 of 1')
  const card = progress.parentElement?.parentElement

  await waitFor(function standsAround() {
    const light = card?.previousElementSibling?.getBoundingClientRect()
    const place = target?.getBoundingClientRect()

    if (light == null || place == null) {
      throw new Error('The tour is not open')
    }

    const lightMiddle = light.top + light.height / 2
    const targetMiddle = place.top + place.height / 2

    expect(lightMiddle - targetMiddle).toBeCloseTo(STATUS_BAR, 0)
  })
}

export const TourStartsAtItsButton: Story = {
  render: TourAtWords,
  play: lightsUpTheTarget,
}

async function liftsTheMessageInPlace() {
  const button = screen.getByRole('button', { name: 'Actions, Message' })

  fireEvent.click(button)
  await screen.findByText('Copy')

  const [inPage, lifted] = screen.getAllByTestId('words')

  if (inPage == null || lifted == null) {
    throw new Error('The message was not lifted')
  }

  // The lifted message is slightly larger, but keeps its middle.
  const pagePlace = inPage.getBoundingClientRect()
  const liftedPlace = lifted.getBoundingClientRect()
  const pageMiddle = pagePlace.top + pagePlace.height / 2
  const liftedMiddle = liftedPlace.top + liftedPlace.height / 2

  expect(liftedMiddle - pageMiddle).toBeCloseTo(STATUS_BAR, 0)
}

export const ThumbMenuStartsAtItsButton: Story = {
  render: MenuAtWords,
  play: liftsTheMessageInPlace,
}

const CARD_TITLE = 'Lake house'

function CardWithPage() {
  return (
    <ExpandingCard picture={<View />} title={CARD_TITLE}>
      <Words />
    </ExpandingCard>
  )
}

async function growsOutOfTheCard() {
  fireEvent.click(screen.getByRole('button', { name: CARD_TITLE }))
  await screen.findByTestId('words')

  const [titleOnCard, titleOnPage] = screen.getAllByText(CARD_TITLE)

  await waitFor(function startsOnTheCard() {
    if (titleOnCard == null || titleOnPage == null) {
      throw new Error('The page did not open')
    }

    const cardTop = titleOnCard.getBoundingClientRect().top
    const pageTop = titleOnPage.getBoundingClientRect().top

    expect(pageTop - cardTop).toBeCloseTo(STATUS_BAR, 0)
  })
}

export const ExpandingCardGrowsOutOfItsPlace: Story = {
  render: CardWithPage,
  play: growsOutOfTheCard,
  beforeEach() {
    // Every movement waits at its start, so the first picture can be measured.
    spyOn(Animated, 'timing').mockReturnValue({
      start() {},
      stop() {},
      reset() {},
    })
  },
}

function ToggleOfTheTheme() {
  const [colorMode, setColorMode] = useState<ThemeMode>('light')

  return (
    <ThemeToggle
      colorMode={colorMode}
      label="Theme"
      spread="circle"
      onColorModeChange={setColorMode}
    />
  )
}

async function spreadsFromItsButton() {
  const toggle = screen.getByLabelText('Theme')
  const place = toggle.getBoundingClientRect()

  fireEvent.click(toggle)

  await waitFor(function growsAroundTheButton() {
    const circle = document.querySelector('[aria-hidden="true"] svg path')

    if (circle == null) {
      throw new Error('No color spreads over the page')
    }

    const color = circle.getBoundingClientRect()
    const circleMiddle = color.top + color.height / 2
    const buttonMiddle = place.top + place.height / 2

    expect(color.height).toBeGreaterThan(0)
    expect(circleMiddle - buttonMiddle).toBeCloseTo(STATUS_BAR, 0)
  })
}

export const ThemeSpreadsFromItsButton: Story = {
  render: ToggleOfTheTheme,
  play: spreadsFromItsButton,
  beforeEach() {
    const putBrowserBack = rememberBrowser()

    // Without them the kit draws the color itself, as on a phone.
    removeViewTransitions()

    return putBrowserBack
  },
}

const SOURCES = [
  {
    id: 'cup',
    site: 'Nightdesk',
    title: 'The six-hour cup',
    quote: 'They slept 41 minutes less.',
    date: '14 March 2027',
  },
]

function SourceInSentence() {
  return (
    <View style={looks.lowSentence}>
      <Text>
        Coffee costs sleep. <SourcePeek label="1" sources={SOURCES} />
      </Text>
    </View>
  )
}

async function opensBesideThePress() {
  const chip = screen.getByRole('button', { name: 'Source 1' })
  const chipPlace = chip.getBoundingClientRect()

  // Android gives nothing back for a number inside a sentence.
  Object.assign(chip, {
    measureInWindow(answer: (...place: number[]) => void) {
      answer(0, 0, 0, 0)
    },
  })

  fireEvent.click(chip, {
    clientX: chipPlace.left + chipPlace.width / 2,
    clientY: chipPlace.top + chipPlace.height / 2,
  })

  const title = await screen.findByText('The six-hour cup')

  await waitFor(function standsBelowTheNumber() {
    const card = title.closest('[role="dialog"]') ?? title
    const cardTop = card.getBoundingClientRect().top

    // Free of the number, whether the page starts above or below the clock.
    expect(cardTop).toBeGreaterThan(chipPlace.bottom + STATUS_BAR)
    expect(cardTop).toBeLessThan(chipPlace.bottom + STATUS_BAR + 80)
  })
}

export const SourceCardOpensBesideItsNumber: Story = {
  render: SourceInSentence,
  play: opensBesideThePress,
}

function SourceAtTheVeryEnd() {
  const { height } = useWindowDimensions()

  return (
    <View style={[looks.wholePage, { height }]}>
      <SourcePeek label="1" sources={SOURCES} />
    </View>
  )
}

async function staysOpen() {
  fireEvent.click(screen.getByRole('button', { name: 'Source 1' }))

  expect(await screen.findByText('The six-hour cup')).toBeInTheDocument()

  await waitFor(function isStillOpen() {
    expect(
      screen.getAllByRole('button', { name: 'Source 1', expanded: true }),
    ).not.toHaveLength(0)
  })
}

export const LowSourceStaysOpen: Story = {
  render: SourceAtTheVeryEnd,
  play: staysOpen,
}

const TABLE_WORDS = {
  name: 'Name',
  role: 'Role',
  longName: 'Leah Okonkwo from the north loft',
  editor: 'Editor',
}

function TableWithALongName() {
  return (
    <View style={looks.narrowTable}>
      <Table entrance="none">
        <TableHeader>
          <TableRow>
            <TableHead>{TABLE_WORDS.name}</TableHead>
            <TableHead>{TABLE_WORDS.role}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell>{TABLE_WORDS.longName}</TableCell>
            <TableCell>{TABLE_WORDS.editor}</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </View>
  )
}

async function columnsStartTogether() {
  const heading = screen.getByText(TABLE_WORDS.role).getBoundingClientRect()
  const cell = screen.getByText(TABLE_WORDS.editor).getBoundingClientRect()

  expect(cell.left).toBeCloseTo(heading.left, 0)

  // A browser lines them up anyway. Android only does with one starting width.
  expect(findColumn(TABLE_WORDS.editor)).toHaveStyle({ flexBasis: 'auto' })
}

function findColumn(words: string) {
  return screen.getByText(words).parentElement
}

export const TableColumnsStandUnderEachOther: Story = {
  render: TableWithALongName,
  play: columnsStartTogether,
}

async function columnsKeepTheirRule() {
  expect(findColumn(TABLE_WORDS.editor)).toHaveStyle({
    flexBasis: '0px',
    flexShrink: 1,
    minWidth: '72px',
  })
}

export const TableStaysAsItWasElsewhere: Story = {
  render: TableWithALongName,
  play: columnsKeepTheirRule,
  beforeEach() {
    Platform.OS = 'ios'
  },
}

function ButtonsInAColumn() {
  return (
    <ButtonGroup orientation="vertical">
      <ButtonGroupText>{TABLE_WORDS.longName}</ButtonGroupText>
      <ButtonGroupText>{TABLE_WORDS.editor}</ButtonGroupText>
    </ButtonGroup>
  )
}

// A browser never stretches a part, Android does, so the wish itself is checked.
async function partsDontWantToGrow() {
  const part = screen.getByText(TABLE_WORDS.longName).parentElement

  expect(part).toHaveStyle({ flexGrow: 0 })
}

export const ButtonsInAColumnStayLow: Story = {
  render: ButtonsInAColumn,
  play: partsDontWantToGrow,
}

async function leavesTheSidesToAndroid() {
  const words = await screen.findByTestId('words')

  expect(words.getBoundingClientRect().top).toBe(0)
}

// On its side, Android keeps the whole modal beside the bars. Room for them
// would come twice.
export const PhoneOnItsSideKeepsNoSecondRoom: Story = {
  render: SheetAtSide,
  play: leavesTheSidesToAndroid,
  beforeEach() {
    const windowSize = Dimensions.get('window')
    const screenSize = {
      ...windowSize,
      width: windowSize.width + BUTTON_BAR,
      height: windowSize.height + STATUS_BAR,
    }

    spyOn(Dimensions, 'get').mockImplementation(function readSize(place) {
      if (place == 'screen') {
        return screenSize
      }

      return windowSize
    })
  },
}
