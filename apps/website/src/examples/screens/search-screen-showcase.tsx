import { useState } from 'react'
import { ScreenFrame } from 'touchmade/parts/screen-frame'
import { SearchScreen } from 'touchmade/search-screen'

import copy from '@/copy/search-screen.json'
import { ScreenPhone } from '@/docs/stages/screen-phone'
import {
  findTitle,
  searchStudio,
} from '@/examples/screens/search-screen-studio'

export function SearchScreenShowcase() {
  return (
    <ScreenPhone hint={copy.hint}>
      <SearchTheStudio />
    </ScreenPhone>
  )
}

// The app keeps the last searches, so they are still there after a result.
function SearchTheStudio() {
  const [recent, setRecent] = useState(copy.recent)
  const [openedId, setOpenedId] = useState<string | null>(null)

  if (openedId != null) {
    return (
      <ScreenFrame
        line={copy.openedLine}
        title={findTitle(openedId)}
        onBack={function goBack() {
          setOpenedId(null)
        }}
      />
    )
  }

  return (
    <SearchScreen
      filters={copy.filters}
      ideas={copy.ideas}
      recent={recent}
      onOpen={setOpenedId}
      onRecentChange={setRecent}
      onSearch={searchStudio}
    />
  )
}
