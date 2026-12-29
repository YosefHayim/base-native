import type { Meta, StoryObj } from '@storybook/react-native'
import { View } from 'react-native'
import {
  expect,
  fireEvent,
  fn,
  userEvent,
  waitFor,
  within,
} from 'storybook/test'
import { CheckEmailScreen } from 'touchmade/check-email-screen'
import { DirectionProvider } from 'touchmade/direction'
import { ScreenFrame } from 'touchmade/screen-frame'

import checkEmailCopy from '@/copy/check-email-screen.json'
import {
  listMomentsOfScreens,
  type ScreenMomentCase,
} from '@/stories/steps/moments-of-screens'
import { wait } from '@/stories/steps/wait'

const meta = {
  title: 'Moments of the screens',
  component: AllMoments,
  args: { width: 390, height: 844, direction: 'ltr' },
} satisfies Meta<typeof AllMoments>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

interface AllMomentsProps {
  width: number
  height: number
  direction: 'ltr' | 'rtl'
}

const insets = { top: 47, bottom: 34 }
const moments = listMomentsOfScreens(insets)
const LONG_WAIT = { timeout: 5000 }
const STANDING_PHONE = { width: 390, height: 844 }
const LYING_TABLET = { width: 1000, height: 700 }
const ROOM_UNDER_BUTTON = 16
// The message field stands under the first two. The others have no way on.
const WITHOUT_LAST_BUTTON = [
  'conversation-empty',
  'conversation-failed',
  'search-start',
  'search-offline',
  'settings-nothing-found',
  'check-email-bare',
  'identity-waiting',
]

function AllMoments({ width, height, direction }: AllMomentsProps) {
  return (
    <DirectionProvider direction={direction}>
      {moments.map(function showMoment({ name, screen }) {
        return (
          <View key={name} style={{ width, height }} testID={name}>
            {screen}
          </View>
        )
      })}
    </DirectionProvider>
  )
}

// What a person does before the moment comes.
async function reachMoment(phone: HTMLElement, moment: ScreenMomentCase) {
  const screen = within(phone)

  if (moment.typed != null) {
    const [field] = [
      ...screen.queryAllByRole('searchbox'),
      ...phone.querySelectorAll('input, textarea'),
    ]

    if (field == null) {
      throw new Error(`${moment.name} has no field`)
    }

    await userEvent.type(field, moment.typed)
  }

  if (moment.pressed != null) {
    const button = screen.getByRole('button', { name: moment.pressed })

    await userEvent.click(button)
  }

  if (moment.held != null) {
    fireEvent.mouseDown(screen.getByRole('button', { name: moment.held }))
  }
}

function findScrollRoom(words: HTMLElement): HTMLElement {
  let part = words.parentElement

  while (part != null) {
    if (getComputedStyle(part).overflowY == 'auto') {
      return part
    }

    part = part.parentElement
  }

  throw new Error('The moment stands in no room that scrolls')
}

function isFreeRoom(part: Element | null) {
  return part != null && part.innerHTML == ''
}

function hasFreeRoomAround(part: HTMLElement) {
  return (
    isFreeRoom(part.previousElementSibling) &&
    isFreeRoom(part.nextElementSibling)
  )
}

interface MeasuredMoment {
  words: HTMLElement
  phone: HTMLElement
}

// The group, and the free room around it: from the header or the search field
// down to the buttons.
function measureMoment({ words, phone }: MeasuredMoment) {
  const scrollRoom = findScrollRoom(words)
  let group = words

  // The group is the part that has free room above and below it.
  while (hasFreeRoomAround(group) == false) {
    const { parentElement } = group

    if (parentElement == null || parentElement == scrollRoom) {
      throw new Error('Nothing keeps the group in the middle')
    }

    group = parentElement
  }

  const roomAbove = group.previousElementSibling ?? group
  const roomBelow = group.nextElementSibling ?? group
  // The letters themselves, because their box may be wider. The last line,
  // because an unseen space hangs at the end of the others.
  const letters = document.createRange()

  letters.selectNodeContents(words)

  const lastLine = [...letters.getClientRects()].at(-1)

  if (lastLine == null) {
    throw new Error('The title has no letters')
  }

  return {
    group: group.getBoundingClientRect(),
    roomTop: roomAbove.getBoundingClientRect().top,
    roomBottom: roomBelow.getBoundingClientRect().bottom,
    words: lastLine,
    phone: phone.getBoundingClientRect(),
    scrollRoom,
  }
}

