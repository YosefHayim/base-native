import { SearchScreen } from 'touchmade/search-screen'

import copy from '@/copy/search-screen.json'
import { searchStudio } from '@/pages/search-screen-studio'

import { exampleApp } from '../example-app'
import { ScreenCardPicture } from './screen-card-picture'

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
