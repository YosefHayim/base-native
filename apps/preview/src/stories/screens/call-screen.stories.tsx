import type { Meta, StoryObj } from '@storybook/react-native'
import { type ComponentProps, useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { expect, fn, waitFor } from 'storybook/test'
import { CallScreen } from 'touchmade/call-screen'
import { DirectionProvider } from 'touchmade/direction'

import copy from '@/copy/call-screen.json'
import {
  NoaInHerStudio,
  YouAtHome,
} from '@/docs/example-apps/call-pictures-example'

import {
  leavesAfterBackPress,
  pretendToBeAndroid,
} from '@/stories/steps/android-back-button'

const meta = {
  title: 'Call screen',
  component: CallScreen,
  args: {
    person: { name: copy.person },
    onEnd: fn(),
    onMutedChange: fn(),
    onVideoChange: fn(),
    onSmallChange: fn(),
  },
  decorators: [
    function inARoom(ShowStory) {
      return (
        <View style={styles.room}>
          <ShowStory />
        </View>
      )
    },
  ],
} satisfies Meta<typeof CallScreen>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

type CallScreenProps = ComponentProps<typeof CallScreen>

// An app that really turns the microphone and the camera off.
function CallInAnApp(props: CallScreenProps) {
  const [isMuted, setIsMuted] = useState(false)
  const [isFilming, setIsFilming] = useState(true)

  return (
    <CallScreen
      {...props}
      muted={isMuted}
      video={isFilming}
      onMutedChange={setIsMuted}
      onVideoChange={setIsFilming}
    />
  )
}

interface ChangingCallProps extends CallScreenProps {
  later: Partial<CallScreenProps>
}

// The app gives the screen something new while it is open.
function ChangingCall({ later, ...first }: ChangingCallProps) {
  const [isLater, setIsLater] = useState(false)

  return (
    <>
      <CallScreen {...first} {...(isLater && later)} />
      <Pressable
        role="button"
        onPress={function goOn() {
          setIsLater(true)
        }}
      >
        <Text>Later</Text>
      </Pressable>
    </>
  )
}

function showCallInAnApp(args: CallScreenProps) {
  return <CallInAnApp {...args} />
}

async function unmuteWhileTalking({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Mute' }))
  await userEvent.click(await canvas.findByRole('button', { name: 'Unmute' }))
  await expect(canvas.queryByRole('button', { name: 'Unmute' })).toBeNull()
  await expect(canvas.getByRole('button', { name: 'Mute' })).toBeVisible()
}

async function turnOffVideo({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Turn off video' }))
  await expect(
    canvas.queryByRole('button', { name: 'Turn off video' }),
  ).toBeNull()
  await expect(canvas.getByRole('button', { name: 'Video' })).toHaveAttribute(
    'aria-pressed',
    'false',
  )
}

async function keepAskingTheApp({ canvas, userEvent, args }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Mute' }))
  await userEvent.click(canvas.getByRole('button', { name: 'Speaker' }))
  await userEvent.click(canvas.getByRole('button', { name: 'Turn off video' }))

  await expect(args.onMutedChange).toHaveBeenCalledExactlyOnceWith(true)
  await expect(args.onSpeakerChange).toHaveBeenCalledExactlyOnceWith(true)
  await expect(args.onVideoChange).toHaveBeenCalledExactlyOnceWith(false)

  await expect(canvas.queryByRole('button', { name: 'Muted' })).toBeNull()
  await expect(canvas.getByRole('button', { name: 'Speaker' })).toHaveAttribute(
    'aria-pressed',
    'false',
  )
  await expect(canvas.getByRole('button', { name: 'Video' })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
}

async function findOnlyWhatWorks({ canvas }: PlayStep) {
  await expect(canvas.getByRole('button', { name: 'End' })).toBeVisible()
  await expect(canvas.queryByRole('button', { name: 'Mute' })).toBeNull()
  await expect(canvas.queryByRole('button', { name: 'Speaker' })).toBeNull()
  await expect(canvas.queryByRole('button', { name: 'Video' })).toBeNull()
  await expect(
    canvas.queryByRole('button', { name: 'Turn off video' }),
  ).toBeNull()
}

async function seeThatItFilms({ canvas, userEvent }: PlayStep) {
  const camera = canvas.getByRole('button', { name: 'Video' })

  await expect(camera).toHaveAttribute('aria-pressed', 'false')
  await userEvent.click(canvas.getByRole('button', { name: 'Later' }))
  await expect(camera).toHaveAttribute('aria-pressed', 'true')
}

const HOUR = 3_600_000
const TALK_START = Date.now()

async function endAfterSleep({ canvas, userEvent }: PlayStep) {
  const readClock = Date.now

  // Not a spy: Storybook reads the clock for every call of a spy.
  Date.now = function sleepLong() {
    return readClock() + HOUR
  }

  try {
    await userEvent.click(canvas.getByRole('button', { name: 'Later' }))
    await expect(
      await canvas.findByText('You talked for 1:0', { exact: false }),
    ).toBeVisible()
  } finally {
    Date.now = readClock
  }
}

async function readTheRealEnd({ canvas }: PlayStep) {
  await expect(canvas.getByText('You talked for 12:04')).toBeVisible()
}

async function claimNoTime({ canvas }: PlayStep) {
  await expect(canvas.getByText('Noa Levi')).toBeVisible()
  await expect(canvas.queryByRole('button', { name: 'End' })).toBeNull()
  await expect(
    canvas.queryByText('You talked for', { exact: false }),
  ).toBeNull()
}

async function makeSmallAndLarge({ canvas, userEvent, args }: PlayStep) {
  await userEvent.click(
    canvas.getByRole('button', { name: 'Make the call small' }),
  )
  await expect(args.onSmallChange).toHaveBeenLastCalledWith(true)
  await waitFor(function isTakenAway() {
    return expect(canvas.queryByRole('button', { name: 'End' })).toBeNull()
  })

  const smallCall = await canvas.findByRole('button', {
    name: 'Back to the call with Noa Levi',
  })
  const placeBefore = smallCall.getBoundingClientRect()

  smallCall.focus()
  await userEvent.keyboard('{ArrowDown}')
  await waitFor(function hasMovedDown() {
    const place = smallCall.getBoundingClientRect()

    return expect(place.top).toBeGreaterThan(placeBefore.top + 200)
  })

  await userEvent.click(smallCall)
  await expect(args.onSmallChange).toHaveBeenLastCalledWith(false)
  await expect(canvas.getByRole('button', { name: 'End' })).toBeInTheDocument()
}

async function goOnTalkingInSmall({ args }: PlayStep) {
  await expect(leavesAfterBackPress()).toBe(false)

  await waitFor(function becameSmall() {
    return expect(args.onSmallChange).toHaveBeenCalledExactlyOnceWith(true)
  })
  await expect(args.onEnd).not.toHaveBeenCalled()

  // The button then belongs to the app below the small call.
  await waitFor(function leavesTheButton() {
    expect(leavesAfterBackPress()).toBe(true)
  })
}

async function endCall({ canvas, userEvent, args }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'End' }))
  await expect(args.onEnd).toHaveBeenCalledOnce()
}

const videos = {
  yourVideo: <YouAtHome />,
  theirVideo: <NoaInHerStudio />,
}

export const TalkingWhileMuted: Story = {
  args: { yourLevel: 0.7 },
  render: showCallInAnApp,
  play: unmuteWhileTalking,
}

export const WeakConnection: Story = {
  args: { ...videos, connection: 'weak' },
  render: showCallInAnApp,
  play: turnOffVideo,
}

// The app is asked, but the microphone and the camera stay on.
export const AppDoesNothing: Story = {
  args: { ...videos, connection: 'weak', onSpeakerChange: fn() },
  play: keepAskingTheApp,
}

export const WithoutCallbacks: Story = {
  args: { ...videos, connection: 'weak' },
  render: function showWithoutCallbacks(args) {
    return (
      <CallScreen
        {...args}
        onMutedChange={undefined}
        onVideoChange={undefined}
      />
    )
  },
  play: findOnlyWhatWorks,
}

export const CameraComesLater: Story = {
  render: function showChangingCall(args) {
    return <ChangingCall {...args} later={videos} />
  },
  play: seeThatItFilms,
}

export const EndingAfterSleep: Story = {
  args: { startedAt: TALK_START },
  render: function showChangingCall(args) {
    return <ChangingCall {...args} later={{ status: 'ended' }} />
  },
  play: endAfterSleep,
}

export const EndedAtKnownTime: Story = {
  args: {
    status: 'ended',
    startedAt: TALK_START,
    endedAt: TALK_START + 724_000,
  },
  play: readTheRealEnd,
}

export const EndedAtUnknownTime: Story = {
  args: { status: 'ended', startedAt: TALK_START },
  play: claimNoTime,
}

export const MakingItSmall: Story = {
  args: videos,
  play: makeSmallAndLarge,
}

export const BackButton: Story = {
  args: videos,
  beforeEach: pretendToBeAndroid,
  play: goOnTalkingInSmall,
}

export const Ending: Story = {
  play: endCall,
}

export const Calling: Story = {
  args: { status: 'calling' },
}

async function openThePerson({ canvas, userEvent, args }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: copy.person }))
  await expect(args.onOpenPerson).toHaveBeenCalledOnce()
}

export const NameLeadsToThem: Story = {
  args: { onOpenPerson: fn() },
  play: openThePerson,
}

export const RightToLeft: Story = {
  args: videos,
  render: function showRightToLeft(args) {
    return (
      <DirectionProvider direction="rtl">
        <CallScreen {...args} />
      </DirectionProvider>
    )
  },
}

const styles = StyleSheet.create({
  room: {
    width: 360,
    height: 720,
  },
})
