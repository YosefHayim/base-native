import { SelectionBar } from 'base-native/selection-bar'

import copy from '@/copy/selection-bar.json'

import {
  changesSettingTo,
  createPlayground,
} from '../playground-section/playground'

export const selectionBarPlayground = createPlayground({
  control: SelectionBar,
  apiRows: copy.api,
  importsByPath: {
    'base-native/selection-bar': { SelectionBar },
  },
  kinds: {
    count: { type: 'number', least: 0, most: 20, step: 1 },
  },
  dataTypes: { actions: 'SelectionBarAction[]' },
  start: (
    <SelectionBar
      actions={[
        { id: 'share', label: copy.share, icon: 'share' },
        {
          id: 'delete',
          label: copy.delete,
          icon: 'delete',
          variant: 'destructive',
        },
      ]}
      count={3}
      onClear={changesSettingTo('count', 0, 'handleClear')}
    />
  ),
})
