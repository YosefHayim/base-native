import { SearchBar } from 'base-native/search-bar'

import copy from '@/copy/search-bar.json'

export function SearchBarSample() {
  function ignoreTyping() {}

  return (
    <SearchBar
      entrance="none"
      placeholder={copy.showcase.placeholder}
      value=""
      onChangeText={ignoreTyping}
    />
  )
}
