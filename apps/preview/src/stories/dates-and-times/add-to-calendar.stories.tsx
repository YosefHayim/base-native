import type { Meta, StoryObj } from '@storybook/react-native'
import { Linking } from 'react-native'
import { expect, screen, spyOn, waitFor } from 'storybook/test'
import { AddToCalendar, writeCalendarLink } from 'touchmade/add-to-calendar'

import {
  dinner,
  endsTooEarly,
} from '@/examples/dates-and-times/add-to-calendar-example'

const meta = {
  title: 'Add to calendar',
  component: AddToCalendar,
  args: {
    entrance: 'none',
    event: dinner,
  },
} satisfies Meta<typeof AddToCalendar>

export default meta

type Story = StoryObj<typeof meta>
type PlayStep = Parameters<NonNullable<Story['play']>>[0]

// A test must not open other pages or leave files behind.
function keepPagesClosed() {
  spyOn(Linking, 'openURL').mockResolvedValue(undefined)
}

function refuseEveryPage() {
  spyOn(Linking, 'openURL').mockRejectedValue(new Error('No browser'))
}

async function choose({ canvas, userEvent }: PlayStep, name: string) {
  await userEvent.click(canvas.getByRole('button', { name: 'Add to calendar' }))
  await userEvent.click(
    await screen.findByRole('menuitem', {
      name: function startsWithName(shownName) {
        return shownName.startsWith(name)
      },
    }),
  )
}

async function openGoogle(step: PlayStep) {
  await choose(step, 'Google Calendar')
  await expect(Linking.openURL).toHaveBeenCalledWith(
    writeCalendarLink('google', dinner),
  )
  await waitFor(function closeMenu() {
    expect(screen.queryByRole('menuitem')).not.toBeInTheDocument()
  })

  // Nobody knows whether the event was saved on that page.
  await expect(
    step.canvas.getByRole('button', { name: 'Add to calendar' }),
  ).toBeVisible()
}

async function getTheFile(step: PlayStep) {
  const files: Blob[] = []
  const names: string[] = []

  spyOn(URL, 'createObjectURL').mockImplementation(function keepFile(file) {
    if (file instanceof Blob) {
      files.push(file)
    }

    return 'blob:kept'
  })
  spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(
    function keepName(this: HTMLAnchorElement) {
      names.push(this.download)
    },
  )

  await choose(step, 'Apple Calendar')
  await expect(names).toEqual(['Dinner at Nona.ics'])

  const [file] = files
  const text = await file?.text()

  await expect(file?.type).toContain('text/calendar')
  await expect(text).toContain('DTSTART:20270104T213000Z')
}

async function goStraightThere({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Add to calendar' }))
  await expect(Linking.openURL).toHaveBeenCalledWith(
    writeCalendarLink('outlook-work', dinner),
  )
}

async function sayWhatFailed({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Add to calendar' }))
  await waitFor(function readReason() {
    expect(canvas.getAllByText("Google Calendar didn't open")).not.toHaveLength(
      0,
    )
  })
}

async function sayWhyItIsOff({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('button', { name: 'Add to calendar' }))
  await waitFor(function readReason() {
    expect(
      canvas.getAllByText('This event has no valid time yet'),
    ).not.toHaveLength(0)
  })
  await expect(screen.queryByRole('menuitem')).not.toBeInTheDocument()
}

export const GoogleOpensAndNothingIsClaimed: Story = {
  beforeEach: keepPagesClosed,
  play: openGoogle,
}

export const AppleGetsAFile: Story = { play: getTheFile }

export const OneCalendarNeedsNoMenu: Story = {
  args: { calendars: ['outlook-work'] },
  beforeEach: keepPagesClosed,
  play: goStraightThere,
}

export const APageThatDoesNotOpenIsSaid: Story = {
  args: { calendars: ['google'] },
  beforeEach: refuseEveryPage,
  play: sayWhatFailed,
}

export const AnEndBeforeTheStartIsRefused: Story = {
  args: { event: endsTooEarly },
  play: sayWhyItIsOff,
}
