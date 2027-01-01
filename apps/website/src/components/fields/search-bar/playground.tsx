import { SearchBar } from 'touchmade/search-bar'
import {
  changesSetting,
  createPlayground,
} from '@/docs/playground-section/playground'
import copy from './words.json'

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
