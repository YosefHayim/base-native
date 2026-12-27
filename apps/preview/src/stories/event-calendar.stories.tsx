import type { Meta, StoryObj } from '@storybook/react-native'
import { type CalendarEvent, EventCalendar } from 'base-native/event-calendar'
import { useState } from 'react'
import { Button, Text, View } from 'react-native'
import { expect } from 'storybook/test'

import {
  familyEvents,
  studioEvents,
  studioNow,
} from '@/pages/event-calendar-events'
import { EventCalendarShowcase } from '@/pages/event-calendar-showcase'

const meta = {
  title: 'Event calendar',
  component: EventCalendarShowcase,
} satisfies Meta<typeof EventCalendarShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function waitForFrame() {
  return new Promise(function resolveLater(resolve) {
    requestAnimationFrame(resolve)
  })
}

async function waitForDrawing() {
  await waitForFrame()
  await waitForFrame()
}

function describeDragDown(target: HTMLElement, movedDown: number) {
  const place = target.getBoundingClientRect()
  const across = place.left + place.width / 2
  const start = place.top + 12

  function readSpot(down: number) {
    return { clientX: across, pageX: across, clientY: down, pageY: down }
  }

  return [
    { keys: '[MouseLeft>]', target, coords: readSpot(start) },
    { target, coords: readSpot(start + movedDown / 2) },
    { target, coords: readSpot(start + movedDown) },
    { keys: '[/MouseLeft]', target, coords: readSpot(start + movedDown) },
  ]
}

async function movesAnEvent({ canvas, userEvent }: PlayStep) {
  await waitForDrawing()

  const glazing = canvas.getByRole('button', { name: /^Glaze class/ })

  await userEvent.pointer(describeDragDown(glazing, 32))
  await expect(glazing).toHaveAccessibleName(/10:30.*1:00/)

  await userEvent.click(canvas.getByRole('button', { name: 'Undo' }))
  await expect(glazing).toHaveAccessibleName(/10:00.*12:30/)
}

async function movesWithTheKeyboard({ canvas, userEvent }: PlayStep) {
  await waitForDrawing()

  const lunch = canvas.getByRole('button', { name: /^Team lunch/ })

  lunch.focus()
  await userEvent.keyboard('{ArrowDown}{Shift>}{ArrowDown}{/Shift}')
  await expect(lunch).toHaveAccessibleName(/12:45.*2:00/)
  await expect(lunch).toHaveFocus()
}

async function hidesACalendar({ canvas, userEvent }: PlayStep) {
  await waitForDrawing()
  await userEvent.click(canvas.getByRole('checkbox', { name: 'School' }))
  await expect(
    canvas.queryByRole('button', { name: /^School trip/ }),
  ).toBeNull()
  await expect(canvas.getByRole('button', { name: /^Dentist/ })).toBeVisible()

  await userEvent.click(canvas.getByRole('checkbox', { name: 'School' }))
  await expect(
    canvas.getByRole('button', { name: /^School trip/ }),
  ).toHaveAccessibleName(/School$/)
}

function showFamily() {
  return <EventCalendar defaultEvents={familyEvents} now={studioNow} />
}

async function opensAFullDay({ canvas, userEvent }: PlayStep) {
  await waitForDrawing()
  await userEvent.click(
    canvas.getByRole('button', { name: /^\d more, Wednesday, March 17/ }),
  )
  await waitForDrawing()

  await expect(canvas.getByRole('tab', { name: 'Day' })).toHaveAttribute(
    'aria-selected',
    'true',
  )
  await expect(
    canvas.getByRole('button', { name: /^Evening class/ }),
  ).toBeInTheDocument()
}

function showMonth() {
  return (
    <EventCalendar
      defaultEvents={studioEvents}
      defaultView="month"
      now={studioNow}
    />
  )
}

function showReadOnly() {
  return <EventCalendar events={familyEvents} now={studioNow} />
}

