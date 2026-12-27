import type { Meta, StoryObj } from '@storybook/react-native'
import { Avatar, AvatarFallback, AvatarImage } from 'base-native/avatar'
import { Animated, View } from 'react-native'
import { expect, spyOn, waitFor } from 'storybook/test'

import copy from '@/copy/avatar.json'
import { AvatarPreview } from '@/pages/avatar-preview'
import { AvatarShowcase } from '@/pages/avatar-showcase'

const meta = {
  title: 'Avatar',
  component: AvatarPreview,
} satisfies Meta<typeof AvatarPreview>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const PICTURE_THAT_LOADS =
  'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'

function showShowcase() {
  return <AvatarShowcase />
}

function showPhotos() {
  return (
    <View>
      <Avatar entrance="none" name="Photo that loads">
        <AvatarImage src={PICTURE_THAT_LOADS} />
      </Avatar>
      <Avatar entrance="none" name="Photo that fails">
        <AvatarImage src={copy.brokenImageAddress} />
      </Avatar>
    </View>
  )
}

function showLetters() {
  return (
    <Avatar entrance="none">
      <AvatarFallback>{copy.fallbackLetters}</AvatarFallback>
    </Avatar>
  )
}

// The same person three times, so only the setting and the size differ.
function showBlinking() {
  return (
    <View>
      <Avatar entrance="none" name="Maya Levin" size="lg" />
      <Avatar blinks={false} entrance="none" name="Maya Levin" size="lg" />
      <Avatar entrance="none" name="Maya Levin" size="sm" />
    </View>
  )
}

function watchBlinks() {
  spyOn(Animated, 'sequence')
}

// The test browser skips every movement, so this counts who gets one. Each
// person who blinks has one closing and opening movement of their own.
async function giveOneBlink({ canvas }: PlayStep) {
  const people = canvas.getAllByRole('img', { name: 'Maya Levin' })

  await expect(people).toHaveLength(3)
  await expect(Animated.sequence).toHaveBeenCalledTimes(1)
}

async function keepOneDrawingPerPerson({ canvas, userEvent }: PlayStep) {
  const [profile, smallOne] = canvas.getAllByRole('img', { name: 'Maya Levin' })
  const profileDrawing = profile?.querySelector('svg')
  const smallDrawing = smallOne?.querySelector('svg')
  const otherDrawing = canvas
    .getByRole('img', { name: 'Omar Haddad' })
    .querySelector('svg')

  await expect(profileDrawing?.innerHTML).toBe(smallDrawing?.innerHTML)
  await expect(profileDrawing?.innerHTML).not.toBe(otherDrawing?.innerHTML)

  await userEvent.click(canvas.getByText(copy.showcaseWorlds))

  const [profileNow] = canvas.getAllByRole('img', { name: 'Maya Levin' })
  const drawingNow = profileNow?.querySelector('svg')

  await expect(drawingNow?.innerHTML).not.toBe(smallDrawing?.innerHTML)
}

async function fallBackToDrawing({ canvas }: PlayStep) {
  const failed = canvas.getByRole('img', { name: 'Photo that fails' })
  const loaded = canvas.getByRole('img', { name: 'Photo that loads' })

  await waitFor(async function photoIsGone() {
    await expect(failed.querySelector('img')).toBeNull()
  })
  await expect(failed.querySelector('svg')).toBeVisible()
  await expect(loaded.querySelector('img')).not.toBeNull()
}

async function keepLetters({ canvas, canvasElement }: PlayStep) {
  await expect(canvas.getByText(copy.fallbackLetters)).toBeVisible()
  await expect(canvasElement.querySelector('svg')).toBeNull()
}

export const Everything: Story = {}

export const EveryPersonKeepsTheirDrawing: Story = {
  render: showShowcase,
  play: keepOneDrawingPerPerson,
}

export const OnlyLargePeopleWhoMayBlinkDo: Story = {
  beforeEach: watchBlinks,
  render: showBlinking,
  play: giveOneBlink,
}

export const DrawingShowsWhenPhotoFails: Story = {
  render: showPhotos,
  play: fallBackToDrawing,
}

export const LettersStayWhereWritten: Story = {
  render: showLetters,
  play: keepLetters,
}

function showPresence() {
  return (
    <View>
      <Avatar entrance="none" name="Maya Levin" presence="away" />
      <Avatar entrance="none" presence="busy" presenceLabel="In a meeting">
        <AvatarFallback>{copy.fallbackLetters}</AvatarFallback>
      </Avatar>
    </View>
  )
}

async function hearPresence({ canvas }: PlayStep) {
  await expect(
    canvas.getByRole('img', { name: 'Maya Levin, Away' }),
  ).toBeVisible()
  await expect(canvas.getByRole('img', { name: 'In a meeting' })).toBeVisible()
}

export const PresenceIsSaidOnce: Story = {
  render: showPresence,
  play: hearPresence,
}
