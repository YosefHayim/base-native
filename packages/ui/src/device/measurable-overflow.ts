import { Platform } from 'react-native'

// For a box that cuts its children and still measures their full size. A phone
// lays out children no larger than a hidden box, but as large as they want in a
// scrolling one. A browser measures them in both, and would draw a scrollbar.
export function pickMeasurableOverflow(): 'hidden' | 'scroll' {
  if (Platform.OS == 'web') {
    return 'hidden'
  }

  return 'scroll'
}
