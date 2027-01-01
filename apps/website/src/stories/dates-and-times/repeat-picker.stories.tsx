import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { expect, fn, screen, waitFor } from 'storybook/test'
import {
  hasRepeatProblem,
  RepeatPicker,
  type RepeatRule,
  writeRepeatRule,
} from 'touchmade/repeat-picker'
import { Text } from 'touchmade/text'

import {
  endsTooEarly,
  everyLeapDay,
  everyMonthOnDate,
  everySecondWeek,
  LAST_OF_JANUARY,
  LEAP_DAY,
  MONDAY,
  sixTimes,
} from '@/examples/dates-and-times/repeat-picker-example'

const meta = {
  title: 'Repeat picker',
  component: RepeatPicker,
  args: {
    defaultValue: everySecondWeek,
    entrance: 'none',
    onValueChange: fn(),
    startDate: MONDAY,
  },
} satisfies Meta<typeof RepeatPicker>

export default meta

type Story = StoryObj<typeof meta>
type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const untilThursday: RepeatRule = {
  ...sixTimes,
  ends: { kind: 'day', day: new Date(2027, 0, 21) },
}

async function choose(
  { canvas, userEvent }: PlayStep,
  listName: string,
  choice: string,
) {
  const list = canvas.getByRole('combobox', {
    name: function startsWithList(name) {
      return name.startsWith(listName)
    },
  })

  await userEvent.click(list)
  await userEvent.click(await screen.findByRole('option', { name: choice }))
}

async function addAndRemoveDays({ args, canvas, userEvent }: PlayStep) {
  const wednesday = canvas.getByRole('button', { name: 'Wednesday' })

  await userEvent.click(wednesday)
  await expect(wednesday).toHaveAttribute('aria-pressed', 'true')
  await expect(args.onValueChange).toHaveBeenLastCalledWith({
    ...everySecondWeek,
    weekdays: ['monday', 'wednesday', 'thursday'],
  })

  await userEvent.click(canvas.getByRole('button', { name: 'Monday' }))
  await expect(canvas.getByText('Starts on Wednesday, January 6')).toBeVisible()
}

