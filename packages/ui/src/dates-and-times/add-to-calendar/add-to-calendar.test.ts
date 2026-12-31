import { describe, expect, test } from 'vitest'

import {
  type CalendarChoice,
  listShownCalendars,
} from './add-to-calendar-choices'
import {
  canBeSaved,
  type EventForCalendar,
  writeCalendarFile,
  writeFileName,
} from './add-to-calendar-file'
import { type OnlineCalendar, writeCalendarLink } from './add-to-calendar-links'
import { englishAddToCalendarWords } from './add-to-calendar-words'

const WRITTEN_AT = new Date('2026-12-29T10:00:00Z')

const dinner: EventForCalendar = {
  id: 'table-482@example.com',
  title: 'Dinner at Nona',
  from: new Date('2027-01-04T21:30:00Z'),
  to: new Date('2027-01-05T00:15:00Z'),
}

const holiday: EventForCalendar = {
  ...dinner,
  title: 'Lisbon',
  from: new Date(2027, 1, 27),
  to: new Date(2027, 1, 28),
  allDay: true,
}

function readFileLines(event: EventForCalendar): readonly string[] {
  const file = writeCalendarFile(event, WRITTEN_AT)

  return file.replaceAll('\r\n ', '').split('\r\n')
}

function readLinkParts(calendar: OnlineCalendar, event: EventForCalendar) {
  const { searchParams } = new URL(writeCalendarLink(calendar, event))

  return Object.fromEntries(searchParams)
}

function countBytes(line: string): number {
  return new Blob([line], { type: 'text/plain', lastModified: 0 }).size
}

describe('the file of an event', function describeFile() {
  test('has everything that a calendar asks for', function writesFile() {
    expect(readFileLines(dinner)).toEqual([
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Touchmade//Add to calendar//EN',
      'BEGIN:VEVENT',
      'UID:table-482@example.com',
      'DTSTAMP:20261229T100000Z',
      'DTSTART:20270104T213000Z',
      'DTEND:20270105T001500Z',
      'SUMMARY:Dinner at Nona',
      'END:VEVENT',
      'END:VCALENDAR',
      '',
    ])
  })

  test('ends an all-day event on the day after its last day', function endsDayLater() {
    const lines = readFileLines(holiday)

    expect(lines).toContain('DTSTART;VALUE=DATE:20270227')
    expect(lines).toContain('DTEND;VALUE=DATE:20270301')
  })

  test('keeps signs and new lines inside their text', function escapesText() {
    const lines = readFileLines({
      ...dinner,
      title: 'Wine, cheese; and a \\',
      description: 'Bring ID\r\nEND:VEVENT\rBEGIN:VALARM',
    })

    expect(lines).toContain('SUMMARY:Wine\\, cheese\\; and a \\\\')
    expect(lines).toContain('DESCRIPTION:Bring ID\\nEND:VEVENT\\nBEGIN:VALARM')
    expect(lines).not.toContain('BEGIN:VALARM')
  })

  test('has no line above 75 bytes, and cuts no letter in two', function foldsLines() {
    const title = 'ארוחת ערב עם המשפחה 🎂 '.repeat(12).trim()
    const file = writeCalendarFile({ ...dinner, title }, WRITTEN_AT)

    for (const line of file.split('\r\n')) {
      expect(countBytes(line)).toBeLessThanOrEqual(75)
      expect(line.isWellFormed()).toBe(true)
    }

    expect(readFileLines({ ...dinner, title })).toContain(`SUMMARY:${title}`)
  })

  test('takes only an address of the web', function refusesAddress() {
    const safe = { ...dinner, url: 'https://example.com/t/482' }
    const twoLines = { ...dinner, url: 'https://example.com\r\nATTACH:x' }
    const script = { ...dinner, url: 'javascript:alert(1)' }

    expect(readFileLines(safe)).toContain('URL:https://example.com/t/482')
    expect(writeCalendarFile(twoLines)).not.toContain('ATTACH')
    expect(writeCalendarFile(script)).not.toContain('javascript')
  })

  test('has a name that a phone can save', function namesFile() {
    expect(writeFileName({ ...dinner, title: 'Dinner: 7/8' })).toBe(
      'Dinner 78.ics',
    )
    expect(writeFileName({ ...dinner, title: ' \n' })).toBe('event.ics')
    expect(writeFileName({ ...dinner, title: 'תור לספר' })).toBe('תור לספר.ics')
  })
})

