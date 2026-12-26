import type { Meta, StoryObj } from '@storybook/react-native'
import { DirectionProvider } from 'base-native/direction'
import {
  Illustration,
  type IllustrationSubject,
} from 'base-native/illustration'
import { Pressable, Text } from 'react-native'
import { expect, fn, isInaccessible } from 'storybook/test'

import copy from '@/copy/illustrations.json'
import { IllustrationsPreview } from '@/pages/illustrations-preview'
import { IllustrationsShowcase } from '@/pages/illustrations-showcase'

interface StoryProps {
  onOpen: () => void
}

function showShowcase() {
  return <IllustrationsShowcase />
}

const meta = {
  title: 'Illustrations',
  render: showShowcase,
  args: { onOpen: fn() },
} satisfies Meta<StoryProps>

export default meta

type Story = StoryObj<StoryProps>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function goesThroughEveryMoment({ canvas, userEvent }: PlayStep) {
  await expect(canvas.getByText(copy.showcaseEmptyTitle)).toBeVisible()

  await userEvent.click(
    canvas.getByRole('button', { name: copy.showcaseEmptyAction }),
  )
  await expect(canvas.getByText(copy.showcaseOfflineTitle)).toBeVisible()

  await userEvent.click(
    canvas.getByRole('button', { name: copy.showcaseOfflineAction }),
  )
  await expect(canvas.getByText(copy.showcaseDoneTitle)).toBeVisible()

  await userEvent.click(
    canvas.getByRole('button', { name: copy.showcaseDoneAction }),
  )
  await expect(canvas.getByText(copy.showcaseEmptyTitle)).toBeVisible()
}

// The words below the picture say it already, so a screen reader hears nothing
// twice, and the keyboard goes straight to the button.
async function staysOutOfTheWay({ canvas, userEvent }: PlayStep) {
  await expect(canvas.queryByRole('img')).toBeNull()

  await userEvent.tab()

  await expect(
    canvas.getByRole('button', { name: copy.showcaseEmptyAction }),
  ).toHaveFocus()
}

// The picture sees the touch, but the card it lies on is what opens.
async function letsThePressThrough({ args, canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('img', { name: copy.boxName }))

  await expect(args.onOpen).toHaveBeenCalledOnce()
}

async function namesEveryScene({ canvas }: PlayStep) {
  for (const name of [
    copy.documentsName,
    copy.boxName,
    copy.cloudName,
    copy.cardName,
    copy.searchName,
    copy.inboxName,
    copy.bellName,
    copy.calendarName,
    copy.chatName,
    copy.mapName,
    copy.lockName,
    copy.doneName,
  ]) {
    await expect(canvas.getByRole('img', { name })).toBeVisible()
  }
}

const SUBJECTS: readonly IllustrationSubject[] = [
  'bell',
  'box',
  'calendar',
  'chat',
  'cloud',
  'credit-card',
  'documents',
  'done',
  'inbox',
  'lock',
  'map',
  'search',
]

function showEveryError() {
  return (
    <>
      {SUBJECTS.map(function insertError(subject) {
        return (
          <Illustration
            key={subject}
            label={subject}
            status="error"
            subject={subject}
          />
        )
      })}
    </>
  )
}

function isPaintedInColor(paint: string) {
  if (paint.startsWith('rgb') == false) {
    return false
  }

  const channels = paint
    .slice(paint.indexOf('(') + 1, paint.indexOf(')'))
    .split(',')
    .map(Number)
    .slice(0, 3)

  // The greys of the theme lean a little to blue.
  return Math.max(...channels) - Math.min(...channels) > 24
}

// An error colors one part of the picture. All the rest stays grey.
async function colorsOnePart({ canvas }: PlayStep) {
  for (const subject of SUBJECTS) {
    const picture = canvas.getByRole('img', { name: subject })

    const paints = [...picture.querySelectorAll('path')].flatMap(
      function readPaints(path) {
        const { fill, stroke } = getComputedStyle(path)

        return [fill, stroke]
      },
    )

    const colors = new Set(paints.filter(isPaintedInColor))

    await expect([subject, colors.size]).toEqual([subject, 1])
  }
}

function showTheSameTwice() {
  return (
    <>
      <Illustration label={copy.cloudName} subject="cloud" />
      <Illustration
        label={copy.errorCloudName}
        status="error"
        subject="cloud"
      />
    </>
  )
}

// Two paints with one address would give the second picture the first's light.
async function keepsPaintsApart({ canvasElement }: PlayStep) {
  const paints = [...canvasElement.querySelectorAll('defs [id]')]

  const addresses = new Set(
    paints.map(function readAddress(paint) {
      return paint.id
    }),
  )

  await expect(paints.length).toBeGreaterThan(0)
  await expect(addresses.size).toBe(paints.length)
}

function showOwnContent() {
  return (
    <Illustration subject="box">
      <Text>{copy.ownIconName}</Text>
    </Illustration>
  )
}

async function readsOwnContentAloud({ canvas }: PlayStep) {
  await expect(isInaccessible(canvas.getByText(copy.ownIconName))).toBe(false)
}

function showRightToLeft() {
  return (
    <DirectionProvider direction="rtl" entrance="none">
      <Illustration
        animated={false}
        entrance="none"
        label={copy.boxName}
        subject="box"
      />
    </DirectionProvider>
  )
}

async function staysInItsFrame({ canvas }: PlayStep) {
  const picture = canvas.getByRole('img', { name: copy.boxName })
  const frameLeft = picture.getBoundingClientRect().left

  for (const drawing of picture.querySelectorAll('svg')) {
    const drawingLeft = drawing.getBoundingClientRect().left

    await expect(Math.abs(drawingLeft - frameLeft)).toBeLessThan(1)
  }
}

function showPreview() {
  return <IllustrationsPreview />
}

function showCardWithPicture({ onOpen }: StoryProps) {
  return (
    <Pressable onPress={onOpen}>
      <Illustration label={copy.boxName} subject="box" />
    </Pressable>
  )
}

export const TwoOnOnePage: Story = {
  render: showTheSameTwice,
  play: keepsPaintsApart,
}

export const OwnContentIsRead: Story = {
  render: showOwnContent,
  play: readsOwnContentAloud,
}

export const RightToLeft: Story = {
  render: showRightToLeft,
  play: staysInItsFrame,
}

export const ThroughEveryMoment: Story = {
  play: goesThroughEveryMoment,
}

export const NoStopForReaderOrKeyboard: Story = {
  play: staysOutOfTheWay,
}

export const AllScenes: Story = {
  render: showPreview,
  play: namesEveryScene,
}

export const OneColoredPart: Story = {
  render: showEveryError,
  play: colorsOnePart,
}

export const OnACardThatOpens: Story = {
  render: showCardWithPicture,
  play: letsThePressThrough,
}
