import { Picture } from 'touchmade/picture'

import copy from '@/copy/picture.json'

import { createPlayground } from '@/docs/playground-section/playground'

const pictureWidth = { width: 280, maxWidth: '100%' } as const

export const picturePlayground = createPlayground({
  control: Picture,
  apiRows: copy.api,
  importsByPath: { 'touchmade/picture': { Picture } },
  start: (
    <Picture
      fit="cover"
      label={copy.playgroundLabel}
      previewColor={copy.previewColor}
      ratio={1.25}
      source={{ uri: copy.playgroundAddress }}
      style={pictureWidth}
      zoom={1}
    />
  ),
  kinds: {
    previewColor: { type: 'words' },
    ratio: { type: 'number', least: 0.5, most: 2.5, step: 0.25 },
    zoom: { type: 'number', least: 1, most: 4, step: 0.5 },
  },
  leavesOut: ['source', 'preview', 'focus'],
})
