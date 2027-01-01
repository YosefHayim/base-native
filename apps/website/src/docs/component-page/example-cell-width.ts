import { useWindowDimensions, type ViewStyle } from 'react-native'

import type { ExampleSpan } from './example-case'

// The web has rules for this in component-page-rules.ts, so that a page that is
// built ahead of time has its tiles in place before its window is known.
export function useExampleCellWidth(span: ExampleSpan): ViewStyle | null {
  const { width: windowWidth } = useWindowDimensions()
  const isPhone = windowWidth < 640

  if (span == 'gallery' && isPhone) {
    return { width: '50%' }
  }

  if (span == 'full' || isPhone) {
    return { width: '100%' }
  }

  if (span == 'quarter' && windowWidth >= 1240) {
    return { width: '25%' }
  }

  if (span == 'third' || span == 'gallery') {
    return { width: '33.333%' }
  }

  return { width: '50%' }
}
