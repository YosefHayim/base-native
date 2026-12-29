import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { expect, fn, waitFor } from 'storybook/test'
import { Calendar } from 'touchmade/calendar'
import { DirectionProvider } from 'touchmade/direction'

import { CalendarPair } from '@/examples/dates-and-times/calendar-pair'
import { waitForFrame } from '@/stories/steps/wait'

const changeDay = fn()
const changeMonth = fn()

const chosenDay = new Date(2027, 4, 12)

function MayCalendar() {
  return (
    <Calendar
      entrance="none"
      value={chosenDay}
      onMonthChange={changeMonth}
      onValueChange={changeDay}
    />
  )
}

const meta = {
  title: 'Calendar months',
  component: MayCalendar,
  beforeEach() {
    changeDay.mockClear()
    changeMonth.mockClear()
  },
} satisfies Meta<typeof MayCalendar>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function writeDay(day: Date) {
  const formatter = new Intl.DateTimeFormat(undefined, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  return formatter.format(day)
}

async function chooseYearThenMonth({ canvas, userEvent }: PlayStep) {
  function press(name: string) {
    return userEvent.click(canvas.getByRole('button', { name }))
  }

  await press('May 2027, Choose a month')

  await expect(
    canvas.getByRole('button', { name: 'May 2027' }),
  ).toHaveAttribute('aria-selected', 'true')
  await expect(canvas.getByText('Months, 2027')).toBeInTheDocument()

  await press('2027, Choose a year')
  await expect(canvas.getByText('Years, 2020 – 2031')).toBeInTheDocument()

  await press('2029')
  await press('March 2029')

  await expect(
    canvas.getByRole('button', { name: 'March 2029, Choose a month' }),
  ).toBeVisible()
  await expect(
    canvas.getByRole('button', { name: writeDay(new Date(2029, 2, 1)) }),
  ).toHaveFocus()

  await expect(changeDay).not.toHaveBeenCalled()
  await expect(changeMonth).toHaveBeenCalledOnce()
  await expect(changeMonth).toHaveBeenCalledWith(new Date(2029, 2, 1))
}

export const TitleOpensMonthsAndYears: Story = {
  play: chooseYearThenMonth,
}

async function lookAroundAndGoBack({ canvas, userEvent }: PlayStep) {
  const title = canvas.getByRole('button', { name: 'May 2027, Choose a month' })

  await userEvent.click(title)
  await userEvent.click(canvas.getByRole('button', { name: 'Next year' }))
  await expect(title).toHaveAccessibleName('2028, Choose a year')

  await userEvent.keyboard('{Escape}')
  await expect(title).toHaveAccessibleName('May 2027, Choose a month')
  await expect(title).toHaveFocus()

  await userEvent.click(title)
  await userEvent.click(title)
  await userEvent.click(canvas.getByRole('button', { name: 'Next 12 years' }))
  await expect(title).toHaveAccessibleName('2032 – 2043, Back to the days')

  await userEvent.click(title)
  await expect(title).toHaveAccessibleName('May 2027, Choose a month')
  await expect(changeMonth).not.toHaveBeenCalled()
}

export const LookingAroundChangesNothing: Story = {
  play: lookAroundAndGoBack,
}

function CalendarsOfFourAndSixWeeks() {
  return (
    <>
      <Calendar entrance="none" defaultMonth={new Date(2026, 1, 1)} />
      <Calendar entrance="none" defaultMonth={new Date(2027, 4, 1)} />
    </>
  )
}

function readSize(room: HTMLElement) {
  const { height, width } = room.getBoundingClientRect()

  return { height, width }
}

async function keepTheSize({ canvas, userEvent }: PlayStep) {
  for (const month of ['February 2026', 'May 2027']) {
    const title = canvas.getByRole('button', {
      name: `${month}, Choose a month`,
    })

    const room = canvas.getByLabelText(month)
    const daysSize = readSize(room)

    await userEvent.click(title)
    const monthsSize = readSize(room)

    await userEvent.click(title)
    const yearsSize = readSize(room)

    await expect(monthsSize).toEqual(daysSize)
    await expect(yearsSize).toEqual(daysSize)
  }
}

export const EveryViewHasTheSameSize: Story = {
  render: CalendarsOfFourAndSixWeeks,
  play: keepTheSize,
}

function BookingCalendar() {
  return (
    <Calendar
      entrance="none"
      maxDate={new Date(2027, 8, 20)}
      minDate={new Date(2027, 4, 10)}
      value={chosenDay}
      onValueChange={changeDay}
    />
  )
}

async function stayInsideTheLimits({ canvas, userEvent }: PlayStep) {
  function find(name: string) {
    return canvas.getByRole('button', { name })
  }

  await expect(find(writeDay(new Date(2027, 4, 9)))).toBeDisabled()
  await expect(find(writeDay(new Date(2027, 4, 10)))).toBeEnabled()
  await expect(find('Previous month')).toBeDisabled()
  await expect(find('Next month')).toBeEnabled()

  await userEvent.click(find('May 2027, Choose a month'))

  await expect(find('April 2027')).toBeDisabled()
  await expect(find('September 2027')).toBeEnabled()
  await expect(find('October 2027')).toBeDisabled()
  await expect(find('Next year')).toBeDisabled()

  await userEvent.click(find('2027, Choose a year'))

  await expect(find('2026')).toBeDisabled()
  await expect(find('2027')).toBeEnabled()
  await expect(find('2028')).toBeDisabled()
}

export const ForbiddenMonthsCannotBeChosen: Story = {
  render: BookingCalendar,
  play: stayInsideTheLimits,
}

async function walkWithArrowKeys({ canvas, userEvent }: PlayStep) {
  function find(name: string) {
    return canvas.getByRole('button', { name })
  }

  find(writeDay(chosenDay)).focus()
  await userEvent.keyboard('{ArrowRight}')
  await expect(find(writeDay(new Date(2027, 4, 13)))).toHaveFocus()

  await userEvent.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}')
  await expect(find(writeDay(new Date(2027, 5, 3)))).toHaveFocus()

  await userEvent.click(find('June 2027, Choose a month'))
  find('June 2027').focus()
  await userEvent.keyboard('{ArrowUp}')
  await expect(find('March 2027')).toHaveFocus()

  await userEvent.keyboard('{ArrowUp}')
  await expect(find('December 2026')).toHaveFocus()

  await userEvent.click(find('2026, Choose a year'))
  find('2027').focus()
  await userEvent.keyboard('{ArrowDown}{ArrowLeft}')
  await expect(find('2029')).toHaveFocus()

  await userEvent.keyboard('{Enter}')
  await expect(find('2029, Choose a year')).toBeVisible()
}

