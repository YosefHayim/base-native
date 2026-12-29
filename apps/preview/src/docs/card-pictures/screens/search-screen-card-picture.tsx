import { SearchScreen } from 'touchmade/search-screen'

import copy from '@/copy/search-screen.json'
import { ScreenCardPicture } from '@/docs/card-pictures/screen-card-picture'

import { exampleApp } from '@/docs/example-apps/example-app'
import { searchStudio } from '@/examples/screens/search-screen-studio'

export function SearchScreenCardPicture() {
  return (
    <ScreenCardPicture>
      <SearchScreen
        defaultSearch={copy.searchFound}
        filters={copy.filters}
        onOpen={exampleApp.opensAnotherScreen}
        onSearch={searchStudio}
      />
    </ScreenCardPicture>
  )
}
