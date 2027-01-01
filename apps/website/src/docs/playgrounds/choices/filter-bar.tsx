import { FilterBar } from 'touchmade/filter-bar'

import copy from '@/copy/filter-bar.json'

import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'

export const filterBarPlayground = createPlayground({
  control: FilterBar,
  apiRows: copy.api,
  importsByPath: { 'touchmade/filter-bar': { FilterBar } },
  start: (
    <FilterBar
      filters={copy.showcaseFilters}
      onValueChange={changesSetting('value')}
      subject={copy.showcaseSubject}
      value={copy.showcaseChoices}
    />
  ),
  dataTypes: { value: 'FilterChoices' },
  leavesOut: ['value'],
  isWide: true,
})
