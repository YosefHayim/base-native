import type { Meta, StoryObj } from '@storybook/react-native'
import { StyleSheet, Text, View } from 'react-native'
import { expect, waitFor } from 'storybook/test'
import {
  Carousel,
  CarouselContent,
  CarouselDots,
  CarouselItem,
  CarouselNext,
} from 'touchmade/carousel'
import { DirectionProvider } from 'touchmade/direction'

import { waitForFirstLayout } from '@/stories/steps/wait'

const ROOMS = ['Kitchen', 'Bedroom', 'Garden', 'Attic']

interface PeekingRoomsProps {
  direction: 'ltr' | 'rtl'
  visibleCount: number
}

function PeekingRooms({ direction, visibleCount }: PeekingRoomsProps) {
  return (
    <DirectionProvider direction={direction}>
      <View style={styles.frame}>
        <Carousel entrance="none" visibleCount={visibleCount}>
          <CarouselContent style={styles.slides}>
            {ROOMS.map(function showRoom(room) {
              return (
                <CarouselItem key={room}>
                  <Text testID={room}>{room}</Text>
                </CarouselItem>
              )
            })}
          </CarouselContent>
          <CarouselDots currentLabel="Room" labels={ROOMS} />
          <CarouselNext label="Next room" />
        </Carousel>
      </View>
    </DirectionProvider>
  )
}

const meta = {
  title: 'Carousel with a peek',
  component: PeekingRooms,
  args: { direction: 'ltr', visibleCount: 1.2 },
} satisfies Meta<typeof PeekingRooms>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]
type Canvas = PlayStep['canvas']

function readPlace(canvas: Canvas, room: string) {
  return canvas.getByTestId(room).getBoundingClientRect().left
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

async function goToTheEndAndSwipeBack({ canvas, userEvent }: PlayStep) {
  await waitForFirstLayout()

  const openPlace = readPlace(canvas, 'Kitchen')
  const scroller = findScroller(canvas.getByTestId('Kitchen'))
  const next = canvas.getByRole('button', { name: 'Next room' })

  await userEvent.click(next)
  await waitFor(function theSecondRoomIsOpen() {
    expect(readPlace(canvas, 'Bedroom')).toBeCloseTo(openPlace, 0)
  })

  await userEvent.click(next)
  await userEvent.click(next)
  await expect(next).toBeDisabled()
  await expect(canvas.getByLabelText('Room, Attic')).toBeVisible()

  await waitFor(function theLastRoomIsWhollyInView() {
    const wayToTheEnd = scroller.scrollWidth - scroller.clientWidth

    expect(Math.abs(scroller.scrollLeft)).toBeCloseTo(wayToTheEnd, 0)
  })

  // A finger that swipes almost back to the first room, and lets go.
  scroller.scrollLeft = Math.sign(scroller.scrollLeft) * 30

  await waitFor(function theFirstRoomIsOpenAgain() {
    expect(readPlace(canvas, 'Kitchen')).toBeCloseTo(openPlace, 0)
    expect(canvas.getByLabelText('Room, Kitchen')).toBeVisible()
  })
}

export const TheNextSlidePeeksIn: Story = { play: goToTheEndAndSwipeBack }

export const RightToLeftTheNextSlidePeeksIn: Story = {
  args: { direction: 'rtl' },
  play: goToTheEndAndSwipeBack,
}

export const HalfASlidePeeksIn: Story = {
  args: { visibleCount: 2.5 },
  async play({ canvas, userEvent }) {
    await waitForFirstLayout()

    const next = canvas.getByRole('button', { name: 'Next room' })

    await userEvent.click(next)
    await userEvent.click(next)

    // The last two rooms and a half are in view, so the third one is named.
    await expect(next).toBeDisabled()
    await expect(canvas.getByLabelText('Room, Garden')).toBeVisible()
  },
}

const styles = StyleSheet.create({
  frame: {
    width: 300,
  },
  slides: {
    height: 120,
  },
})