async function findWords(phone: HTMLElement, { title }: ScreenMomentCase) {
  return waitFor(function findTitle() {
    const headings = within(phone).getAllByRole('heading')
    const words = headings.find(function saysIt(heading) {
      return heading.textContent?.includes(title)
    })

    if (words == null) {
      throw new Error(`“${title}” isn't there yet`)
    }

    return words
  }, LONG_WAIT)
}

async function standInTheMiddle({ canvas, args }: PlayStep) {
  for (const moment of moments) {
    const phone = canvas.getByTestId(moment.name)

    await reachMoment(phone, moment)

    const words = await findWords(phone, moment)
    const measured = measureMoment({ words, phone })
    const { group, roomTop, roomBottom } = measured
    const roomHeight = roomBottom - roomTop
    const isTallerThanRoom = group.height >= roomHeight - 1

    // Left and right stay equal in both directions.
    const middleAcross = measured.words.left + measured.words.width / 2
    const phoneMiddleAcross = measured.phone.left + args.width / 2

    expect(
      Math.abs(middleAcross - phoneMiddleAcross),
      `${moment.name} across`,
    ).toBeLessThan(1)

    if (isTallerThanRoom) {
      expect(group.top - roomTop, `${moment.name} at the top`).toBeLessThan(1)
      continue
    }

    const roomMiddle = roomTop + roomHeight / 2
    const groupMiddle = group.top + group.height / 2
    const shareAboveMiddle = (roomMiddle - groupMiddle) / roomHeight

    expect(shareAboveMiddle, `${moment.name} height`).toBeGreaterThan(0)
    expect(shareAboveMiddle, `${moment.name} height`).toBeLessThan(0.065)

    // It uses the whole room that is free, not a small part at the top.
    const { bottom } = measured.scrollRoom.getBoundingClientRect()

    expect(bottom - roomBottom, `${moment.name} room`).toBeLessThan(130)
  }
}

function findLastButton(phone: HTMLElement) {
  return within(phone).queryAllByRole('button').at(-1)
}

// Every button ends as far above the edge of the phone as on every other screen.
async function endAtTheBottom({ canvas }: PlayStep) {
  const wrongRooms: string[] = []

  for (const moment of moments) {
    const phone = canvas.getByTestId(moment.name)

    await reachMoment(phone, moment)
    await findWords(phone, moment)

    const button = findLastButton(phone)

    if (button != null && WITHOUT_LAST_BUTTON.includes(moment.name) == false) {
      const phoneBottom = phone.getBoundingClientRect().bottom
      const buttonBottom = button.getBoundingClientRect().bottom

      const roomUnderButton = Math.round(phoneBottom - buttonBottom)

      if (roomUnderButton != insets.bottom + ROOM_UNDER_BUTTON) {
        wrongRooms.push(`${moment.name}: ${roomUnderButton}`)
      }
    }
  }

  expect(wrongRooms, wrongRooms.join(', ')).toHaveLength(0)
}

// A real finger only meets what lies on top.
function pressWhatLiesOnTop(button: HTMLElement) {
  const { left, top, width, height } = button.getBoundingClientRect()
  const onTop = document.elementFromPoint(left + width / 2, top + height / 2)
  const noticePress = fn()

  button.addEventListener('click', noticePress, { once: true })

  if (onTop != null) {
    fireEvent.click(onTop)
  }

  return noticePress
}

// The phone is lower than what stands in it. People can read the first word, and
// scroll to the last button and press it.
async function cutNothingOff({ canvas }: PlayStep) {
  for (const moment of moments) {
    const phone = canvas.getByTestId(moment.name)

    await reachMoment(phone, moment)

    const words = await findWords(phone, moment)
    const { scrollRoom } = measureMoment({ words, phone })

    scrollRoom.scrollTop = 0

    const atTheTop = measureMoment({ words, phone })
    const visibleRoom = scrollRoom.getBoundingClientRect()

    expect(atTheTop.group.top, `${moment.name} top`).toBeGreaterThanOrEqual(
      visibleRoom.top,
    )

    scrollRoom.scrollTop = scrollRoom.scrollHeight

    const atTheEnd = measureMoment({ words, phone })

    expect(atTheEnd.group.bottom, `${moment.name} end`).toBeLessThanOrEqual(
      visibleRoom.bottom,
    )

    const button = findLastButton(phone)

    if (button != null) {
      phone.scrollIntoView()

      const noticePress = pressWhatLiesOnTop(button)

      expect(noticePress, `${moment.name} button`).toHaveBeenCalledOnce()
      // The browser tells about scrolling later, and that ends a press that is
      // held down in the next phone.
      await waitForTheFirstLayout()
    }
  }
}

