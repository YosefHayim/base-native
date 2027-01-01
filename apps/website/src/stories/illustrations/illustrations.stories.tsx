import type { Meta, StoryObj } from '@storybook/react-native'
import { Fragment } from 'react'
import { Pressable, Text, View } from 'react-native'
import { expect, fn, isInaccessible } from 'storybook/test'
import { DirectionProvider } from 'touchmade/direction'
import { Illustration, IllustrationIcon } from 'touchmade/illustration'

import copy from '@/copy/illustrations.json'
import { allScenes, readSceneTitle } from '@/docs/catalogue/illustration-scenes'
import { IllustrationsExamples } from '@/examples/illustrations/illustrations-examples'
import { IllustrationsShowcase } from '@/examples/illustrations/illustrations-showcase'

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
  await userEvent.click(
    canvas.getByRole('img', { name: copy.scenes.box.title }),
  )

  await expect(args.onOpen).toHaveBeenCalledOnce()
}

async function namesEveryScene({ canvas }: PlayStep) {
  for (const scene of allScenes) {
    const name = readSceneTitle(scene)

    await expect(canvas.getByRole('img', { name })).toBeVisible()
  }
}

async function findsASceneByItsMeaning({ canvas, userEvent }: PlayStep) {
  const search = canvas.getByRole('searchbox', { name: copy.searchLabel })

  await userEvent.type(search, 'basket')

  await expect(
    canvas.getByRole('img', { name: copy.scenes.cart.title }),
  ).toBeVisible()
  await expect(
    canvas.queryByRole('img', { name: copy.scenes.documents.title }),
  ).toBeNull()

  await userEvent.clear(search)
  await userEvent.type(search, 'unicorn')

  await expect(canvas.getByText(copy.nothingFoundLine)).toBeVisible()
}

function showEveryError() {
  return (
    <>
      {allScenes.map(function insertError({ name, subject }) {
        return (
          <Illustration
            key={name}
            label={name}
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

  // The greys of the design lean a little to blue.
  return Math.max(...channels) - Math.min(...channels) > 24
}

// An error colors one part of the picture. All the rest stays grey.
async function colorsOnePart({ canvas }: PlayStep) {
  for (const { name } of allScenes) {
    const picture = canvas.getByRole('img', { name })

    const paints = [...picture.querySelectorAll('path')].flatMap(
      function readPaints(path) {
        const { fill, stroke } = getComputedStyle(path)

        return [fill, stroke]
      },
    )

    const colors = new Set(paints.filter(isPaintedInColor))

    await expect([name, colors.size]).toEqual([name, 1])
  }
}

function showEverySmallIcon() {
  return (
    <>
      {allScenes.map(function insertIcon({ name, subject }) {
        return (
          <View key={name} testID={name}>
            <IllustrationIcon subject={subject} />
          </View>
        )
      })}
    </>
  )
}

async function showsItsOwnPicture({ canvas }: PlayStep) {
  const pictures = allScenes.map(function readDrawing({ name }) {
    const lines = canvas.getByTestId(name).querySelectorAll('path')

    return [...lines]
      .map(function readLine(line) {
        return line.getAttribute('d')
      })
      .join()
  })

  await expect(pictures).not.toContain('')
  await expect(new Set(pictures).size).toBe(allScenes.length)
}

function showEverySceneTwice() {
  return (
    <>
      {allScenes.map(function insertBoth({ name, subject }) {
        return (
          <Fragment key={name}>
            <Illustration subject={subject} />
            <Illustration status="error" subject={subject} />
          </Fragment>
        )
      })}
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
        label={copy.scenes.box.title}
        subject="box"
      />
    </DirectionProvider>
  )
}

async function staysInItsFrame({ canvas }: PlayStep) {
  const picture = canvas.getByRole('img', { name: copy.scenes.box.title })
  const frameLeft = picture.getBoundingClientRect().left

  for (const drawing of picture.querySelectorAll('svg')) {
    const drawingLeft = drawing.getBoundingClientRect().left

    await expect(Math.abs(drawingLeft - frameLeft)).toBeLessThan(1)
  }
}

function showPreview() {
  return <IllustrationsExamples />
}

function showCardWithPicture({ onOpen }: StoryProps) {
  return (
    <Pressable onPress={onOpen}>
      <Illustration label={copy.scenes.box.title} subject="box" />
    </Pressable>
  )
}

export const SmallIconsShowTheirOwnPicture: Story = {
  render: showEverySmallIcon,
  play: showsItsOwnPicture,
}

export const TwoOnOnePage: Story = {
  render: showEverySceneTwice,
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

export const SearchInTheGallery: Story = {
  render: showPreview,
  play: findsASceneByItsMeaning,
}

export const OneColoredPart: Story = {
  render: showEveryError,
  play: colorsOnePart,
}

export const OnACardThatOpens: Story = {
  render: showCardWithPicture,
  play: letsThePressThrough,
}
