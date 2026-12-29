import { ChipGroup } from 'touchmade/chip-group'

import copy from '@/copy/chip-group.json'

import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'

export const chipGroupPlayground = createPlayground({
  control: ChipGroup,
  apiRows: copy.api,
  importsByPath: { 'touchmade/chip-group': { ChipGroup } },
  kinds: {
    limit: { type: 'number', least: 2, most: 6, step: 1 },
    visibleCount: { type: 'number', least: 1, most: 6, step: 1 },
  },
  start: (
    <ChipGroup
      chips={copy.interests}
      label={copy.limitLabel}
      limit={3}
      type="multiple"
      value={['walks', 'music']}
      visibleCount={6}
      onValueChange={changesSetting('value')}
    />
  ),
  leavesOut: ['type', 'defaultValue'],
})
