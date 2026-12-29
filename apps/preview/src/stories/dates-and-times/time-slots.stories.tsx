import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, screen, waitFor } from 'storybook/test'
import { DirectionProvider } from 'touchmade/direction'
import { TimeSlots } from 'touchmade/time-slots'

import { lessonSlots } from '@/examples/dates-and-times/time-slots-example'
import { TimeSlotsShowcase } from '@/examples/dates-and-times/time-slots-showcase'

const meta = {
  title: 'Time slots',
  component: TimeSlotsShowcase,
} satisfies Meta<typeof TimeSlotsShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const fullDay = new Date(2027, 2, 15)

function isMonday(name: string) {
  return name.startsWith('Monday, March 15')
}

function isTuesday(name: string) {
  return name.startsWith('Tuesday, March 16')
}

function isWednesday(name: string) {
  return name.startsWith('Wednesday, March 17')
}

function isNewYork(name: string) {
  return name.includes('New York')
}

async function bookAfterAFullDay({ canvas, userEvent }: PlayStep) {
  await userEvent.click(
    canvas.getByRole('button', { name: 'Monday, March 15, nothing free' }),
  )
  await userEvent.click(
    await canvas.findByRole('button', {
      name: 'Next free on Tuesday',
    }),
  )
  await userEvent.click(await canvas.findByRole('button', { name: '19:30' }))
  await userEvent.click(
    canvas.getByRole('button', { name: 'Book Tue 16 Mar, 19:30' }),
  )

  await expect(await canvas.findByText('Lesson booked')).toBeInTheDocument()
}

async function keepTheLessonInAnotherPlace({ canvas, userEvent }: PlayStep) {
  await userEvent.click(await canvas.findByRole('button', { name: '09:00' }))
  await userEvent.click(canvas.getByRole('button', { name: 'Times in Berlin' }))

  const newYork = await screen.findByRole('menuitemradio', { name: isNewYork })

  await expect(newYork).toHaveTextContent('04:00')
  await userEvent.click(newYork)

  await expect(
    await canvas.findByRole('button', { name: '04:00' }),
  ).toHaveAttribute('aria-selected', 'true')
}

async function walkWithKeys({ canvas, userEvent }: PlayStep) {
  canvas.getByRole('button', { name: isTuesday }).focus()
  await userEvent.keyboard('{ArrowRight}')

  await waitFor(function isOnWednesday() {
    return expect(
      canvas.getByRole('button', { name: isWednesday }),
    ).toHaveFocus()
  })

  const firstFree = await canvas.findByRole('button', { name: '19:00' })

  firstFree.focus()
  await userEvent.keyboard('{ArrowRight}')

  await waitFor(function isOnNextFree() {
    return expect(canvas.getByRole('button', { name: '20:00' })).toHaveFocus()
  })
  await expect(
    canvas.getByRole('button', { name: '09:00, taken' }),
  ).toBeDisabled()
}

function showRightToLeft() {
  return (
    <DirectionProvider direction="rtl">
      <TimeSlots
        clock={24}
        defaultDay={fullDay}
        entrance="none"
        slots={lessonSlots}
        timeZone="Europe/Lisbon"
      />
    </DirectionProvider>
  )
}

async function startAtTheRight({ canvas, userEvent }: PlayStep) {
  const monday = await canvas.findByRole('button', { name: isMonday })
  const tuesday = canvas.getByRole('button', { name: isTuesday })

  await expect(monday.getBoundingClientRect().left).toBeGreaterThan(
    tuesday.getBoundingClientRect().left,
  )

  monday.focus()
  await userEvent.keyboard('{ArrowLeft}')
  await waitFor(function isOnTuesday() {
    return expect(tuesday).toHaveFocus()
  })
}

const secondDay = new Date(2027, 2, 16)
const lastDay = new Date(2027, 2, 17)

const slotsAroundTheSpan = [
  { start: new Date('2027-03-15T09:00Z') },
  { start: new Date('2027-03-16T09:00Z') },
  { start: new Date('2027-03-17T09:00Z'), taken: true },
  { start: new Date('2027-03-18T14:00Z') },
]

function showSpan() {
  return (
    <TimeSlots
      clock={24}
      entrance="none"
      maxDate={lastDay}
      minDate={secondDay}
      slots={slotsAroundTheSpan}
      timeZone="Europe/London"
    />
  )
}

async function stayInTheSpan({ canvas, userEvent }: PlayStep) {
  await expect(
    await canvas.findByRole('button', { name: isTuesday }),
  ).toHaveAttribute('aria-selected', 'true')

  await userEvent.click(canvas.getByRole('button', { name: isWednesday }))
  await expect(
    await canvas.findByRole('button', { name: 'Still free on Tue, Mar 16' }),
  ).toBeVisible()
}

export const OnlyOffersDaysInTheSpan: Story = {
  render: showSpan,
  play: stayInTheSpan,
}

export const FullDayLeadsToTheNextFreeOne: Story = { play: bookAfterAFullDay }

export const SameLessonInAnotherPlace: Story = {
  play: keepTheLessonInAnotherPlace,
}

export const ArrowKeys: Story = { play: walkWithKeys }

export const RightToLeft: Story = {
  render: showRightToLeft,
  play: startAtTheRight,
}
