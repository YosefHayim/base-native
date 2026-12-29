import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { expect, fn, screen, waitFor } from 'storybook/test'
import { Text } from 'touchmade/text'
import {
  hasHoursProblem,
  type WeekHours,
  WeeklyHours,
} from 'touchmade/weekly-hours'

import copy from '@/copy/weekly-hours.json'

const meta = {
  title: 'Weekly hours',
  component: WeeklyHours,
  args: {
    clock: 24,
    defaultValue: copy.salonHours,
    entrance: 'none',
    onValueChange: fn(),
    weekStartsOn: 'monday',
  },
} satisfies Meta<typeof WeeklyHours>

export default meta

type Story = StoryObj<typeof meta>
type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const TUESDAY_AFTERNOON = new Date(2027, 0, 5, 15, 20)
const SATURDAY_NIGHT = new Date(2027, 0, 9, 1, 30)

function openDay({ canvas, userEvent }: PlayStep, dayName: string) {
  const day = canvas.getByRole('button', {
    name: function startsWithDay(name) {
      return name.startsWith(`${dayName},`)
    },
  })

  return userEvent.click(day)
}

async function giveHoursBack({ args, canvas, userEvent }: PlayStep) {
  const tuesday = canvas.getByRole('switch', { name: 'Tuesday' })

  await userEvent.click(tuesday)
  await expect(args.onValueChange).toHaveBeenLastCalledWith(
    expect.objectContaining({ tuesday: [] }),
  )

  await userEvent.click(tuesday)
  await expect(args.onValueChange).toHaveBeenLastCalledWith(
    expect.objectContaining({ tuesday: copy.salonHours.tuesday }),
  )
}

async function changeAndAddHours(step: PlayStep) {
  const { args, canvas, userEvent } = step

  await openDay(step, 'Monday')

  const closing = canvas.getByRole('textbox', {
    name: 'Monday, hours 1, closes',
  })

  await userEvent.clear(closing)
  await userEvent.type(closing, '1300{Enter}')
  await userEvent.click(canvas.getByRole('button', { name: 'Add hours' }))

  await expect(args.onValueChange).toHaveBeenLastCalledWith(
    expect.objectContaining({
      monday: [
        { opens: '09:00', closes: '13:00' },
        { opens: '14:00', closes: '18:00' },
      ],
    }),
  )
}

async function copyToTheWeekend(step: PlayStep) {
  const { args, canvas, userEvent } = step

  await openDay(step, 'Tuesday')
  await userEvent.click(
    canvas.getByRole('button', { name: 'Copy to other days' }),
  )
  await userEvent.click(await screen.findByRole('checkbox', { name: 'Sat' }))
  await userEvent.click(screen.getByRole('checkbox', { name: 'Sun' }))
  await userEvent.click(screen.getByRole('button', { name: 'Copy' }))

  await expect(args.onValueChange).toHaveBeenLastCalledWith({
    ...copy.salonHours,
    saturday: copy.salonHours.tuesday,
    sunday: copy.salonHours.tuesday,
  })
  await waitFor(function sayIt() {
    expect(canvas.getByText('Tuesday is copied')).toBeInTheDocument()
  })
}

function KeptWeek() {
  const [weekHours, setWeekHours] = useState<WeekHours>({
    friday: [{ opens: '20:00', closes: '02:00' }],
    saturday: [{ opens: '03:00', closes: '09:00' }],
  })

  return (
    <>
      <WeeklyHours
        clock={24}
        entrance="none"
        value={weekHours}
        onValueChange={setWeekHours}
      />
      <Text testID="can-save">
        {String(hasHoursProblem(weekHours) == false)}
      </Text>
    </>
  )
}

async function refuseALongNight(step: PlayStep) {
  const { canvas, userEvent } = step

  await openDay(step, 'Friday')
  await expect(canvas.getByText('Closes on Saturday')).toBeVisible()

  const closing = canvas.getByRole('textbox', {
    name: 'Friday, hours 1, closes',
  })

  await userEvent.clear(closing)
  await userEvent.type(closing, '0400{Enter}')

  await expect(canvas.getByText('Still open when Saturday opens')).toBeVisible()
  await expect(closing).toHaveAttribute('aria-invalid', 'true')
  await expect(canvas.getByTestId('can-save')).toHaveTextContent('false')
}

async function readTheAfternoon({ canvas }: PlayStep) {
  await expect(canvas.getByText('Open until 18:00')).toBeVisible()
  await expect(canvas.queryAllByRole('switch')).toHaveLength(0)
}

async function readTheNight({ canvas }: PlayStep) {
  await expect(canvas.getByText('Open until 02:00')).toBeVisible()
}

export const AClosedDayKeepsItsHours: Story = { play: giveHoursBack }

export const HoursAreTypedAndAdded: Story = { play: changeAndAddHours }

export const ADayIsCopiedToOthers: Story = { play: copyToTheWeekend }

export const ANightMayNotRunIntoTheNextDay: Story = {
  render: KeptWeek,
  play: refuseALongNight,
}

export const CustomersReadUntilWhenItIsOpen: Story = {
  args: { readOnly: true, now: TUESDAY_AFTERNOON },
  play: readTheAfternoon,
}

export const FridayNightIsStillOpenOnSaturday: Story = {
  args: { readOnly: true, now: SATURDAY_NIGHT },
  play: readTheNight,
}
