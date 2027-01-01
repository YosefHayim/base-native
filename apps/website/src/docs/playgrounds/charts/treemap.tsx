import { Treemap } from 'touchmade/treemap'

import copy from '@/copy/treemap.json'

import { createPlayground } from '@/docs/playground-section/playground'

const mapWidth = { width: 280 }

export const treemapPlayground = createPlayground({
  control: Treemap,
  apiRows: copy.api,
  importsByPath: { 'touchmade/treemap': { Treemap } },
  start: (
    <Treemap label={copy.sampleLabel} parts={copy.playParts} style={mapWidth} />
  ),
})
