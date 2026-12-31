import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { expect, waitFor } from 'storybook/test'
import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
  AvatarImage,
} from 'touchmade/avatar'
import { DirectionProvider } from 'touchmade/direction'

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

const UNREAD_NUMBER = '3'

const styles = StyleSheet.create({
  everySize: {
    gap: 40,
    padding: 40,
  },
  unreadNumber: {
    top: 0,
  },
  avatarBesideButton: {
    flexDirection: 'row',
  },
})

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

function showPlansToHear() {
  return (
    <View>
      <Avatar
        entrance="none"
        name="Maya Cohen"
        plan="Pro"
        presence="online"
        size="sm"
      />
      <Avatar
        entrance="none"
        name="Omar Haddad"
        plan="Pro"
        planState="paymentFailed"
      />
      <Avatar
        entrance="none"
        name="Noa Kim"
        ownPicture
        plan="Pro"
        planState="paymentFailed"
      />
      <Avatar entrance="none" plan="Pro">
        <AvatarFallback>{copy.fallbackLetters}</AvatarFallback>
      </Avatar>
    </View>
  )
}

async function hearPlans({ canvas }: PlayStep) {
  await expect(
    canvas.getByRole('img', { name: 'Maya Cohen, Pro, Online' }),
  ).toBeVisible()
  await expect(canvas.getByRole('img', { name: 'Omar Haddad' })).toBeVisible()
  await expect(
    canvas.getByRole('img', { name: 'Noa Kim, Pro, payment failed' }),
  ).toBeVisible()
  await expect(canvas.getByRole('img', { name: 'Pro' })).toBeVisible()
}

export const PlanIsSaidWithNameAndPresence: Story = {
  render: showPlansToHear,
  play: hearPlans,
}

const EVERY_SIZE = ['sm', 'md', 'lg', 'xl'] as const
const EVERY_FORM = ['mark', 'ring', 'label'] as const
const LONG_PLAN = 'Professional teacher'

function showPaidAndOnline() {
  return (
    <View style={styles.everySize}>
      {EVERY_FORM.map(function showForm(planForm) {
        return EVERY_SIZE.map(function showSize(size) {
          return (
            <Avatar
              entrance="none"
              key={size}
              name={`${planForm} ${size}`}
              plan={LONG_PLAN}
              planForm={planForm}
              presence="online"
              size={size}
            />
          )
        })
      })}
    </View>
  )
}

function showPaidAndOnlineRightToLeft() {
  return (
    <DirectionProvider direction="rtl" entrance="none">
      {showPaidAndOnline()}
    </DirectionProvider>
  )
}

// The presence is the last drawing, and the plan lies in the layer before it.
async function findBothMarks({ canvas }: PlayStep) {
  const avatars = canvas.getAllByRole('img')

  await expect(avatars).toHaveLength(EVERY_FORM.length * EVERY_SIZE.length)

  for (const avatar of avatars) {
    const presenceBox = avatar.lastElementChild?.getBoundingClientRect()
    const planLayer = avatar.lastElementChild?.previousElementSibling
    const planBox =
      planLayer?.firstElementChild?.lastElementChild?.getBoundingClientRect()
    const avatarHeight = avatar.getBoundingClientRect().height

    await expect(planBox?.width).toBeGreaterThan(0)
    await expect(planBox?.bottom).toBeLessThanOrEqual(presenceBox?.top ?? 0)
    await expect(planBox?.height).toBeLessThan(avatarHeight)
  }
}

export const PaidAndOnlineNeverCoverEachOther: Story = {
  render: showPaidAndOnline,
  play: findBothMarks,
}

export const PaidAndOnlineRightToLeft: Story = {
  render: showPaidAndOnlineRightToLeft,
  play: findBothMarks,
}

function showLabels() {
  return (
    <View style={styles.everySize}>
      <Avatar entrance="none" name="At the end" plan="Pro" planForm="label" />
      <Avatar
        entrance="none"
        name="At the start"
        plan="Pro"
        planCorner="start"
        planForm="label"
      />
    </View>
  )
}

function showLabelsRightToLeft() {
  return (
    <DirectionProvider direction="rtl" entrance="none">
      {showLabels()}
    </DirectionProvider>
  )
}

function measureMiddle(element: HTMLElement) {
  const { left, width } = element.getBoundingClientRect()

  return left + width / 2
}

