import { SearchBar } from 'touchmade/search-bar'

import copy from '@/copy/search-bar.json'

export function SearchBarCardPicture() {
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