async function keepOneDay({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Monday' }))

  const thursday = canvas.getByRole('button', { name: 'Thursday' })

  await userEvent.click(thursday)
  await expect(thursday).toHaveAttribute('aria-pressed', 'true')
  await expect(canvas.getByText('It needs at least one day')).toBeVisible()
}

async function bringTheRuleBack({ args, canvas, userEvent }: PlayStep) {
  const repeats = canvas.getByRole('switch', { name: 'Repeats' })

  await userEvent.click(repeats)
  await expect(args.onValueChange).toHaveBeenLastCalledWith(null)

  await userEvent.click(repeats)
  await expect(args.onValueChange).toHaveBeenLastCalledWith(everySecondWeek)
}

async function rememberTheDays(step: PlayStep) {
  await choose(step, 'Days, weeks, months or years', 'months')
  await expect(step.args.onValueChange).toHaveBeenLastCalledWith({
    unit: 'month',
    interval: 2,
    on: 'date',
    ends: { kind: 'never' },
  })

  await choose(step, 'Days, weeks, months or years', 'weeks')
  await expect(step.args.onValueChange).toHaveBeenLastCalledWith(
    everySecondWeek,
  )
}

async function nameTheUnitAgain(step: PlayStep) {
  const { canvas, userEvent } = step

  await choose(step, 'Days, weeks, months or years', 'days')
  await userEvent.click(canvas.getByRole('button', { name: 'Decrease' }))

  await expect(
    canvas.getByRole('combobox', { name: 'Days, weeks, months or years, day' }),
  ).toBeVisible()
}

async function pickTheLastDay(step: PlayStep) {
  const { args, canvas } = step

  await expect(
    canvas.getByText('Months without this day are skipped'),
  ).toBeVisible()

  await choose(step, 'Which day', 'the last day')
  await expect(args.onValueChange).toHaveBeenLastCalledWith({
    ...everyMonthOnDate,
    on: 'last-day',
  })
  await waitFor(function forgetTheNote() {
    expect(
      canvas.queryByText('Months without this day are skipped'),
    ).not.toBeInTheDocument()
  })
}

async function keepTheEnd(step: PlayStep) {
  await choose(step, 'When it ends', 'on a day')
  await expect(step.args.onValueChange).toHaveBeenLastCalledWith({
    ...sixTimes,
    ends: { kind: 'day', day: new Date(2027, 0, 21) },
  })

  await choose(step, 'When it ends', 'after')
  await expect(step.args.onValueChange).toHaveBeenLastCalledWith(sixTimes)
}

function KeptRule() {
  const [rule, setRule] = useState<RepeatRule | null>(endsTooEarly)

  return (
    <>
      <RepeatPicker
        entrance="none"
        startDate={MONDAY}
        value={rule}
        onValueChange={setRule}
      />
      {rule != null && (
        <>
          <Text testID="can-save">
            {String(hasRepeatProblem(rule, MONDAY) == false)}
          </Text>
          <Text testID="rule-text">{writeRepeatRule(rule, MONDAY)}</Text>
        </>
      )}
    </>
  )
}

async function refuseAnEarlyEnd(step: PlayStep) {
  const { canvas } = step

  await expect(
    canvas.getByText('This ends before the first time'),
  ).toBeVisible()
  await expect(canvas.getByTestId('can-save')).toHaveTextContent('false')

  await choose(step, 'When it ends', 'never')
  await expect(canvas.getByTestId('can-save')).toHaveTextContent('true')
  await expect(canvas.getByTestId('rule-text')).toHaveTextContent(
    'FREQ=WEEKLY;BYDAY=MO,TH',
  )
}

async function offerNothing({ canvas }: PlayStep) {
  for (const button of canvas.getAllByRole('button')) {
    await expect(button).toBeDisabled()
  }

  for (const list of canvas.getAllByRole('combobox')) {
    await expect(list).toHaveAttribute('aria-disabled', 'true')
  }

  await expect(canvas.getByRole('switch')).toHaveAttribute(
    'aria-disabled',
    'true',
  )
}

async function pickAnotherLastDay({ args, canvas, userEvent }: PlayStep) {
  await userEvent.click(
    canvas.getByRole('button', {
      name: 'When it ends, Thursday, January 21, 2027',
    }),
  )
  await userEvent.click(
    await screen.findByRole('button', { name: 'January 25, 2027' }),
  )

  await expect(args.onValueChange).toHaveBeenLastCalledWith({
    ...sixTimes,
    ends: { kind: 'day', day: new Date(2027, 0, 25) },
  })
}

async function readTheLeapYears({ canvas }: PlayStep) {
  await expect(canvas.getByText('Every year on February 29')).toBeVisible()
  await expect(
    canvas.getByText('Years without this day are skipped'),
  ).toBeVisible()
}

export const AWeekdayIsAddedAndRemoved: Story = { play: addAndRemoveDays }

export const TheLastWeekdayStays: Story = { play: keepOneDay }

export const SwitchedOnAgainItIsAsBefore: Story = { play: bringTheRuleBack }

export const TheWeekdaysWaitForTheirTurn: Story = { play: rememberTheDays }

export const OneDayIsNotCalledDays: Story = { play: nameTheUnitAgain }

export const ShortMonthsAreSkippedUntilTheLastDayIsChosen: Story = {
  args: { defaultValue: everyMonthOnDate, startDate: LAST_OF_JANUARY },
  play: pickTheLastDay,
}

export const AnotherKindOfEndIsTheSameDay: Story = {
  args: { defaultValue: sixTimes },
  play: keepTheEnd,
}

export const TheLastDayIsPickedInTheCalendar: Story = {
  args: { defaultValue: untilThursday },
  play: pickAnotherLastDay,
}

export const AnEndBeforeTheStartCannotBeSaved: Story = {
  render: KeptRule,
  play: refuseAnEarlyEnd,
}

export const LeapDaysAreEveryFourYears: Story = {
  args: { defaultValue: everyLeapDay, startDate: LEAP_DAY },
  play: readTheLeapYears,
}

export const DisabledItCannotBeChanged: Story = {
  args: { disabled: true, defaultValue: untilThursday },
  play: offerNothing,
}
