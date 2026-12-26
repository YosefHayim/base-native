import { FilterBar } from 'base-native/filter-bar'

import copy from '@/copy/filter-bar.json'

import { createPlayground } from '../playground-section/playground'

export const filterBarPlayground = createPlayground({
  control: FilterBar.Root,
  apiRows: copy.api,
  importsByPath: { 'base-native/filter-bar': { FilterBar } },
  start: (
    <FilterBar.Root>
      <FilterBar.Clause
        fieldLabel={copy.fieldStatus}
        operatorLabel={copy.operatorIs}
        pickedLabel={copy.pickedOpen}
        removeLabel={copy.removeFilter}
        onRemove={keepFilter}
      />
      <FilterBar.Date label={copy.dateRange} />
    </FilterBar.Root>
  ),
  alsoTries: [
    'Clause fieldLabel',
    'Clause operatorLabel',
    'Clause pickedLabel',
    'Date label',
  ],
  isWide: true,
})

function keepFilter() {}