async function staysWhereItIs({ canvas }: PlayStep) {
  await waitForDrawing()
  await expect(canvas.queryByRole('button', { name: /^Dentist/ })).toBeNull()
}

function CalendarOnLockedPage() {
  const [isLifted, setIsLifted] = useState(false)
  const [isShown, setIsShown] = useState(true)

  function hideCalendar() {
    setIsShown(false)
  }

  return (
    <View>
      {isShown && (
        <EventCalendar
          defaultEvents={familyEvents}
          now={studioNow}
          onLiftedChange={setIsLifted}
        />
      )}
      <Text>{isLifted && 'Page is locked'}</Text>
      <Button onPress={hideCalendar} title="Hide calendar" />
    </View>
  )
}

function showOnLockedPage() {
  return <CalendarOnLockedPage />
}

async function locksThePageOnlyWhileHeld({ canvas, userEvent }: PlayStep) {
  await waitForDrawing()

  const dentist = canvas.getByRole('button', { name: /^Dentist/ })
  const drag = describeDragDown(dentist, 32)

  await userEvent.pointer(drag.slice(0, 3))
  await expect(canvas.getByText('Page is locked')).toBeVisible()

  await userEvent.pointer(drag.slice(3))
  await expect(canvas.queryByText('Page is locked')).toBeNull()

  await userEvent.pointer(describeDragDown(dentist, 32).slice(0, 3))
  await expect(canvas.getByText('Page is locked')).toBeVisible()

  canvas.getByRole('button', { name: 'Hide calendar' }).click()
  await waitForDrawing()
  await expect(canvas.queryByText('Page is locked')).toBeNull()
}

function CalendarOfApp() {
  const [events, setEvents] = useState<readonly CalendarEvent[]>(familyEvents)

  function saveEvent(changedEvent: CalendarEvent) {
    setEvents(function replaceEvent(currentEvents) {
      return currentEvents.map(function pickEvent(event) {
        if (event.id == changedEvent.id) {
          return changedEvent
        }

        return event
      })
    })
  }

  function renameDentist() {
    setEvents(function renameEvents(currentEvents) {
      return currentEvents.map(function renameEvent(event) {
        if (event.title == 'Dentist') {
          return { ...event, title: 'Eye doctor' }
        }

        return event
      })
    })
  }

  return (
    <View>
      <EventCalendar
        events={events}
        now={studioNow}
        onEventChange={saveEvent}
      />
      <Button onPress={renameDentist} title="Rename" />
    </View>
  )
}

function showCalendarOfApp() {
  return <CalendarOfApp />
}

async function undoKeepsANewTitle({ canvas, userEvent }: PlayStep) {
  await waitForDrawing()

  const dentist = canvas.getByRole('button', { name: /^Dentist/ })
  const wordsBefore = dentist.getAttribute('aria-label') ?? ''

  dentist.focus()
  await userEvent.keyboard('{ArrowDown}')
  await userEvent.click(canvas.getByRole('button', { name: 'Rename' }))
  await userEvent.click(canvas.getByRole('button', { name: 'Undo' }))

  await expect(
    canvas.getByRole('button', { name: /^Eye doctor/ }),
  ).toHaveAccessibleName(wordsBefore.replace('Dentist', 'Eye doctor'))
}

export const Moved: Story = { play: movesAnEvent }

export const UndoKeepsTheTitle: Story = {
  render: showCalendarOfApp,
  play: undoKeepsANewTitle,
}

export const PageLockedWhileHeld: Story = {
  render: showOnLockedPage,
  play: locksThePageOnlyWhileHeld,
}

export const MovedByKeyboard: Story = { play: movesWithTheKeyboard }

export const HiddenCalendar: Story = {
  render: showFamily,
  play: hidesACalendar,
}

export const FullDay: Story = { render: showMonth, play: opensAFullDay }

export const OnlyToRead: Story = {
  render: showReadOnly,
  play: staysWhereItIs,
}
