import {
  cleanText,
  type EventForCalendar,
  readDayAfter,
  readWebAddress,
  writeDashedDate,
  writeDate,
  writeMoment,
} from './add-to-calendar-file'

export type OnlineCalendar = 'google' | 'outlook' | 'outlook-work'

type LinkParts = Readonly<Record<string, string>>

const GOOGLE_PAGE = 'https://calendar.google.com/calendar/render'
const OUTLOOK_PATH = 'calendar/0/deeplink/compose'
const MOST_LETTERS_IN_LINK = 6000

// A page of that calendar with everything filled in. The person still saves it
// there. Neither company has a guide for these links. They are the ones that
// their own pages use, last looked up in December 2026.
export function writeCalendarLink(
  calendar: OnlineCalendar,
  event: EventForCalendar,
): string {
  const notes = Array.from(cleanText(event.description ?? ''))
  let shownLetters = notes.length
  let link = writeLink(calendar, event, notes.join(''))

  // Servers refuse very long links, so only the notes get shorter.
  while (link.length > MOST_LETTERS_IN_LINK && shownLetters > 0) {
    shownLetters = Math.floor(shownLetters * 0.8)

    const shortNotes = notes.slice(0, shownLetters).join('').trimEnd()

    link = writeLink(calendar, event, `${shortNotes}…`)
  }

  return link
}

function writeLink(
  calendar: OnlineCalendar,
  event: EventForCalendar,
  notes: string,
): string {
  const notesAndAddress = [notes, readWebAddress(event) ?? '']
    .filter(function isWritten(part) {
      return part != ''
    })
    .join('\n\n')

  switch (calendar) {
    case 'google':
      return joinLink(GOOGLE_PAGE, listGoogleParts(event, notesAndAddress))

    case 'outlook':
      return joinLink(
        `https://outlook.live.com/${OUTLOOK_PATH}`,
        listOutlookParts(event, notesAndAddress),
      )

    case 'outlook-work':
      return joinLink(
        `https://outlook.office.com/${OUTLOOK_PATH}`,
        listOutlookParts(event, notesAndAddress),
      )
  }
}

function listGoogleParts(event: EventForCalendar, notes: string): LinkParts {
  let dates = `${writeMoment(event.from)}/${writeMoment(event.to)}`

  if (event.allDay) {
    dates = `${writeDate(event.from)}/${writeDate(readDayAfter(event.to))}`
  }

  return {
    action: 'TEMPLATE',
    text: cleanText(event.title),
    dates,
    details: notes,
    location: cleanText(event.place ?? ''),
  }
}

function listOutlookParts(event: EventForCalendar, notes: string): LinkParts {
  const parts = {
    path: '/calendar/action/compose',
    rru: 'addevent',
    subject: cleanText(event.title),
    body: writeForPage(notes),
    location: cleanText(event.place ?? ''),
  }

  if (event.allDay) {
    return {
      ...parts,
      allday: 'true',
      startdt: writeDashedDate(event.from),
      enddt: writeDashedDate(readDayAfter(event.to)),
    }
  }

  return {
    ...parts,
    startdt: writeDashedMoment(event.from),
    enddt: writeDashedMoment(event.to),
  }
}

// Outlook reads the notes as a web page, where a new line and a < are lost.
function writeForPage(notes: string): string {
  return notes
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('\n', '<br>')
}

// 2027-01-04T08:30:00Z
function writeDashedMoment(moment: Date): string {
  const [secondsAndMore = ''] = moment.toISOString().split('.')

  return `${secondsAndMore}Z`
}

// A space becomes %20 and never a plus, which Outlook would show.
function joinLink(page: string, parts: LinkParts): string {
  const writtenParts = Object.entries(parts)
    .filter(function isWritten([, words]) {
      return words != ''
    })
    .map(function writePart([name, words]) {
      return `${name}=${encodeURIComponent(words)}`
    })

  return `${page}?${writtenParts.join('&')}`
}