function measureLabelsFromTheMiddle(canvas: PlayStep['canvas']) {
  const avatars = canvas.getAllByRole('img')
  const labels = canvas.getAllByText('Pro')

  return labels.map(function measureOne(label, place) {
    const avatar = avatars[place]

    if (avatar == null) {
      throw new Error('A label has no avatar.')
    }

    return measureMiddle(label) - measureMiddle(avatar)
  })
}

async function findLabelsLeftToRight({ canvas }: PlayStep) {
  const [atTheEnd, atTheStart] = measureLabelsFromTheMiddle(canvas)

  await expect(atTheEnd).toBeGreaterThan(0)
  await expect(atTheStart).toBeLessThan(0)
}

async function findLabelsRightToLeft({ canvas }: PlayStep) {
  const [atTheEnd, atTheStart] = measureLabelsFromTheMiddle(canvas)

  await expect(atTheEnd).toBeLessThan(0)
  await expect(atTheStart).toBeGreaterThan(0)
}

export const LabelLiesInItsCorner: Story = {
  render: showLabels,
  play: findLabelsLeftToRight,
}

export const LabelLiesInItsCornerRightToLeft: Story = {
  render: showLabelsRightToLeft,
  play: findLabelsRightToLeft,
}

function showUnreadNumber() {
  return (
    <Avatar
      entrance="none"
      name="Maya Levin"
      plan="Pro"
      planCorner="start"
      size="lg"
    >
      <AvatarBadge style={styles.unreadNumber}>{UNREAD_NUMBER}</AvatarBadge>
    </Avatar>
  )
}

async function findThePlanInTheOtherCorner({ canvas }: PlayStep) {
  const avatar = canvas.getByRole('img', { name: 'Maya Levin, Pro' })
  const mark = avatar.lastElementChild?.querySelector('svg')
  const number = canvas.getByText(UNREAD_NUMBER)

  await expect(mark?.getBoundingClientRect().right).toBeLessThanOrEqual(
    number.getBoundingClientRect().left,
  )
}

export const PlanLeavesTheCornerToAnUnreadNumber: Story = {
  render: showUnreadNumber,
  play: findThePlanInTheOtherCorner,
}

function PlanThatArrivesLater() {
  const [plan, setPlan] = useState<string>()

  function receivePlan() {
    setPlan('Pro')
  }

  return (
    <View style={styles.avatarBesideButton}>
      <Avatar entrance="none" name="Maya Levin" plan={plan} planForm="ring" />
      <Pressable accessibilityRole="button" onPress={receivePlan}>
        <Text>Load the plan</Text>
      </Pressable>
    </View>
  )
}

function showLatePlan() {
  return <PlanThatArrivesLater />
}

async function receivePlanWithoutAJump({ canvas, userEvent }: PlayStep) {
  const button = canvas.getByRole('button', { name: 'Load the plan' })
  const avatar = canvas.getByRole('img', { name: 'Maya Levin' })
  const buttonPlace = button.getBoundingClientRect()
  const avatarPlace = avatar.getBoundingClientRect()
  const partsBefore = avatar.children.length

  await userEvent.click(button)

  await waitFor(async function planIsThere() {
    await expect(avatar).toHaveAccessibleName('Maya Levin, Pro')
    await expect(avatar.children.length).toBe(partsBefore + 1)
  })
  await expect(button.getBoundingClientRect()).toEqual(buttonPlace)
  await expect(avatar.getBoundingClientRect()).toEqual(avatarPlace)
}

export const NothingMovesWhenThePlanArrives: Story = {
  render: showLatePlan,
  play: receivePlanWithoutAJump,
}

function showGroupOfPayers() {
  return (
    <AvatarGroup>
      <Avatar entrance="none" name="Maya Levin" plan="Pro" />
      <Avatar entrance="none" name="Omar Haddad" plan="Pro" />
    </AvatarGroup>
  )
}

async function findNoPlanInGroup({ canvas }: PlayStep) {
  await expect(canvas.getByRole('img', { name: 'Maya Levin' })).toBeVisible()
  await expect(canvas.getByRole('img', { name: 'Omar Haddad' })).toBeVisible()
}

export const GroupShowsNoPlan: Story = {
  render: showGroupOfPayers,
  play: findNoPlanInGroup,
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