const TITLES_ON_TWO_LINES = [
  'account-deleted',
  'checkout-failed',
  'problem-not-found',
]

function readLineWidths(words: HTMLElement) {
  const wholeText = document.createRange()

  wholeText.selectNodeContents(words)

  // A browser may measure one line in several pieces.
  const widthOfLine = new Map<number, number>()

  for (const { top, width } of wholeText.getClientRects()) {
    const widthBefore = widthOfLine.get(top) ?? 0

    widthOfLine.set(top, widthBefore + width)
  }

  return [...widthOfLine.values()]
}

// One short word alone on the second line looks like a mistake.
async function leaveNoWordAlone({ canvas }: PlayStep) {
  for (const moment of moments) {
    if (TITLES_ON_TWO_LINES.includes(moment.name)) {
      const phone = canvas.getByTestId(moment.name)

      await reachMoment(phone, moment)

      const lineWidths = readLineWidths(await findWords(phone, moment))
      const shareOfWidestLine =
        Math.min(...lineWidths) / Math.max(...lineWidths)

      expect(lineWidths, moment.name).toHaveLength(2)
      expect(shareOfWidestLine, moment.name).toBeGreaterThan(0.6)
    }
  }
}

// Somebody asks for a second email, turns the phone, and turns it back.
async function findTheMiddleAgain({ canvas }: PlayStep) {
  const phone = canvas.getByTestId('turning-phone')
  const moment = {
    name: 'check-email',
    title: 'Check your email',
    screen: null,
  }
  const words = await findWords(phone, moment)

  function readShareAbove() {
    const { group, roomTop, roomBottom } = measureMoment({ words, phone })
    const freeAbove = group.top - roomTop
    const freeRoom = roomBottom - roomTop - group.height

    return freeAbove / freeRoom
  }

  await waitForTheFirstLayout()
  await userEvent.click(
    within(phone).getByRole('button', { name: 'Send it again' }),
  )
  await within(phone).findByText('Use the newer one')
  // The second email grew downwards, so there is more room above.
  expect(readShareAbove()).toBeGreaterThan(0.45)

  for (const { width, height } of [LYING_TABLET, STANDING_PHONE]) {
    phone.style.width = `${width}px`
    phone.style.height = `${height}px`

    await waitFor(function standsInTheMiddleAgain() {
      return expect(readShareAbove()).toBeCloseTo(0.435, 1)
    })
    expect(readShareAbove(), `${width} wide`).toBeLessThan(0.45)
  }
}

async function waitForTheFirstLayout() {
  await wait(100)
}

export const TurningThePhone: Story = {
  render: function showCheckEmail() {
    return (
      <View style={STANDING_PHONE} testID="turning-phone">
        <CheckEmailScreen
          email="noa.levi@example.com"
          insets={insets}
          mail={checkEmailCopy.mail}
          resendSeconds={0}
          onOpenMail={fn()}
          onResend={fn()}
        />
      </View>
    )
  },
  play: findTheMiddleAgain,
}

async function startAtTheTop({ canvas }: PlayStep) {
  const title = canvas.getByRole('heading', { name: 'Your name' })

  expect(title.getBoundingClientRect().top).toBeLessThan(100)
}

export const FormsStartAtTheTop: Story = {
  render: function showForm({ width, height }) {
    return (
      <View style={{ width, height }}>
        <ScreenFrame title="Your name" />
      </View>
    )
  },
  play: startAtTheTop,
}

export const OnAPhone: Story = { play: standInTheMiddle }

export const TitlesOnTwoLines: Story = {
  args: { width: 320, height: 640 },
  play: leaveNoWordAlone,
}

// The room that is left on this phone while its keyboard is open.
export const OverAKeyboard: Story = {
  args: { width: 390, height: 508 },
  play: standInTheMiddle,
}

export const OnASmallPhone: Story = {
  args: { width: 320, height: 640 },
  play: standInTheMiddle,
}

export const RightToLeft: Story = {
  args: { direction: 'rtl' },
  play: standInTheMiddle,
}

export const ButtonsAtTheBottom: Story = { play: endAtTheBottom }

export const HardlyAnyRoom: Story = {
  args: { width: 320, height: 330 + insets.top + insets.bottom },
  play: cutNothingOff,
}
