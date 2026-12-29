import { useState } from 'react'
import { SearchBar } from 'touchmade/search-bar'

export function SearchBarPiece() {
  const [searched, setSearched] = useState('')

  return (
    <SearchBar
      placeholder="Search"
      value={searched}
      onChangeText={setSearched}
    />
  )
}