export const ArrowKeysWalkThroughEveryView: Story = {
  play: walkWithArrowKeys,
}

function RightToLeftCalendar() {
  return (
    <DirectionProvider direction="rtl" entrance="none">
      <MayCalendar />
    </DirectionProvider>
  )
}

async function walkToTheLeft({ canvas, userEvent }: PlayStep) {
  const day = canvas.getByRole('button', { name: writeDay(chosenDay) })

  day.focus()
  await userEvent.keyboard('{ArrowLeft}')

  await expect(
    canvas.getByRole('button', { name: writeDay(new Date(2027, 4, 13)) }),
  ).toHaveFocus()
}

export const RightToLeftGoesOnToTheLeft: Story = {
  render: RightToLeftCalendar,
  play: walkToTheLeft,
}

async function keepTheMonthsInOrder({ canvas, userEvent }: PlayStep) {
  const firstTitle = canvas.getByRole('button', {
    name: 'May 2027, Choose a month',
  })

  const secondTitle = canvas.getByRole('button', {
    name: 'June 2027, Choose a month',
  })

  await userEvent.click(firstTitle)
  await userEvent.click(canvas.getByRole('button', { name: 'August 2027' }))

  await expect(firstTitle).toHaveAccessibleName('August 2027, Choose a month')
  await expect(secondTitle).toHaveAccessibleName(
    'September 2027, Choose a month',
  )

  await userEvent.click(secondTitle)
  await userEvent.click(canvas.getByRole('button', { name: 'December 2027' }))

  await expect(firstTitle).toHaveAccessibleName('August 2027, Choose a month')
  await expect(secondTitle).toHaveAccessibleName(
    'December 2027, Choose a month',
  )
}

export const EachTitleMovesItsOwnMonth: Story = {
  render: CalendarPair,
  play: keepTheMonthsInOrder,
}

async function pressTwiceQuickly({ canvas, canvasElement }: PlayStep) {
  const title = canvas.getByRole('button', { name: 'May 2027, Choose a month' })
  const day = canvas.getByRole('button', { name: writeDay(chosenDay) })

  function countLeavingPages() {
    return canvasElement.querySelectorAll(
      '[aria-hidden="true"] [role="button"]',
    ).length
  }

  title.click()
  await Promise.resolve()

  // The days are still there while the months arrive.
  expect(countLeavingPages()).toBeGreaterThan(0)

  await expect(day).toBeInTheDocument()

  title.click()
  await waitForFrame()
  title.click()

  await waitFor(async function returnToTheSameDays() {
    await expect(title).toHaveAccessibleName('May 2027, Choose a month')
    await expect(countLeavingPages()).toBe(0)
  })

  await expect(
    canvas.getByRole('button', { name: writeDay(chosenDay) }),
  ).toBeVisible()
}

export const FastPressesLeaveNothingBehind: Story = {
  play: pressTwiceQuickly,
}

function CalendarInOtherWords() {
  const [month, setMonth] = useState(new Date(2027, 4, 1))

  return (
    <Calendar
      defaultView="years"
      entrance="none"
      labels={{ backToDays: 'Zurück zu den Tagen', nextYears: 'Weiter' }}
      month={month}
      onMonthChange={setMonth}
    />
  )
}

async function readOtherWords({ canvas }: PlayStep) {
  await expect(
    canvas.getByRole('button', { name: '2020 – 2031, Zurück zu den Tagen' }),
  ).toBeVisible()
  await expect(canvas.getByRole('button', { name: 'Weiter' })).toBeVisible()
  await expect(
    canvas.getByRole('button', { name: 'Previous 12 years' }),
  ).toBeVisible()
}

export const WordsCanBeReplaced: Story = {
  render: CalendarInOtherWords,
  play: readOtherWords,
}
