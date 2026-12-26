import { PhotoPile } from 'base-native/photo-pile'

import copy from '@/copy/photo-pile.json'

import { createPlayground } from '../playground-section/playground'

export const photoPilePlayground = createPlayground({
  control: PhotoPile,
  apiRows: copy.api,
  importsByPath: {
    'base-native/photo-pile': { PhotoPile },
  },
  start: <PhotoPile />,
})
