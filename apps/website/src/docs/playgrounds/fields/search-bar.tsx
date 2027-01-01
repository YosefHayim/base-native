import { SearchBar } from 'touchmade/search-bar'

import copy from '@/copy/search-bar.json'

import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'

export const searchBarPlayground = createPlayground({
  control: SearchBar,
  apiRows: copy.api,
  importsByPath: { 'touchmade/search-bar': { SearchBar } },
  start: (
    <SearchBar
      value=""
      onChangeText={changesSetting('value')}
      placeholder={copy.mediumPlaceholder}
    />
  ),
  isWide: true,
})
