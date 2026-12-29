import { Platform } from 'react-native'

import { siteUrl } from '@/docs/shell/docs-urls'

// The files are part of the website. A phone gets them from there.
export function findMedia(fileName: string) {
  if (Platform.OS == 'web') {
    return `/media/${fileName}`
  }

  return `${siteUrl}/media/${fileName}`
}
