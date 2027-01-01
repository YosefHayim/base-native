import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { Pressable, Text, View } from 'react-native'
import { expect, waitFor } from 'storybook/test'
import { Avatar, AvatarFallback, AvatarImage } from 'touchmade/avatar'

import copy from '@/copy/avatar.json'
import { AvatarExamples } from '@/examples/people/avatar-examples'
import { AvatarShowcase } from '@/examples/people/avatar-showcase'

const meta = {
  title: 'Avatar',
  component: AvatarExamples,
} satisfies Meta<typeof AvatarExamples>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const PICTURE_THAT_LOADS =
  'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'

const LONGEST_WAIT_FOR_A_BLINK = 8000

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

// A bundler gives a photo of the app's own files as a number or an object.
function showPhotoOfTheApp() {
  return (
    <Avatar entrance="none" name="Photo of the app">
      <AvatarImage src={{ uri: PICTURE_THAT_LOADS }} alt="Bundled photo" />
    </Avatar>
  )
}

async function showTheBundledPhoto({ canvas }: PlayStep) {
  await waitFor(async function findThePhoto() {
    const photo = canvas.getByRole('img', { name: 'Bundled photo' })
    await expect(photo).toHaveAttribute('src', PICTURE_THAT_LOADS)
  })
}

export const PhotoOfTheApp: Story = {
  render: showPhotoOfTheApp,
  play: showTheBundledPhoto,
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
      <Avatar name="Maya Levin" size="xl" />
      <Avatar blinks={false} name="Maya Levin" size="xl" />
      <Avatar name="Maya Levin" size="lg" />
    </View>
  )
}

// The closed eyes of a person who blinks are a second drawing on the first. It
// is only there when the first blink is near.
async function giveOneBlink({ canvas }: PlayStep) {
  const people = canvas.getAllByRole('img', { name: 'Maya Levin' })

  function countDrawings() {
    return people.map(function countOf(person) {
      return person.querySelectorAll('svg').length
    })
  }

  await expect(countDrawings()).toEqual([1, 1, 1])

  await waitFor(
    async function firstBlinkIsNear() {
      await expect(countDrawings()).toEqual([2, 1, 1])
    },
    { timeout: LONGEST_WAIT_FOR_A_BLINK },
  )
}

// Skin, hair and clothes: the same person has the same ones at every size.
function listColors(person: HTMLElement | undefined) {
  const colorStops = person?.querySelectorAll('svg:first-of-type stop') ?? []

  return Array.from(colorStops).map(function readColor(colorStop) {
    return colorStop.getAttribute('stop-color')
  })
}

async function keepOneDrawingPerPerson({ canvas, userEvent }: PlayStep) {
  const [profile, smallOne] = canvas.getAllByRole('img', { name: 'Maya Levin' })
  const otherPerson = canvas.getByRole('img', { name: 'Omar Haddad' })
  const profileColors = listColors(profile)

  await expect(profileColors.length).toBeGreaterThan(0)
  await expect(listColors(smallOne)).toEqual(profileColors)
  await expect(listColors(otherPerson)).not.toEqual(profileColors)

  await userEvent.click(canvas.getByText(copy.showcaseWorlds))

  const [profileNow] = canvas.getAllByRole('img', { name: 'Maya Levin' })

  await expect(listColors(profileNow)).not.toEqual(profileColors)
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

function NewPhotoAfterBrokenOne() {
  const [address, setAddress] = useState<string>(copy.brokenImageAddress)

  function uploadPhoto() {
    setAddress(PICTURE_THAT_LOADS)
  }

  return (
    <View>
      <Avatar entrance="none" name="Maya Levin">
        <AvatarImage src={address} />
      </Avatar>
      <Pressable accessibilityRole="button" onPress={uploadPhoto}>
        <Text>Upload a photo</Text>
      </Pressable>
    </View>
  )
}

function showNewPhoto() {
  return <NewPhotoAfterBrokenOne />
}

async function uploadAfterFailure({ canvas, userEvent }: PlayStep) {
  const person = canvas.getByRole('img', { name: 'Maya Levin' })

  await waitFor(async function brokenPhotoIsGone() {
    await expect(person.querySelector('img')).toBeNull()
  })
  await userEvent.click(canvas.getByRole('button', { name: 'Upload a photo' }))

  await waitFor(async function newPhotoIsThere() {
    await expect(person.querySelector('img')).not.toBeNull()
  })
}

export const NewPhotoShowsAfterABrokenOne: Story = {
  render: showNewPhoto,
  play: uploadAfterFailure,
}
