import type { Meta, StoryObj } from '@storybook/react-native'
import { CallScreen } from 'base-native/call-screen'
import { DirectionProvider } from 'base-native/direction'
import { StyleSheet, View } from 'react-native'
import { expect, fn, waitFor } from 'storybook/test'

import copy from '@/copy/call-screen.json'
import { NoaInHerStudio, YouAtHome } from '@/docs/call-pictures-example'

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
        <View style={looks.room}>
          <ShowStory />
        </View>
      )
    },
  ],
} satisfies Meta<typeof CallScreen>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function unmuteWhileTalking({ canvas, userEvent, args }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Mute' }))
  await userEvent.click(await canvas.findByRole('button', { name: 'Unmute' }))
  await expect(args.onMutedChange).toHaveBeenLastCalledWith(false)
  await expect(canvas.queryByRole('button', { name: 'Unmute' })).toBeNull()
}

async function turnOffVideo({ canvas, userEvent, args }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Turn off video' }))
  await expect(args.onVideoChange).toHaveBeenCalledExactlyOnceWith(false)
  await expect(
    canvas.queryByRole('button', { name: 'Turn off video' }),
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
  play: unmuteWhileTalking,
}

export const WeakConnection: Story = {
  args: { ...videos, connection: 'weak' },
  play: turnOffVideo,
}

export const MakingItSmall: Story = {
  args: videos,
  play: makeSmallAndLarge,
}

export const Ending: Story = {
  play: endCall,
}

export const Calling: Story = {
  args: { status: 'calling' },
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

const looks = StyleSheet.create({
  room: {
    width: 360,
    height: 720,
  },
})
