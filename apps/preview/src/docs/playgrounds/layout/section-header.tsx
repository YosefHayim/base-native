import { SectionHeader } from 'touchmade/section-header'

import copy from '@/copy/section-header.json'

import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'

export const sectionHeaderPlayground = createPlayground({
  control: SectionHeader,
  apiRows: copy.api,
  importsByPath: { 'touchmade/section-header': { SectionHeader } },
  start: (
    <SectionHeader
      action={{ label: copy.add, icon: 'plus' }}
      count={8}
      description={copy.sectionNote}
      foundCount={3}
      onSearchOpenChange={changesSetting('searchOpen')}
      onSearchTextChange={changesSetting('searchText')}
      words={{ search: copy.searchHint }}
      searchOpen={false}
      searchText=""
      title={copy.sectionTitle}
    />
  ),
  leavesOut: ['defaultSearchOpen'],
  kinds: {
    count: { type: 'number', least: 0, most: 200, step: 1 },
    foundCount: { type: 'number', least: 0, most: 200, step: 1 },
  },
  dataTypes: { action: 'SectionHeaderAction' },
  isWide: true,
})
