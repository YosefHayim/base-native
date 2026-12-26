import { DevelopingPhoto } from 'base-native/developing-photo'

import copy from '@/copy/developing-photo.json'

import { createPlayground } from '../playground-section/playground'

export const developingPhotoPlayground = createPlayground({
  control: DevelopingPhoto,
  apiRows: copy.api,
  importsByPath: {
    'base-native/developing-photo': { DevelopingPhoto },
  },
  start: <DevelopingPhoto />,
})
