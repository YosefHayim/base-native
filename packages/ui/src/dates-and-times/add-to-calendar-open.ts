import { Linking } from 'react-native'

export interface CalendarFile {
  text: string
  name: string
  // The same file on your own server.
  url: string | undefined
}

// A phone opens the file only from an address, so there it needs one.
export function canOpenFile(url: string | undefined): boolean {
  return url != null
}

export async function openCalendarFile({ url }: CalendarFile): Promise<void> {
  if (url == null) {
    throw new Error('A phone needs fileUrl or onAddToPhone')
  }

  await Linking.openURL(url)
}