describe('the links', function describeLinks() {
  test('open Google with the event filled in', function writesGoogle() {
    const event = {
      ...dinner,
      description: 'Table for 2 & a dog',
      place: 'Rua Áurea 5',
      url: 'https://example.com/t/482',
    }

    expect(readLinkParts('google', event)).toEqual({
      action: 'TEMPLATE',
      text: 'Dinner at Nona',
      dates: '20270104T213000Z/20270105T001500Z',
      details: 'Table for 2 & a dog\n\nhttps://example.com/t/482',
      location: 'Rua Áurea 5',
    })
    expect(readLinkParts('google', holiday)['dates']).toBe('20270227/20270301')
  })

  test('open Outlook at home and at work', function writesOutlook() {
    const event = { ...dinner, description: 'Pay < 50\nBring ID' }

    expect(readLinkParts('outlook', event)).toMatchObject({
      rru: 'addevent',
      startdt: '2027-01-04T21:30:00Z',
      enddt: '2027-01-05T00:15:00Z',
      body: 'Pay &lt; 50<br>Bring ID',
    })
    expect(readLinkParts('outlook', holiday)).toMatchObject({
      allday: 'true',
      startdt: '2027-02-27',
      enddt: '2027-03-01',
    })
    expect(writeCalendarLink('outlook', dinner)).toContain(
      'https://outlook.live.com/',
    )
    expect(writeCalendarLink('outlook-work', dinner)).toContain(
      'https://outlook.office.com/',
    )
  })

  test('write a space so that Outlook shows no plus', function writesSpaces() {
    expect(writeCalendarLink('outlook', dinner)).toContain('Dinner%20at%20Nona')
  })

  test('shorten long notes and keep the address', function shortensNotes() {
    const event = {
      ...dinner,
      description: 'שלום 🎂 '.repeat(2000),
      url: 'https://example.com/t/482',
    }

    for (const calendar of ['google', 'outlook'] as const) {
      const link = writeCalendarLink(calendar, event)

      expect(link.length).toBeLessThanOrEqual(6000)
      expect(link.length).toBeGreaterThan(4000)
      expect(link).toContain(encodeURIComponent('https://example.com/t/482'))
    }
  })

  test('survive half an emoji of a title that was cut', function survivesCut() {
    const title = 'Party 🎂'.slice(0, -1)

    expect(readLinkParts('google', { ...dinner, title })['text']).toBe('Party ')
  })
})

describe('an event that can be saved', function describeTimes() {
  test('ends after it starts', function checksTimes() {
    expect(canBeSaved(dinner)).toBe(true)
    expect(canBeSaved({ ...dinner, to: dinner.from })).toBe(true)
    expect(canBeSaved({ ...dinner, to: new Date('2027-01-01') })).toBe(false)
    expect(canBeSaved({ ...dinner, from: new Date('later') })).toBe(false)
  })

  test('can be one whole day, whatever the hours say', function checksDays() {
    const from = new Date(2027, 0, 4, 18)
    const to = new Date(2027, 0, 4)

    expect(canBeSaved({ ...dinner, from, to, allDay: true })).toBe(true)
  })
})

describe('the calendars that are offered', function describeOffer() {
  const everyChoice: readonly CalendarChoice[] = [
    'apple',
    'google',
    'outlook',
    'other',
  ]

  function listWays(system: string, isHandledByApp: boolean, hasFile: boolean) {
    const calendars = listShownCalendars({
      choices: everyChoice,
      system,
      isHandledByApp,
      canOpenFile: hasFile,
      words: englishAddToCalendarWords,
    })

    return calendars.map(function readWay({ name, way }) {
      return `${name}: ${way}`
    })
  }

  test('are all there in a browser', function offersInBrowser() {
    expect(listWays('web', false, true)).toEqual([
      'Apple Calendar: file',
      'Google Calendar: page',
      'Outlook: page',
      'Other calendar: file',
    ])
  })

  test('leave out a file that a phone could not open', function offersOnPhone() {
    const pages = ['Google Calendar: page', 'Outlook: page']

    expect(listWays('ios', false, false)).toEqual(pages)
    expect(listWays('android', false, false)).toEqual(pages)
    expect(listWays('ios', true, false)).toEqual([
      'Apple Calendar: app',
      ...pages,
    ])
  })

  test('never offer Apple on Android', function offersOnAndroid() {
    expect(listWays('android', true, true)).toEqual([
      'Phone calendar: app',
      'Google Calendar: page',
      'Outlook: page',
      'Other calendar: file',
    ])
  })
})
