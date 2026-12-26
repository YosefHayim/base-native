import { ShareSheet } from 'base-native/share-sheet'

import copy from '@/copy/share-sheet.json'

import { createPlayground } from '../playground-section/playground'

export const shareSheetPlayground = createPlayground({
  control: ShareSheet,
  apiRows: copy.api,
  importsByPath: {
    'base-native/share-sheet': { ShareSheet },
  },
  start: <ShareSheet />,
})
