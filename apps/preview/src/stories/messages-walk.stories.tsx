import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { expect, fn, waitFor, within } from 'storybook/test'
import { DirectionProvider } from 'touchmade/direction'

import { BrowserDevice } from '@/devices/browser-device'
import { MessagesWalk } from '@/walks/messages-walk'

const meta = {
  title: 'Walk through messages and calls',
  component: MessagesWalk,
  args: {
    startsAt: 'inbox',
    insets: { top: 0, bottom: 0 },
    movesLike: 'iphone',
    onAwayChange: fn(),
    onLightSignsChange: fn(),
  },
  decorators: [
    function inAPhone(ShowStory) {
      return (
        <View style={looks.phone} testID="phone">
          <ShowStory />
        </View>
      )
    },
  ],
} satisfies Meta<typeof MessagesWalk>

export default meta

type Story = StoryObj<typeof meta>
type PlayStep = Parameters<NonNullable<Story['play']>>[0]

// A call is answered and a message is written back after a few seconds.
const LONG_WAIT = { timeout: 8000 }

function isInFront(element: HTMLElement) {
  return element.closest('[inert]') == null
}

async function findInFront(
  { canvas }: PlayStep,
  role: 'button' | 'group' | 'heading' | 'textbox',
  name: string | RegExp,
) {
  return waitFor(function findIt() {
    const found = canvas.getAllByRole(role, { name }).filter(isInFront).at(-1)

    if (found == null) {
      throw new Error(`Nothing in front is called ${name}.`)
    }

    return found
  }, LONG_WAIT)
}

async function press(step: PlayStep, name: string | RegExp) {
  const button = await findInFront(step, 'button', name)

  await step.userEvent.click(button)
}

async function seesScreen(step: PlayStep, title: string) {
  const screen = await findInFront(step, 'group', title)

  await waitFor(function screenHasFocus() {
    expect(screen).toHaveFocus()
  })

  return screen
}

