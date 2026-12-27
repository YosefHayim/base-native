import { PhotoGrid } from 'base-native/photo-grid'

import copy from '@/copy/photo-grid.json'

import {
  changesSetting,
  createPlayground,
} from '../playground-section/playground'

const gridWidth = { width: 300 }

export const photoGridPlayground = createPlayground({
  control: PhotoGrid,
  apiRows: copy.api,
  importsByPath: { 'base-native/photo-grid': { PhotoGrid } },
  start: (
    <PhotoGrid
      columns={3}
      height={320}
      label={copy.sampleLabel}
      photos={copy.playgroundPhotos}
      selecting={false}
      style={gridWidth}
      value={[]}
      onColumnsChange={changesSetting('columns')}
      onSelectingChange={changesSetting('selecting')}
      onValueChange={changesSetting('value')}
    />
  ),
  kinds: {
    columns: { type: 'number', least: 2, most: 8, step: 1 },
    height: { type: 'number', least: 200, most: 480, step: 20 },
  },
  dataTypes: { value: 'string[]' },
  leavesOut: [
    'value',
    'defaultValue',
    'defaultSelecting',
    'defaultColumns',
    'columnChoices',
  ],
})
