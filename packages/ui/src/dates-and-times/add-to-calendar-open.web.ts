import type { CalendarFile } from './add-to-calendar-open'

interface PageLink {
  href: string
  download: string
  click: () => void
}

declare const document: { createElement: (name: 'a') => PageLink }

declare const URL: {
  createObjectURL: (file: Blob) => string
  revokeObjectURL: (address: string) => void
}

// A browser can write the file by itself.
export function canOpenFile(_url: string | undefined): boolean {
  return true
}

// The address of a real file is better on an iPhone, where other browsers than
// Safari may not take a file that the page wrote.
export async function openCalendarFile({
  text,
  name,
  url,
}: CalendarFile): Promise<void> {
  const link = document.createElement('a')

  link.download = name

  if (url != null) {
    link.href = url
    link.click()
    return
  }

  // React Native asks for lastModified and the types of a browser don't know it,
  // so the two are happy only with an object that has a name.
  const about = {
    type: 'text/calendar;charset=utf-8',
    lastModified: Date.now(),
  }
  const file = new Blob([text], about)
  const address = URL.createObjectURL(file)

  link.href = address
  link.click()

  // Safari reads the file a moment after the press.
  setTimeout(function forgetFile() {
    URL.revokeObjectURL(address)
  }, READS_FILE_WITHIN)
}

const READS_FILE_WITHIN = 60_000
