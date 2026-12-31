// No React Native in here, so your server can write the same file.
export interface EventForCalendar {
  // The same id again changes the event instead of adding another one. Calendars
  // compare it with every other event, so end it with your own domain.
  id: string
  title: string
  from: Date
  // The end. An all-day event names its last day here.
  to: Date
  allDay?: boolean | undefined
  description?: string | undefined
  place?: string | undefined
  url?: string | undefined
}

const LINE_BREAK = '\r\n'
const MOST_BYTES_IN_LINE = 75
const LAST_CONTROL_SIGN = 31
const DELETE_SIGN = 127
const FIRST_HALF_LETTER = 0xd800
const LAST_HALF_LETTER = 0xdfff
const MOST_LETTERS_IN_NAME = 60
const SIGNS_NOT_IN_FILE_NAMES = '\\/:*?"<>|'
const WEB_ADDRESS_STARTS = ['https://', 'http://']

// Without a real start and end there is nothing to save.
export function canBeSaved({ from, to, allDay }: EventForCalendar): boolean {
  if (allDay) {
    return readDayAfter(to).getTime() > from.getTime()
  }

  return to.getTime() >= from.getTime()
}

// The event as a file that every calendar opens (iCalendar, RFC 5545).
export function writeCalendarFile(
  event: EventForCalendar,
  writtenAt: Date = new Date(),
): string {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Touchmade//Add to calendar//EN',
    'BEGIN:VEVENT',
    `UID:${writeText(event.id)}`,
    `DTSTAMP:${writeMoment(writtenAt)}`,
    ...writeTimes(event),
    `SUMMARY:${writeText(event.title)}`,
  ]

  if (event.description != null) {
    lines.push(`DESCRIPTION:${writeText(event.description)}`)
  }

  if (event.place != null) {
    lines.push(`LOCATION:${writeText(event.place)}`)
  }

  const address = readWebAddress(event)

  if (address != null) {
    lines.push(`URL:${address}`)
  }

  lines.push('END:VEVENT', 'END:VCALENDAR')

  const foldedLines = lines.map(foldLine)

  return `${foldedLines.join(LINE_BREAK)}${LINE_BREAK}`
}

// Times are written in UTC, so everybody sees them on their own clock.
function writeTimes({ from, to, allDay }: EventForCalendar): readonly string[] {
  if (allDay) {
    return [
      `DTSTART;VALUE=DATE:${writeDate(from)}`,
      `DTEND;VALUE=DATE:${writeDate(readDayAfter(to))}`,
    ]
  }

  return [`DTSTART:${writeMoment(from)}`, `DTEND:${writeMoment(to)}`]
}

// Calendars end an all-day event on the day that it no longer fills.
export function readDayAfter(day: Date): Date {
  return new Date(day.getFullYear(), day.getMonth(), day.getDate() + 1)
}

// 20270104
export function writeDate(day: Date): string {
  return writeDashedDate(day).replaceAll('-', '')
}

// 2027-01-04
export function writeDashedDate(day: Date): string {
  const year = String(day.getFullYear()).padStart(4, '0')
  const month = String(day.getMonth() + 1).padStart(2, '0')
  const date = String(day.getDate()).padStart(2, '0')

  return `${year}-${month}-${date}`
}

// 20270104T083000Z
export function writeMoment(moment: Date): string {
  const [secondsAndMore = ''] = moment.toISOString().split('.')

  return `${secondsAndMore.replaceAll('-', '').replaceAll(':', '')}Z`
}

// A new line in a text must not start a new line of the file.
function writeText(text: string): string {
  return cleanText(text)
    .replaceAll('\\', '\\\\')
    .replaceAll(';', '\\;')
    .replaceAll(',', '\\,')
    .replaceAll('\n', '\\n')
}

// Leaves out signs that nobody sees, and half an emoji from a text that was cut.
// Both make a file or a link that can't be read.
export function cleanText(text: string): string {
  const linesOfText = text.replaceAll('\r\n', '\n').replaceAll('\r', '\n')

  return Array.from(linesOfText).filter(isReadable).join('')
}

function isReadable(letter: string): boolean {
  const code = letter.codePointAt(0) ?? 0

  if (letter == '\n' || letter == '\t') {
    return true
  }

  if (code >= FIRST_HALF_LETTER && code <= LAST_HALF_LETTER) {
    return false
  }

  return code > LAST_CONTROL_SIGN && code != DELETE_SIGN
}

// Only an address of the web, without anything that would break the line.
export function readWebAddress({ url }: EventForCalendar): string | null {
  if (url == null) {
    return null
  }

  const address = url.trim()
  const smallAddress = address.toLowerCase()

  const isWebAddress = WEB_ADDRESS_STARTS.some(function isStart(start) {
    return smallAddress.startsWith(start)
  })
  const hasGap = Array.from(address).some(function breaksAddress(letter) {
    return letter.trim() == '' || isReadable(letter) == false
  })

  if (isWebAddress == false || hasGap) {
    return null
  }

  return address
}

// A line has room for 75 bytes. The rest goes to the next one, after a space.
// A Hebrew letter has two bytes and an emoji four, and none is cut in two.
function foldLine(line: string): string {
  const pieces: string[] = []
  let piece = ''
  let bytes = 0

  for (const letter of line) {
    const letterBytes = countBytes(letter)

    if (bytes + letterBytes > MOST_BYTES_IN_LINE) {
      pieces.push(piece)
      piece = ' '
      bytes = 1
    }

    piece += letter
    bytes += letterBytes
  }

  return [...pieces, piece].join(LINE_BREAK)
}

function countBytes(letter: string): number {
  const code = letter.codePointAt(0) ?? 0

  if (code < 0x80) {
    return 1
  }

  if (code < 0x800) {
    return 2
  }

  if (code < 0x10000) {
    return 3
  }

  return 4
}

// "Dinner: 7/8" becomes "Dinner 78.ics", because phones refuse some signs.
export function writeFileName({ title }: EventForCalendar): string {
  const letters = Array.from(cleanText(title)).filter(
    function fitsInName(letter) {
      return SIGNS_NOT_IN_FILE_NAMES.includes(letter) == false
    },
  )
  const shortTitle = letters.slice(0, MOST_LETTERS_IN_NAME).join('')
  const name = shortTitle.replaceAll('\n', ' ').trim()

  if (name == '') {
    return 'event.ics'
  }

  return `${name}.ics`
}
