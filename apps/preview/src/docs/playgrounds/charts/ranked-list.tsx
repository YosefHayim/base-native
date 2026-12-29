import { RankedList } from 'touchmade/ranked-list'

import copy from '@/copy/ranked-list.json'

import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'

export const rankedListPlayground = createPlayground({
  control: RankedList,
  apiRows: copy.api,
  importsByPath: { 'touchmade/ranked-list': { RankedList } },
  start: (
    <RankedList
      label={copy.sampleLabel}
      onValueChange={changesSetting('value')}
      rows={copy.sampleRows}
      value="Noa"
    />
  ),
  leavesOut: ['defaultValue'],
})
