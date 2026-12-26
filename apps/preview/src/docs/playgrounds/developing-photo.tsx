import { DevelopingPhoto } from 'base-native/developing-photo'

import copy from '@/copy/developing-photo.json'

import { createPlayground } from '../playground-section/playground'

// A small drawn picture. Your app gives its photo's own address.
const LIGHTHOUSE =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20'><path fill='lightsteelblue' d='M0 0h20v20H0z'/><path fill='peachpuff' d='M0 8h20v4H0z'/><path fill='lemonchiffon' d='M13 5L0 2v5z'/><path fill='seashell' d='M12 6h2l1 6h-4z'/><path fill='firebrick' d='M12 8h2v1h-2zM12 4h2v2h-2z'/><path fill='steelblue' d='M0 12h20v8H0z'/><path fill='midnightblue' d='M8 12l3-1h4l4 1zM1 20l7-5 5 5z'/></svg>"

export const developingPhotoPlayground = createPlayground({
  control: DevelopingPhoto,
  apiRows: copy.api,
  importsByPath: {
    'base-native/developing-photo': { DevelopingPhoto },
  },
  start: (
    <DevelopingPhoto
      caption={copy.showcase.caption}
      label={copy.pictureLabel}
      progress={0.7}
      seconds={3}
      source={{ uri: LIGHTHOUSE }}
    />
  ),
  leavesOut: ['children'],
  kinds: {
    progress: { type: 'number', least: 0, most: 1, step: 0.05 },
    seconds: { type: 'number', least: 1, most: 20, step: 1 },
    ratio: { type: 'number', least: 0.5, most: 2, step: 0.1 },
  },
})
