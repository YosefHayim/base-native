import { SearchBar } from 'base-native/search-bar'

import copy from '@/copy/search-bar.json'

import {
  changesSetting,
  createPlayground,
} from '../playground-section/playground'

export const searchBarPlayground = createPlayground({
  control: SearchBar,
  apiRows: copy.api,
  importsByPath: { 'base-native/search-bar': { SearchBar } },
  start: (
    <SearchBar
      value=""
      onChangeText={changesSetting('value')}
      placeholder={copy.mediumPlaceholder}
    />
  ),
  isWide: true,
})