async function walkToTheEnd(step: PlayStep) {
  const { canvas, args, userEvent } = step

  await press(step, /^Noa Levi, 2 unread/)
  await seesScreen(step, 'Noa Levi')
  await expect(args.onAwayChange).toHaveBeenLastCalledWith(true)

  await userEvent.type(
    await findInFront(step, 'textbox', 'Message'),
    'See you on Thursday{Enter}',
  )
  const answer = await canvas.findByRole(
    'button',
    { name: /Perfect. Ten o'clock/ },
    LONG_WAIT,
  )

  await waitFor(function answerHasComeIn() {
    expect(answer).toBeVisible()
  })

  await press(step, /^Noa Levi ?Online/)
  await expect(await findInFront(step, 'button', 'Video call')).toBeVisible()
  await expect(canvas.getByText('@noa.clay')).toBeVisible()

  await press(step, 'Video call')
  await press(step, 'Flip')
  await expect(args.onLightSignsChange).toHaveBeenLastCalledWith(true)
  await press(step, 'End')
  await expect(args.onLightSignsChange).toHaveBeenLastCalledWith(false)

  await press(step, 'Back')
  await expect(
    await findInFront(step, 'button', /Video call, 0:0/),
  ).toBeVisible()

  await press(step, 'Back')
  await expect(
    await findInFront(step, 'button', /^Noa Levi, .*Video call, 0:0/),
  ).toBeVisible()
}

export const FromTheInboxToACallAndBack: Story = { play: walkToTheEnd }

async function answerTheCall(step: PlayStep) {
  await press(step, 'Accept')
  await expect(await findInFront(step, 'button', 'End')).toBeVisible()
  await press(step, 'End')

  await expect(
    await findInFront(step, 'button', /Noa Levi, .*Voice call, 0:0/),
  ).toBeVisible()
  await expect(await findInFront(step, 'textbox', 'Message')).toBeVisible()
}

export const HangingUpLeadsToTheConversation: Story = {
  args: { startsAt: 'incoming-call' },
  play: answerTheCall,
}

async function replyToTheCall(step: PlayStep) {
  await press(step, 'Message')
  await press(step, "I'll call you in 10 minutes")
  await press(step, 'Close')

  await expect(
    await findInFront(step, 'button', /I'll call you in 10 minutes$/),
  ).toBeVisible()
}

export const ReplyToACallStandsInTheConversation: Story = {
  args: { startsAt: 'incoming-call' },
  play: replyToTheCall,
}

async function leaveAndComeBack(step: PlayStep) {
  const row = await findInFront(step, 'button', /^Omer Katz,/)

  await step.userEvent.click(row)
  await step.userEvent.type(
    await findInFront(step, 'textbox', 'Message'),
    'Half a thought',
  )
  await press(step, 'Back')

  await waitFor(function rowHasFocus() {
    expect(row).toHaveFocus()
  })

  await press(step, /^Omer Katz,.*Half a thought/)
  await expect(await findInFront(step, 'textbox', 'Message')).toHaveValue(
    'Half a thought',
  )
}

export const TypedWordsAndPlaceSurvive: Story = { play: leaveAndComeBack }

async function pressTwice(step: PlayStep) {
  const row = await findInFront(step, 'button', /^Daniel Roth, 1/)

  row.click()
  row.click()
  await seesScreen(step, 'Daniel Roth')
  await press(step, 'Back')

  await expect(await findInFront(step, 'heading', 'Messages')).toBeVisible()
}

export const PressingTwiceOpensOneScreen: Story = { play: pressTwice }

async function talkAndRead(step: PlayStep) {
  await press(step, /small/i)
  await press(step, 'Back')
  await press(step, /^Lena Brandt,/)

  await seesScreen(step, 'Lena Brandt')
  await expect(
    within(step.canvasElement).getByRole('button', {
      name: 'Back to the call with Noa Levi',
    }),
  ).toBeVisible()
}

export const SmallCallGoesOnOverTheApp: Story = {
  args: { startsAt: 'call' },
  play: talkAndRead,
}

async function pressBackOfTheBrowser(step: PlayStep) {
  await press(step, /^Lena Brandt,/)
  await seesScreen(step, 'Lena Brandt')
  await press(step, 'Back in the browser')

  await expect(await findInFront(step, 'heading', 'Messages')).toBeVisible()
  await expect(
    await findInFront(step, 'button', 'Back in the browser'),
  ).toBeDisabled()
}

function WalkInABrowser(args: PlayStep['args']) {
  const [way, setWay] = useState<{ goBack: (() => void) | null }>({
    goBack: null,
  })

  return (
    <BrowserDevice height={640} title="Inbox" width={900} onBack={way.goBack}>
      <MessagesWalk
        {...args}
        movesLike="web"
        onBackChange={function followWay(goBack) {
          setWay({ goBack })
        }}
      />
    </BrowserDevice>
  )
}

export const BackOfTheBrowserLeadsBack: Story = {
  render: WalkInABrowser,
  play: pressBackOfTheBrowser,
}

function showFromRightToLeft(args: PlayStep['args']) {
  return (
    <DirectionProvider direction="rtl" entrance="none" style={looks.fill}>
      <MessagesWalk {...args} />
    </DirectionProvider>
  )
}

async function pullBackFromTheRight(step: PlayStep) {
  await press(step, /^Noa Levi, 2 unread/)

  const chat = await seesScreen(step, 'Noa Levi')
  const phone = step.canvas.getByTestId('phone').getBoundingClientRect()
  const y = phone.top + phone.height / 2

  function readSpot(fromEdge: number) {
    const x = phone.right - fromEdge

    return { clientX: x, pageX: x, clientY: y, pageY: y }
  }

  await waitFor(function chatHasArrived() {
    const { left } = chat.getBoundingClientRect()

    expect(left).toBeCloseTo(phone.left, 1)
  })

  await step.userEvent.pointer([
    { keys: '[MouseLeft>]', target: chat, coords: readSpot(8) },
  ])
  await new Promise(function measurePhone(finish) {
    setTimeout(finish, 50)
  })
  await step.userEvent.pointer([
    { target: chat, coords: readSpot(30) },
    { target: chat, coords: readSpot(260) },
    { keys: '[/MouseLeft]', target: chat, coords: readSpot(260) },
  ])

  await expect(await findInFront(step, 'heading', 'Messages')).toBeVisible()
}

export const PullingFromTheEdgeGoesBack: Story = {
  render: showFromRightToLeft,
  play: pullBackFromTheRight,
}

const looks = StyleSheet.create({
  phone: {
    width: 390,
    height: 760,
  },
  fill: {
    height: 760,
  },
})
