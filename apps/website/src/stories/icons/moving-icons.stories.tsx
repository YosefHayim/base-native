import type { Meta, StoryObj } from '@storybook/react-native'
import { Animated } from 'react-native'
import { expect, spyOn, waitFor } from 'storybook/test'
import { createDesign } from 'touchmade/design'
import { DesignProvider } from 'touchmade/design-provider'
import { DirectionProvider } from 'touchmade/direction'
import type { IconName } from 'touchmade/icon'

import { MovingIconBoard } from '@/components/icons/icon/moving-icon-board'
import { movingIcons } from '@/components/icons/icon/moving-icon-list'
import {
  ICON_SIZES,
  MovingIconRows,
  OTHER_HALVES,
} from '@/stories/steps/moving-icon-rows'

const FILLED_ICONS: readonly IconName[] = ['heart', 'star', 'bookmark']

const meta = {
  title: 'Moving icons',
  component: MovingIconRows,
} satisfies Meta<typeof MovingIconRows>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function pressToMove({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Move the icons' }))
}

// Stops every movement on its way, so a story can look at that moment.
function stopMovementsAt(progress: number) {
  return spyOn(Animated, 'timing').mockImplementation(
    function stopOnTheWay(value) {
      function start() {
        if (value instanceof Animated.Value) {
          value.setValue(progress)
        }
      }

      return { start, stop() {}, reset() {} }
    },
  )
}

function isVisible(shape: Element) {
  return shape.checkVisibility({ opacityProperty: true })
}

// The lines that a person sees, and where they are inside the icon.
function readPicture(icon: HTMLElement) {
  const iconPlace = icon.getBoundingClientRect()
  const shapes = icon.querySelectorAll<SVGGraphicsElement>('path, rect, circle')
  const lines: string[] = []

  for (const shape of [...shapes].filter(isVisible)) {
    const { a, b, c, d, e, f } = shape.getScreenCTM() ?? new DOMMatrix()
    const place = [a, b, c, d, e - iconPlace.x, f - iconPlace.y]
    const writtenPlace = place.map(function writeNumber(number) {
      // Adding 0 turns -0 into 0.
      return (Math.round(number * 1000) / 1000 + 0).toString()
    })
    const drawing = shape.getAttribute('d') ?? shape.tagName

    lines.push(`${drawing} at ${writtenPlace.join(' ')}`)
  }

  return lines
}

function readFill(icon: HTMLElement) {
  return icon.querySelector('g')?.getAttribute('fill')
}

async function restsAsTheStillIcon(step: PlayStep) {
  const { canvas } = step

  for (const { name } of movingIcons) {
    const still = readPicture(canvas.getByTestId(`still-${name}`))

    await expect(readPicture(canvas.getByTestId(`${name}-24`)), name).toEqual(
      still,
    )
  }

  await pressToMove(step)

  for (const { name } of movingIcons) {
    const restingName = OTHER_HALVES[name] ?? name
    const still = readPicture(canvas.getByTestId(`still-${restingName}`))

    await waitFor(function isAtRest() {
      expect(readPicture(canvas.getByTestId(`${name}-24`)), name).toEqual(still)
    })
  }
}

async function fillsWhatIsChosen(step: PlayStep) {
  await pressToMove(step)

  for (const { name } of movingIcons) {
    const isFilled = readFill(step.canvas.getByTestId(`${name}-24`)) != 'none'

    await expect(isFilled, name).toBe(FILLED_ICONS.includes(name))
  }
}

function stopMovementsBeforeTheFirstPicture() {
  stopMovementsAt(0.3)
}

async function doesNotMoveByItself({ canvas }: PlayStep) {
  const bell = canvas.getByTestId('bell-24')

  await expect(Animated.timing).not.toHaveBeenCalled()
  await expect(readPicture(bell)).toEqual(
    readPicture(canvas.getByTestId('still-bell')),
  )
}

async function movesOnlyAfterAPress(step: PlayStep) {
  const movements = stopMovementsAt(0.3)
  const eye = step.canvas.getByTestId('eye-24')
  const openEye = readPicture(eye)

  await step.userEvent.hover(eye)
  await expect(movements).not.toHaveBeenCalled()

  await pressToMove(step)

  await expect(readPicture(eye)).not.toEqual(openEye)
  await expect(movements).toHaveBeenCalledTimes(
    movingIcons.length * ICON_SIZES.length,
  )
}

async function startsFromTheHalfBefore(step: PlayStep) {
  const eye = step.canvas.getByTestId('eye-24')
  const volume = step.canvas.getByTestId('volume-24')
  const openEye = readPicture(eye)
  const loudVolume = readPicture(volume)

  stopMovementsAt(0)
  await pressToMove(step)

  await expect(readPicture(eye)).toEqual(openEye)
  await expect(readPicture(volume)).toEqual(loudVolume)
}

const stillDesign = createDesign({ motion: { speed: 'off' } })

function showWithLessMotion() {
  return (
    <DesignProvider design={stillDesign}>
      <MovingIconRows />
    </DesignProvider>
  )
}

async function changesWithoutMoving(step: PlayStep) {
  const movements = stopMovementsAt(0.3)

  await restsAsTheStillIcon(step)
  await expect(movements).not.toHaveBeenCalled()
}

function showRightToLeft() {
  return (
    <DirectionProvider direction="rtl" entrance="none">
      <MovingIconRows />
    </DirectionProvider>
  )
}

function readMiddle(icon: HTMLElement) {
  const drawing = icon.querySelector('svg')
  const place = drawing?.getBoundingClientRect() ?? new DOMRect()

  return place.x + place.width / 2
}

async function fliesTowardsTheLeft(step: PlayStep) {
  const send = step.canvas.getByTestId('send-24')
  const middleAtRest = readMiddle(send)

  stopMovementsAt(0.3)
  await pressToMove(step)

  await expect(readMiddle(send)).toBeLessThan(middleAtRest)
}

function showBoard() {
  return <MovingIconBoard />
}

async function movesOnlyThePressedIcon({ canvas, userEvent }: PlayStep) {
  const movements = stopMovementsAt(0.3)

  await userEvent.click(canvas.getByRole('button', { name: 'search' }))

  await expect(movements).toHaveBeenCalledTimes(1)
}

export const Default: Story = {
  play: restsAsTheStillIcon,
}

export const HeartStarAndBookmarkFill: Story = {
  play: fillsWhatIsChosen,
}

export const TheFirstPictureDoesNotMove: Story = {
  beforeEach: stopMovementsBeforeTheFirstPicture,
  play: doesNotMoveByItself,
}

export const NothingMovesBeforeAPress: Story = {
  play: movesOnlyAfterAPress,
}

export const EyeAndVolumeStartFromTheHalfBefore: Story = {
  play: startsFromTheHalfBefore,
}

export const LessMotionChangesThemWithoutMoving: Story = {
  render: showWithLessMotion,
  play: changesWithoutMoving,
}

export const RightToLeftSendsTowardsTheLeft: Story = {
  render: showRightToLeft,
  play: fliesTowardsTheLeft,
}

export const APressMovesOneIcon: Story = {
  render: showBoard,
  play: movesOnlyThePressedIcon,
}
