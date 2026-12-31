import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { expect, waitFor } from 'storybook/test'
import { Button } from 'touchmade/button'
import {
  Carousel,
  CarouselContent,
  CarouselDots,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from 'touchmade/carousel'
import { DirectionProvider } from 'touchmade/direction'

import { waitForFirstLayout } from '@/stories/steps/wait'

const ROOMS = ['Kitchen', 'Bedroom', 'Garden', 'Attic']
const SLIDE_WIDTH = 300

const styles = StyleSheet.create({
  frame: {
    width: SLIDE_WIDTH,
  },
  slides: {
    height: 120,
  },
})

interface RoomsProps {
  rooms: readonly string[]
  visibleCount?: number
}

function Rooms({ rooms, visibleCount = 1 }: RoomsProps) {
  return (
    <Carousel entrance="none" visibleCount={visibleCount}>
      <CarouselContent style={styles.slides}>
        {rooms.map(function showRoom(room, place) {
          const slideName = `slide-${place}`

          return (
            <CarouselItem key={slideName}>
              <Text testID={slideName}>{room}</Text>
            </CarouselItem>
          )
        })}
      </CarouselContent>
      <CarouselDots currentLabel="Room" labels={rooms} />
      <CarouselPrevious label="Previous room" />
      <CarouselNext label="Next room" />
    </Carousel>
  )
}

function ShrinkingRooms() {
  const [roomCount, setRoomCount] = useState(ROOMS.length)

  function keepTwoRooms() {
    setRoomCount(2)
  }

  function removeEveryRoom() {
    setRoomCount(0)
  }

  return (
    <View style={styles.frame}>
      <Rooms rooms={ROOMS.slice(0, roomCount)} />
      <Button entrance="none" label="Keep two" onPress={keepTwoRooms} />
      <Button entrance="none" label="Keep none" onPress={removeEveryRoom} />
    </View>
  )
}

const meta = {
  title: 'Carousel that changes',
  component: ShrinkingRooms,
} satisfies Meta<typeof ShrinkingRooms>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]
type Canvas = PlayStep['canvas']

function readSlidePlace(canvas: Canvas, place: number) {
  return canvas.getByTestId(`slide-${place}`).getBoundingClientRect().left
}

// The slide lies where the first one lay at the start.
async function expectOpenSlide(canvas: Canvas, place: number, left: number) {
  await waitFor(function theSlideHasArrived() {
    expect(readSlidePlace(canvas, place)).toBeCloseTo(left, 0)
  })
}

async function openTheLastRoom({ canvas, userEvent }: PlayStep) {
  await waitForFirstLayout()

  const left = readSlidePlace(canvas, 0)
  const next = canvas.getByRole('button', { name: 'Next room' })

  await userEvent.click(next)
  await userEvent.click(next)
  await userEvent.click(next)
  await expectOpenSlide(canvas, 3, left)

  return left
}

async function takeSlidesAway(step: PlayStep) {
  const { canvas, userEvent } = step
  const left = await openTheLastRoom(step)

  await userEvent.click(canvas.getByRole('button', { name: 'Keep two' }))

  await waitFor(function theLastRoomThatIsLeft() {
    expect(canvas.getByLabelText('Room, Bedroom')).toBeVisible()
  })
  await expectOpenSlide(canvas, 1, left)
  await expect(canvas.getByRole('button', { name: 'Next room' })).toBeDisabled()

  await userEvent.click(canvas.getByRole('button', { name: 'Previous room' }))
  await expect(canvas.getByLabelText('Room, Kitchen')).toBeVisible()
  await expectOpenSlide(canvas, 0, left)

  await userEvent.click(canvas.getByRole('button', { name: 'Keep none' }))
  await expect(canvas.getByRole('button', { name: 'Next room' })).toBeVisible()
}

export const TheLastSlideThatIsLeftOpens: Story = { play: takeSlidesAway }

function findOpenDot(canvas: Canvas, room: string) {
  const dots = canvas.getByLabelText(`Room, ${room}`).nextElementSibling
  const marks = Array.from(dots?.children ?? [])

  return marks.findIndex(function isOpen(mark) {
    return mark.getAttribute('aria-selected') == 'true'
  })
}

export const SlidesMayGoWhileTheCarouselStillMoves: Story = {
  async play({ canvas, userEvent }) {
    await waitForFirstLayout()

    const left = readSlidePlace(canvas, 0)
    const next = canvas.getByRole('button', { name: 'Next room' })

    await userEvent.click(next)
    await userEvent.click(next)
    await userEvent.click(next)
    await userEvent.click(canvas.getByRole('button', { name: 'Keep two' }))

    await expectOpenSlide(canvas, 1, left)
    await expect(findOpenDot(canvas, 'Bedroom')).toBe(1)

    await userEvent.click(canvas.getByRole('button', { name: 'Previous room' }))
    await expectOpenSlide(canvas, 0, left)
    await expect(findOpenDot(canvas, 'Kitchen')).toBe(0)
  },
}

function RoomsFromTheRight() {
  return (
    <DirectionProvider direction="rtl">
      <View style={styles.frame}>
        <Rooms rooms={ROOMS} />
      </View>
    </DirectionProvider>
  )
}

function findScroller(slide: HTMLElement) {
  let part = slide.parentElement

  while (part != null && part.scrollWidth <= part.clientWidth) {
    part = part.parentElement
  }

  if (part == null) {
    throw new Error('The slides do not scroll.')
  }

  return part
}

async function goThroughFromTheRight(step: PlayStep) {
  const { canvas, userEvent } = step
  const left = await openTheLastRoom(step)

  await userEvent.click(canvas.getByRole('button', { name: 'Previous room' }))
  await expectOpenSlide(canvas, 2, left)
  await expect(canvas.getByLabelText('Room, Garden')).toBeVisible()

  // A finger that swipes back to the second slide.
  findScroller(canvas.getByTestId('slide-0')).scrollLeft = -SLIDE_WIDTH
  await waitFor(function theWordsFollowTheFinger() {
    expect(canvas.getByLabelText('Room, Bedroom')).toBeVisible()
  })
}

export const RightToLeftTheSlidesMoveWithTheDots: Story = {
  render: RoomsFromTheRight,
  play: goThroughFromTheRight,
}

function TwoRoomsFromTheRight() {
  return (
    <DirectionProvider direction="rtl">
      <View style={styles.frame}>
        <Rooms rooms={ROOMS} visibleCount={2} />
      </View>
    </DirectionProvider>
  )
}

export const RightToLeftTwoSlidesInView: Story = {
  render: TwoRoomsFromTheRight,
  async play({ canvas, userEvent }) {
    await waitForFirstLayout()

    const left = readSlidePlace(canvas, 0)
    const next = canvas.getByRole('button', { name: 'Next room' })

    await userEvent.click(next)
    await userEvent.click(next)
    await expectOpenSlide(canvas, 2, left)
    await expect(next).toBeDisabled()
  },
}

function RoomsWithOneName() {
  return (
    <View style={styles.frame}>
      <Rooms rooms={['Bedroom', 'Bedroom', 'Garden']} />
    </View>
  )
}

export const SlidesMayHaveTheSameName: Story = {
  render: RoomsWithOneName,
  async play({ canvas, userEvent }) {
    await expect(findOpenDot(canvas, 'Bedroom')).toBe(0)
    await userEvent.click(canvas.getByRole('button', { name: 'Next room' }))
    await expect(findOpenDot(canvas, 'Bedroom')).toBe(1)
  },
}
