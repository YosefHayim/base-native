import type { Meta, StoryObj } from '@storybook/react-native'
import { StyleSheet, View } from 'react-native'
import { expect, fn } from 'storybook/test'
import { ProfileScreen } from 'touchmade/profile-screen'

import copy from '@/copy/profile-screen.json'
import { ProfileExample } from '@/docs/example-apps/profile-example'

const meta = {
  title: 'Profile screen',
  component: ProfileExample,
  args: {
    onBack: fn(),
    onEdit: fn(),
    onShare: fn(),
  },
} satisfies Meta<typeof ProfileExample>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function useTheBar({ canvas, userEvent, args }: PlayStep) {
  await expect(
    canvas.getByRole('heading', { name: copy.person.name }),
  ).toBeVisible()

  await userEvent.click(canvas.getByRole('button', { name: 'Edit' }))
  await expect(args.onEdit).toHaveBeenCalledOnce()

  await userEvent.click(canvas.getByRole('button', { name: 'Share profile' }))
  await expect(args.onShare).toHaveBeenCalledOnce()

  await userEvent.click(canvas.getByRole('button', { name: 'Back' }))
  await expect(args.onBack).toHaveBeenCalledOnce()
}

async function addTheFirstWords({ canvas, userEvent, args }: PlayStep) {
  await userEvent.click(
    canvas.getByRole('button', { name: 'Add a few words about you' }),
  )
  await expect(args.onEdit).toHaveBeenCalledOnce()
}

async function lookAtSomeoneElse({ canvas }: PlayStep) {
  await expect(canvas.queryByRole('button')).toBeNull()
  await expect(canvas.queryByText('Add a few words about you')).toBeNull()
}

async function lookAtTheLargePhoto({ canvas }: PlayStep) {
  const photo = canvas.getByTestId('large-photo')
  const roundPlace = photo.parentElement

  if (roundPlace == null) {
    throw new Error('The photo stands in no round place.')
  }

  const photoBox = photo.getBoundingClientRect()
  const placeBox = roundPlace.getBoundingClientRect()
  const photoMiddle = photoBox.left + photoBox.width / 2
  const placeMiddle = placeBox.left + placeBox.width / 2

  await expect(photoBox.width).toBe(300)
  await expect([placeBox.width, placeBox.height]).toEqual([80, 80])
  await expect(photoMiddle).toBeCloseTo(placeMiddle)
  await expect(roundPlace).toHaveStyle({ overflow: 'hidden' })
}

export const LargePhoto: Story = {
  render: function showLargePhoto() {
    return (
      <ProfileScreen
        person={copy.newPerson}
        picture={<View style={styles.largePhoto} testID="large-photo" />}
      />
    )
  },
  play: lookAtTheLargePhoto,
}

const styles = StyleSheet.create({
  largePhoto: {
    width: 300,
    height: 200,
  },
})

export const OwnProfile: Story = {
  play: useTheBar,
}

export const NewProfile: Story = {
  render: function showNewProfile({ onEdit }) {
    return <ProfileScreen person={copy.newPerson} onEdit={onEdit} />
  },
  play: addTheFirstWords,
}

const openPicture = fn()

async function openThePhoto({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Open the photo' }))
  await expect(openPicture).toHaveBeenCalledOnce()
}

export const PhotoOpens: Story = {
  beforeEach: function forgetPresses() {
    openPicture.mockClear()
  },
  render: function showPhotoThatOpens() {
    return <ProfileScreen person={copy.newPerson} onOpenPicture={openPicture} />
  },
  play: openThePhoto,
}

export const SomeoneElse: Story = {
  render: function showSomeoneElse() {
    return <ProfileScreen person={copy.newPerson} />
  },
  play: lookAtSomeoneElse,
}
