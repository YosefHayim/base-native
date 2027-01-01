import { useDesign } from 'touchmade/design-provider'

import { usePageTheme } from '@/docs/theme/use-page-theme'

import { createDesignFromSettings, type DesignSettings } from './settings'

// The pictures lie on this page and not on the phone, so they take the color
// that can be seen here.
export function usePaint(settings: DesignSettings) {
  const pageTheme = usePageTheme()
  const { foreground } = useDesign()

  if (settings.brand == null) {
    return foreground
  }

  return createDesignFromSettings(settings)[pageTheme].primary
}
